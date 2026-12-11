import { Node } from 'slate'

import createEditor from '../../../tests/utils/create-editor'

const path = [0, 0, 0, 0, 0]
const selected = { anchor: { path, offset: 1 }, focus: { path, offset: 2 } }

function setup(config = {}, text = 'ABC') {
  const editor = createEditor({ html: `<table><tr><td>${text}</td></tr></table>`, config })

  editor.select(text === 'ABC' ? selected : editor.end([0, 0, 0]))
  return editor
}

function paste(editor: ReturnType<typeof createEditor>, html: string, plain = '') {
  const data: Record<string, string> = { 'text/html': html, 'text/plain': plain }

  editor.insertData({ files: [], getData: (type: string) => data[type] || '' } as unknown as DataTransfer)
}

function cell(editor: ReturnType<typeof createEditor>) {
  return Node.get(editor, [0, 0, 0])
}

describe('inline clipboard HTML in a table cell (#1053)', () => {
  it('replaces the selection with literal plain text when the HTML is empty', () => {
    const editor = setup()

    paste(editor, '<span></span>', '<b>P</b>')
    expect(Node.string(cell(editor))).toBe('A<b>P</b>C')
    expect(editor.getHtml()).toContain('A&lt;b&gt;P&lt;/b&gt;C')
    editor.undo()
    expect(Node.string(cell(editor))).toBe('ABC')
    expect(editor.selection).toEqual(selected)
  })

  it('applies the configured filter to the plain alternative of an empty HTML flavor', () => {
    const editor = setup({ sanitizeHtml: (html: string) => html.replace('private', 'public') })

    paste(editor, '<span></span>', 'private')
    expect(Node.string(cell(editor))).toBe('ApublicC')
  })

  it('uses the filtered HTML when the sanitizer supplies content for an empty shell', () => {
    const editor = setup({ sanitizeHtml: (html: string) => html.replace('<span></span>', '<em>public</em>') })

    paste(editor, '<span></span>', 'private')
    expect(editor.getHtml()).toContain('<p>A<em>public</em>C</p>')
  })

  it.each([
    ['empty HTML without a plain alternative', '<span></span>', '', (html: string) => html],
    ['sanitizer rejects both formats', '<span></span>', 'private', () => ''],
    ['sanitizer rejects the original empty shell', '<span data-private></span>', 'private',
      (html: string) => html.includes('data-private') ? '' : html],
    ['sanitizer leaves only source whitespace', '<strong>private</strong>', 'private', () => '<p> \n </p>'],
    ['sanitizer erases nonempty HTML', '<strong>private</strong>', 'private', () => ''],
    ['sanitizer leaves an empty element', '<strong>private</strong>', 'private', () => '<p></p>'],
  ] as const)('preserves selection and undo history when %s', (_, html, plain, sanitizeHtml) => {
    const editor = setup({ sanitizeHtml: (input: string) => input.includes('<table>') ? input : sanitizeHtml(input) })
    const initial = editor.getHtml()
    const undoCount = editor.history.undos.length

    paste(editor, html, plain)
    expect(editor.getHtml()).toBe(initial)
    expect(editor.selection).toEqual(selected)
    expect(editor.history.undos).toHaveLength(undoCount)
  })

  it.each(['inline', 'class'])('round-trips the visible space between marks in %s mode', textStyleMode => {
    const editor = setup({ textStyleMode })

    paste(editor, '<strong>one</strong>\n  <em>two</em>', 'one two')
    const output = editor.getHtml()
    const leaves = [
      { text: 'A' }, { text: 'one', bold: true }, { text: ' ' }, { text: 'two', italic: true }, { text: 'C' },
    ]

    expect(Node.get(editor, [0, 0, 0, 0])).toEqual({ type: 'paragraph', children: leaves })
    expect(output).toContain('<p>A<strong>one</strong> <em>two</em>C</p>')
    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
    expect(Node.get(editor, [0, 0, 0, 0])).toEqual({ type: 'paragraph', children: leaves })
  })

  it('keeps text siblings and marks after sanitizing the inline HTML once', () => {
    const sanitizeHtml = vi.fn((html: string) => html.replace(/<\/?p>/g, '').replace('original', 'filtered'))
    const editor = setup({ sanitizeHtml })

    sanitizeHtml.mockClear()
    paste(editor, '前<strong>original</strong>后', '前original后')
    expect(sanitizeHtml).toHaveBeenCalledTimes(1)
    expect(sanitizeHtml).toHaveBeenCalledWith('前<strong>original</strong>后')
    expect(editor.getHtml()).toContain('<p>A前<strong>filtered</strong>后C</p>')
    editor.undo()
    expect(editor.selection).toEqual(selected)
    expect(Node.string(cell(editor))).toBe('ABC')
  })

  it('clips a link at a Slate text offset without splitting a surrogate pair', () => {
    const editor = setup({ maxLength: 3 }, 'A')

    paste(editor, '<a href="/docs">B😀C</a>', 'B😀C')
    expect(Node.string(cell(editor))).toBe('AB')
    expect(editor.getHtml()).toMatch(/<a [^>]*href="\/docs"[^>]*>B<\/a>/)
  })

  it('keeps a complete surrogate pair when it exactly fits maxLength', () => {
    const editor = setup({ maxLength: 4 }, 'A')
    const emoji = '\u{1F600}'

    paste(editor, `<a href="/docs">B${emoji}C</a>`, `B${emoji}C`)
    expect(Node.string(cell(editor))).toBe(`AB${emoji}`)
    expect(editor.getHtml()).toContain(`>B${emoji}</a>`)
  })

  it.each([
    [1, 'A'],
    [2, 'A<strong>甲</strong>'],
    [3, 'A<strong>甲</strong><em>乙</em>'],
  ] as const)('inserts only the formatted prefix that fits maxLength=%i', (maxLength, content) => {
    const editor = setup({ maxLength }, 'A')
    const undoCount = editor.history.undos.length

    paste(editor, '<strong>甲</strong><em>乙</em>', '甲乙')
    expect(editor.getHtml()).toContain(`<p>${content}</p>`)
    expect(editor.history.undos).toHaveLength(undoCount + (maxLength > 1 ? 1 : 0))
    if (maxLength > 1) {
      editor.undo()
      expect(Node.string(cell(editor))).toBe('A')
    }
  })
})
describe('inline clipboard HTML line breaks and preformatted whitespace', () => {
  it.each([
    ['bare strong', '<strong>one<br>two</strong>', { bold: true }],
    ['nested marks', '<strong><em>one<br>two</em></strong>', { bold: true, italic: true }],
  ])('keeps a line break nested in %s', (_, html, marks) => {
    const editor = setup()

    paste(editor, html)
    const cellNode = Node.get(editor, [0, 0, 0]) as any
    const children = cellNode.children[0].children

    // The break is hoisted out of the marks so it stays a line break instead
    // of being dropped or turning into a nested paragraph.
    expect(Node.string(cellNode)).toBe('Aone\ntwoC')
    expect(children).toEqual([
      { text: 'A' },
      { text: 'one', ...marks },
      { text: '\n' },
      { text: 'two', ...marks },
      { text: 'C' },
    ])
  })

  it.each([
    ['a direct br', '<a href="/docs">x</a><br>y'],
    ['a br inside a span', '<span><a href="/docs">x</a><br>y</span>'],
  ])('keeps text after %s in a mixed inline fragment', (_, html) => {
    const editor = setup()

    paste(editor, html)
    expect(Node.string(cell(editor))).toBe('Ax\nyC')
    expect(editor.getHtml()).toContain('href="/docs"')
  })

  it('preserves newlines and horizontal spaces in white-space: pre-wrap', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-wrap">a  b\nc</span>')
    expect(Node.string(cell(editor))).toBe('Aa  b\ncC')
  })

  it('collapses horizontal spaces but keeps newlines in white-space: pre-line', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-line">a  \t b\nc</span>')
    expect(Node.string(cell(editor))).toBe('Aa b\ncC')
  })

  it('lets a nested normal declaration opt out of pre-wrap', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-wrap">a\n<span style="white-space: normal">b\nc</span></span>')
    expect(Node.string(cell(editor))).toBe('Aa\nb cC')
  })

  it('keeps tabs in white-space: pre-wrap', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-wrap">a\tb</span>')
    expect(Node.string(cell(editor))).toBe('Aa\tbC')
  })

  it('keeps a pre-wrap fragment that only holds line breaks', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-wrap">\n</span>')
    expect(Node.string(cell(editor))).toBe('A\nC')
  })

  it.each(['inherit', 'unset'])('resolves white-space: %s from the parent', value => {
    const editor = setup()

    paste(editor, `<span style="white-space: pre-wrap"><span style="white-space: ${value}">a\nb</span></span>`)
    expect(Node.string(cell(editor))).toBe('Aa\nbC')
  })

  it('treats white-space: initial as normal inside a pre-wrap parent', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-wrap"><span style="white-space: initial">a\nb</span></span>')
    expect(Node.string(cell(editor))).toBe('Aa bC')
  })

  it('treats CRLF as a single line break', () => {
    const editor = setup()

    paste(editor, '<span style="white-space: pre-wrap">a\r\nb</span>')
    expect(Node.string(cell(editor))).toBe('Aa\nbC')
  })
})
