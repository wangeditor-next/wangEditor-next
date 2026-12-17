/**
 * @description standalone toolbar destroy cleanup regression tests
 */

import flushPromises from '../../../../tests/utils/flush-promises'
import { EditorEvents } from '../../src/config/interface'
import createEditor from '../../src/create/create-editor'
import createToolbar from '../../src/create/create-toolbar'
import { DomEditor } from '../../src/editor/dom-editor'
import { MENU_ITEM_FACTORIES } from '../../src/menus/register'
import { EDITOR_TO_TOOLBAR, TOOLBAR_TO_EDITOR } from '../../src/utils/weak-maps'

const menuKey = 'toolbarDestroyTestMenu'

function createEditorWith(selector: string, html: string) {
  return createEditor({
    selector,
    html,
    config: { autoFocus: false },
  })
}

function createToolbarWith(editor: any, selector: string | Element) {
  return createToolbar(editor, {
    selector,
    config: { toolbarKeys: [menuKey] },
  })
}

describe('standalone toolbar destroy cleanup', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="editorA"></div>
      <div id="toolbarA"></div>
      <div id="editorB"></div>
      <div id="toolbarB"></div>
    `
    MENU_ITEM_FACTORIES[menuKey] = () =>
      ({
        title: 'Toolbar Destroy Test',
        tag: 'button',
        getValue: () => '',
        isActive: () => false,
        isDisabled: () => false,
        exec: vi.fn(),
      }) as any
  })

  afterEach(() => {
    delete MENU_ITEM_FACTORIES[menuKey]
    document.body.innerHTML = ''
    vi.restoreAllMocks()
  })

  test('releases listeners, mappings and marker so the same container can be reused', async () => {
    const editor = createEditorWith('#editorA', '<p>hello</p>')

    await flushPromises()
    await flushPromises()

    const onCalls: { type: string; fn: Function }[] = []
    const offCalls: { type: string; fn: Function }[] = []
    const originalOn = editor.on.bind(editor)
    const originalOff = editor.off.bind(editor)

    editor.on = (type: string, listener: any) => {
      onCalls.push({ type, fn: listener })
      return originalOn(type, listener)
    }
    editor.off = (type: string, listener: any) => {
      offCalls.push({ type, fn: listener })
      return originalOff(type, listener)
    }

    const toolbar = createToolbarWith(editor, '#toolbarA')

    await flushPromises()
    await flushPromises()

    const container = document.querySelector('#toolbarA') as HTMLElement

    expect(onCalls).toHaveLength(4)
    expect(onCalls.map(call => call.type)).toEqual(
      expect.arrayContaining(['destroyed', 'change', 'fullscreen', 'unFullScreen'])
    )
    expect(container.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(DomEditor.getToolbar(editor)).toBe(toolbar)
    expect(Object.keys(toolbar.getMenus())).toContain(menuKey)

    editor.select({ path: [0, 0], offset: 2 })
    editor.insertText('X')
    expect(editor.getHtml()).toContain('heXllo')

    toolbar.destroy()

    expect((toolbar as any).destroyed).toBe(true)
    expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(DomEditor.getToolbar(editor)).toBeNull()
    expect(EDITOR_TO_TOOLBAR.get(editor)).toBeUndefined()
    expect(TOOLBAR_TO_EDITOR.get(toolbar)).toBeUndefined()
    expect(container.querySelector('.w-e-toolbar')).toBeNull()
    expect(offCalls).toHaveLength(onCalls.length)
    onCalls.forEach(call => {
      expect(offCalls.some(off => off.type === call.type && off.fn === call.fn)).toBe(true)
    })

    const oldSyncSpy = vi.fn()

    ;(toolbar as any).syncToolbarState = oldSyncSpy

    editor.select({ path: [0, 0], offset: 3 })
    editor.insertText('Y')
    editor.emit(EditorEvents.CHANGE, editor)
    editor.emit(EditorEvents.FULLSCREEN, editor)
    editor.emit(EditorEvents.UNFULLSCREEN, editor)
    await new Promise(resolve => {
      setTimeout(resolve, 260)
    })

    expect(oldSyncSpy).not.toHaveBeenCalled()
    expect(() => editor.updateView()).not.toThrow()
    expect(editor.getHtml()).toContain('Y')

    const offCountAfterFirstDestroy = offCalls.length

    expect(() => toolbar.destroy()).not.toThrow()
    expect(offCalls.length).toBe(offCountAfterFirstDestroy)

    const onCountBeforeRecreate = onCalls.length
    const recreated = createToolbarWith(editor, '#toolbarA')

    await flushPromises()
    await flushPromises()

    expect(onCalls.length).toBeGreaterThan(onCountBeforeRecreate)
    expect(DomEditor.getToolbar(editor)).toBe(recreated)
    expect(container.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(container.querySelectorAll('.w-e-toolbar')).toHaveLength(1)
    expect(Object.keys(recreated.getMenus())).toContain(menuKey)

    const menu = recreated.getMenus()[menuKey] as any
    const button = container.querySelector(`[data-menu-key="${menuKey}"]`) as HTMLButtonElement

    expect(button).not.toBeNull()
    button.click()
    expect(menu.exec).toHaveBeenCalledTimes(1)

    const newSyncSpy = vi.fn()

    ;(recreated as any).syncToolbarState = newSyncSpy
    editor.emit(EditorEvents.CHANGE, editor)
    await new Promise(resolve => {
      setTimeout(resolve, 260)
    })
    expect(newSyncSpy).toHaveBeenCalledTimes(1)

    const destroyedSpy = vi.fn()

    editor.on('destroyed', destroyedSpy)
    editor.destroy()
    await flushPromises()

    expect(editor.isDestroyed).toBe(true)
    expect((recreated as any).destroyed).toBe(true)
    expect(DomEditor.getToolbar(editor)).toBeNull()
    expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(container.querySelector('.w-e-toolbar')).toBeNull()
    expect(destroyedSpy).toHaveBeenCalledTimes(1)
    expect(() => editor.destroy()).not.toThrow()
    expect(destroyedSpy).toHaveBeenCalledTimes(1)
    expect(() => recreated.destroy()).not.toThrow()
  })

  test('standalone toolbar destroy followed by editor.destroy stays idempotent and isolated', async () => {
    const editorA = createEditorWith('#editorA', '<p>alpha</p>')
    const editorB = createEditorWith('#editorB', '<p>beta</p>')
    const toolbarA = createToolbarWith(editorA, '#toolbarA')
    const toolbarB = createToolbarWith(editorB, '#toolbarB')

    await flushPromises()
    await flushPromises()

    const containerA = document.querySelector('#toolbarA') as HTMLElement
    const containerB = document.querySelector('#toolbarB') as HTMLElement

    toolbarA.destroy()
    expect(() => editorA.destroy()).not.toThrow()
    expect(() => editorA.destroy()).not.toThrow()
    await flushPromises()

    expect(editorA.isDestroyed).toBe(true)
    expect((toolbarA as any).destroyed).toBe(true)
    expect(DomEditor.getToolbar(editorA)).toBeNull()
    expect(EDITOR_TO_TOOLBAR.get(editorA)).toBeUndefined()
    expect(TOOLBAR_TO_EDITOR.get(toolbarA)).toBeUndefined()
    expect(containerA.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(containerA.querySelector('.w-e-toolbar')).toBeNull()
    expect(() => toolbarA.destroy()).not.toThrow()

    // The second editor/toolbar pair is unaffected by the first editor's teardown.
    expect(editorB.isDestroyed).toBe(false)
    expect((toolbarB as any).destroyed).toBe(false)
    expect(DomEditor.getToolbar(editorB)).toBe(toolbarB)
    expect(containerB.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(containerB.querySelectorAll('.w-e-toolbar')).toHaveLength(1)

    const syncB = vi.fn()

    ;(toolbarB as any).syncToolbarState = syncB
    editorB.select({ path: [0, 0], offset: 1 })
    editorB.insertText('Z')
    editorB.emit(EditorEvents.CHANGE, editorB)
    await new Promise(resolve => {
      setTimeout(resolve, 260)
    })
    expect(syncB).toHaveBeenCalledTimes(1)
    expect(editorB.getHtml()).toContain('Z')

    editorB.destroy()
    await flushPromises()
    expect(DomEditor.getToolbar(editorB)).toBeNull()
    expect(containerB.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(containerB.querySelector('.w-e-toolbar')).toBeNull()
  })

  test('destroying toolbar before its async initialization leaves no listeners or marker', async () => {
    const editor = createEditorWith('#editorA', '<p>early</p>')

    await flushPromises()
    await flushPromises()

    const onCalls: { type: string; fn: Function }[] = []
    const offCalls: { type: string; fn: Function }[] = []
    const originalOn = editor.on.bind(editor)
    const originalOff = editor.off.bind(editor)

    editor.on = (type: string, listener: any) => {
      onCalls.push({ type, fn: listener })
      return originalOn(type, listener)
    }
    editor.off = (type: string, listener: any) => {
      offCalls.push({ type, fn: listener })
      return originalOff(type, listener)
    }

    const toolbar = createToolbarWith(editor, '#toolbarA')
    const container = document.querySelector('#toolbarA') as HTMLElement

    expect(onCalls).toHaveLength(1)
    expect(container.getAttribute('data-w-e-toolbar')).toBe('true')

    toolbar.destroy()

    expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(DomEditor.getToolbar(editor)).toBeNull()
    expect(EDITOR_TO_TOOLBAR.get(editor)).toBeUndefined()
    expect(TOOLBAR_TO_EDITOR.get(toolbar)).toBeUndefined()

    await flushPromises()
    await flushPromises()

    expect(onCalls).toHaveLength(1)
    expect(offCalls).toHaveLength(1)
    expect(offCalls[0].fn).toBe(onCalls[0].fn)
    expect(container.querySelector('.w-e-toolbar')).toBeNull()
    expect(() => toolbar.destroy()).not.toThrow()

    const recreated = createToolbarWith(editor, '#toolbarA')

    await flushPromises()
    await flushPromises()
    expect(DomEditor.getToolbar(editor)).toBe(recreated)
    expect(container.querySelectorAll('.w-e-toolbar')).toHaveLength(1)

    recreated.destroy()
    editor.destroy()
    await flushPromises()
    expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
  })
})
