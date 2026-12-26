import { Editor, Element, Node, Range, Transforms } from 'slate'

import createEditor from '../../../tests/utils/create-editor'
import flushPromises from '../../../tests/utils/flush-promises'
import { Boot } from '../../editor/src'
import attachmentModule from '../../plugin-attachment/src'
import { insertAttachment } from '../../plugin-attachment/src/module/menu/helper'
import { normalizeTableCellChildren } from '../src/module/helpers'

Boot.registerModule(attachmentModule as any)

const ATTACHMENT_NODE = {
  type: 'attachment',
  fileName: 'p.pdf',
  link: 'https://example.com/p.pdf',
  children: [{ text: '' }],
}

function createTableEditor() {
  return createEditor({
    content: [
      {
        type: 'table',
        width: 'auto',
        children: [
          {
            type: 'table-row',
            children: [
              { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: 'A' }] }] },
              { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: 'B' }] }] },
            ],
          },
        ],
        columnWidths: [100, 100],
        scrollWidth: 200,
        height: 40,
      },
    ],
  })
}

function createTableWithSurroundingParagraphsEditor() {
  return createEditor({
    content: [
      { type: 'paragraph', children: [{ text: 'Before' }] },
      {
        type: 'table',
        width: 'auto',
        children: [
          {
            type: 'table-row',
            children: [
              {
                type: 'table-cell',
                children: [{ type: 'paragraph', children: [{ text: 'Alpha' }] }],
              },
              {
                type: 'table-cell',
                children: [{ type: 'paragraph', children: [{ text: 'Beta' }] }],
              },
            ],
          },
        ],
        columnWidths: [100, 100],
        scrollWidth: 200,
        height: 40,
      },
      { type: 'paragraph', children: [{ text: 'After' }] },
    ],
  })
}

function getAttachments(editor: ReturnType<typeof createEditor>) {
  const attachments: Array<{ node: Record<string, any>; path: number[] }> = []

  for (const [node, path] of Node.nodes(editor)) {
    if (Element.isElement(node) && node.type === 'attachment') {
      attachments.push({ node: node as Record<string, any>, path: path as number[] })
    }
  }

  return attachments
}

function getFirstCell(editor: ReturnType<typeof createEditor>) {
  return (editor.children[0] as any).children[0].children[0]
}

function copySelection(editor: ReturnType<typeof createEditor>) {
  const store: Record<string, string> = {}
  const data = {
    files: [],
    setData(type: string, value: string) {
      store[type] = value
    },
    getData(type: string) {
      return store[type] || ''
    },
  }

  editor.setFragmentData(data as unknown as DataTransfer)
  return data as unknown as DataTransfer
}

function pasteAt(
  editor: ReturnType<typeof createEditor>,
  data: DataTransfer,
  path: number[],
  offset: number
) {
  editor.select({ path, offset })
  editor.insertData(data)
}

describe('table cell inline normalization and single-cell fragment paste', () => {
  it('wraps direct cell inline HTML imports into a legal paragraph and keeps an empty paragraph after delete', async () => {
    const html = [
      '<table><tbody><tr><td>',
      '<a data-w-e-type="attachment" data-w-e-is-void data-w-e-is-inline ',
      'href="https://example.com/a.pdf" download="a.pdf">a.pdf</a>',
      '</td></tr></tbody></table>',
    ].join('')
    const editor = createEditor({ html })

    await flushPromises()

    expect(getFirstCell(editor).children).toEqual([
      {
        type: 'paragraph',
        children: [
          { text: '' },
          {
            type: 'attachment',
            link: 'https://example.com/a.pdf',
            fileName: 'a.pdf',
            children: [{ text: '' }],
          },
          { text: '' },
        ],
      },
    ])

    const firstHtml = editor.getHtml()

    editor.setHtml(firstHtml)
    await flushPromises()

    expect(getFirstCell(editor).children.map((child: any) => child.type)).toEqual(['paragraph'])
    expect(getAttachments(editor)).toHaveLength(1)

    editor.select({ path: [0, 0, 0, 0, 2], offset: 0 })
    editor.deleteBackward('character')
    await flushPromises()
    expect(getFirstCell(editor).children).toEqual([{ type: 'paragraph', children: [{ text: '' }] }])
    expect(editor.getHtml()).toContain('<td')
    expect(editor.getHtml()).not.toMatch(/<td[^>]*><\/td>/)
    editor.destroy()
  })

  it('normalizes bare inline children generically for link, formula, mention and attachment types', () => {
    const inlineTypes = new Set(['link', 'formula', 'mention', 'attachment'])
    const stubEditor = {
      isInline: (node: any) => Element.isElement(node) && inlineTypes.has(node.type),
    } as any
    const normalized = normalizeTableCellChildren(stubEditor, [
      {
        type: 'attachment',
        fileName: 'a.pdf',
        link: 'https://example.com/a.pdf',
        children: [{ text: '' }],
      } as any,
      { text: 'mid' },
      { type: 'mention', value: 'u', children: [{ text: '' }] } as any,
      { type: 'formula', value: 'x', children: [{ text: '' }] } as any,
    ])

    expect(normalized).toHaveLength(1)
    expect(normalized[0]).toEqual({
      type: 'paragraph',
      children: [
        { text: '' },
        {
          type: 'attachment',
          fileName: 'a.pdf',
          link: 'https://example.com/a.pdf',
          children: [{ text: '' }],
        },
        { text: 'mid' },
        { type: 'mention', value: 'u', children: [{ text: '' }] },
        { text: '' },
        { type: 'formula', value: 'x', children: [{ text: '' }] },
        { text: '' },
      ],
    })
  })

  it('normalizes malformed top-level cell inline nodes inserted through Slate transforms without looping', async () => {
    const editor = createTableEditor()

    await flushPromises()
    editor.select({ path: [0, 0, 0, 0, 0], offset: 1 })
    Transforms.insertNodes(editor, ATTACHMENT_NODE as any, { at: [0, 0, 0, 0] })
    await flushPromises()

    const cellChildren = getFirstCell(editor).children

    expect(cellChildren.every((child: any) => child.type === 'paragraph')).toBe(true)
    expect(getAttachments(editor)).toHaveLength(1)
    editor.destroy()
  })

  it('preserves attachments when pasting a range copied from a cell into the same or another cell', async () => {
    const source = createTableEditor()

    await flushPromises()
    source.select({ path: [0, 0, 0, 0, 0], offset: 1 })
    insertAttachment(source, 'p.pdf', 'https://example.com/p.pdf')
    await flushPromises()
    source.select({
      anchor: Editor.start(source, [0, 0, 0, 0]),
      focus: Editor.end(source, [0, 0, 0, 0]),
    })

    const copied = copySelection(source)

    pasteAt(source, copied, [0, 0, 1, 0, 0], 1)

    expect(getAttachments(source)).toHaveLength(2)
    expect(getFirstCell(source).children[0].children).toContainEqual(
      expect.objectContaining({
        type: 'attachment',
        fileName: 'p.pdf',
        link: 'https://example.com/p.pdf',
      })
    )
    expect((source.children[0] as any).children[0].children[1].children[0].children).toContainEqual(
      expect.objectContaining({
        type: 'attachment',
        fileName: 'p.pdf',
        link: 'https://example.com/p.pdf',
      })
    )

    const target = createTableEditor()

    await flushPromises()
    pasteAt(target, copied, [0, 0, 0, 0, 0], 1)
    expect(getAttachments(target)).toHaveLength(1)
    expect(getAttachments(target)[0].node).toMatchObject({
      type: 'attachment',
      fileName: 'p.pdf',
      link: 'https://example.com/p.pdf',
    })
    expect(getFirstCell(target).children.every((child: any) => child.type === 'paragraph')).toBe(
      true
    )

    source.destroy()
    target.destroy()
  })

  it('preserves a selected inline-void attachment when pasted into the same or another cell', async () => {
    const source = createTableEditor()

    await flushPromises()
    source.select({ path: [0, 0, 0, 0, 0], offset: 1 })
    insertAttachment(source, 'v.pdf', 'https://example.com/v.pdf')
    await flushPromises()
    const attachmentPath = getAttachments(source)[0].path

    Transforms.select(source, attachmentPath)
    const copied = copySelection(source)

    pasteAt(source, copied, [0, 0, 1, 0, 0], 0)

    expect(getAttachments(source)).toHaveLength(2)
    expect(getAttachments(source).every(item => item.node.fileName === 'v.pdf')).toBe(true)

    const target = createTableEditor()

    await flushPromises()
    pasteAt(target, copied, [0, 0, 1, 0, 0], 0)
    expect(getAttachments(target)).toHaveLength(1)
    expect(getAttachments(target)[0].node).toMatchObject({
      type: 'attachment',
      fileName: 'v.pdf',
      link: 'https://example.com/v.pdf',
    })
    expect((target.children[0] as any).children[0].children[1].children[0].children).toContainEqual(
      expect.objectContaining({ type: 'attachment', fileName: 'v.pdf' })
    )

    source.destroy()
    target.destroy()
  })

  it('preserves forward and backward cross-cell selections when normalizing bare inline or text nodes', async () => {
    const forwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(forwardEditor, {
      anchor: { path: [1, 0, 0, 0, 0], offset: 2 },
      focus: { path: [1, 0, 1, 0, 0], offset: 3 },
    })
    Transforms.insertNodes(forwardEditor, ATTACHMENT_NODE as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(forwardEditor.selection).toEqual({
      anchor: { path: [1, 0, 0, 1, 0], offset: 2 },
      focus: { path: [1, 0, 1, 0, 0], offset: 3 },
    })
    expect(Range.isForward(forwardEditor.selection!)).toBe(true)
    expect((forwardEditor.children[1] as any).children[0].children[0].children).toHaveLength(2)
    forwardEditor.destroy()

    const backwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(backwardEditor, {
      anchor: { path: [1, 0, 1, 0, 0], offset: 3 },
      focus: { path: [1, 0, 0, 0, 0], offset: 2 },
    })
    Transforms.insertNodes(backwardEditor, ATTACHMENT_NODE as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(backwardEditor.selection).toEqual({
      anchor: { path: [1, 0, 1, 0, 0], offset: 3 },
      focus: { path: [1, 0, 0, 1, 0], offset: 2 },
    })
    expect(Range.isBackward(backwardEditor.selection!)).toBe(true)
    backwardEditor.destroy()

    // Endpoint directly on a bare text child that gets wrapped into a paragraph
    const bareForwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Editor.withoutNormalizing(bareForwardEditor, () => {
      Transforms.insertNodes(bareForwardEditor, { text: 'Bare' } as any, { at: [1, 0, 0, 0] })
      Transforms.select(bareForwardEditor, {
        anchor: { path: [1, 0, 0, 0], offset: 2 },
        focus: { path: [1, 0, 1, 0, 0], offset: 1 },
      })
    })
    await flushPromises()

    expect(bareForwardEditor.selection).toEqual({
      anchor: { path: [1, 0, 0, 0, 0], offset: 2 },
      focus: { path: [1, 0, 1, 0, 0], offset: 1 },
    })
    expect(Range.isForward(bareForwardEditor.selection!)).toBe(true)
    bareForwardEditor.destroy()

    const bareBackwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Editor.withoutNormalizing(bareBackwardEditor, () => {
      Transforms.insertNodes(bareBackwardEditor, { text: 'Bare' } as any, { at: [1, 0, 0, 0] })
      Transforms.select(bareBackwardEditor, {
        anchor: { path: [1, 0, 1, 0, 0], offset: 1 },
        focus: { path: [1, 0, 0, 0], offset: 2 },
      })
    })
    await flushPromises()

    expect(bareBackwardEditor.selection).toEqual({
      anchor: { path: [1, 0, 1, 0, 0], offset: 1 },
      focus: { path: [1, 0, 0, 0, 0], offset: 2 },
    })
    expect(Range.isBackward(bareBackwardEditor.selection!)).toBe(true)
    bareBackwardEditor.destroy()
  })

  it('preserves forward and backward cross-table-boundary selections when normalizing a table cell', async () => {
    // Forward: outside-before paragraph -> inside cell
    const beforeForwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(beforeForwardEditor, {
      anchor: { path: [0, 0], offset: 2 },
      focus: { path: [1, 0, 0, 0, 0], offset: 3 },
    })
    Transforms.insertNodes(beforeForwardEditor, { text: 'Lead' } as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(beforeForwardEditor.selection).toEqual({
      anchor: { path: [0, 0], offset: 2 },
      focus: { path: [1, 0, 0, 1, 0], offset: 3 },
    })
    expect(Range.isForward(beforeForwardEditor.selection!)).toBe(true)
    beforeForwardEditor.destroy()

    // Backward: inside cell -> outside-before paragraph
    const beforeBackwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(beforeBackwardEditor, {
      anchor: { path: [1, 0, 0, 0, 0], offset: 3 },
      focus: { path: [0, 0], offset: 2 },
    })
    Transforms.insertNodes(beforeBackwardEditor, { text: 'Lead' } as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(beforeBackwardEditor.selection).toEqual({
      anchor: { path: [1, 0, 0, 1, 0], offset: 3 },
      focus: { path: [0, 0], offset: 2 },
    })
    expect(Range.isBackward(beforeBackwardEditor.selection!)).toBe(true)
    beforeBackwardEditor.destroy()

    // Forward: inside cell -> outside-after paragraph
    const afterForwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(afterForwardEditor, {
      anchor: { path: [1, 0, 0, 0, 0], offset: 1 },
      focus: { path: [2, 0], offset: 3 },
    })
    Transforms.insertNodes(afterForwardEditor, ATTACHMENT_NODE as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(afterForwardEditor.selection).toEqual({
      anchor: { path: [1, 0, 0, 1, 0], offset: 1 },
      focus: { path: [2, 0], offset: 3 },
    })
    expect(Range.isForward(afterForwardEditor.selection!)).toBe(true)
    afterForwardEditor.destroy()

    // Backward: outside-after paragraph -> inside cell
    const afterBackwardEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(afterBackwardEditor, {
      anchor: { path: [2, 0], offset: 3 },
      focus: { path: [1, 0, 0, 0, 0], offset: 1 },
    })
    Transforms.insertNodes(afterBackwardEditor, ATTACHMENT_NODE as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(afterBackwardEditor.selection).toEqual({
      anchor: { path: [2, 0], offset: 3 },
      focus: { path: [1, 0, 0, 1, 0], offset: 1 },
    })
    expect(Range.isBackward(afterBackwardEditor.selection!)).toBe(true)
    afterBackwardEditor.destroy()

    // Selection completely outside the table remains untouched
    const outsideEditor = createTableWithSurroundingParagraphsEditor()

    await flushPromises()
    Transforms.select(outsideEditor, {
      anchor: { path: [0, 0], offset: 1 },
      focus: { path: [0, 0], offset: 4 },
    })
    Transforms.insertNodes(outsideEditor, ATTACHMENT_NODE as any, { at: [1, 0, 0, 0] })
    await flushPromises()

    expect(outsideEditor.selection).toEqual({
      anchor: { path: [0, 0], offset: 1 },
      focus: { path: [0, 0], offset: 4 },
    })
    outsideEditor.destroy()
  })
})
