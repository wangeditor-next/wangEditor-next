<script lang="ts">
import { createToolbar, DomEditor, IDomEditor, IToolbarConfig } from '@wangeditor-next/editor'
import type {
  ComponentOptionsMixin,
  ComputedOptions,
  DefineComponent,
  MethodOptions,
  Ref,
} from 'vue'
import { defineComponent, h, onBeforeUnmount, onMounted, PropType, ref, watch } from 'vue'

const componentProps = {
  // editor 实例
  editor: {
    type: Object as PropType<IDomEditor>,
    default: undefined,
  },
  /** 编辑器模式 */
  mode: {
    type: String,
    default: 'default',
  },
  /** 编辑器默认配置 */
  defaultConfig: {
    type: Object as PropType<Partial<IToolbarConfig>>,
    default: () => ({}),
  },
}

export default defineComponent({
  render() {
    return h('div', { ref: 'selector' })
  },
  props: componentProps,
  setup(props) {
    // toolbar 容器
    const selector = ref<HTMLElement | null>(null)
    let toolbar: ReturnType<typeof createToolbar> | null = null
    let boundEditor: IDomEditor | null = null

    const destroyToolbar = () => {
      const currentToolbar = toolbar

      toolbar = null
      boundEditor = null
      currentToolbar?.destroy()
    }

    /**
     * 初始化 toolbar
     */
    const create = (editor: IDomEditor) => {
      if (!selector.value || editor.isDestroyed) {
        return
      }
      if (DomEditor.getToolbar(editor)) {
        return
      } // 不重复创建

      toolbar = createToolbar({
        editor,
        selector: selector.value as Element,
        mode: props.mode,
        config: props.defaultConfig,
      })
      boundEditor = editor
    }

    const syncToolbar = (editor: IDomEditor | undefined) => {
      if (boundEditor !== (editor ?? null)) {
        destroyToolbar()
      }
      if (editor == null) {
        return
      }
      create(editor) // 初始化 toolbar
    }

    onMounted(() => {
      syncToolbar(props.editor)
    })

    watch(
      () => props.editor,
      editor => {
        syncToolbar(editor)
      }
    )

    onBeforeUnmount(() => {
      destroyToolbar()
    })

    return {
      selector,
    }
  },
}) as DefineComponent<
  typeof componentProps,
  { selector: Ref<HTMLElement | null> },
  {},
  ComputedOptions,
  MethodOptions,
  ComponentOptionsMixin,
  ComponentOptionsMixin
>
</script>
