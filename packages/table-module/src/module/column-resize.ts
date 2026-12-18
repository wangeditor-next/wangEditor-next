import { DomEditor, EditorEvents, IDomEditor, isHTMLElememt } from '@wangeditor-next/core'
import throttle from 'lodash.throttle'
import {
  Editor,
  Element as SlateElement,
  Path,
  PathRef,
  Transforms,
} from 'slate'

import $ from '../utils/dom'
import { TableElement } from './custom-types'
import { setTableNodeProps } from './helpers'

/** *
 * 计算 cell border 距离 table 左侧距离
 */
function getCumulativeWidths(columnWidths: number[]) {
  const cumulativeWidths: number[] = []
  let totalWidth = 0

  for (const width of columnWidths) {
    totalWidth += width
    cumulativeWidths.push(totalWidth)
  }

  return cumulativeWidths
}

/** *
 * 用于计算拖动 cell 时，cell 宽度变化的比例
 */
export function getColumnWidthRatios(columnWidths: number[]) {
  const columnWidthsRatio: number[] = []
  const totalWidth = columnWidths.reduce((a, b) => a + b, 0)

  for (const width of columnWidths) {
    columnWidthsRatio.push(width / totalWidth)
  }

  return columnWidthsRatio
}

/**
 * 监听 table 内部变化，如新增行、列，删除行列等操作，引起的高度变化。
 * ResizeObserver 需要即时释放，以免引起内存泄露
 */
const resizeObserverMap = new Map<Element, {
  observer: ResizeObserver
  tablePathRef: PathRef
  editor: IDomEditor
}>()

const resizeCleanupEditors = new WeakSet<IDomEditor>()

function getTableRowHeights(table: Element): number[] {
  const tableRows = Array.from(table.querySelectorAll('tr'))

  return tableRows.map(row => {
    const rowRect = row.getBoundingClientRect()

    return Math.max(1, Math.round(rowRect.height * 100) / 100)
  })
}

function disconnectTableResizeObserver(elm: Element) {
  const entry = resizeObserverMap.get(elm)

  if (entry) {
    entry.observer.disconnect()
    entry.tablePathRef.unref()
    resizeObserverMap.delete(elm)
  }
}

export function unObserveTableResize(elm?: Node) {
  if (isHTMLElememt(elm)) {
    disconnectTableResizeObserver(elm)
    return
  }

  for (const container of resizeObserverMap.keys()) {
    disconnectTableResizeObserver(container)
  }
}

/**
 * Release only the observers owned by the destroyed editor instance.
 */
export function unObserveTableResizeByEditor(editor: IDomEditor) {
  const containers: Element[] = []

  resizeObserverMap.forEach((entry, container) => {
    if (entry.editor === editor) {
      containers.push(container)
    }
  })
  containers.forEach(container => {
    disconnectTableResizeObserver(container)
  })
}

/**
 * Register the per-editor observer cleanup once, tolerating partial editor stubs.
 */
export function bindTableResizeCleanup(editor: IDomEditor) {
  if (typeof editor.on !== 'function' || resizeCleanupEditors.has(editor)) {
    return
  }
  resizeCleanupEditors.add(editor)
  editor.on(EditorEvents.DESTROYED, () => {
    unObserveTableResizeByEditor(editor)
  })
}

export function observerTableResize(
  editor: IDomEditor,
  elm: Node | undefined,
  elemNode: SlateElement,
) {
  if (editor.isDestroyed) { return }

  if (isHTMLElememt(elm)) {
    const table = elm.querySelector('table')

    if (table) {
      unObserveTableResize(elm)

      let tablePathRef: PathRef

      try {
        tablePathRef = Editor.pathRef(editor, DomEditor.findPath(editor, elemNode))
      } catch {
        return
      }

      if (editor.isDestroyed) {
        tablePathRef.unref()
        return
      }

      const observer = new ResizeObserver(entries => {
        if (editor.isDestroyed) { return }

        const [entry] = entries

        if (entry == null) { return }

        const { contentRect } = entry
        const tablePath = tablePathRef.current

        if (tablePath === null) { return }

        try {
          const [node] = Editor.node(editor, tablePath)

          if (Editor.isEditor(node) || !SlateElement.isElement(node) || node.type !== 'table') {
            return
          }
        } catch {
          return
        }

        const rowHeights = getTableRowHeights(table)

        // Layout is derived from content. Keep the size in the document while
        // leaving the user's edit as the next undoable action.
        const updateSize = () => Transforms.setNodes<TableElement>(
          editor,
          {
            scrollWidth: contentRect.width,
            height: contentRect.height,
            rowHeights,
          } as TableElement,
          { at: tablePath },
        )

        if (editor.withoutSavingHistory) {
          editor.withoutSavingHistory(updateSize)
        } else {
          updateSize()
        }
      })

      observer.observe(table)
      resizeObserverMap.set(elm, { observer, tablePathRef, editor })
    }
  }
}

// 是否为光标选区行为
let isSelectionOperation = false
// 拖拽列宽相关信息
let isMouseDownForResize = false
let clientXWhenMouseDown = 0
let editorWhenMouseDown: IDomEditor | null = null
let tablePathWhenMouseDown: Path | null = null
const $window = $(window)

function onMouseDown(event: Event) {
  const elem = event.target as HTMLElement
  // 判断是否为光标选区行为，对列宽变更行为进行过滤
  // console.log('onMouseDown', elem)

  if (elem.closest('[data-block-type="table-cell"]')) {
    isSelectionOperation = true
  } else if (elem.tagName === 'DIV' && elem.closest('.column-resizer-item')) {
    if (editorWhenMouseDown === null || tablePathWhenMouseDown === null) { return }

    // 记录必要信息
    isMouseDownForResize = true
    const { clientX } = event as MouseEvent

    clientXWhenMouseDown = clientX
    document.body.style.cursor = 'col-resize'
    event.preventDefault()
  }

  // eslint-disable-next-line @typescript-eslint/no-use-before-define
  $window.on('mousemove', onMouseMove)
  // eslint-disable-next-line @typescript-eslint/no-use-before-define
  $window.on('mouseup', onMouseUp)
}

$window.on('mousedown', onMouseDown)

/**
 * 计算相邻列宽度调整（用于中间列拖动）
 * 修改为：拖拽时当前列宽度增加，其他列宽度不变，整体表格宽度增加
 */
function calculateAdjacentWidths(columnWidths: number[], resizingIndex: number, widthChange: number, editor: IDomEditor): number[] {
  const newWidths = [...columnWidths]

  // 获取最小宽度配置
  const { minWidth = 60 } = editor.getMenuConfig('insertTable')
  const minColumnWidth = parseInt(minWidth.toString(), 10) || 60

  // 直接增加当前列的宽度，其他列保持不变
  const currentWidth = newWidths[resizingIndex]
  const newWidth = Math.max(minColumnWidth, currentWidth + widthChange) // 确保不小于最小宽度

  newWidths[resizingIndex] = Math.floor(newWidth * 100) / 100

  return newWidths
}

/**
 * 根据鼠标位置计算列宽度
 * 修改为：拖拽时当前列宽度增加，其他列宽度不变，整体表格宽度增加
 * @param columnWidths 当前列宽度数组
 * @param resizingIndex 正在调整的边界索引
 * @param mousePositionInTable 鼠标相对于表格左边的位置
 * @param cumulativeWidths 列宽度的累积和数组
 * @param editor 编辑器实例
 * @returns 调整后的列宽度数组
 */
function calculateAdjacentWidthsByBorderPosition(
  columnWidths: number[],
  resizingIndex: number,
  mousePositionInTable: number,
  cumulativeWidths: number[],
  editor: IDomEditor,
): number[] {
  const newWidths = [...columnWidths]

  // 检查边界范围
  if (resizingIndex < 0 || resizingIndex >= columnWidths.length) {
    return newWidths
  }

  // 获取最小宽度配置
  const { minWidth = 60 } = editor.getMenuConfig('insertTable')
  const minColumnWidth = parseInt(minWidth.toString(), 10) || 60

  // 计算当前边界的左边界位置（前面所有列的宽度总和）
  const leftBoundary = resizingIndex === 0 ? 0 : cumulativeWidths[resizingIndex - 1]

  // 计算鼠标位置相对于当前列左边界的偏移
  const mouseOffset = mousePositionInTable - leftBoundary

  // 确保不小于最小宽度
  const newWidth = Math.max(minColumnWidth, mouseOffset)

  // 直接设置当前列的宽度，其他列保持不变
  newWidths[resizingIndex] = Math.floor(newWidth * 100) / 100

  return newWidths
}

const onMouseMove = throttle((event: Event) => {
  if (!isMouseDownForResize) { return }
  if (editorWhenMouseDown === null) { return }
  if (tablePathWhenMouseDown === null) { return }
  event.preventDefault()

  const { clientX } = event as MouseEvent
  const widthChange = clientX - clientXWhenMouseDown // 计算宽度变化

  let tableNode: TableElement | null = null
  let tablePath: Path | null = null

  try {
    const [node, path] = Editor.node(editorWhenMouseDown, tablePathWhenMouseDown)

    if (Editor.isEditor(node) || !SlateElement.isElement(node) || node.type !== 'table') {
      return
    }

    tableNode = node as TableElement
    tablePath = path
  } catch {
    return
  }

  if (tableNode === null || tablePath === null) { return }

  const {
    width: tableWidth = 'auto',
    columnWidths = [],
    resizingIndex = -1,
    scrollWidth = 0,
  } = tableNode

  if (columnWidths.length === 0 || resizingIndex < 0 || resizingIndex >= columnWidths.length) {
    return
  }

  let adjustColumnWidths: number[]
  let baseColumnWidths = columnWidths
  let tableDom: HTMLElement | null = null

  try {
    tableDom = DomEditor.toDOMNode(editorWhenMouseDown, tableNode)
  } catch {
    tableDom = null
  }

  if (tableWidth === '100%' && scrollWidth > 0) {
    const totalColumnWidth = columnWidths.reduce((sum, width) => sum + width, 0)

    if (totalColumnWidth > 0) {
      baseColumnWidths = getColumnWidthRatios(columnWidths).map(ratio => ratio * scrollWidth)
    }
  }

  // 所有列都采用相同的拖拽逻辑：当前列宽度增加，其他列不变
  const tableElement = tableDom?.querySelector('.table')

  if (tableElement) {
    const tableRect = tableElement.getBoundingClientRect()
    const mousePositionInTable = clientX - tableRect.left // 鼠标相对于表格左边的位置

    // 计算边界的新位置
    const cumulativeWidths = getCumulativeWidths(baseColumnWidths)
    const newBorderPosition = mousePositionInTable

    // 根据新的边界位置计算列宽度
    adjustColumnWidths = calculateAdjacentWidthsByBorderPosition(
      baseColumnWidths,
      resizingIndex,
      newBorderPosition,
      cumulativeWidths,
      editorWhenMouseDown,
    )
  } else {
    // 如果找不到表格元素，则使用简单的宽度变化逻辑
    adjustColumnWidths = calculateAdjacentWidths(baseColumnWidths, resizingIndex, widthChange, editorWhenMouseDown)
  }

  const nextTableProps: Partial<TableElement> = {
    columnWidths: adjustColumnWidths,
  }

  // 用户在自适应表格中手动拖拽列宽时，切回显式列宽模式，保证拖拽边界与鼠标位置一致。
  if (tableWidth === '100%') {
    nextTableProps.width = 'auto'
  }

  // 应用新的列宽度
  Transforms.setNodes<TableElement>(editorWhenMouseDown, nextTableProps, {
    at: tablePath,
  })
}, 100)

function onMouseUp(_event: Event) {
  // Flush any throttled trailing mousemove before clearing drag state.
  // Fast drags can queue the last movement; without flush the final width change is lost.
  if (isMouseDownForResize) {
    onMouseMove.flush()
  }
  onMouseMove.cancel()

  isSelectionOperation = false
  isMouseDownForResize = false
  editorWhenMouseDown = null
  tablePathWhenMouseDown = null
  document.body.style.cursor = ''

  // 解绑事件
  $window.off('mousemove', onMouseMove)
  $window.off('mouseup', onMouseUp)
}
/**
 * 鼠标移动时，判断在哪个 Cell border 上
 * Class 先 visible 后 highlight @跟随飞书
 * 避免光标选区功能收到干扰
 */
export function handleCellBorderVisible(
  editor: IDomEditor,
  elemNode: SlateElement,
  e: MouseEvent,
  scrollWidth: number,
) {
  if (editor.isDisabled()) { return }
  if (isSelectionOperation || isMouseDownForResize) { return }

  const {
    width: tableWidth = 'auto',
    columnWidths = [],
    isHoverCellBorder,
    resizingIndex,
  } = elemNode as TableElement

  // Cell Border 宽度为 10px
  const { clientX, target } = e
  // 当单元格合并的时候，鼠标在 cell 中间，则不显示 cell border

  if (isHTMLElememt(target)) {
    const rect = target.getBoundingClientRect()

    if (clientX > rect.x + 5 && clientX < rect.x + rect.width - 5) {
      if (isHoverCellBorder) {
        setTableNodeProps(
          editor,
          elemNode,
          { isHoverCellBorder: false, resizingIndex: -1 } as TableElement,
        )
      }
      return
    }
  }
  if (isHTMLElememt(target)) {
    const parent = target.closest('.table')

    if (parent) {
      // eslint-disable-next-line @typescript-eslint/no-shadow
      const { clientX } = e
      const rect = parent.getBoundingClientRect()
      const widths = tableWidth === '100%'
        ? getColumnWidthRatios(columnWidths).map(v => v * scrollWidth)
        : columnWidths

      const cumulativeWidths = getCumulativeWidths(widths)

      // 鼠标移动时，计算当前鼠标位置，判断在哪个 Cell border 上
      for (let i = 0; i < cumulativeWidths.length; i += 1) {
        if (
          clientX - rect.x >= cumulativeWidths[i] - 5
          && clientX - rect.x < cumulativeWidths[i] + 5
        ) {
          // 节流，防止多次引起Transforms.setNodes重绘
          if (resizingIndex === i) { return }
          setTableNodeProps(
            editor,
            elemNode,
            { isHoverCellBorder: true, resizingIndex: i } as TableElement,
          )
          return
        }
      }
    }
  }

  // 鼠标移出时，重置
  if (isHoverCellBorder === true) {
    setTableNodeProps(editor, elemNode, { isHoverCellBorder: false, resizingIndex: -1 })
  }
}

/**
 * 设置 class highlight
 * 将 render-cell.tsx 拖动功能迁移至 div.column-resize
 */
export function handleCellBorderHighlight(
  editor: IDomEditor,
  elemNode: SlateElement,
  e: MouseEvent,
) {
  if (e.type === 'mouseenter') {
    setTableNodeProps(editor, elemNode, { isResizing: true })
  } else {
    setTableNodeProps(editor, elemNode, { isResizing: false })
  }
}

export function handleCellBorderMouseDown(editor: IDomEditor, elemNode: SlateElement) {
  if (isMouseDownForResize) { return } // 此时正在修改列宽
  editorWhenMouseDown = editor

  try {
    tablePathWhenMouseDown = DomEditor.findPath(editor, elemNode)
  } catch {
    tablePathWhenMouseDown = null
  }
}
