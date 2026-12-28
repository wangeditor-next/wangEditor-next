/**
 * @description config interface
 * @author wangfupeng
 */

import type {
  Descendant, Node, NodeEntry, Range,
} from 'slate'

import type { IDomEditor } from '../editor/interface'
import type { IMenuGroup } from '../menus/interface'
import type { IUploadConfig } from '../upload/interface'
import type { DOMElement } from '../utils/dom'

type EmptyText = { text: '' }

type ImageElement = {
  type: 'image'
  src: string
  alt?: string
  href?: string
  width?: string
  height?: string
  loading?: 'lazy' | 'eager'
  style?: { width?: string; height?: string }
  children: EmptyText[]
}

type VideoAttributes = {
  autoplay?: boolean
  loop?: boolean
  muted?: boolean
  playsInline?: boolean
  preload?: 'none' | 'metadata' | 'auto'
  controlsList?: string
  disablePictureInPicture?: boolean
}

type VideoElement = VideoAttributes & {
  type: 'video'
  key?: string
  src: string
  poster?: string
  align?: 'left' | 'center' | 'right'
  width?: string
  height?: string
  style?: { width?: string; height?: string }
  children: EmptyText[]
}

interface IHoverbarConf {
  // key 即 element type
  [key: string]: {
    match?: (editor: IDomEditor, n: Node) => boolean // 自定义匹配函数，优先级高于“key 即 element type”
    menuKeys: string[]
  }
}

export type AlertType = 'success' | 'info' | 'warning' | 'error'
export type TextStyleMode = 'inline' | 'class'
export type ClassStylePolicy = 'preserve-data' | 'fallback-inline' | 'strict'
export type TableWidthExportMode = 'adaptive' | 'explicit'
export type StyleClassTokenType =
  | 'color'
  | 'bgColor'
  | 'fontSize'
  | 'fontFamily'
  | 'textAlign'
  | 'lineHeight'
  | 'indent'

export interface IClassStyleUnsupportedPayload {
  type: string
  value: string
  scene: 'render' | 'toHtml'
  fallback: 'preserve-data' | 'inline' | 'throw'
  message: string
}

/**
 * EditorEvents 包含所有编辑器的生命周期事件。
 *
 * @property {string} CREATED - 编辑器创建后触发，用于初始化操作。
 * @property {string} DESTROYED - 编辑器销毁时触发，用于清理操作。
 * @property {string} CHANGE - 编辑器内容发生变化时触发，通常用于监听输入或变动。
 * @property {string} SCROLL - 编辑器滚动时触发，用于同步滚动状态或执行相关操作。
 * @property {string} FULLSCREEN - 编辑器进入全屏时触发，通常用于调整布局或容器尺寸。
 * @property {string} UNFULLSCREEN - 编辑器退出全屏时触发，恢复原始布局状态。
 * @property {string} MODALORPANELSHOW - 弹窗或面板显示时触发，用于执行相关操作。
 * @property {string} MODALORPANELHIDE - 弹窗或面板隐藏时触发，用于执行相关操作。
 */
export const EditorEvents = {
  CREATED: 'created',
  DESTROYED: 'destroyed',
  CHANGE: 'change',
  SCROLL: 'scroll',
  FULLSCREEN: 'fullscreen',
  UNFULLSCREEN: 'unFullScreen',
  MODALORPANELSHOW: 'modalOrPanelShow',
  MODALORPANELHIDE: 'modalOrPanelHide',
} as const

export type EditorEventType = typeof EditorEvents[keyof typeof EditorEvents]

export interface ISingleMenuConfig {
  [key: string]: any;
  iconSvg?: string;
}

interface IColorConfig {
  colors: string[];
}

interface IFontSizeItem {
  name: string;
  value: string;
}

interface IFontSizeConfig {
  fontSizeList: (string | IFontSizeItem)[];
}

interface IFontFamilyItem {
  name: string;
  value: string;
}

interface IFontFamilyConfig {
  fontFamilyList: (string | IFontFamilyItem)[];
}

interface ILineHeightConfig {
  lineHeightList: string[];
}

interface IImageMenuBaseConfig {
    checkImage?: (src: string, alt: string, url: string) => boolean | undefined | string;
    parseImageSrc?: (src: string) => string;
}

interface IInsertImageConfig extends IImageMenuBaseConfig {
    onInsertedImage?: (imageNode: ImageElement | null) => void;
    // 新插入图片（含上传图片）的 <img loading> 属性，不设置则不输出该属性
    loading?: 'lazy' | 'eager';
}

interface IEditImageConfig extends IImageMenuBaseConfig {
    onUpdatedImage?: (imageNode: ImageElement | null) => void;
}

export type ImageResizeUnit = 'px' | '%'
export type ImageResizeSource = 'modal' | 'preset' | 'drag'

export interface IImageResizeCheckPayload {
  width: string
  height: string
  rawWidth: string
  rawHeight: string
  source: ImageResizeSource
}

export interface IImageResizeOption {
  label: string
  value: string
}

export interface IImageResizeConfig {
  /** Resize unit for editor-owned image resize actions. Omit to preserve legacy behavior. */
  resizeUnit?: ImageResizeUnit
  /** Values for the built-in 30%/50%/100% preset buttons, in their existing order. */
  resizeOptions?: IImageResizeOption[]
  /** Validate normalized image dimensions before they are written to the document. */
  checkImageSize?: (payload: IImageResizeCheckPayload) => boolean | undefined | string
}

interface IEmotionConfig {
  emotions: string[];
}

interface IInsertTableConfig {
  minWidth: number;
  minRowHeight: number;
  tableHeader: {
    selected: boolean;
  };
  tableFullWidth: {
    selected: boolean;
  };
  widthExportMode: TableWidthExportMode;
}

interface IInsertTableColConfig {
  insertPosition: 'before' | 'after';
}

interface ILinkConfig {
  checkLink: (text:string, url:string)=> string | boolean | undefined
  parseLinkUrl: (url: string) => string
}

interface IInsertVideoConfig {
  onInsertedVideo: (videoNode: VideoElement) => NodeEntry | Range;
  checkVideo: (src:string, poster:string)=> string | boolean | undefined
  parseVideoSrc: (url: string) => string
  // 新插入视频（含上传视频）的 <video> 属性，如 autoplay muted controlslist，不设置则不输出
  attributes?: VideoAttributes
}

export type IUploadVideoConfig = IUploadConfig

export type IUploadImageConfig = IUploadConfig & {
  // base64 限制（单位 kb） - 小于 xxx 就插入 base64 格式
  base64LimitSize: number
  // 是否让每张上传的图片独占一行（默认 false，保持 inline 插入）
  insertAsBlock?: boolean
}

interface ICodeLangConfig {
  codeLangs: { text: string; value: string; selected?: boolean }[];
}

interface ICodeBlockConfig {
  showCopyButton?: boolean;
}

export interface IMenuConfig {
  bold: ISingleMenuConfig;
  underline: ISingleMenuConfig;
  wavyUnderline: ISingleMenuConfig;
  emphasisDot: ISingleMenuConfig;
  italic: ISingleMenuConfig;
  through: ISingleMenuConfig;
  code: ISingleMenuConfig;
  sub: ISingleMenuConfig;
  sup: ISingleMenuConfig;
  clearStyle: ISingleMenuConfig;
  color: IColorConfig;
  bgColor: IColorConfig;
  fontSize: IFontSizeConfig;
  fontFamily: IFontFamilyConfig;
  indent: ISingleMenuConfig;
  delIndent: ISingleMenuConfig;
  justifyLeft: ISingleMenuConfig;
  justifyRight: ISingleMenuConfig;
  justifyCenter: ISingleMenuConfig;
  justifyJustify: ISingleMenuConfig;
  lineHeight: ILineHeightConfig;
  insertImage: IInsertImageConfig;
  deleteImage: ISingleMenuConfig;
  editImage: IEditImageConfig;
  previewImage: ISingleMenuConfig;
  viewImageLink: ISingleMenuConfig;
  imageWidth30: ISingleMenuConfig;
  imageWidth50: ISingleMenuConfig;
  imageWidth100: ISingleMenuConfig;
  editorImageSizeMenu: ISingleMenuConfig;
  divider: ISingleMenuConfig;
  emotion: IEmotionConfig;
  insertLink: ILinkConfig;
  editLink: ILinkConfig;
  unLink: ISingleMenuConfig;
  viewLink: ISingleMenuConfig;
  codeBlock: ICodeBlockConfig;
  blockquote: ISingleMenuConfig;
  headerSelect: ISingleMenuConfig;
  header1: ISingleMenuConfig;
  header2: ISingleMenuConfig;
  header3: ISingleMenuConfig;
  header4: ISingleMenuConfig;
  header5: ISingleMenuConfig;
  header6: ISingleMenuConfig;
  todo: ISingleMenuConfig;
  formatPainter: ISingleMenuConfig;
  redo: ISingleMenuConfig;
  undo: ISingleMenuConfig;
  fullScreen: ISingleMenuConfig;
  enter: ISingleMenuConfig;
  bulletedList: ISingleMenuConfig;
  numberedList: ISingleMenuConfig;
  numberedListLowerAlpha: ISingleMenuConfig;
  insertTable: ISingleMenuConfig;
  deleteTable: ISingleMenuConfig;
  insertTableRow: IInsertTableConfig;
  deleteTableRow: ISingleMenuConfig;
  insertTableCol: IInsertTableColConfig;
  deleteTableCol: ISingleMenuConfig;
  tableHeader: ISingleMenuConfig;
  tableFullWidth: ISingleMenuConfig;
  mergeTableCell: ISingleMenuConfig;
  splitTableCell: ISingleMenuConfig;
  setTableProperty: ISingleMenuConfig;
  setTableCellProperty: ISingleMenuConfig;
  insertVideo: IInsertVideoConfig;
  uploadVideo: IUploadVideoConfig;
  editVideoSize: ISingleMenuConfig;
  editVideoSrc: ISingleMenuConfig;
  uploadImage: IUploadImageConfig;
  codeSelectLang: ICodeLangConfig;
}

export type IMenuConfigUpdate = {
  [K in keyof IMenuConfig]?: Partial<IMenuConfig[K]>
}

/**
 * editor config
 */
export interface IEditorConfig {
  // 【注意】如增加 onXxx 回调函数时，要同步到 vue2/vue3 组件
  customAlert: (info: string, type: AlertType) => void

  onCreated?: (editor: IDomEditor) => void
  onChange?: (editor: IDomEditor) => void
  onDestroyed?: (editor: IDomEditor) => void

  onMaxLength?: (editor: IDomEditor) => void
  onFocus?: (editor: IDomEditor) => void
  onBlur?: (editor: IDomEditor) => void

  /**
   * 自定义粘贴。返回 true 则继续粘贴，返回 false 则自行实现粘贴，阻止默认粘贴
   */
  customPaste?: (editor: IDomEditor, e: ClipboardEvent) => boolean
    /**
   * 自定义复制。拦截 event 添加或修改 clipboardData 数据
   */
  customCopy?: (editor: IDomEditor, e: ClipboardEvent) => void
  /**
   * 自定义 HTML 清洗逻辑。在 setHtml / 初始化 html / 默认粘贴 HTML 前执行。
   * 返回值会继续进入编辑器的 HTML 解析流程。
   */
  sanitizeHtml?: (html: string) => string
  /**
   * 文本/段落样式（color/bgColor/fontSize/fontFamily/textAlign/lineHeight/indent）导出模式。
   * - `inline`: 输出 style 属性（默认）
   * - `class`: 输出 class + data-w-e-*，便于严格 CSP 场景使用
   */
  textStyleMode?: TextStyleMode
  /**
   * class 模式遇到“不在受支持样式 token 集合中”的值时的处理策略。
   * - `preserve-data`（默认）：保留 data-w-e-*，不输出 class/inline，确保可回读但可能不展示
   * - `fallback-inline`：回退为 inline style，优先保证展示
   * - `strict`：直接抛错，阻止静默降级
   */
  classStylePolicy?: ClassStylePolicy
  /**
   * class 模式遇到未知值时的通知回调。
   */
  onClassStyleUnsupported?: (payload: IClassStyleUnsupportedPayload) => void
  /**
   * class 模式下允许输出 class 的样式 token 注册表。
   * 用于扩展默认 token（需配合业务方自行提供对应 CSS）。
   */
  styleClassTokens?: Partial<Record<StyleClassTokenType, string[]>>

  // edit state
  scroll: boolean
  placeholder?: string
  readOnly: boolean
  autoFocus: boolean
  decorate?: (nodeEntry: NodeEntry) => Range[]
  maxLength?: number

  // 图片尺寸配置；不配置时保持历史行为
  imageResize?: IImageResizeConfig

  /** Export ordinary paragraphs for clients without native image figure support. */
  imageFigureExport?: 'figure' | 'paragraphs'

  // 各个 menu 的配置汇总，可以通过 key 获取单个 menu 的配置
  MENU_CONF?: IMenuConfigUpdate

  // 悬浮菜单栏 menu
  hoverbarKeys?: IHoverbarConf

  // 自由扩展其他配置
  EXTEND_CONF?: any

  // 跳过缓存的节点类型列表
  skipCacheTypes?: string[]
}

export interface IInsertKeysConfig {
  index: number
  keys: string | IToolbarMenuKey[]
  replaceFn?: (config: IToolbarMenuKey) => IToolbarMenuKey
}

export interface IToolbarMenuItemConf {
  key: string
  title?: string
  iconSvg?: string
}

export type IToolbarMenuKey = string | IMenuGroup | IToolbarMenuItemConf

/**
 * toolbar config
 */
export interface IToolbarConfig {
  toolbarKeys: IToolbarMenuKey[]
  insertKeys: IInsertKeysConfig | Array<IInsertKeysConfig>
  excludeKeys: Array<string> // 排除哪些菜单
  modalAppendToBody: boolean // modal append 到 body ，而非 $textAreaContainer 内
}

type PluginFnType = <T extends IDomEditor>(editor: T) => T

export interface ICreateOption {
  selector: string | DOMElement
  config: Partial<IEditorConfig>
  content?: Descendant[]
  html?: string
  plugins: PluginFnType[]
}
