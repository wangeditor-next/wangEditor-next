import { Editor } from 'slate'

import createEditor from '../../../tests/utils/create-editor'
import {
  bindTableResizeCleanup,
  observerTableResize,
  unObserveTableResizeByEditor,
} from '../src/module/column-resize'

function createTableNode(columnWidths = [100, 100]) {
  return {
    type: 'table',
    width: 'auto',
    children: [
      {
        type: 'table-row',
        children: [
          { type: 'table-cell', children: [{ text: 'A' }] },
          { type: 'table-cell', children: [{ text: 'B' }] },
        ],
      },
    ],
    columnWidths,
    scrollWidth: columnWidths.reduce((a, b) => a + b, 0),
    height: 40,
  }
}

class TrackingResizeObserver {
  static all: TrackingResizeObserver[] = []

  observed = new Set<Element>()

  disconnectCalls = 0

  unobserveCalls = 0

  callback: ResizeObserverCallback

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    TrackingResizeObserver.all.push(this)
  }

  observe(el: Element) {
    this.observed.add(el)
  }

  unobserve(el: Element) {
    this.unobserveCalls += 1
    this.observed.delete(el)
  }

  disconnect() {
    this.disconnectCalls += 1
    this.observed.clear()
  }

  trigger(width = 320, height = 80) {
    this.callback(
      [{ contentRect: { width, height } as DOMRectReadOnly } as ResizeObserverEntry],
      this as unknown as ResizeObserver,
    )
  }
}

async function flush() {
  await Promise.resolve()
  await Promise.resolve()
  await new Promise(resolve => { setTimeout(resolve, 0) })
}

describe('table resize observer lifecycle', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
    TrackingResizeObserver.all = []
    vi.stubGlobal('ResizeObserver', TrackingResizeObserver)
  })

  afterEach(() => {
    document.body.innerHTML = ''
    TrackingResizeObserver.all = []
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  test('destroys only the editor observers, keeps sibling editors active, and ignores stale callbacks', async () => {
    const editorA = createEditor({ content: [createTableNode()] } as any)
    const editorB = createEditor({ content: [createTableNode()] } as any)

    await flush()

    expect(TrackingResizeObserver.all).toHaveLength(2)

    const [observerA, observerB] = TrackingResizeObserver.all

    expect(observerA.observed.size).toBe(1)
    expect(observerB.observed.size).toBe(1)

    const aChildrenBefore = JSON.stringify(editorA.children)
    const mountA = editorA.getEditableContainer().parentElement as HTMLElement
    const mountB = editorB.getEditableContainer().parentElement as HTMLElement

    editorA.destroy()
    editorA.destroy()
    await flush()

    expect(editorA.isDestroyed).toBe(true)
    expect(observerA.disconnectCalls).toBe(1)
    expect(observerA.observed.size).toBe(0)
    expect(observerB.disconnectCalls).toBe(0)
    expect(observerB.observed.size).toBe(1)
    expect(mountA.querySelectorAll('table')).toHaveLength(0)
    expect(mountB.querySelectorAll('table')).toHaveLength(1)

    // Cleanup is per-instance and idempotent after the mapping entry was removed.
    expect(() => unObserveTableResizeByEditor(editorA)).not.toThrow()
    expect(observerA.disconnectCalls).toBe(1)
    expect(observerB.disconnectCalls).toBe(0)

    expect(() => observerA.trigger(333, 77)).not.toThrow()
    await flush()
    expect(JSON.stringify(editorA.children)).toBe(aChildrenBefore)

    expect(() => observerB.trigger(222, 66)).not.toThrow()
    await flush()
    expect(editorB.children[0]).toMatchObject({
      scrollWidth: 222,
      height: 66,
      rowHeights: [1],
    })

    editorB.destroy()
    await flush()
    expect(observerB.disconnectCalls).toBe(1)
    expect(observerB.observed.size).toBe(0)

    for (let i = 0; i < 2; i += 1) {
      const editor = createEditor({ content: [createTableNode()] } as any)

      await flush()
      const observer = TrackingResizeObserver.all[TrackingResizeObserver.all.length - 1]

      editor.destroy()
      await flush()
      expect(observer.disconnectCalls).toBe(1)
      expect(observer.observed.size).toBe(0)
    }

    expect(TrackingResizeObserver.all.filter(item => item.observed.size > 0)).toHaveLength(0)
  })

  test('re-registering the same element releases the previous observer and PathRef', async () => {
    const editor = createEditor({ content: [createTableNode()] } as any)

    await flush()

    const table = editor.getEditableContainer().querySelector('table') as HTMLElement
    const tableContainer = table.parentElement as HTMLElement
    const elm = tableContainer.parentElement as HTMLElement
    const tableNode = editor.children[0] as any

    expect(TrackingResizeObserver.all).toHaveLength(1)

    const firstObserver = TrackingResizeObserver.all[0]

    observerTableResize(editor, elm, tableNode)
    expect(TrackingResizeObserver.all).toHaveLength(2)

    const secondObserver = TrackingResizeObserver.all[1]

    expect(firstObserver.disconnectCalls).toBe(1)
    expect(firstObserver.observed.size).toBe(0)
    expect(secondObserver.disconnectCalls).toBe(0)
    expect(secondObserver.observed.size).toBe(1)
    expect(Editor.pathRefs(editor).size).toBe(1)

    editor.destroy()
    await flush()

    expect(secondObserver.disconnectCalls).toBe(1)
    expect(secondObserver.observed.size).toBe(0)
    expect(Editor.pathRefs(editor).size).toBe(0)
  })

  test('destroyed editors skip observer registration without touching live sibling observers', async () => {
    const editorA = createEditor({ content: [createTableNode()] } as any)
    const editorB = createEditor({ content: [createTableNode()] } as any)

    await flush()
    const [observerA, observerB] = TrackingResizeObserver.all
    const tableB = editorB.getEditableContainer().querySelector('table') as HTMLElement
    const elmB = tableB.parentElement?.parentElement as HTMLElement
    const tableNodeA = editorA.children[0] as any

    editorA.destroy()
    await flush()
    expect(observerA.disconnectCalls).toBe(1)

    const countBefore = TrackingResizeObserver.all.length

    expect(() => observerTableResize(editorA, elmB, tableNodeA)).not.toThrow()
    expect(TrackingResizeObserver.all).toHaveLength(countBefore)
    expect(observerB.disconnectCalls).toBe(0)
    expect(observerB.observed.size).toBe(1)

    editorB.destroy()
    await flush()
  })

  test('tableless and same-tick destroyed editors are safe and partial stubs do not throw', async () => {
    const liveEditor = createEditor({ content: [createTableNode()] } as any)

    await flush()
    const liveObserver = TrackingResizeObserver.all[0]

    const tablelessEditor = createEditor({ content: [{ type: 'paragraph', children: [{ text: 'x' }] }] } as any)

    expect(() => tablelessEditor.destroy()).not.toThrow()
    expect(() => tablelessEditor.destroy()).not.toThrow()
    expect(liveObserver.disconnectCalls).toBe(0)
    expect(liveObserver.observed.size).toBe(1)

    const earlyEditor = createEditor({ content: [createTableNode()] } as any)
    const earlyObserver = TrackingResizeObserver.all[TrackingResizeObserver.all.length - 1]

    expect(() => earlyEditor.destroy()).not.toThrow()
    expect(() => earlyEditor.destroy()).not.toThrow()
    await flush()
    expect(earlyObserver.disconnectCalls).toBe(1)
    expect(earlyObserver.observed.size).toBe(0)
    expect(liveObserver.disconnectCalls).toBe(0)
    expect(liveObserver.observed.size).toBe(1)

    const noEventStub = {} as any
    const onStub = { on: vi.fn() } as any

    expect(() => bindTableResizeCleanup(noEventStub)).not.toThrow()
    bindTableResizeCleanup(onStub)
    bindTableResizeCleanup(onStub)
    expect(onStub.on).toHaveBeenCalledTimes(1)
    expect(onStub.on).toHaveBeenCalledWith('destroyed', expect.any(Function))

    liveEditor.destroy()
    await flush()
    expect(liveObserver.disconnectCalls).toBe(1)
  })
})