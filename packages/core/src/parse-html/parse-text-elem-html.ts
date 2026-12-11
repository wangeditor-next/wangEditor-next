/**
 * @description parse text html
 * @author wangfupeng
 */

import { Dom7Array } from 'dom7'
import { Text } from 'slate'

import { IDomEditor } from '../editor/interface'
import { replaceSpace160 } from './helper'
import { PARSE_STYLE_HTML_FN_LIST } from './index'

/**
 * 处理 text elem ，如 <span> <strong> <em> 等（并不是 DOM Text Node）
 * @param $text $text
 * @param editor editor
 * @returns slate text
 */
function parseTextElemHtml(
  $text: Dom7Array,
  editor: IDomEditor,
  preserveWhitespace = false,
): Text {
  const elem = $text[0]

  if (preserveWhitespace) {
    // Inline clipboard mode has already normalized authored whitespace and
    // hoisted nested breaks. Keep the remaining content intact.
    Array.from(elem.querySelectorAll('br')).forEach(br => br.replaceWith('\n'))
  } else if ($text.parents('pre').length === 0) {
    // 去掉 html 格式化带来的换行和 tab；注意不能压缩普通空格，
    // 否则会丢失连续空格和 emsp 等宽字符
    elem.innerHTML = elem.innerHTML.replace(/[\r\n\t]+/g, '').replace(/<br>/g, '\n')
  }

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
