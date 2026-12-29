/**
 * @description to html
 * @author wangfupeng
 */

import { DomEditor, getTextStyleMode, IDomEditor } from '@wangeditor-next/core'
import { Element } from 'slate'

import { ImageElement } from './custom-types'
import { normalizeImageLoading } from './helper'

function imageToHtml(elemNode: Element, _childrenHtml: string, editor?: IDomEditor): string {
  const {
    src, alt = '', href: link = '', width = '', height = '', loading, style = {},
  } = elemNode as ImageElement
  const { width: styleWidth = '', height: styleHeight = '' } = style
  const normalizedLoading = normalizeImageLoading(loading)
  const loadingAttr = normalizedLoading ? ` loading="${normalizedLoading}"` : ''
  const mode = getTextStyleMode(editor)
  const attr = DomEditor.escapeHtmlAttribute
  const { href, dataHref } = DomEditor.getImageHrefAttributes(link)

  let imageHtml = ''

  if (mode === 'class') {
    // class 模式下不输出 inline style
    const exportedWidth = width || styleWidth
    const exportedHeight = height || styleHeight
    const widthData = styleWidth ? ` data-w-e-style-width="${attr(styleWidth)}"` : ''
    const heightData = styleHeight ? ` data-w-e-style-height="${attr(styleHeight)}"` : ''

    imageHtml = `<img src="${attr(src)}" alt="${attr(alt)}" ${dataHref} width="${attr(exportedWidth)}" height="${attr(exportedHeight)}"${widthData}${heightData}${loadingAttr}/>`
  } else {
    let styleStr = ''

    if (styleWidth) { styleStr += `width: ${styleWidth};` }
    if (styleHeight) { styleStr += `height: ${styleHeight};` }
    imageHtml = `<img src="${attr(src)}" alt="${attr(alt)}" ${dataHref} width="${attr(width)}" height="${attr(height)}" style="${attr(styleStr)}"${loadingAttr}/>`
  }

  return href ? `<a href="${href}" target="_blank">${imageHtml}</a>` : imageHtml
}

export const imageToHtmlConf = {
  type: 'image',
  elemToHtml: imageToHtml,
}
