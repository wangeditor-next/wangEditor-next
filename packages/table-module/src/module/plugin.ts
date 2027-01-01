/**
 * @description editor 插件，重写 editor API
 * @author wangfupeng
 */

import { DomEditor, htmlToContent, IDomEditor } from '@wangeditor-next/core'
import {
  Descendant,
  Editor,
  Element as SlateElement,
  Location,
  Node,
  Path,
  Point,
  Text,
  Transforms,
} from 'slate'

import { bindTableResizeCleanup } from './column-resize'
import {
  isSupportedTableCellBlock,
  isTableCellInlineChild,
  normalizeTableCellChildren,
  normalizeTableCellChildrenWithLocations,
  normalizeTableContent,
} from './helpers'
import { insertInlineCellHtml } from './inline-paste'
import { withRectangularClipboard } from './rectangular-clipboard'
import { TableCursor } from './table-cursor'
import { bindTableVerticalNavigation } from './vertical-navigation'
import { EDITOR_TO_SELECTION } from './weak-maps'
import { withSelection } from './with-selection'

const CELL_BREAK = '\n'

function isSupportedCellFragment(editor: IDomEditor, fragment: Descendant[]): boolean {
  return (
    fragment.length > 0 &&
    fragment.every(node => {
      if (Text.isText(node)) {
        return true
      }
      return isSupportedTableCellBlock(editor, node)
    })
  )
}

function insertSupportedCellHtml(editor: IDomEditor, data: DataTransfer, html: string): boolean {
  if (!html) {
    return false
  }

  const template = document.createElement('template')
  const container = template.content

  template.innerHTML = html
  // Keep the established image paste path, which handles uploads and
  // browser-specific image payloads outside the block-fragment parser.
  if (container.querySelector('table, img')) {
    return false
  }

  if (!container.querySelector('p, ol, ul, li, pre, figure')) {
    return insertInlineCellHtml(editor, template, html, data.getData('text/plain'))
  }

  const fragment = htmlToContent(editor, html)

  if (!isSupportedCellFragment(editor, fragment)) { return false }
  Transforms.insertFragment(editor, fragment)
  return true
}

function isSelectionInsideSingleTableCell(editor: IDomEditor): boolean {
  const { selection } = editor

  if (selection == null) {
    return false
  }
  if ((EDITOR_TO_SELECTION.get(editor) || []).length > 0) {
    return false
  }

  const cellPath = selection.anchor.path.slice(0, 3)

  if (cellPath.length !== 3 || !Path.equals(cellPath, selection.focus.path.slice(0, 3))) {
    return false
  }

  try {
    const [node] = Editor.node(editor, cellPath)

    return SlateElement.isElement(node) && DomEditor.getNodeType(node) === 'table-cell'
  } catch {
    return false
  }
}

function isSingleCellTableCell(cell: SlateElement): boolean {
  const {
    colSpan = 1,
    rowSpan = 1,
    hidden = false,
  } = cell as SlateElement & {
    colSpan?: number
    rowSpan?: number
    hidden?: boolean
  }

  return colSpan === 1 && rowSpan === 1 && !hidden
}

/**
 * A Slate fragment copied from inside a cell is wrapped in the whole table.
 * Only unwrap a strict 1x1 table when pasting into a single cell so rectangular
 * multi-cell clipboard fragments keep their existing paste semantics.
 */
function unwrapSingleCellTableFragment(
  editor: IDomEditor,
  fragment: Descendant[]
): Descendant[] | null {
  if (fragment.length !== 1) {
    return null
  }

  const [table] = fragment

  if (
    !SlateElement.isElement(table) ||
    DomEditor.getNodeType(table) !== 'table' ||
    table.children.length !== 1
  ) {
    return null
  }

  const [row] = table.children

  if (
    !SlateElement.isElement(row) ||
    DomEditor.getNodeType(row) !== 'table-row' ||
    row.children.length !== 1
  ) {
    return null
  }

  const [cell] = row.children

  if (
    !SlateElement.isElement(cell) ||
    DomEditor.getNodeType(cell) !== 'table-cell' ||
    !isSingleCellTableCell(cell)
  ) {
    return null
  }

  const children = normalizeTableCellChildren(editor, cell.children)

  return isSupportedCellFragment(editor, children) ? children : null
}

function parseSupportedSlateFragment(
  editor: IDomEditor,
  encodedFragment: string,
  allowSingleCellTable = false
): Descendant[] | null {
  if (!encodedFragment) {
    return null
  }

  try {
    const decoded = decodeURIComponent(window.atob(encodedFragment))
    const fragment = JSON.parse(decoded) as Descendant[]

    if (!Array.isArray(fragment)) {
      return null
    }

    if (allowSingleCellTable) {
      const unwrapped = unwrapSingleCellTableFragment(editor, fragment)

      if (unwrapped != null) {
        return unwrapped
      }
    }

    return isSupportedCellFragment(editor, fragment) ? fragment : null
  } catch {
    return null
  }
}

// table cell 内部的删除处理
function deleteEmptyParagraphBeforeVoid(newEditor: IDomEditor): boolean {
  const { selection } = newEditor

  if (selection == null || !Point.equals(selection.anchor, selection.focus)) {
    return false
  }

  const [cellEntry] = Editor.nodes(newEditor, {
    at: selection,
    match: n => DomEditor.checkNodeType(n, 'table-cell'),
  })

  if (cellEntry == null) {
    return false
  }

  const [cellNode, cellPath] = cellEntry
  const cellStart = Editor.start(newEditor, cellPath)

  if (!Point.equals(selection.anchor, cellStart) || !SlateElement.isElement(cellNode)) {
    return false
  }

  const [firstChild, nextChild] = cellNode.children

  if (
    !SlateElement.isElement(firstChild) ||
    firstChild.type !== 'paragraph' ||
    Node.string(firstChild) !== '' ||
    !SlateElement.isElement(nextChild) ||
    newEditor.isInline(nextChild) ||
    !newEditor.isVoid(nextChild)
  ) {
    return false
  }

  const nextChildPath = cellPath.concat(1)

  // Keep selection on the following void block while the leading paragraph is removed.
  Transforms.select(newEditor, Editor.start(newEditor, nextChildPath))
  Transforms.removeNodes(newEditor, { at: cellPath.concat(0) })
  Transforms.select(newEditor, Editor.start(newEditor, cellPath.concat(0)))
  return true
}

function deleteHandler(newEditor: IDomEditor): boolean {
  const { selection } = newEditor

  if (selection == null) {
    return false
  }

  const [cellNodeEntry] = Editor.nodes(newEditor, {
    match: n => DomEditor.checkNodeType(n, 'table-cell'),
  })

  if (cellNodeEntry) {
    const [, cellPath] = cellNodeEntry
    const start = Editor.start(newEditor, cellPath)

    if (Point.equals(selection.anchor, start)) {
      return true // 阻止删除 cell
    }
  }

  return false
}

/**
 * 删除 cell 内的换行，光标首尾在同一个位置的情况
 * @param newEditor
 * @returns 是否在内部处理了删除
 */
function deleteCellBreak(
  newEditor: IDomEditor,
  unit: Parameters<IDomEditor['deleteBackward']>[0],
  direction: 'forward' | 'backward'
): boolean {
  const { selection } = newEditor

  if (selection == null || unit === 'line') {
    return false
  }

  // 判断目标位置是否在同一个 cell 内，不在同一个 cell 内不处理
  const [cellNodeEntry] = Editor.nodes(newEditor, {
    match: n => DomEditor.checkNodeType(n, 'table-cell'),
  })

  // 根据删除的方向及当前的光标位置，获取到真实的删除位置
  let targetPoint: Point | undefined = selection.anchor

  if (direction === 'backward' && selection.anchor.offset === 0) {
    targetPoint = Editor.before(newEditor, selection)
  }

  if (direction === 'forward' && Editor.isEnd(newEditor, selection.anchor, selection.anchor.path)) {
    targetPoint = Editor.after(newEditor, selection)
  }

  if (targetPoint == null) {
    return false
  }
  const aboveCell = Editor.above(newEditor, {
    at: targetPoint,
    match: n => DomEditor.checkNodeType(n, 'table-cell'),
  })

  if (aboveCell == null || cellNodeEntry == null || !Path.equals(aboveCell[1], cellNodeEntry[1])) {
    return false
  }
  const targetNode = Editor.node(newEditor, targetPoint)

  if (!Text.isText(targetNode[0]) || targetNode[0].text.length < CELL_BREAK.length) {
    return false
  }

  // 处理光标在换行符首/尾的情况,|表示光标  |\n   \n|
  const startOffset =
    direction === 'backward' ? targetPoint.offset - CELL_BREAK.length : targetPoint.offset
  const endOffset =
    direction === 'backward' ? targetPoint.offset : targetPoint.offset + CELL_BREAK.length

  if (startOffset < 0) {
    return false
  }

  const nodeText = Node.string(targetNode[0])
  const isBreak = nodeText.slice(startOffset, endOffset) === CELL_BREAK

  if (isBreak) {
    Transforms.insertText(newEditor, nodeText.slice(0, startOffset) + nodeText.slice(endOffset), {
      at: {
        anchor: Editor.start(newEditor, targetPoint.path),
        focus: Editor.end(newEditor, targetPoint.path),
      },
    })
    Transforms.select(newEditor, {
      anchor: { path: targetPoint.path, offset: startOffset },
      focus: { path: targetPoint.path, offset: startOffset },
    })
    return true
  }

  return false
}

/**
 * 判断该 location 有没有命中 table
 * @param editor editor
 * @param location location
 */
function isTableLocation(editor: IDomEditor, location: Location): boolean {
  const tables = Editor.nodes(editor, {
    at: location,
    match: n => {
      const type = DomEditor.getNodeType(n)

      return type === 'table'
    },
  })

  const hasTable = !![...tables].find(() => true)

  return hasTable
}

/**
 * 检查当前选中的节点是否是受保护的节点类型（不应该被删除的节点）
 * @param editor editor
 * @returns 是否是受保护的节点
 */
function isProtectedNode(editor: IDomEditor): boolean {
  // 检查是否是受保护的节点类型
  const protectedTypes = [
    'paragraph',
    'header1',
    'header2',
    'header3',
    'header4',
    'header5',
    'header6',
    'blockquote',
    'list-item',
    'todo',
    'divider',
  ]

  for (const type of protectedTypes) {
    if (DomEditor.getSelectedNodeByType(editor, type)) {
      return true
    }
  }

  return false
}

function withTable<T extends IDomEditor>(editor: T): T {
  const {
    insertBreak,
    deleteBackward,
    deleteForward,
    normalizeNode,
    insertData,
    handleTab,
    selectAll,
    deleteFragment,
    transformInitialContent,
  } = editor
  const newEditor = editor

  bindTableVerticalNavigation(newEditor)
  bindTableResizeCleanup(newEditor)

  newEditor.transformInitialContent = content => {
    const transformed = transformInitialContent ? transformInitialContent(content) : content

    return normalizeTableContent(newEditor, transformed)
  }

  // 重写 insertBreak - block cell content delegates to the normal block break behavior
  newEditor.insertBreak = () => {
    const cellEntry = Editor.above(newEditor, {
      match: n => DomEditor.checkNodeType(n, 'table-cell'),
    })

    if (cellEntry == null) {
      insertBreak()
      return
    }

    const blockEntry = Editor.above(newEditor, {
      match: n => SlateElement.isElement(n) && !DomEditor.checkNodeType(n, 'table-cell'),
    })

    if (blockEntry != null) {
      // Keep custom block plugins in control of splitting.
      insertBreak()
      return
    }

    // Keep the legacy fallback for malformed cells that have no block wrapper.
    newEditor.insertText(CELL_BREAK)
  }

  // 重写 delete - cell 内删除，只删除文字，不删除 node
  newEditor.deleteBackward = unit => {
    if (deleteEmptyParagraphBeforeVoid(newEditor)) {
      return
    }

    const res = deleteHandler(newEditor)

    if (res) {
      return
    } // 命中 table cell ，自己处理删除

    if (deleteCellBreak(newEditor, unit, 'backward')) {
      return
    } // 命中了 cell 内删除换行符，自行处理删除

    // 防止从 table 后面的 p 删除时，删除最后一个 cell - issues/4221
    const { selection } = newEditor

    if (selection) {
      const before = Editor.before(newEditor, selection) // 前一个 location
      const tableCell = Editor.above(newEditor, {
        at: selection,
        match: n => DomEditor.checkNodeType(n, 'table-cell'),
      })

      if (before) {
        const isTableOnBeforeLocation = isTableLocation(newEditor, before) // before 是否是 table
        // 如果前面是 table, 当前是 paragraph ，则不执行删除。否则会删除 table 最后一个 cell
        // 兼容了 table 嵌套 p标签元素 selection数组五层的情况 - issues/342

        // 如果前面是 table, 当前是受保护的节点类型，则不执行删除
        if (!tableCell && isTableOnBeforeLocation && isProtectedNode(newEditor)) {
          return
        }
      }
    }

    // 执行默认的删除
    deleteBackward(unit)
  }

  // 重写 handleTab 在table内按tab时跳到下一个单元格
  newEditor.handleTab = () => {
    const selectedNode = DomEditor.getSelectedNodeByType(newEditor, 'table')

    if (selectedNode) {
      const currentCell = Editor.above(editor, {
        match: n => DomEditor.checkNodeType(n, 'table-cell'),
      })
      const tableEntry = Editor.above(editor, {
        match: n => DomEditor.checkNodeType(n, 'table'),
      })

      if (currentCell && tableEntry) {
        const [, currentCellPath] = currentCell
        const [, tablePath] = tableEntry
        const cells = Array.from(
          Editor.nodes(editor, {
            at: tablePath,
            match: n => DomEditor.checkNodeType(n, 'table-cell') && !(n as any).hidden,
          })
        )
        const index = cells.findIndex(([, path]) => Path.equals(path, currentCellPath))
        const next = index >= 0 ? cells[index + 1] : undefined

        if (next) {
          Transforms.select(editor, Editor.start(editor, next[1]))
          return
        }

        const nextTopLevelPath = Path.next(tablePath)

        if (Node.has(editor, nextTopLevelPath)) {
          Transforms.select(editor, Editor.start(editor, nextTopLevelPath))
          return
        }
      }

      {
        const topLevelNodes = newEditor.children || []
        const topLevelNodesLength = topLevelNodes.length
        // 在最后一个单元格按tab时table末尾如果没有p则插入p后光标切到p上

        if (DomEditor.checkNodeType(topLevelNodes[topLevelNodesLength - 1], 'table')) {
          const p = DomEditor.genEmptyParagraph()

          Transforms.insertNodes(newEditor, p, { at: [topLevelNodesLength] })
          // 在表格末尾插入p后再次执行使光标切到p上
          newEditor.handleTab()
        }
      }
      return
    }

    handleTab()
  }

  newEditor.deleteForward = unit => {
    const res = deleteHandler(newEditor)

    if (res) {
      return
    }

    if (deleteCellBreak(newEditor, unit, 'forward')) {
      return
    }

    // 防止从 table 前面的 p 删除时，删除第一个 cell
    const { selection } = newEditor

    if (selection) {
      const after = Editor.after(newEditor, selection) // 后一个 location
      const tableCell = Editor.above(newEditor, {
        at: selection,
        match: n => DomEditor.checkNodeType(n, 'table-cell'),
      })

      if (after) {
        const isTableOnAfterLocation = isTableLocation(newEditor, after) // after 是否是 table
        // 如果后面是 table, 当前是 paragraph，则不执行删除

        // 如果后面是 table, 当前是受保护的节点类型，则不执行删除
        if (!tableCell && isTableOnAfterLocation && isProtectedNode(newEditor)) {
          return
        }
      }
    }

    // 执行默认的删除
    deleteForward(unit)
  }

  // 重新 normalize
  newEditor.normalizeNode = ([node, path]) => {
    const type = DomEditor.getNodeType(node)

    if (type !== 'table') {
      if (type === 'table-cell' && SlateElement.isElement(node)) {
        if (node.children.length === 0) {
          Transforms.insertNodes(newEditor, DomEditor.genEmptyParagraph(), { at: path.concat(0) })
          return
        }

        if (node.children.some(child => isTableCellInlineChild(newEditor, child))) {
          const { children: normalized, locations } = normalizeTableCellChildrenWithLocations(
            newEditor,
            node.children
          )
          const { selection } = newEditor
          let restoredSelection: { anchor: Point; focus: Point } | null = null

          if (selection != null) {
            const anchorInCell = Path.isAncestor(path, selection.anchor.path)
            const focusInCell = Path.isAncestor(path, selection.focus.path)

            if (anchorInCell || focusInCell) {
              const mapPoint = (point: Point, inCell: boolean): Point | null => {
                if (!inCell) {
                  return { path: [...point.path], offset: point.offset }
                }

                const relativePath = point.path.slice(path.length)
                const location = locations[relativePath[0]]

                if (location == null) { return null }
                return {
                  path: path.concat(
                    location.topIndex,
                    ...location.innerPath,
                    ...relativePath.slice(1)
                  ),
                  offset: point.offset,
                }
              }
              const anchor = mapPoint(selection.anchor, anchorInCell)
              const focus = mapPoint(selection.focus, focusInCell)

              if (anchor != null && focus != null) {
                restoredSelection = { anchor, focus }
              }
            }
          }

          Editor.withoutNormalizing(newEditor, () => {
            for (let i = node.children.length - 1; i >= 0; i -= 1) {
              Transforms.removeNodes(newEditor, { at: path.concat(i) })
            }
            Transforms.insertNodes(newEditor, normalized, { at: path.concat(0) })
            if (restoredSelection != null) {
              Transforms.select(newEditor, restoredSelection)
            }
          })
          return
        }
      }

      // 未命中 table ，执行默认的 normalizeNode
      return normalizeNode([node, path])
    }

    // -------------- table 是 editor 最后一个节点，需要后面插入 p --------------
    const isLast = DomEditor.isLastNode(newEditor, node)

    if (isLast) {
      const p = DomEditor.genEmptyParagraph()

      Transforms.insertNodes(newEditor, p, { at: [path[0] + 1] })
    }
  }

  // 重写 insertData - 粘贴文本
  newEditor.insertData = (data: DataTransfer) => {
    const tableNode = DomEditor.getSelectedNodeByType(newEditor, 'table')

    if (tableNode == null) {
      insertData(data) // 执行默认的 insertData
      return
    }

    const fragment = parseSupportedSlateFragment(
      newEditor,
      data.getData('application/x-slate-fragment'),
      isSelectionInsideSingleTableCell(newEditor)
    )
    const html = data.getData('text/html')

    if (fragment) {
      Transforms.insertFragment(newEditor, fragment)
      return
    }
    if (insertSupportedCellHtml(newEditor, data, html)) { return }

    // 获取文本，并插入到 cell
    const text = data.getData('text/plain')

    // 单图或图文 插入
    if (text === '\n' || /<img[^>]+>/.test(html)) {
      insertData(data)
      return
    }

    if (text) { Editor.insertText(newEditor, text) }
  }

  // 重写 table-cell 中的全选
  newEditor.selectAll = () => {
    const selection = newEditor.selection

    if (selection == null) {
      selectAll()
      return
    }

    const cell = DomEditor.getSelectedNodeByType(newEditor, 'table-cell')

    if (cell == null || !SlateElement.isElement(cell)) {
      selectAll()
      return
    }

    const { anchor, focus } = selection

    if (!Path.equals(anchor.path.slice(0, 3), focus.path.slice(0, 3))) {
      // 选中了多个 cell ，忽略
      selectAll()
      return
    }

    const text = Node.string(cell)
    const hasOnlyEmptyParagraph =
      cell.children.length === 1 &&
      SlateElement.isElement(cell.children[0]) &&
      cell.children[0].type === 'paragraph' &&
      text.length === 0

    if (hasOnlyEmptyParagraph) {
      selectAll()
      return
    }

    const path = DomEditor.findPath(newEditor, cell)
    const start = Editor.start(newEditor, path)
    const end = Editor.end(newEditor, path)
    const newSelection = {
      anchor: start,
      focus: end,
    }

    newEditor.select(newSelection) // 选中 table-cell 内部的全部文字
  }

  // 重写 deleteFragment - 批量选中 table-cell 时只清空单元格内容，不破坏表格结构
  newEditor.deleteFragment = options => {
    const tableSelection = EDITOR_TO_SELECTION.get(newEditor)

    if (tableSelection && tableSelection.length > 0) {
      const selectedCellPaths: Path[] = []

      tableSelection.forEach(row => {
        row.forEach(cell => {
          const [, cellPath] = cell[0]

          if (!selectedCellPaths.some(path => Path.equals(path, cellPath))) {
            selectedCellPaths.push(cellPath)
          }
        })
      })

      const firstCellPath = selectedCellPaths[0]

      selectedCellPaths.forEach(cellPath => {
        // 在复杂操作后 path 可能失效，跳过即可
        if (!Node.has(newEditor, cellPath)) {
          return
        }

        const cell = Node.get(newEditor, cellPath)
        const onlyChild = SlateElement.isElement(cell) && cell.children.length === 1
          ? cell.children[0]
          : null

        // A cell containing only a void block has a collapsed Slate range.
        // deleteFragment cannot remove that block, so clear the child directly
        // and let the table normalizer insert the required empty paragraph.
        if (onlyChild && SlateElement.isElement(onlyChild) && newEditor.isVoid(onlyChild)) {
          Transforms.removeNodes(newEditor, { at: cellPath.concat(0) })
          return
        }

        const start = Editor.start(newEditor, cellPath)
        const end = Editor.end(newEditor, cellPath)

        // 每次只选中单个 cell 的内容，再走原生 deleteFragment
        // 避免跨 cell 删除触发 merge_node，导致表格结构错乱
        Transforms.select(newEditor, {
          anchor: start,
          focus: end,
        })
        deleteFragment(options)
      })

      TableCursor.unselect(newEditor)

      if (firstCellPath && Node.has(newEditor, firstCellPath)) {
        const start = Editor.start(newEditor, firstCellPath)

        Transforms.select(newEditor, start)
      }

      return
    }

    deleteFragment(options)
  }

  /**
   * 光标选区行为新增
   */
  withSelection(newEditor)

  /**
   * 矩形表格选区的 Copy / Cut（参与 core 内部剪贴板校验，不拦截 DOM 事件）
   */
  withRectangularClipboard(newEditor)

  /**
   * 添加获取表格批量选择的方法
   */
  newEditor.getTableSelection = () => {
    return EDITOR_TO_SELECTION.get(newEditor) || null
  }

  /**
   * 重写mark和node操作方法以支持表格批量选择
   */
  const { addMark: originalAddMark, removeMark: originalRemoveMark } = newEditor
  const originalTransforms = { ...Transforms }

  newEditor.addMark = (key: string, value: any) => {
    const tableSelection = EDITOR_TO_SELECTION.get(newEditor)

    if (tableSelection && tableSelection.length > 0) {
      // 表格批量选择：对每个选中的单元格应用mark
      // 保存当前选择状态
      const originalSelection = newEditor.selection

      tableSelection.forEach(row => {
        row.forEach(cell => {
          const [, cellPath] = cell[0]

          // 为每个单元格设置选择范围（选中整个单元格的内容）
          const start = Editor.start(newEditor, cellPath)
          const end = Editor.end(newEditor, cellPath)

          // 设置选择范围到当前单元格
          Transforms.select(newEditor, { anchor: start, focus: end })

          // 在当前单元格范围内应用原始的 addMark 方法
          originalAddMark(key, value)
        })
      })

      // 恢复原始选择状态
      if (originalSelection) {
        Transforms.select(newEditor, originalSelection)
      }
    } else {
      // 常规选择：使用原有逻辑
      originalAddMark(key, value)
    }
  }

  newEditor.removeMark = (key: string) => {
    const tableSelection = EDITOR_TO_SELECTION.get(newEditor)

    if (tableSelection && tableSelection.length > 0) {
      // 表格批量选择：对每个选中的单元格移除mark
      // 保存当前选择状态
      const originalSelection = newEditor.selection

      tableSelection.forEach(row => {
        row.forEach(cell => {
          const [, cellPath] = cell[0]

          // 为每个单元格设置选择范围（选中整个单元格的内容）
          const start = Editor.start(newEditor, cellPath)
          const end = Editor.end(newEditor, cellPath)

          // 设置选择范围到当前单元格
          Transforms.select(newEditor, { anchor: start, focus: end })

          // 在当前单元格范围内应用原始的 removeMark 方法
          originalRemoveMark(key)
        })
      })

      // 恢复原始选择状态
      if (originalSelection) {
        Transforms.select(newEditor, originalSelection)
      }
    } else {
      // 常规选择：使用原有逻辑
      originalRemoveMark(key)
    }
  }

  /**
   * 重写Transforms.setNodes以支持表格批量选择（如对齐功能）
   */
  Transforms.setNodes = (targetEditor, props, options = {}) => {
    // 只有当传入的editor是当前newEditor且有表格选择时才特殊处理
    if (targetEditor === newEditor) {
      const tableSelection = EDITOR_TO_SELECTION.get(newEditor)

      if (tableSelection && tableSelection.length > 0) {
        // 排除合并单元格操作
        if ('hidden' in props || 'rowSpan' in props || 'colSpan' in props) {
          originalTransforms.setNodes(targetEditor, props, options)
          return
        }
        // 表格批量选择：对所有选中的单元格应用属性
        tableSelection.forEach(row => {
          row.forEach(cell => {
            const [, cellPath] = cell[0]

            originalTransforms.setNodes(targetEditor, props, {
              ...options,
              at: cellPath,
            })
          })
        })
        return
      }
    }

    // 常规情况：使用原有逻辑
    originalTransforms.setNodes(targetEditor, props, options)
  }

  // 可继续修改其他 newEditor API ...

  // 返回 editor ，重要！
  return newEditor
}

export default withTable
