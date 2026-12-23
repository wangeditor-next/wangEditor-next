/**
 * @description standalone toolbar destroy cleanup regression tests
 */

import flushPromises from '../../../../tests/utils/flush-promises'
import { EditorEvents } from '../../src/config/interface'
import createEditor from '../../src/create/create-editor'
import createToolbar from '../../src/create/create-toolbar'
import { isRepeatedCreateTextarea, reserveCreateToolbar } from '../../src/create/helper'
import { DomEditor } from '../../src/editor/dom-editor'
import HoverBar from '../../src/menus/bar/HoverBar'
import { MENU_ITEM_FACTORIES } from '../../src/menus/register'
import {
  EDITOR_TO_TOOLBAR, HOVER_BAR_TO_EDITOR, TOOLBAR_TO_EDITOR,
} from '../../src/utils/weak-maps'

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
    expect((toolbar as any).clearCreateGuard).toBeUndefined()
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

  test('editor destroy releases marker once so delayed old toolbar destroy cannot clear replacement marker', async () => {
    const editorA = createEditorWith('#editorA', '<p>alpha</p>')

    await flushPromises()
    await flushPromises()

    const toolbar1 = createToolbarWith(editorA, '#toolbarA')
    const toolbar2 = createToolbarWith(editorA, '#toolbarB')

    await flushPromises()
    await flushPromises()

    const containerA = document.querySelector('#toolbarA') as HTMLElement
    const containerB = document.querySelector('#toolbarB') as HTMLElement

    expect(DomEditor.getToolbar(editorA)).toBe(toolbar2)
    expect(containerA.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(containerB.getAttribute('data-w-e-toolbar')).toBe('true')

    editorA.destroy()
    await flushPromises()

    expect((toolbar1 as any).destroyed).toBe(false)
    expect((toolbar2 as any).destroyed).toBe(true)
    expect(containerA.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(containerB.getAttribute('data-w-e-toolbar')).toBeNull()

    const editorB = createEditorWith('#editorB', '<p>beta</p>')

    await flushPromises()
    await flushPromises()

    const toolbar3 = createToolbarWith(editorB, containerA)

    await flushPromises()
    await flushPromises()

    expect(containerA.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(DomEditor.getToolbar(editorB)).toBe(toolbar3)

    toolbar1.destroy()

    expect((toolbar1 as any).destroyed).toBe(true)
    expect(containerA.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(DomEditor.getToolbar(editorB)).toBe(toolbar3)
    expect(EDITOR_TO_TOOLBAR.get(editorB)).toBe(toolbar3)
    expect(TOOLBAR_TO_EDITOR.get(toolbar3)).toBe(editorB)
    expect(containerA.querySelectorAll('.w-e-toolbar')).toHaveLength(1)

    const sync3 = vi.fn()

    ;(toolbar3 as any).syncToolbarState = sync3
    editorB.emit(EditorEvents.CHANGE, editorB)
    await new Promise(resolve => { setTimeout(resolve, 260) })
    expect(sync3).toHaveBeenCalledTimes(1)

    editorB.destroy()
    await flushPromises()
    expect(DomEditor.getToolbar(editorB)).toBeNull()
    expect(containerA.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(containerA.querySelector('.w-e-toolbar')).toBeNull()
  })

  test('aborts initialization cleanly when a menu factory destroys the toolbar', async () => {
    const destroyKey = 'toolbarDestroyFactoryMenu'
    const skippedKey = 'toolbarDestroySkippedMenu'
    const secondFactory = vi.fn(() => ({
      title: 'Skipped',
      tag: 'button',
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }))
    const failures: unknown[] = []
    const onRejection = (reason: unknown) => { failures.push(reason) }
    const onException = (error: unknown) => { failures.push(error) }

    process.on('unhandledRejection', onRejection)
    process.on('uncaughtException', onException)
    MENU_ITEM_FACTORIES[destroyKey] = () => ({
      title: 'Destroying',
      tag: 'button',
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }) as any
    MENU_ITEM_FACTORIES[skippedKey] = secondFactory as any

    try {
      const { default: i18next } = await import('../../src/i18n/index')
      const languageListeners = () => (
        (i18next as any).observers?.languageChanged?.size || 0
      )
      const languageListenersBefore = languageListeners()
      const editor = createEditorWith('#editorA', '<p>factory</p>')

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

      let toolbarRef: any = null

      MENU_ITEM_FACTORIES[destroyKey] = () => {
        toolbarRef?.destroy()
        return {
          title: 'Destroying',
          tag: 'button',
          getValue: () => '',
          isActive: () => false,
          isDisabled: () => false,
          exec: vi.fn(),
        } as any
      }

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [destroyKey, skippedKey] },
      })
      const container = document.querySelector('#toolbarA') as HTMLElement

      expect(onCalls).toHaveLength(1)
      expect(onCalls[0].type).toBe('destroyed')

      await flushPromises()
      await flushPromises()
      await new Promise(resolve => { setTimeout(resolve, 0) })

      expect(failures).toEqual([])
      expect((toolbarRef as any).destroyed).toBe(true)
      expect(secondFactory).not.toHaveBeenCalled()
      expect(onCalls).toHaveLength(1)
      expect(offCalls).toHaveLength(1)
      expect(offCalls[0].type).toBe('destroyed')
      expect(offCalls[0].fn).toBe(onCalls[0].fn)
      expect(languageListeners()).toBe(languageListenersBefore)
      expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
      expect(container.querySelector('.w-e-toolbar')).toBeNull()
      expect(DomEditor.getToolbar(editor)).toBeNull()
      expect(EDITOR_TO_TOOLBAR.get(editor)).toBeUndefined()
      expect(TOOLBAR_TO_EDITOR.get(toolbarRef)).toBeUndefined()
      expect(() => toolbarRef.destroy()).not.toThrow()
      expect(failures).toEqual([])

      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[destroyKey]
      delete MENU_ITEM_FACTORIES[skippedKey]
      process.off('unhandledRejection', onRejection)
      process.off('uncaughtException', onException)
    }
  })

  test('reserves every matched container and preserves successor ownership', () => {
    const editor = createEditorWith('#editorA', '<p>reservation</p>')
    const containerA = document.querySelector('#toolbarA') as HTMLElement
    const containerB = document.querySelector('#toolbarB') as HTMLElement

    containerA.classList.add('overlapping-toolbar')
    containerB.classList.add('overlapping-toolbar')

    const existingReservation = reserveCreateToolbar(editor, containerB)

    expect(existingReservation).not.toBeNull()
    expect(reserveCreateToolbar(editor, '.overlapping-toolbar')).toBeNull()

    existingReservation?.()
    expect(containerB.getAttribute('data-w-e-toolbar')).toBeNull()

    const firstReservation = reserveCreateToolbar(editor, '.overlapping-toolbar')

    expect(firstReservation).not.toBeNull()
    expect(containerA.getAttribute('data-w-e-toolbar')).toBe('true')
    expect(containerB.getAttribute('data-w-e-toolbar')).toBe('true')

    // 模拟外部释放后由新的 reservation 接管同一个容器
    containerB.removeAttribute('data-w-e-toolbar')
    const successorReservation = reserveCreateToolbar(editor, containerB)

    expect(successorReservation).not.toBeNull()

    firstReservation?.()
    expect(containerA.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(containerB.getAttribute('data-w-e-toolbar')).toBe('true')

    successorReservation?.()
    expect(containerB.getAttribute('data-w-e-toolbar')).toBeNull()
    editor.destroy()
  })

  test('rejects toolbar creation re-entered while the editor is destroying', async () => {
    const editor = createEditorWith('#editorA', '<p>reentrant</p>')

    await flushPromises()
    await flushPromises()

    createToolbarWith(editor, '#toolbarA')
    await flushPromises()
    await flushPromises()

    const container = document.querySelector('#toolbarA') as HTMLElement
    const removeAttribute = container.removeAttribute.bind(container)
    let attempted = false
    let creationError: unknown = null

    container.removeAttribute = ((name: string) => {
      removeAttribute(name)

      if (name !== 'data-w-e-toolbar' || attempted) { return }

      attempted = true
      try {
        createToolbarWith(editor, container)
      } catch (error) {
        creationError = error
      }
    }) as typeof container.removeAttribute

    editor.destroy()
    await flushPromises()

    expect(attempted).toBe(true)
    expect(creationError).toBeInstanceOf(Error)
    expect((creationError as Error).message).toContain('editor is destroying')
    expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
    expect(container.querySelectorAll('.w-e-toolbar')).toHaveLength(0)
    expect(DomEditor.getToolbar(editor)).toBeNull()
  })

  test('stops registration when a menu getter destroys the toolbar', async () => {
    const getterKey = 'toolbarDestroyGetterMenu'
    let toolbarRef: any = null

    MENU_ITEM_FACTORIES[getterKey] = () => ({
      title: 'Getter',
      tag: 'button',
      get iconSvg() {
        toolbarRef?.destroy()
        return '<svg></svg>'
      },
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }) as any

    try {
      const editor = createEditorWith('#editorA', '<p>getter</p>')

      await flushPromises()
      await flushPromises()

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [getterKey] },
      })
      const container = document.querySelector('#toolbarA') as HTMLElement

      await flushPromises()
      await flushPromises()

      expect((toolbarRef as any).destroyed).toBe(true)
      expect(DomEditor.getToolbar(editor)).toBeNull()
      expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
      expect(container.querySelectorAll('.w-e-toolbar')).toHaveLength(0)
      expect(container.querySelectorAll(`[data-menu-key="${getterKey}"]`)).toHaveLength(0)

      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[getterKey]
    }
  })

  test('keeps reservations for different attributes on one container independent', () => {
    const editor = createEditorWith('#editorA', '<p>attributes</p>')
    const container = document.querySelector('#toolbarA') as HTMLElement

    expect(isRepeatedCreateTextarea(editor, container)).toBe(false)
    expect(reserveCreateToolbar(editor, container)).not.toBeNull()
    expect(container.getAttribute('data-w-e-textarea')).toBe('true')
    expect(container.getAttribute('data-w-e-toolbar')).toBe('true')

    editor.destroy()

    expect(container.getAttribute('data-w-e-textarea')).toBeNull()
    expect(container.getAttribute('data-w-e-toolbar')).toBeNull()
  })

  test('rebuilds a reused menu item after its initialization was canceled', async () => {
    const stableKey = 'toolbarDestroyStableMenu'
    const destroyingKey = 'toolbarDestroySecondMenu'
    const stableMenu = {
      title: 'Stable',
      tag: 'button',
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }
    let toolbarRef: any = null

    MENU_ITEM_FACTORIES[stableKey] = () => stableMenu as any
    MENU_ITEM_FACTORIES[destroyingKey] = () => {
      toolbarRef?.destroy()
      return {
        title: 'Destroying',
        tag: 'button',
        getValue: () => '',
        isActive: () => false,
        isDisabled: () => false,
        exec: vi.fn(),
      } as any
    }

    try {
      const editor = createEditorWith('#editorA', '<p>reused</p>')

      await flushPromises()
      await flushPromises()
      editor.select({ path: [0, 0], offset: 0 })

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [stableKey, destroyingKey] },
      })

      await flushPromises()
      await flushPromises()
      expect((toolbarRef as any).destroyed).toBe(true)

      const rebuilt = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [stableKey] },
      })

      await flushPromises()
      await flushPromises()

      const button = document.querySelector(
        `#toolbarA [data-menu-key="${stableKey}"]`
      ) as HTMLButtonElement

      expect((rebuilt as any).destroyed).toBe(false)
      expect(button).not.toBeNull()
      button.click()
      expect(stableMenu.exec).toHaveBeenCalledTimes(1)

      rebuilt.destroy()
      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[stableKey]
      delete MENU_ITEM_FACTORIES[destroyingKey]
    }
  })

  test('keeps a shared bar item mapped to the toolbar that currently owns it', async () => {
    const sharedKey = 'toolbarDestroySharedMenu'
    const sharedMenu = {
      title: 'Shared',
      tag: 'button',
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }

    MENU_ITEM_FACTORIES[sharedKey] = () => sharedMenu as any

    try {
      const editorA = createEditorWith('#editorA', '<p>alpha</p>')
      const editorB = createEditorWith('#editorB', '<p>beta</p>')

      await flushPromises()
      await flushPromises()
      editorA.select({ path: [0, 0], offset: 0 })
      editorB.select({ path: [0, 0], offset: 0 })

      const toolbarA = createToolbar(editorA, {
        selector: '#toolbarA',
        config: { toolbarKeys: [sharedKey] },
      })
      const toolbarB = createToolbar(editorB, {
        selector: '#toolbarB',
        config: { toolbarKeys: [sharedKey] },
      })

      await flushPromises()
      await flushPromises()

      toolbarA.destroy()

      const button = document.querySelector(
        `#toolbarB [data-menu-key="${sharedKey}"]`
      ) as HTMLButtonElement

      expect(button).not.toBeNull()
      button.click()
      expect(sharedMenu.exec).toHaveBeenCalledWith(editorB, '')

      toolbarB.destroy()
      editorA.destroy()
      editorB.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[sharedKey]
    }
  })

  test('stops button work when menu.exec destroys the toolbar', async () => {
    const execKey = 'toolbarDestroyExecMenu'
    let toolbarRef: any = null
    const exec = vi.fn(() => toolbarRef?.destroy())

    MENU_ITEM_FACTORIES[execKey] = () => ({
      title: 'Exec',
      tag: 'button',
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec,
    }) as any

    try {
      const editor = createEditorWith('#editorA', '<p>exec</p>')

      await flushPromises()
      await flushPromises()
      editor.select({ path: [0, 0], offset: 0 })

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [execKey] },
      })

      await flushPromises()
      await flushPromises()

      const button = document.querySelector(
        `#toolbarA [data-menu-key="${execKey}"]`
      ) as HTMLButtonElement

      button.click()
      await flushPromises()

      expect(exec).toHaveBeenCalledTimes(1)
      expect((toolbarRef as any).destroyed).toBe(true)

      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[execKey]
    }
  })

  test('stops state sync after a menu callback destroys the toolbar', async () => {
    const firstKey = 'toolbarDestroySyncFirstMenu'
    const secondKey = 'toolbarDestroySyncSecondMenu'
    const secondIsActive = vi.fn(() => false)
    let toolbarRef: any = null
    let destroyOnActive = false

    MENU_ITEM_FACTORIES[firstKey] = () => ({
      title: 'First',
      tag: 'button',
      getValue: () => '',
      isActive: () => {
        if (destroyOnActive) { toolbarRef?.destroy() }
        return false
      },
      isDisabled: () => false,
      exec: vi.fn(),
    }) as any
    MENU_ITEM_FACTORIES[secondKey] = () => ({
      title: 'Second',
      tag: 'button',
      getValue: () => '',
      isActive: secondIsActive,
      isDisabled: () => false,
      exec: vi.fn(),
    }) as any

    try {
      const editor = createEditorWith('#editorA', '<p>sync</p>')

      await flushPromises()
      await flushPromises()

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [firstKey, secondKey] },
      })

      await flushPromises()
      await flushPromises()
      secondIsActive.mockClear()

      destroyOnActive = true
      ;(toolbarRef as any).syncToolbarState()

      expect((toolbarRef as any).destroyed).toBe(true)
      expect(secondIsActive).not.toHaveBeenCalled()

      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[firstKey]
      delete MENU_ITEM_FACTORIES[secondKey]
    }
  })

  test('stops initialization when menu.isActive destroys the toolbar', async () => {
    const activeKey = 'toolbarDestroyActiveMenu'
    let toolbarRef: any = null

    MENU_ITEM_FACTORIES[activeKey] = () => ({
      title: 'Active',
      tag: 'button',
      getValue: () => '',
      isActive: () => {
        toolbarRef?.destroy()
        return false
      },
      isDisabled: () => false,
      exec: vi.fn(),
    }) as any

    try {
      const editor = createEditorWith('#editorA', '<p>active</p>')

      await flushPromises()
      await flushPromises()

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [activeKey] },
      })

      await flushPromises()
      await flushPromises()

      expect((toolbarRef as any).destroyed).toBe(true)
      expect(document.querySelectorAll('#toolbarA .w-e-toolbar')).toHaveLength(0)

      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[activeKey]
    }
  })

  test('rebuilds a reused select item after getOptions cancels initialization', async () => {
    const selectKey = 'toolbarDestroySelectMenu'
    let toolbarRef: any = null
    let destroyOnOptions = true
    const selectMenu = {
      title: 'Select',
      tag: 'select',
      getValue: () => '',
      getOptions: () => {
        if (destroyOnOptions) { toolbarRef?.destroy() }
        return []
      },
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }

    MENU_ITEM_FACTORIES[selectKey] = () => selectMenu as any

    try {
      const editor = createEditorWith('#editorA', '<p>select</p>')

      await flushPromises()
      await flushPromises()
      editor.select({ path: [0, 0], offset: 0 })

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [selectKey] },
      })

      await flushPromises()
      await flushPromises()
      expect((toolbarRef as any).destroyed).toBe(true)

      destroyOnOptions = false
      const rebuilt = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [selectKey] },
      })

      await flushPromises()
      await flushPromises()

      expect((rebuilt as any).destroyed).toBe(false)
      expect(
        document.querySelector(`#toolbarA [data-menu-key="${selectKey}"]`)
      ).not.toBeNull()

      rebuilt.destroy()
      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[selectKey]
    }
  })

  test('rebuilds a select after getOptions cancels its first open', async () => {
    const selectKey = 'toolbarDestroyFirstOpenSelectMenu'
    let toolbarRef: any = null
    let destroyOnOptions = false
    const selectMenu = {
      title: 'Select',
      tag: 'select',
      getValue: () => '',
      getOptions: () => {
        if (destroyOnOptions) { toolbarRef?.destroy() }
        return [{ value: 'a', text: 'A' }]
      },
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }

    MENU_ITEM_FACTORIES[selectKey] = () => selectMenu as any

    try {
      const editor = createEditorWith('#editorA', '<p>first open</p>')

      await flushPromises()
      await flushPromises()
      editor.select({ path: [0, 0], offset: 0 })

      toolbarRef = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [selectKey] },
      })

      await flushPromises()
      await flushPromises()

      destroyOnOptions = true
      const firstButton = document.querySelector(
        `#toolbarA [data-menu-key="${selectKey}"]`
      ) as HTMLButtonElement

      firstButton.click()
      await flushPromises()
      expect((toolbarRef as any).destroyed).toBe(true)

      destroyOnOptions = false
      const rebuilt = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [selectKey] },
      })

      await flushPromises()
      await flushPromises()

      const rebuiltButton = document.querySelector(
        `#toolbarA [data-menu-key="${selectKey}"]`
      ) as HTMLButtonElement

      rebuiltButton.click()
      const option = document.querySelector('.w-e-select-list li') as HTMLElement

      expect(option).not.toBeNull()
      option.click()
      expect(selectMenu.exec).toHaveBeenCalledWith(editor, 'a')

      rebuilt.destroy()
      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[selectKey]
    }
  })

  test('keeps a shared item mapped when the hoverbar takes ownership', async () => {
    const sharedKey = 'toolbarDestroyHoverbarSharedMenu'
    const sharedMenu = {
      title: 'Shared',
      tag: 'button',
      getValue: () => '',
      isActive: () => false,
      isDisabled: () => false,
      exec: vi.fn(),
    }

    MENU_ITEM_FACTORIES[sharedKey] = () => sharedMenu as any

    try {
      const editor = createEditorWith('#editorA', '<p>hoverbar</p>')

      await flushPromises()
      await flushPromises()
      editor.select({ path: [0, 0], offset: 0 })

      const toolbar = createToolbar(editor, {
        selector: '#toolbarA',
        config: { toolbarKeys: [sharedKey] },
      })

      await flushPromises()
      await flushPromises()

      const hoverbar = new HoverBar()

      HOVER_BAR_TO_EDITOR.set(hoverbar, editor)
      await flushPromises()
      ;(hoverbar as any).registerSingleItem(sharedKey)
      await flushPromises()

      toolbar.destroy()

      const button = document.querySelector(
        `.w-e-hover-bar [data-menu-key="${sharedKey}"]`
      ) as HTMLButtonElement

      expect(button).not.toBeNull()
      button.click()
      expect(sharedMenu.exec).toHaveBeenCalledWith(editor, '')

      hoverbar.destroy()
      editor.destroy()
      await flushPromises()
    } finally {
      delete MENU_ITEM_FACTORIES[sharedKey]
    }
  })

})
