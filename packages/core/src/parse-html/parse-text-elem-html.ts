/**
 * @description parse text html
 * @author wangfupeng
 */

import { Dom7Array } from 'dom7'
import { Text } from 'slate'

import { IDomEditor } from '../editor/interface'
import { keepsAuthoredNewline, replaceSpace160 } from './helper'
import { PARSE_STYLE_HTML_FN_LIST } from './index'

/**
 * 处理 text elem ，如 <span> <strong> <em> 等（并不是 DOM Text Node）
 * @param $text $text
 * @param editor editor
 * @returns slate text
 */
function parseTextElemHtml($text: Dom7Array, editor: IDomEditor): Text {
  const elem = $text[0]

  if (!keepsAuthoredNewline(elem)) {
    // 去掉 html 格式化带来的换行和 tab；注意不能压缩普通空格，
    // 否则会丢失连续空格和 emsp 等宽字符
    const walker = document.createTreeWalker(elem, NodeFilter.SHOW_TEXT)
    const textNodes: CharacterData[] = []

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      textNodes.push(node as CharacterData)
    }
    textNodes.forEach(node => { node.data = node.data.replace(/[\r\n\t]+/g, '') })
  }

  // <br> 还原为换行字符，而不是当作 HTML 标签处理
  Array.from(elem.querySelectorAll('br')).forEach(br => br.replaceWith('\n'))

  // 用 textContent ，不能用 .text() 。后者无法识别 text 开头和末尾的 &nbsp;
  let text = elem.textContent || ''

  // 把 charCode 160 的空格（`&nbsp` 转换的），替换为 charCode 32 的空格（JS 默认的）
  text = replaceSpace160(text)

  // 生成 text node
  let textNode = { text }

  // 处理 style
  PARSE_STYLE_HTML_FN_LIST.forEach(fn => {
    textNode = fn($text[0], textNode, editor) as Text
  })

  return textNode
}

export function parseTextElemHtmlToStyle($text: Dom7Array, editor: IDomEditor): Text {
  let textNode = { text: '' }
  // 处理 style

  PARSE_STYLE_HTML_FN_LIST.forEach(fn => {
    textNode = fn($text[0], textNode, editor) as Text
  })

  return textNode
}

export default parseTextElemHtml
