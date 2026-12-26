/**
 * @description parse html
 * @author wangfupeng
 */

import { DomEditor, IDomEditor } from '@wangeditor-next/core'
import { Descendant, Element as SlateElement, Text } from 'slate'

import $, { DOMElement, getStyleValue, getTagName } from '../utils/dom'
import { TableCellElement, TableElement, TableRowElement } from './custom-types'
import { isSupportedTableCellBlock, normalizeTableCellChildren } from './helpers'

const DEFAULT_PERCENT_TABLE_WIDTH = 600

function parsePixelSize(value: string | null | undefined, fallback = 0): number {
  const parsedValue = parseInt(value || '', 10)

  if (Number.isNaN(parsedValue)) {
    return fallback
  }

  return parsedValue
}

function parseCssPixelSize(
  value: string | null | undefined,
  fallback = 0,
  percentageBase = 0
): number {
  const rawValue = (value || '').trim().toLowerCase()
  const parsedValue = parseFloat(rawValue)

  if (Number.isNaN(parsedValue)) {
    return fallback
  }

  if (rawValue.endsWith('pt')) {
    return Math.round((parsedValue * 4) / 3)
  }
  if (rawValue.endsWith('%')) {
    const base = percentageBase > 0 ? percentageBase : DEFAULT_PERCENT_TABLE_WIDTH

    return Math.round((parsedValue / 100) * base)
  }

  return Math.round(parsedValue)
}

function getColgroupWidths(
  colgroupElements: HTMLCollection | null,
  percentageBase: number
): number[] {
  if (!colgroupElements || colgroupElements.length === 0) {
    return []
  }

  const columnWidths: number[] = []

  Array.from(colgroupElements).forEach((col: any) => {
    const span = parseInt(col.getAttribute('span') || '1', 10)
    const width = parseCssPixelSize(
      col.getAttribute('width') || getStyleValue($(col), 'width'),
      90,
      percentageBase
    )

    if (Number.isNaN(width)) {
      return
    }

    for (let i = 0; i < span; i += 1) {
      columnWidths.push(width)
    }
  })

  return columnWidths
}

function getTableWidthPixelBase($table: ReturnType<typeof $>): number {
  const styleWidth = getStyleValue($table, 'width')
  const widthAttr = $table.attr('width') || ''
  const rawWidth = styleWidth || widthAttr

  if (!rawWidth || rawWidth.trim() === '100%') {
    return 0
  }

  return parseCssPixelSize(rawWidth, 0)
}

function getFallbackText(node: Descendant): string {
  if (Text.isText(node)) {
    return node.text
  }

  const caption =
    SlateElement.isElement(node) && node.type === 'table' && 'caption' in node
      ? String((node as SlateElement & { caption?: string }).caption || '')
      : ''

  return `${caption}${node.children.map(child => getFallbackText(child)).join('')}`
}

function parseCellHtml(
  elem: DOMElement,
  children: Descendant[],
  editor: IDomEditor
): TableCellElement {
  const $elem = $(elem)
  const cellText = $elem.text().replace(/\s+/gm, ' ').trim()

  // Unsupported block descendants (for example a nested table) are
  // deliberately degraded to their text content. Filtering them outright
  // loses pasted content, while keeping the node would violate the table
  // cell schema. Preserve the original child order while applying that
  // explicit fallback.
  children = children.flatMap<Descendant>(child => {
    if (Text.isText(child)) {
      return [child]
    }
    if (editor.isInline(child)) {
      return [child]
    }
    if (isSupportedTableCellBlock(editor, child)) {
      return [child]
    }

    const fallbackText = getFallbackText(child)

    return fallbackText ? [{ text: fallbackText }] : []
  })

  // 无 children ，则用纯文本
  if (children.length === 0) {
    children = [{ text: $elem.text().replace(/\s+/gm, ' ') }]
  }

  children = normalizeTableCellChildren(editor, children)

  const colSpan = parseInt($elem.attr('colSpan') || '1', 10)
  const rowSpan = parseInt($elem.attr('rowSpan') || '1', 10)
  const hidden = getStyleValue($elem, 'display') === 'none' && cellText.length === 0
  const width = $elem.attr('width') || 'auto'

  return {
    type: 'table-cell',
    isHeader: getTagName($elem) === 'th',
    colSpan,
    rowSpan,
    width,
    // @ts-ignore
    children,
    hidden,
  }
}

export const parseCellHtmlConf = {
  selector: 'td:not([data-w-e-type]),th:not([data-w-e-type])', // data-w-e-type 属性，留给自定义元素，保证扩展性
  parseElemHtml: parseCellHtml,
}

function parseRowHtml(
  elem: DOMElement,
  children: Descendant[],
  _editor: IDomEditor
): TableRowElement {
  const $elem = $(elem)
  const tableCellChildren: TableCellElement[] = []

  for (let i = 0; i < children.length; i += 1) {
    const child = children[i]

    // 确保是 table-cell 类型
    if (DomEditor.getNodeType(child) === 'table-cell') {
      const tableCell = child as TableCellElement

      // 如果是隐藏的单元格，则跳过（删除）
      if (tableCell.hidden) {
        continue
      }

      tableCellChildren.push(tableCell) // 只添加非隐藏的单元格
    }
  }

  // 解析行高度（style / class-mode data attr / legacy attr）
  const rowHeightRaw =
    getStyleValue($elem, 'height') || $elem.attr('data-w-e-row-height') || $elem.attr('height')
  const height = parsePixelSize(rowHeightRaw) || undefined

  return {
    type: 'table-row',
    height,
    children: tableCellChildren,
  }
}

export const parseRowHtmlConf = {
  selector: 'tr:not([data-w-e-type])', // data-w-e-type 属性，留给自定义元素，保证扩展性
  parseElemHtml: parseRowHtml,
}

function parseTableHtml(
  elem: DOMElement,
  children: Descendant[],
  _editor: IDomEditor
): TableElement {
  const $elem = $(elem)
  const caption = ($elem.find('caption').text() || '').replace(/\s+/gm, ' ').trim() || undefined

  // 计算宽度
  let tableWidth = 'auto'

  const styleWidth = getStyleValue($elem, 'width')
  const widthAttr = $elem.attr('width') || ''
  const isClassModeTable =
    $elem.hasClass('w-e-table-layout-fixed') || !!$elem.attr('data-w-e-table-height')

  if (styleWidth === '100%') {
    tableWidth = '100%'
  }
  if ($elem.attr('width') === '100%') {
    tableWidth = '100%'
  } // 兼容 v4 格式
  if (isClassModeTable && widthAttr && widthAttr !== 'auto' && widthAttr !== '100%') {
    tableWidth = widthAttr
  }

  // 计算高度
  const tableHeightRaw =
    getStyleValue($elem, 'height') || $elem.attr('data-w-e-table-height') || $elem.attr('height')
  const height = parsePixelSize(tableHeightRaw)

  const tableELement: TableElement = {
    type: 'table',
    width: tableWidth,
    caption,
    height,
    // @ts-ignore
    children: children.filter(child => DomEditor.getNodeType(child) === 'table-row'),
  }
  const tdList = $elem.find('tr')[0]?.children || []
  const colgroupElments: HTMLCollection = $elem.find('colgroup')[0]?.children || null
  const percentageBase = getTableWidthPixelBase($elem)
  const colgroupWidths = getColgroupWidths(colgroupElments, percentageBase)

  if (colgroupWidths.length > 0) {
    tableELement.columnWidths = colgroupWidths
  } else if (tdList.length > 0) {
    const columnWidths: number[] = []

    Array.from(tdList).forEach(td => {
      const colSpan = parseInt($(td).attr('colSpan') || '1', 10) // 获取 colSpan，默认为 1
      const width = parseCssPixelSize(getStyleValue($(td), 'width'), 90, percentageBase) // 获取 width，默认为 90

      // 根据 colSpan 的值来填充 columnWidths 数组
      columnWidths.push(width)
      for (let i = 1; i < colSpan; i += 1) {
        columnWidths.push(90)
      }
    })
    tableELement.columnWidths = columnWidths
  }
  return tableELement
}

export const parseTableHtmlConf = {
  selector: 'table:not([data-w-e-type])', // data-w-e-type 属性，留给自定义元素，保证扩展性
  parseElemHtml: parseTableHtml,
}
