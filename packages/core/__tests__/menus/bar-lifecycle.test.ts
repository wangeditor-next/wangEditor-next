/**
 * @description editor / toolbar lifecycle regression tests
 */

import flushPromises from '../../../../tests/utils/flush-promises'
import createEditor from '../../src/create/create-editor'
import createToolbar from '../../src/create/create-toolbar'
import { DomEditor } from '../../src/editor/dom-editor'

function createEditorWithHoverbar() {
  return createEditor({
    selector: '#editor',
    content: [{ type: 'paragraph', children: [{ text: 'x' }] }],
    config: {
      // Core defaults do not create a hoverbar; register an empty one so the
      // async hoverbar initialization path is exercised.
      hoverbarKeys: { text: { menuKeys: [] } },
    },
  })
}

function captureUnhandledRejections() {
  const rejections: unknown[] = []
  const handler = (reason: unknown) => { rejections.push(reason) }

  process.on('unhandledRejection', handler)

  return {
    rejections,
    stop: () => { process.off('unhandledRejection', handler) },
  }
}

function captureAsyncFailures() {
  const failures: unknown[] = []
  const onRejection = (reason: unknown) => { failures.push(reason) }
  const onException = (error: unknown) => { failures.push(error) }

  process.on('unhandledRejection', onRejection)
  process.on('uncaughtException', onException)

  return {
    failures,
    stop: () => {
      process.off('unhandledRejection', onRejection)
      process.off('uncaughtException', onException)
    },
  }
}

describe('editor lifecycle', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="editor"></div><div id="toolbar"></div>'
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  test('does not reject when the editor is destroyed in the same tick', async () => {
    const { rejections, stop } = captureUnhandledRejections()

    try {
      const editor = createEditorWithHoverbar()

      editor.destroy()
      await flushPromises()
      await flushPromises()
    } finally {
      stop()
    }

    expect(rejections).toEqual([])
  })

  test('does not reject when editor.destroy() also destroys the toolbar', async () => {
    const { rejections, stop } = captureUnhandledRejections()

    try {
      const editor = createEditorWithHoverbar()

      createToolbar(editor, { selector: '#toolbar' })
      editor.destroy()
      await flushPromises()
      await flushPromises()
    } finally {
      stop()
    }

    expect(rejections).toEqual([])
  })

  test('does not reject when toolbar.destroy() and editor.destroy() run together', async () => {
    const { rejections, stop } = captureUnhandledRejections()

    try {
      const editor = createEditorWithHoverbar()
      const toolbar = createToolbar(editor, { selector: '#toolbar' })

      toolbar.destroy()
      editor.destroy()
      await flushPromises()
      await flushPromises()
    } finally {
      stop()
    }

    expect(rejections).toEqual([])
  })

  test('does not reject when a hoverbar debounce is requeued before the second destroy', async () => {
    const { failures, stop } = captureAsyncFailures()

    try {
      const editor = createEditorWithHoverbar()

      await flushPromises()
      const hoverbar = DomEditor.getHoverbar(editor)

      if (hoverbar == null) { throw new Error('hoverbar missing') }

      // Destroy the bar, requeue its debounce through updateView(), then
      // destroy the editor. The second destroy must still cancel the timer.
      hoverbar.destroy()
      editor.updateView()
      editor.destroy()
      await new Promise(resolve => setTimeout(resolve, 250))
    } finally {
      stop()
    }

    expect(failures).toEqual([])
  })

  test('cancels the toolbar debounce when destroyed before its microtask', async () => {
    vi.useFakeTimers()

    const editor = createEditorWithHoverbar()
    const toolbar = createToolbar(editor, { selector: '#toolbar' })
    const syncSpy = vi.spyOn(toolbar as any, 'syncToolbarState')

    editor.destroy()
    await Promise.resolve()
    await Promise.resolve()
    vi.advanceTimersByTime(500)

    expect(syncSpy).not.toHaveBeenCalled()
  })
})
