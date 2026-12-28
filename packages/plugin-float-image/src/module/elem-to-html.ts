/**
 * @description elem to html
 * @author cycleccc
 */

import { DomEditor, getTextStyleMode, IDomEditor, SlateElement } from '@wangeditor-next/editor'

import { normalizeImageLoading } from '../utils/loading'
import { ImageElement } from './custom-types'

function getFloatClass(float: string): string {
  const val = (float || '').trim().toLowerCase()

  if (val === 'left') { return 'w-e-float-image-left' }
  if (val === 'right') { return 'w-e-float-image-right' }
  if (val === 'none') { return 'w-e-float-image-none' }

  return ''
}

// 生成 html 的函数
function imageToHtml(elem: SlateElement, _childrenHtml: string, editor?: IDomEditor): string {
  const {
    src, alt = '', href: link = '', loading, style = {},
  } = elem as ImageElement
  const { width = '', height = '', float = '' } = style
  const mode = getTextStyleMode(editor)
  const attr = DomEditor.escapeHtmlAttribute
  const href = attr(DomEditor.getImageHref(link))
  const normalizedLoading = normalizeImageLoading(loading)
  const loadingAttr = normalizedLoading ? ` loading="${normalizedLoading}"` : ''

  if (mode === 'class') {
    const widthData = width ? ` data-w-e-style-width="${attr(width)}"` : ''
    const heightData = height ? ` data-w-e-style-height="${attr(height)}"` : ''
    const floatData = float ? ` data-w-e-style-float="${attr(float)}"` : ''
    const floatClass = getFloatClass(float)
    const classAttr = floatClass ? ` class="${floatClass}"` : ''

    return `<img src="${attr(src)}" alt="${attr(alt)}" data-href="${href}" width="${attr(width)}" height="${attr(height)}"${classAttr}${widthData}${heightData}${floatData}${loadingAttr}/>`
  }

  let styleStr = ''

  if (width) { styleStr += `width: ${width};` }
  if (height) { styleStr += `height: ${height};` }
  if (float) { styleStr += `float: ${float};` }
  return `<img src="${attr(src)}" alt="${attr(alt)}" data-href="${href}" style="${attr(styleStr)}"${loadingAttr}/>`
}

// 配置
const conf = {
  type: 'image', // 节点 type ，重要！！！
  elemToHtml: imageToHtml,
}

export default conf
