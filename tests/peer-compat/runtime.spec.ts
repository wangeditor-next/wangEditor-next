import { expect, type Page, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.waitForFunction(() => (window as any).peerCompat)
})

for (const framework of ['React', 'Vue']) {
  test(`${framework} published wrapper mounts, edits, updates and destroys`, async ({ page }) => {
    const errors: string[] = []

    page.on('pageerror', error => errors.push(error.message))
    await page.evaluate(name => (window as any).peerCompat[`mount${name}`](), framework)
    const key = framework.toLowerCase()
    const editable = page.locator(`#${key} [contenteditable=true]`)

    await expect(editable).toContainText('initial')
    await editable.press('End')
    await editable.pressSequentially(' typed')
    await expect(editable).toContainText('typed')
    await expect
      .poll(() => page.evaluate(name => (window as any).peerCompat.changes[name], key))
      .toBeGreaterThan(0)
    if (framework === 'React') {
      await page.evaluate(() => (window as any).peerCompat.updateReact(undefined))
      await expect(editable).toContainText('typed')
    }
    await page.evaluate(
      name => (window as any).peerCompat[`update${name}`]('<p>controlled</p>'),
      framework
    )
    await expect(editable).toHaveText('controlled')
    await expect(page.locator(`#${key} .w-e-toolbar`)).toHaveCount(1)
    await page.evaluate(name => (window as any).peerCompat[`unmount${name}`](), framework)
    await expect(editable).toHaveCount(0)
    expect(errors).toEqual([])
  })
}

const emptyHtml = '<p><br></p>'

function vueState(page: Page) {
  return page.evaluate(() => (window as any).peerCompat.vueState())
}

// Core emits CHANGE for a content-unchanged set_selection too, so a redundant selection sync can
// repeat the last written model value. Collapse consecutive repeats only: a missing, wrong, stale
// or reordered value still fails, and the caret and undo assertions stay exact.
function collapseRepeats(values: string[]) {
  return values.filter((value, index) => index === 0 || value !== values[index - 1])
}

async function vueWritebackState(page: Page) {
  const state = await vueState(page)

  return {
    ...state,
    // The wrapper emits update:modelValue and onChange from one synchronous onChange callback,
    // so both channels record one value per editor change. Expose the pairing so collapsing
    // adjacent repeats cannot hide a single-channel extra or missing write.
    paired: state.updates.length === state.changes.length,
    updates: collapseRepeats(state.updates),
    changes: collapseRepeats(state.changes),
  }
}

// A key press moves the caret, and core syncs that selection on a 100 ms throttle and emits CHANGE
// for it, so the wrapper writes the unchanged model value back. A snapshot taken right after the key
// press can miss that write, which makes the expected sequence lose a leading entry. Wait until the
// recorded writes stop growing across three reads 400 ms apart (the first read counts, so this
// settles after about 800 ms), and return the state from the last read so the snapshot has no gap.
async function settleVueWrites(page: Page) {
  let state = await vueState(page)
  let previous = state.updates.length + state.changes.length
  let equal = 1

  for (let attempt = 0; attempt < 25; attempt++) {
    await page.waitForTimeout(400)
    state = await vueState(page)
    const current = state.updates.length + state.changes.length

    if (current === previous) {
      equal += 1

      if (equal >= 3) {
        return state
      }
    } else {
      equal = 1
    }

    previous = current
  }

  throw new Error('Vue writeback did not settle before the snapshot')
}

test('Vue clears nonempty initial content on the first external empty value', async ({ page }) => {
  await page.evaluate(() => (window as any).peerCompat.mountVue())
  const editable = page.locator('#vue [contenteditable=true]')

  await expect(editable).toHaveText('initial')
  await expect
    .poll(() => vueState(page))
    .toMatchObject({
      model: '<p>initial</p>',
      html: '<p>initial</p>',
      created: ['<p>initial</p>'],
      updates: [],
      changes: [],
    })
  await page.evaluate(() => (window as any).peerCompat.updateVue(''))
  await expect(editable).toHaveText('')
  await expect
    .poll(() => vueState(page))
    .toMatchObject({
      model: emptyHtml,
      html: emptyHtml,
      updates: [emptyHtml],
      changes: [emptyHtml],
    })
})

test('Vue applies an external model update from the parent mounted hook', async ({ page }) => {
  const updated = '<p>mounted</p>'

  await page.evaluate(
    html => (window as any).peerCompat.mountVue({ mountedModels: [html] }),
    updated
  )
  await expect(page.locator('#vue [contenteditable=true]')).toHaveText('mounted')
  await expect
    .poll(() => vueState(page))
    .toMatchObject({
      model: updated,
      html: updated,
      created: [updated],
      updates: [updated],
      changes: [updated],
    })
})

test('Vue applies only the last model update from multiple ticks before creation', async ({
  page,
}) => {
  const mountedModels = ['<p>first</p>', '<p>second</p>', '']

  await page.evaluate(
    models => (window as any).peerCompat.mountVue({ mountedModels: models, deferCreated: true }),
    mountedModels
  )
  await expect(page.locator('#vue [contenteditable=true]')).toHaveText('')
  await expect
    .poll(() => vueState(page))
    .toMatchObject({
      model: emptyHtml,
      html: emptyHtml,
      created: [emptyHtml],
      updates: [emptyHtml],
      changes: [emptyHtml],
      mountedUpdates: mountedModels.map(model => ({ model, created: false })),
    })
})

test('Vue keeps initial default HTML precedence and skips an equal external value', async ({
  page,
}) => {
  const defaultHtml = '<p>default HTML</p>'

  await page.evaluate(
    html =>
      (window as any).peerCompat.mountVue({
        defaultHtml: html,
        defaultContent: [{ type: 'paragraph', children: [{ text: 'default content' }] }],
      }),
    defaultHtml
  )
  await expect(page.locator('#vue [contenteditable=true]')).toHaveText('default HTML')
  await expect
    .poll(() => vueState(page))
    .toMatchObject({
      model: '<p>initial</p>',
      html: defaultHtml,
      created: [defaultHtml],
      updates: [],
      changes: [],
    })
  await page.evaluate(async html => {
    const api = (window as any).peerCompat

    await api.updateVue(html)
    await api.updateVue(html)
  }, defaultHtml)
  expect(await vueState(page)).toMatchObject({
    model: defaultHtml,
    html: defaultHtml,
    updates: [],
    changes: [],
  })
})

test('Vue model writeback preserves the caret and undo history after user input', async ({
  page,
}) => {
  await page.evaluate(() => (window as any).peerCompat.mountVue())
  const editable = page.locator('#vue [contenteditable=true]')

  await expect(editable).toHaveText('initial')
  await editable.press('End')
  const before = await settleVueWrites(page)

  expect(before.updates.length).toBe(before.changes.length)

  await editable.pressSequentially('X')
  await expect(editable).toHaveText('initialX')
  const edited = '<p>initialX</p>'
  const point = { path: [0, 0], offset: 8 }

  await expect
    .poll(() => vueWritebackState(page))
    .toMatchObject({
      paired: true,
      model: edited,
      html: edited,
      selection: { anchor: point, focus: point },
      updates: collapseRepeats([...before.updates, edited]),
      changes: collapseRepeats([...before.changes, edited]),
    })
  await page.evaluate(async html => {
    const api = (window as any).peerCompat

    await api.updateVue(html)
    await api.updateVue(html)
    api.editors.vue.undo()
  }, edited)
  await expect(editable).toHaveText('initial')
  await expect
    .poll(() => vueWritebackState(page))
    .toMatchObject({
      paired: true,
      model: '<p>initial</p>',
      html: '<p>initial</p>',
      updates: collapseRepeats([...before.updates, edited, '<p>initial</p>']),
      changes: collapseRepeats([...before.changes, edited, '<p>initial</p>']),
    })
})

test('Vue applies a previous emitted value after a new edit changes the editor', async ({
  page,
}) => {
  await page.evaluate(() => (window as any).peerCompat.mountVue({ writeback: false }))
  const editable = page.locator('#vue [contenteditable=true]')
  const edited = '<p>initialX</p>'

  await expect(editable).toHaveText('initial')
  await editable.press('End')
  await editable.pressSequentially('X')
  await expect.poll(() => vueState(page)).toMatchObject({ model: '<p>initial</p>', html: edited })
  const interleaved = await page.evaluate(async html => {
    const api = (window as any).peerCompat
    const parentUpdate = api.updateVue(html)
    const editor = api.editors.vue

    editor.insertText('Y')
    const localHtml = editor.getHtml()

    await parentUpdate
    return localHtml
  }, edited)

  expect(interleaved).toBe('<p>initialXY</p>')
  await expect(editable).toHaveText('initialX')
  await expect.poll(() => vueState(page)).toMatchObject({ model: edited, html: edited })
})

test('Vue auto-destroys editor and toolbar on unmount and restores full functionality on remount', async ({
  page,
}) => {
  const errors: string[] = []

  page.on('pageerror', error => errors.push(error.message))
  const baselineSelectionListeners = await page.evaluate(() =>
    (window as any).peerCompat.getSelectionChangeListenerCount()
  )

  await page.evaluate(() => (window as any).peerCompat.mountVue())
  const editable = page.locator('#vue [contenteditable=true]')

  await expect(editable).toHaveText('initial')
  await expect(page.locator('#vue .w-e-toolbar')).toHaveCount(1)
  await expect
    .poll(() =>
      page.evaluate(() => (window as any).peerCompat.getSelectionChangeListenerCount())
    )
    .toBe(baselineSelectionListeners + 1)
  await expect
    .poll(() => vueState(page))
    .toMatchObject({
      isDestroyed: false,
      hasToolbar: true,
      destroyed: [],
    })

  // Attach an external probe listener to verify emitter listeners drop to zero after unmount.
  const postDestroyProbeCalls = await page.evaluate(() => {
    const api = (window as any).peerCompat
    const editor = api.editors.vue
    let changeCalls = 0
    let destroyedCalls = 0

    editor.on('change', () => {
      changeCalls += 1
    })
    editor.on('destroyed', () => {
      destroyedCalls += 1
    })

    // Unmount without manually calling editor.destroy().
    api.unmountVueOnly()

    // Emitting again after destroy must not invoke any retained listener.
    editor.emit('change')
    editor.emit('fullscreen')
    editor.emit('unFullScreen')
    editor.emit('destroyed')

    return {
      isDestroyed: editor.isDestroyed,
      hasToolbar: api.getToolbar(editor) != null,
      changeCalls,
      destroyedCalls,
      selectionListeners: api.getSelectionChangeListenerCount(),
    }
  })

  expect(postDestroyProbeCalls).toEqual({
    isDestroyed: true,
    hasToolbar: false,
    changeCalls: 0,
    destroyedCalls: 1,
    selectionListeners: baselineSelectionListeners,
  })
  await expect(editable).toHaveCount(0)
  await expect(page.locator('#vue .w-e-toolbar')).toHaveCount(0)
  expect(await vueState(page)).toMatchObject({
    isDestroyed: true,
    hasToolbar: false,
    listenerCount: 0,
    destroyed: [{ isDestroyed: true, sameInstance: true }],
  })

  // Remount into the same #vue container and verify typing, toolbar sync, selection, and undo.
  await page.evaluate(() => (window as any).peerCompat.mountVue({ model: '<p>remounted</p>' }))
  await expect(editable).toHaveText('remounted')
  await expect(page.locator('#vue .w-e-toolbar')).toHaveCount(1)

  await editable.click()
  await editable.press('End')
  await editable.pressSequentially('!')
  await expect(editable).toHaveText('remounted!')

  // Select all text and toggle bold via toolbar button to verify toolbar <-> editor linkage.
  await page.evaluate(() => {
    const editor = (window as any).peerCompat.editors.vue

    editor.select({
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 10 },
    })
  })
  const boldButton = page.locator('#vue .w-e-toolbar button[data-menu-key="bold"]')

  await expect(boldButton).toHaveCount(1)
  await expect(boldButton).not.toHaveClass(/disabled/)
  await boldButton.click()
  await expect(page.locator('#vue [contenteditable=true] strong')).toHaveText('remounted!')
  await expect(boldButton).toHaveClass(/active/)

  // Verify selection and undo work cleanly on the remounted instance.
  const remountState = await vueState(page)

  expect(remountState.selection).toEqual({
    anchor: { path: [0, 0], offset: 0 },
    focus: { path: [0, 0], offset: 10 },
  })
  expect(remountState.html).toBe('<p><strong>remounted!</strong></p>')

  await page.evaluate(() => (window as any).peerCompat.editors.vue.undo())
  await expect(page.locator('#vue [contenteditable=true] strong')).toHaveCount(0)
  await expect(editable).toHaveText('remounted!')

  await page.evaluate(() => (window as any).peerCompat.unmountVueOnly())
  expect(errors).toEqual([])
})

test('Vue manual editor.destroy() before or during unmount is idempotent and emits onDestroyed once', async ({
  page,
}) => {
  const errors: string[] = []

  page.on('pageerror', error => errors.push(error.message))

  // Case A: Manual destroy before unmount.
  await page.evaluate(() => (window as any).peerCompat.mountVue())
  await expect(page.locator('#vue [contenteditable=true]')).toHaveText('initial')
  await page.evaluate(() => {
    const api = (window as any).peerCompat

    api.editors.vue.destroy()
    api.unmountVueOnly()
  })
  expect(await vueState(page)).toMatchObject({
    isDestroyed: true,
    hasToolbar: false,
    destroyed: [{ isDestroyed: true, sameInstance: true }],
  })

  // Case B: Parent calls editor.destroy() in onBeforeUnmount (runs before child onBeforeUnmount).
  await page.evaluate(() =>
    (window as any).peerCompat.mountVue({ manualDestroyIn: 'beforeUnmount' })
  )
  await expect(page.locator('#vue [contenteditable=true]')).toHaveText('initial')
  await page.evaluate(() => (window as any).peerCompat.unmountVueOnly())
  expect(await vueState(page)).toMatchObject({
    isDestroyed: true,
    hasToolbar: false,
    destroyed: [{ isDestroyed: true, sameInstance: true }],
    manualDestroyCalls: [{ hook: 'beforeUnmount', alreadyDestroyed: false }],
  })

  // Case C: Parent calls editor.destroy() in later onUnmounted hook (no-op, already destroyed).
  await page.evaluate(() => (window as any).peerCompat.mountVue({ manualDestroyIn: 'unmounted' }))
  await expect(page.locator('#vue [contenteditable=true]')).toHaveText('initial')
  await page.evaluate(() => (window as any).peerCompat.unmountVueOnly())
  expect(await vueState(page)).toMatchObject({
    isDestroyed: true,
    hasToolbar: false,
    destroyed: [{ isDestroyed: true, sameInstance: true }],
    manualDestroyCalls: [{ hook: 'unmounted', alreadyDestroyed: true }],
  })

  expect(errors).toEqual([])
})

test('Vue standalone Toolbar destroys on unmount without stale callbacks and remounts cleanly while editor stays alive', async ({
  page,
}) => {
  const errors: string[] = []

  page.on('pageerror', error => errors.push(error.message))

  await page.evaluate(() => (window as any).peerCompat.mountVue({ showToolbar: false }))
  const editable = page.locator('#vue [contenteditable=true]')

  await expect(editable).toHaveText('initial')
  await expect(page.locator('#vue .w-e-toolbar')).toHaveCount(0)

  // Mount standalone Toolbar in its own container bound to the live editor.
  const firstMount = await page.evaluate(async () => {
    const api = (window as any).peerCompat
    const host = document.createElement('div')

    host.id = 'vue-standalone-toolbar'
    document.body.appendChild(host)

    const editor = api.editors.vue
    const handle = api.mountStandaloneVueToolbar('#vue-standalone-toolbar', editor)

    await new Promise(resolve => setTimeout(resolve, 0))
    ;(window as any).__standaloneToolbarHandle = handle
    return { hasToolbar: api.getToolbar(editor) != null }
  })

  expect(firstMount.hasToolbar).toBe(true)
  await expect(page.locator('#vue-standalone-toolbar .w-e-toolbar')).toHaveCount(1)

  // Spy on old toolbar menu callbacks, unmount standalone Toolbar, and mutate the live editor.
  const afterUnmount = await page.evaluate(async () => {
    const api = (window as any).peerCompat
    const editor = api.editors.vue
    const oldToolbar = api.getToolbar(editor)
    const listenersBeforeUnmount = api.vueState().listenerTypes
    let staleMenuChecks = 0

    ;(window as any).__oldToolbar = oldToolbar
    const boldMenu = oldToolbar.menus?.bold

    if (boldMenu) {
      const origIsActive = boldMenu.isActive.bind(boldMenu)

      boldMenu.isActive = (...args: any[]) => {
        staleMenuChecks += 1
        return origIsActive(...args)
      }
    }

    // Unmount standalone Toolbar while keeping editor alive.
    ;(window as any).__standaloneToolbarHandle.unmount()

    const listenersAfterUnmount = api.vueState().listenerTypes
    const stateRightAfterUnmount = {
      editorDestroyed: editor.isDestroyed,
      hasToolbar: api.getToolbar(editor) != null,
      hasMarker: Boolean(
        document.querySelector('#vue-standalone-toolbar [data-w-e-toolbar]')
      ),
      changeListenersDelta:
        (listenersBeforeUnmount.change ?? 0) - (listenersAfterUnmount.change ?? 0),
      fullScreenListenersDelta:
        (listenersBeforeUnmount.fullscreen ?? 0) - (listenersAfterUnmount.fullscreen ?? 0),
      unFullScreenListenersDelta:
        (listenersBeforeUnmount.unFullScreen ?? 0) - (listenersAfterUnmount.unFullScreen ?? 0),
    }

    // Mutate editor & emit toolbar-relevant events; old toolbar callbacks must not fire.
    editor.focus(true)
    editor.insertText(' alive')
    editor.emit('change')
    editor.emit('fullscreen')
    editor.emit('unFullScreen')
    await new Promise(resolve => setTimeout(resolve, 250))

    return {
      ...stateRightAfterUnmount,
      staleMenuChecks,
      html: editor.getHtml(),
    }
  })

  expect(afterUnmount).toEqual({
    editorDestroyed: false,
    hasToolbar: false,
    hasMarker: false,
    changeListenersDelta: 1,
    fullScreenListenersDelta: 1,
    unFullScreenListenersDelta: 1,
    staleMenuChecks: 0,
    html: '<p>initial alive</p>',
  })
  await expect(page.locator('#vue-standalone-toolbar .w-e-toolbar')).toHaveCount(0)

  // Remount standalone Toolbar into the same container and verify it renders and works.
  const remounted = await page.evaluate(async () => {
    const api = (window as any).peerCompat
    const editor = api.editors.vue
    const handle = api.mountStandaloneVueToolbar('#vue-standalone-toolbar', editor)

    await new Promise(resolve => setTimeout(resolve, 0))
    ;(window as any).__standaloneToolbarHandle = handle
    const newToolbar = api.getToolbar(editor)

    return {
      hasToolbar: newToolbar != null,
      isNewInstance: newToolbar !== (window as any).__oldToolbar,
    }
  })

  expect(remounted).toEqual({ hasToolbar: true, isNewInstance: true })
  await expect(page.locator('#vue-standalone-toolbar .w-e-toolbar')).toHaveCount(1)

  const boldButton = page.locator(
    '#vue-standalone-toolbar .w-e-toolbar button[data-menu-key="bold"]'
  )

  await expect(boldButton).toHaveCount(1)
  await page.evaluate(() => {
    const editor = (window as any).peerCompat.editors.vue

    editor.focus()
    editor.select({
      anchor: { path: [0, 0], offset: 0 },
      focus: { path: [0, 0], offset: 7 },
    })
  })
  await expect(boldButton).not.toHaveClass(/disabled/)
  await boldButton.click()
  await expect(page.locator('#vue [contenteditable=true] strong')).toHaveText('initial')
  await expect(boldButton).toHaveClass(/active/)

  // Switching :editor prop to null cleans up toolbar, and restoring it recreates toolbar.
  await page.evaluate(async () => {
    await (window as any).__standaloneToolbarHandle.setEditor(null)
  })
  await expect(page.locator('#vue-standalone-toolbar .w-e-toolbar')).toHaveCount(0)
  expect(await vueState(page)).toMatchObject({ isDestroyed: false, hasToolbar: false })

  await page.evaluate(async () => {
    const api = (window as any).peerCompat

    await (window as any).__standaloneToolbarHandle.setEditor(api.editors.vue)
  })
  await expect(page.locator('#vue-standalone-toolbar .w-e-toolbar')).toHaveCount(1)

  await page.evaluate(() => {
    ;(window as any).__standaloneToolbarHandle.unmount()
    ;(window as any).peerCompat.unmountVueOnly()
    document.querySelector('#vue-standalone-toolbar')?.remove()
  })
  expect(errors).toEqual([])
})

test('Vue auto-destroys editor if unmounted before async onCreated fires', async ({ page }) => {
  const errors: string[] = []

  page.on('pageerror', error => errors.push(error.message))
  await page.evaluate(() => (window as any).peerCompat.mountVue({ deferCreated: true }))
  await page.evaluate(async () => {
    const api = (window as any).peerCompat

    api.unmountVueOnly()
    api.releaseVueCreated()
    await Promise.resolve()
  })
  expect(await vueState(page)).toMatchObject({
    isDestroyed: true,
    hasToolbar: false,
    created: [],
    destroyed: [{ isDestroyed: true, sameInstance: true }],
  })
  expect(errors).toEqual([])
})

for (const mode of ['inline', 'class']) {
  test(`${mode} editing, history and saved HTML remain compatible`, async ({ page }) => {
    const result = await page.evaluate(styleMode => {
      const host = document.createElement('div')

      document.body.appendChild(host)
      const editor = (window as any).peerCompat.createEditor({
        selector: host,
        html: '<p><strong>bold</strong> text</p><table><tbody><tr><td>cell</td></tr></tbody></table><p>end</p>',
        config: { textStyleMode: styleMode },
      })
      const before = editor.getHtml()

      // Imported table defaults normalize CSS colors and measured widths on save.
      // Compare canonical saved Slate, while also preserving the first HTML output.
      editor.setHtml(before)
      const content = JSON.stringify(editor.children)

      editor.setHtml(before)
      const after = editor.getHtml()
      const restored = JSON.stringify(editor.children)

      editor.select({ anchor: { path: [0, 1], offset: 5 }, focus: { path: [0, 1], offset: 5 } })
      editor.insertText('added')
      const edited = editor.getText()

      editor.undo()
      const undone = editor.getText()

      editor.redo()
      const redone = editor.getText()

      editor.destroy()
      return { before, after, content, restored, edited, undone, redone }
    }, mode)

    expect(result.after).toBe(result.before)
    expect(result.restored).toBe(result.content)
    expect(result.edited).toContain('added')
    expect(result.undone).not.toContain('added')
    expect(result.redone).toBe(result.edited)
  })
}

for (const status of [200, 500]) {
  test(`real upload handles HTTP ${status} with existing config and callbacks`, async ({
    page,
  }) => {
    const requests: string[] = []

    await page.route('**/__upload*', route => {
      requests.push(route.request().postDataBuffer()!.toString())
      expect(route.request().headers()['x-token']).toBe('123')
      return route.fulfill({ status, json: { errno: status === 200 ? 0 : 1 } })
    })
    const result = await page.evaluate(async () => {
      const success: string[] = []
      const failed: string[] = []
      const uploader = (window as any).peerCompat.createUploader({
        server: '/__upload',
        fieldName: 'image',
        meta: { folder: 'test' },
        headers: () => ({ 'x-token': 123 }),
        xhrConfig: { shouldRetry: () => false },
        onSuccess: (file: any) => success.push(file.name),
        onError: (file: any) => failed.push(file.name),
      })

      try {
        const data = new File(['contents'], 'file.png', { type: 'image/png' })

        uploader.addFiles([{ data, name: data.name, size: data.size, type: data.type }])
        await uploader.upload()
        return { success, failed }
      } finally {
        if (uploader.destroy) {
          uploader.destroy()
        } else {
          uploader.close()
        }
      }
    })

    expect(result.success).toEqual(status === 200 ? ['file.png'] : [])
    expect(result.failed).toEqual(status === 200 ? [] : ['file.png'])
    expect(requests.length).toBeGreaterThan(0)
    expect(requests[0]).toContain('name="image"; filename="file.png"')
    expect(requests[0]).toContain('name="folder"')
  })
}
