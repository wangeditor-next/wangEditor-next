/**
 * @description parse-html helper fns
 * @author wangfupeng
 */

const REPLACE_SPACE_160_REG = new RegExp(String.fromCharCode(160), 'g')

/**
 * 把 charCode 160 的空格（`&nbsp` 转换的），替换为 charCode 32 的空格（JS 默认的）
 * @param str str
 * @returns str
 */
export function replaceSpace160(str: string): string {
  const res = str.replace(REPLACE_SPACE_160_REG, ' ')

  return res
}

// CSS white-space values that keep authored newlines as line breaks.
const KEEP_NEWLINE_WHITE_SPACE = ['pre', 'pre-wrap', 'pre-line', 'break-spaces']

/**
 * Resolve the effective white-space value from the nearest declaration.
 * Inline styles win over the legacy <pre> default, so a child can opt out with
 * `white-space: normal` or `nowrap`.
 * @param elem element to start from
 * @returns lower-case white-space value, `normal` when nothing declares it
 */
export function getWhiteSpaceValue(elem: Element | null): string {
  let current: Element | null = elem

  while (current) {
    const inline = (current as HTMLElement).style?.whiteSpace?.trim().toLowerCase()

    // `inherit` / `unset` take the parent value, `initial` is always normal.
    if (inline && inline !== 'inherit' && inline !== 'unset') {
      return inline === 'initial' ? 'normal' : inline
    }
    if (current.nodeName === 'PRE') { return 'pre' }
    current = current.parentElement
  }

  return 'normal'
}

/**
 * Whether authored newlines inside the element are content rather than
 * HTML formatting whitespace.
 * @param elem element to check
 */
export function keepsAuthoredNewline(elem: Element | null): boolean {
  return KEEP_NEWLINE_WHITE_SPACE.includes(getWhiteSpaceValue(elem))
}
