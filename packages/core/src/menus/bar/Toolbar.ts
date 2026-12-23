/**
 * @description classic toolbar
 * @author wangfupeng
 */

import clonedeep from 'lodash.clonedeep'
import debounce from 'lodash.debounce'

import {
  EditorEvents,
  IInsertKeysConfig,
  IToolbarConfig,
  IToolbarMenuItemConf,
  IToolbarMenuKey,
} from '../../config/interface'
import { IDomEditor } from '../../editor/interface'
import { i18nListenLanguage } from '../../i18n'
import $, { Dom7Array, DOMElement } from '../../utils/dom'
import { promiseResolveThen } from '../../utils/util'
import {
  BAR_ITEM_TO_EDITOR,
  BAR_ITEM_TO_TOOLBAR,
  EDITOR_TO_TOOLBAR,
  TOOLBAR_TO_EDITOR,
} from '../../utils/weak-maps'
import GroupButton from '../bar-item/GroupButton'
import { createBarItem, createBarItemGroup, IBarItem } from '../bar-item/index'
import { gen$barItemDivider } from '../helpers/helpers'
import {
  IButtonMenu, IDropPanelMenu, IMenuGroup, IModalMenu, ISelectMenu,
} from '../interface'
import { MENU_ITEM_FACTORIES } from '../register'

type MenuType = IButtonMenu | ISelectMenu | IDropPanelMenu | IModalMenu
type IToolbarSingleMenuOverride = Pick<IToolbarMenuItemConf, 'title' | 'iconSvg'>

class Toolbar {
  $box: Dom7Array

  private readonly $toolbar: Dom7Array = $('<div class="w-e-bar w-e-bar-show w-e-toolbar"></div>')

  private menus: { [key: string]: MenuType } = {}

  private toolbarItems: IBarItem[] = []

  private config: Partial<IToolbarConfig> = {}

  private lngListen: () => void = () => {}

  private destroyed = false

  private clearCreateGuard?: () => void

  private listenersBound = false

  constructor(
    boxSelector: string | DOMElement,
    config: Partial<IToolbarConfig>,
    clearCreateGuard?: () => void,
  ) {
    this.config = config
    this.clearCreateGuard = clearCreateGuard

    // @ts-ignore 初始化 DOM
    const $box = $(boxSelector)

    if ($box.length === 0) {
      throw new Error(`Cannot find toolbar DOM by selector '${boxSelector}'`)
    }
    this.$box = $box
    const $toolbar = this.$toolbar
    // @ts-ignore

    $toolbar.on('mousedown', e => e.preventDefault(), { passive: false }) // 防止点击失焦
    $box.append($toolbar)

    // 异步，否则拿不到 editor 实例
    promiseResolveThen(() => {
      const editor = this.getActiveEditor()

      if (editor == null) { return }

      // 首次初始化
      this.initToolbar()

      // 用户回调可能在初始化期间销毁 toolbar，绑定监听前必须重新检查
      if (this.getActiveEditor() == null) { return }

      // 监听语言变更
      this.lngListen = i18nListenLanguage(() => this.initToolbar())

      const activeEditor = this.getActiveEditor()

      if (activeEditor == null) {
        this.lngListen?.()
        this.lngListen = () => {}
        return
      }

      // 监听 editor onchange
      activeEditor.on(EditorEvents.CHANGE, this.changeToolbarState)
      activeEditor.on(EditorEvents.FULLSCREEN, this.syncToolbarState)
      activeEditor.on(EditorEvents.UNFULLSCREEN, this.syncToolbarState)
      this.listenersBound = true
    })
  }

  getMenus() {
    return this.menus
  }

  getConfig() {
    return this.config
  }

  // 初始化工具栏
  private initToolbar() {
    if (this.destroyed) { return }

    // 清空menu缓存
    this.menus = {}
    // 清空elem
    const $toolbar = this.$toolbar

    $toolbar?.empty()

    // 注册 items
    this.registerItems()

    if (this.destroyed) { return }

    // 创建完，先模拟一次 onchange
    this.changeToolbarState()
  }

  // 注册 toolbarItems
  private registerItems() {
    let prevKey = ''
    const $toolbar = this.$toolbar
    const { toolbarKeys = [], insertKeys = { index: 0, keys: [] }, excludeKeys = [] } = this.config // 格式如 ['a', '|', 'b', 'c', '|', 'd']

    // 新插入菜单
    const toolbarKeysWithInsertedKeys = clonedeep(toolbarKeys)

    let insertKeysArr: IInsertKeysConfig[] = []

    if (!Array.isArray(insertKeys)) { /** 兼容旧版本，旧版本 insertKeys 是个对象 */
      insertKeysArr = [insertKeys as IInsertKeysConfig]
    } else {
      insertKeysArr = insertKeys
    }

    let cumulativeOffset = 0

    insertKeysArr.forEach(menu => {
      if (this.destroyed) { return }

      const adjustedIndex = menu.index + cumulativeOffset

      if (menu.replaceFn && toolbarKeysWithInsertedKeys[adjustedIndex]) {
        const callbackKeys: IToolbarMenuKey = menu.replaceFn(toolbarKeysWithInsertedKeys[adjustedIndex])

        if (this.destroyed) { return }

        if (!callbackKeys) {
          throw new Error('This function needs to return the menu configuration: IToolbarMenuKey')
        }
        toolbarKeysWithInsertedKeys[adjustedIndex] = callbackKeys
      }

      if (menu.keys.length > 0) {
        if (typeof menu.keys === 'string') { /** 之前的兼容逻辑 */
          menu.keys = [menu.keys]
        }

        menu.keys.forEach((k, i) => {
          toolbarKeysWithInsertedKeys.splice(adjustedIndex + i, 0, k)
        })
        cumulativeOffset += menu.keys.length
      }
    })

    // 排除某些菜单
    const filteredKeys = toolbarKeysWithInsertedKeys.filter(key => {
      const keyToCheck = typeof key === 'string' ? key : key.key

      return !excludeKeys.includes(keyToCheck)
    })
    const filteredKeysLength = filteredKeys.length

    // 开始注册菜单
    filteredKeys.forEach((key, index) => {
      if (this.destroyed) { return }

      if (key === '|') {
        // 第一个就是 `|` ，忽略
        if (index === 0) { return }

        // 最后一个是 `|` ，忽略
        if (index + 1 === filteredKeysLength) { return }

        // 多个紧挨着的 `|` ，只显示一个
        if (prevKey === '|') { return }

        // 分割线
        const $divider = gen$barItemDivider()

        $toolbar.append($divider)
        prevKey = key
        return
      }

      // 正常菜单
      if (typeof key === 'string') {
        this.registerSingleItem(key, this)
        prevKey = key
        return
      }

      if (this.isMenuGroup(key)) {
        // 菜单组
        this.registerGroup(key)
        prevKey = 'group'
        return
      }

      // 单菜单配置对象（例如 { key: 'fontSize', title: '文字大小' }）
      this.registerSingleMenuByConf(key)
      prevKey = key.key
    })
  }

  private isMenuGroup(menu: IToolbarMenuKey): menu is IMenuGroup {
    return typeof menu !== 'string' && Array.isArray((menu as IMenuGroup).menuKeys)
  }

  private registerSingleMenuByConf(menuConf: IToolbarMenuItemConf) {
    const { key, title, iconSvg } = menuConf

    this.registerSingleItem(key, this, { title, iconSvg })
  }

  // 注册菜单组
  private registerGroup(menu: IMenuGroup) {
    if (this.destroyed) { return }

    const $toolbar = this.$toolbar
    const group = createBarItemGroup(menu)

    if (this.destroyed) { return }

    const { menuKeys = [] } = menu
    const { excludeKeys = [] } = this.config

    // 注册子菜单
    menuKeys.forEach(key => {
      if (this.destroyed || excludeKeys.includes(key)) { return }
      this.registerSingleItem(
        key,
        group, // 将子菜单，添加到 group
      )
    })

    if (this.destroyed) { return }

    // 添加到 DOM
    $toolbar.append(group.$elem)
  }

  // 注册单个 toolbarItem
  private registerSingleItem(
    key: string,
    container: GroupButton | Toolbar,
    toolbarOverride: IToolbarSingleMenuOverride = {},
  ) {
    if (this.destroyed) { return }

    const editor = this.getEditorInstance()
    const inGroup = container instanceof GroupButton // 要添加到 groupButton

    // 尝试从缓存中获取
    const { menus } = this
    let menu = menus[key]

    if (menu == null) {
      // 缓存中没有，则创建
      const factory = MENU_ITEM_FACTORIES[key]

      if (factory == null) {
        throw new Error(`Not found menu item factory by key '${key}'`)
      }
      if (typeof factory !== 'function') {
        throw new Error(`Menu item factory (key='${key}') is not a function`)
      }

      // 创建 toolbarItem 并记录缓存
      const createdMenu = factory()

      if (this.destroyed) { return }
      menu = createdMenu
      menus[key] = menu
    } else {
      console.warn(`Duplicated toolbar menu key '${key}'\n重复注册了菜单栏 menu '${key}'`)
    }

    // 替换 icon svg
    const menuConf = editor.getMenuConfig(key)

    if (this.destroyed) { return }

    const menuConfIconSvg = menuConf?.iconSvg

    if (this.destroyed) { return }

    if (menuConfIconSvg !== undefined) {
      menu.iconSvg = menuConfIconSvg
      if (this.destroyed) { return }
    }

    const overrideIconSvg = toolbarOverride.iconSvg

    if (this.destroyed) { return }

    if (overrideIconSvg !== undefined) {
      menu.iconSvg = overrideIconSvg
      if (this.destroyed) { return }
    }

    const overrideTitle = toolbarOverride.title

    if (this.destroyed) { return }

    if (overrideTitle !== undefined) {
      (menu as unknown as { title?: string }).title = overrideTitle
      if (this.destroyed) { return }
    }

    const toolbarItem = createBarItem(key, menu, inGroup)

    if (this.destroyed) { return }

    this.toolbarItems.push(toolbarItem)

    // 保存 toolbarItem 和 editor 的关系
    BAR_ITEM_TO_EDITOR.set(toolbarItem, editor)
    BAR_ITEM_TO_TOOLBAR.set(toolbarItem, this)

    // 添加 DOM
    if (inGroup) {
      // barItem 是 groupButton
      const group = container as GroupButton

      group.appendBarItem(toolbarItem)
    } else {
      // barItem 添加到 toolbar
      const toolbar = container as Toolbar

      toolbar.$toolbar.append(toolbarItem.$elem)
    }
  }

  private getActiveEditor(): IDomEditor | null {
    if (this.destroyed) { return null }

    const editor = TOOLBAR_TO_EDITOR.get(this)

    if (editor == null || editor.isDestroyed) { return null }
    return editor
  }

  private getEditorInstance(): IDomEditor {
    const editor = TOOLBAR_TO_EDITOR.get(this)

    if (editor == null) { throw new Error('Can not get editor instance') }
    return editor
  }

  private syncToolbarState = () => {
    for (const toolbarItem of this.toolbarItems) {
      if (this.destroyed) { break }

      toolbarItem.changeMenuState()
    }
  }

  /**
   * editor onChange 时触发（涉及 DOM 操作，加防抖）
   */
  changeToolbarState = debounce(() => {
    this.syncToolbarState()
  }, 200)

  /**
   * 销毁 toolbar
   */
  destroy() {
    if (this.destroyed) { return }
    this.destroyed = true

    this.changeToolbarState.cancel()

    // 解除 editor 监听，并清理双向实例映射
    const editor = TOOLBAR_TO_EDITOR.get(this)

    if (editor != null) {
      if (this.listenersBound) {
        editor.off(EditorEvents.CHANGE, this.changeToolbarState)
        editor.off(EditorEvents.FULLSCREEN, this.syncToolbarState)
        editor.off(EditorEvents.UNFULLSCREEN, this.syncToolbarState)
        this.listenersBound = false
      }

      if (EDITOR_TO_TOOLBAR.get(editor) === this) {
        EDITOR_TO_TOOLBAR.delete(editor)
      }
    }
    TOOLBAR_TO_EDITOR.delete(this)

    // 清理容器防重复创建标记及其 destroyed 监听
    const clearCreateGuard = this.clearCreateGuard

    this.clearCreateGuard = undefined
    clearCreateGuard?.()

    // 销毁 DOM
    this.$toolbar.remove()

    // 销毁语言监听
    this.lngListen?.()

    // 清空属性
    this.menus = {}
    this.toolbarItems.forEach(toolbarItem => {
      if (BAR_ITEM_TO_TOOLBAR.get(toolbarItem) !== this) { return }

      BAR_ITEM_TO_TOOLBAR.delete(toolbarItem)
      BAR_ITEM_TO_EDITOR.delete(toolbarItem)
    })
    this.toolbarItems = []
  }
}

export default Toolbar
