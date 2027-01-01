import '../../../packages/editor/dist/css/style.css'

import {
  Boot,
  createEditor,
  DomEditor,
  type IDomEditor,
  type SlateDescendant,
} from '@wangeditor-next/editor'
import { Editor as ReactEditor, Toolbar as ReactToolbar } from '@wangeditor-next/editor-for-react'
import { Editor as VueEditor, Toolbar as VueToolbar } from '@wangeditor-next/editor-for-vue'
import { mount } from 'peer-react-mount'
import React from 'react'
import {
  createApp,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUnmounted,
  shallowRef,
} from 'vue'

import { createUploader } from '../../../packages/core/src/upload'

const api: any = { createEditor, createUploader, editors: {}, changes: { react: 0, vue: 0 } }

api.mountReact = (value?: string) => {
  const editorProps: any = {
    defaultHtml: '<p>initial</p>',
    onCreated: (editor: any) => {
      api.editors.react = editor
    },
    onChange: () => {
      api.changes.react += 1
    },
    value,
  }
  const render = () =>
    React.createElement(
      React.Fragment,
      null,
      React.createElement(ReactEditor, editorProps),
      React.createElement(ReactToolbar, { editor: api.editors.react })
    )
  const root = mount(render(), document.querySelector('#react')!)

  api.updateReact = (next: string | undefined) => {
    editorProps.value = next
    root.render(render())
  }
  api.unmountReact = () => {
    root.unmount()
    api.editors.react.destroy()
  }
}
interface VueMountOptions {
  model?: string
  defaultHtml?: string
  defaultContent?: SlateDescendant[]
  mountedModels?: string[]
  deferCreated?: boolean
  writeback?: boolean
  showToolbar?: boolean
  manualDestroyIn?: 'beforeUnmount' | 'unmounted'
}

const activeSelectionChangeListeners = new Set<EventListenerOrEventListenerObject>()
const origAddEventListener = document.addEventListener.bind(document)
const origRemoveEventListener = document.removeEventListener.bind(document)

document.addEventListener = ((
  type: string,
  listener: EventListenerOrEventListenerObject | null,
  options?: boolean | AddEventListenerOptions
) => {
  if (type === 'selectionchange' && listener != null) {
    activeSelectionChangeListeners.add(listener)
  }
  return origAddEventListener(type, listener as any, options)
}) as typeof document.addEventListener

document.removeEventListener = ((
  type: string,
  listener: EventListenerOrEventListenerObject | null,
  options?: boolean | EventListenerOptions
) => {
  if (type === 'selectionchange' && listener != null) {
    activeSelectionChangeListeners.delete(listener)
  }
  return origRemoveEventListener(type, listener as any, options)
}) as typeof document.removeEventListener

api.getSelectionChangeListenerCount = () => activeSelectionChangeListeners.size
api.getToolbar = (editor: IDomEditor | null | undefined) =>
  editor ? DomEditor.getToolbar(editor) : null

api.mountVue = ({
  model = '<p>initial</p>',
  defaultHtml,
  defaultContent,
  mountedModels = [],
  deferCreated = false,
  writeback = true,
  showToolbar = true,
  manualDestroyIn,
}: VueMountOptions = {}) => {
  const editor = shallowRef<IDomEditor | null>(null)
  const toolbarEditor = shallowRef<IDomEditor | null>(null)
  const toolbarVisible = shallowRef(showToolbar)
  const value = shallowRef(model)
  const created: string[] = []
  const destroyed: { isDestroyed: boolean; sameInstance: boolean }[] = []
  const manualDestroyCalls: { hook: string; alreadyDestroyed: boolean }[] = []
  const updates: string[] = []
  const changes: string[] = []
  const mountedUpdates: { model: string; created: boolean }[] = []
  const trackedListeners = new Map<string, Set<Function>>()
  let capturedEditor: IDomEditor | null = null
  let releaseCreated: (() => void) | undefined

  const trackListenerCount = () => {
    let total = 0

    trackedListeners.forEach(set => {
      total += set.size
    })
    return total
  }

  const app = createApp({
    setup() {
      onMounted(async () => {
        for (const html of mountedModels) {
          value.value = html
          await nextTick()
          mountedUpdates.push({ model: value.value, created: editor.value !== null })
        }
        releaseCreated?.()
      })

      if (manualDestroyIn === 'beforeUnmount') {
        onBeforeUnmount(() => {
          const instance = capturedEditor ?? editor.value

          if (instance) {
            manualDestroyCalls.push({
              hook: 'beforeUnmount',
              alreadyDestroyed: instance.isDestroyed,
            })
            instance.destroy()
          }
        })
      }

      if (manualDestroyIn === 'unmounted') {
        onUnmounted(() => {
          const instance = capturedEditor ?? editor.value

          if (instance) {
            manualDestroyCalls.push({
              hook: 'unmounted',
              alreadyDestroyed: instance.isDestroyed,
            })
            instance.destroy()
          }
        })
      }

      return () =>
        h('div', [
          h(VueEditor, {
            defaultHtml,
            defaultContent,
            defaultConfig: { autoFocus: false },
            modelValue: value.value,
            onOnCreated: (instance: IDomEditor) => {
              editor.value = instance
              toolbarEditor.value = instance
              api.editors.vue = instance
              created.push(instance.getHtml())
            },
            onOnDestroyed: (instance: IDomEditor) => {
              destroyed.push({
                isDestroyed: instance.isDestroyed,
                sameInstance: instance === (capturedEditor ?? editor.value),
              })
            },
            onOnChange: (instance: IDomEditor) => changes.push(instance.getHtml()),
            'onUpdate:modelValue': (html: string) => {
              if (writeback) {
                value.value = html
              }
              updates.push(html)
              api.changes.vue += 1
            },
          }),
          toolbarVisible.value ? h(VueToolbar, { editor: toolbarEditor.value }) : null,
        ])
    },
  })

  const { plugins } = Boot

  Boot.plugins = [...plugins]
  Boot.registerPlugin(instance => {
    capturedEditor = instance
    api.editors.vue = instance
    const { on, off, emit } = instance

    instance.on = (type, listener) => {
      if (!trackedListeners.has(type)) {
        trackedListeners.set(type, new Set())
      }
      trackedListeners.get(type)!.add(listener)
      return on(type, listener)
    }
    instance.off = (type, listener) => {
      trackedListeners.get(type)?.delete(listener)
      return off(type, listener)
    }
    instance.emit = (type, ...args) => {
      if (deferCreated && type === 'created') {
        releaseCreated = () => emit(type, ...args)
        return
      }
      emit(type, ...args)
      if (type === 'destroyed') {
        trackedListeners.clear()
      }
    }
    return instance
  })

  try {
    app.mount('#vue')
  } finally {
    Boot.plugins = plugins
  }
  api.vueState = () => ({
    model: value.value,
    html: capturedEditor && !capturedEditor.isDestroyed ? capturedEditor.getHtml() : undefined,
    isDestroyed: capturedEditor?.isDestroyed ?? false,
    hasToolbar: capturedEditor ? DomEditor.getToolbar(capturedEditor) != null : false,
    listenerCount: trackListenerCount(),
    listenerTypes: Object.fromEntries(
      Array.from(trackedListeners.entries()).map(([k, v]) => [k, v.size])
    ),
    selection: capturedEditor?.selection ?? null,
    created,
    destroyed,
    manualDestroyCalls,
    updates,
    changes,
    mountedUpdates,
  })
  api.updateVue = async (html: string) => {
    value.value = html
    await nextTick()
  }
  api.setVueToolbarVisible = async (visible: boolean) => {
    toolbarVisible.value = visible
    await nextTick()
  }
  api.setVueToolbarEditor = async (nextEditor: IDomEditor | null) => {
    toolbarEditor.value = nextEditor
    await nextTick()
  }
  api.releaseVueCreated = () => {
    releaseCreated?.()
  }
  api.unmountVueOnly = () => {
    app.unmount()
  }
  api.unmountVue = () => {
    app.unmount()
    ;(capturedEditor ?? editor.value)?.destroy()
  }
}

api.mountStandaloneVueToolbar = (containerSelector: string, targetEditor: IDomEditor | null) => {
  const editorRef = shallowRef<IDomEditor | null>(targetEditor)
  const app = createApp({
    setup() {
      return () => h(VueToolbar, { editor: editorRef.value })
    },
  })

  app.mount(containerSelector)
  return {
    setEditor: async (nextEditor: IDomEditor | null) => {
      editorRef.value = nextEditor
      await nextTick()
    },
    unmount: () => {
      app.unmount()
    },
  }
}
;(window as any).peerCompat = api
