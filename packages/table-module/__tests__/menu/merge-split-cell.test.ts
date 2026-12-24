import {
  Editor, Node, Path, Range, Transforms,
} from 'slate'

import createEditor from '../../../../tests/utils/create-editor'
import { TableElement } from '../../src/module/custom-types'
import MergeCell from '../../src/module/menu/MergeCell'
import SplitCell from '../../src/module/menu/SplitCell'
import { TableCursor } from '../../src/module/table-cursor'
import { EDITOR_TO_SELECTION } from '../../src/module/weak-maps'
import * as utils from '../../src/utils'
import { NodeEntryWithContext } from '../../src/utils'

function createTableContent() {
  return [
    {
      type: 'table',
      width: 'auto',
      children: [
        {
          type: 'table-row',
          children: [
            { type: 'table-cell', children: [{ text: 'A' }] },
            { type: 'table-cell', children: [{ text: 'B' }] },
          ],
        },
        {
          type: 'table-row',
          children: [
            { type: 'table-cell', children: [{ text: 'C' }] },
            { type: 'table-cell', children: [{ text: 'D' }] },
          ],
        },
      ],
      columnWidths: [60, 60],
      scrollWidth: 120,
      height: 62,
    },
  ]
}

function createMergedTableContent() {
  return [
    {
      type: 'table',
      width: 'auto',
      children: [
        {
          type: 'table-row',
          children: [
            {
              type: 'table-cell',
              isHeader: true,
              rowSpan: 2,
              colSpan: 2,
              children: [{ text: 'Merged' }],
            },
          ],
        },
        {
          type: 'table-row',
          children: [],
        },
      ],
      columnWidths: [60, 60],
      scrollWidth: 120,
      height: 62,
    },
  ]
}

function createContextSelection(editor, rows: number[][][]): NodeEntryWithContext[][] {
  return rows.map(row => row.map(path => [
    [Node.get(editor, path as any) as any, path as any],
    {
      rtl: 0,
      ltr: 1,
      ttb: 1,
      btt: 0,
    },
  ]))
}

describe('table merge and split menus', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('MergeCell merges selected cells into the base cell and clears the batch selection', () => {
    const editor = createEditor({ content: createTableContent() })
    const menu = new MergeCell()
    const unselectSpy = vi.spyOn(TableCursor, 'unselect').mockImplementation(() => {})

    EDITOR_TO_SELECTION.set(
      editor,
      createContextSelection(editor, [
        [
          [0, 0, 0],
          [0, 0, 1],
        ],
        [
          [0, 1, 0],
          [0, 1, 1],
        ],
      ]),
    )

    menu.exec(editor, '')

    const table = editor.children[0] as TableElement
    const baseCell = table.children[0].children[0]

    expect(baseCell.rowSpan).toBe(2)
    expect(baseCell.colSpan).toBe(2)
    expect(Node.string(baseCell)).toBe('ABCD')
    expect(table.children[0].children).toHaveLength(1)
    expect(Editor.hasPath(editor, [0, 0, 1])).toBe(false)
    expect(unselectSpy).toHaveBeenCalledWith(editor)
  })

  test('MergeCell is disabled without a valid common table selection and tolerates move failures', () => {
    const editor = createEditor({ content: createTableContent() })
    const menu = new MergeCell()

    expect(menu.isDisabled(editor)).toBe(true)

    EDITOR_TO_SELECTION.set(
      editor,
      createContextSelection(editor, [
        [
          [0, 0, 0],
          [0, 0, 1],
        ],
      ]),
    )
    vi.spyOn(utils, 'hasCommon').mockReturnValue(false)

    expect(menu.isDisabled(editor)).toBe(true)

    vi.restoreAllMocks()
    const moveSpy = vi.spyOn(Transforms, 'moveNodes').mockImplementation(() => {
      throw new Error('move failed')
    })
    const removeSpy = vi.spyOn(Transforms, 'removeNodes').mockImplementation(() => {})
    const setNodesSpy = vi.spyOn(Transforms, 'setNodes').mockImplementation(() => {})

    EDITOR_TO_SELECTION.set(
      editor,
      createContextSelection(editor, [
        [
          [0, 0, 0],
          [0, 0, 1],
        ],
      ]),
    )

    expect(() => menu.merge(editor)).not.toThrow()
    expect(moveSpy).toHaveBeenCalled()
    expect(removeSpy).not.toHaveBeenCalled()
    expect(setNodesSpy).toHaveBeenCalledWith(editor, { rowSpan: 1, colSpan: 2 }, { at: [0, 0, 0] })
  })

  test('SplitCell splits a merged header cell back into normal cells', () => {
    const editor = createEditor({ content: createMergedTableContent() })
    const menu = new SplitCell()

    editor.selection = {
      anchor: { path: [0, 0, 0, 0], offset: 0 },
      focus: { path: [0, 0, 0, 0], offset: 0 },
    }

    expect(menu.isDisabled(editor)).toBe(false)

    menu.exec(editor, '')

    const table = editor.children[0] as TableElement
    const firstRow = table.children[0]
    const secondRow = table.children[1]

    expect(firstRow.children).toHaveLength(2)
    expect(secondRow.children).toHaveLength(2)
    expect(firstRow.children[0].rowSpan).toBe(1)
    expect(firstRow.children[0].colSpan).toBe(1)
    expect(firstRow.children[1].isHeader).toBe(true)
    expect(secondRow.children.every(cell => !cell.isHeader)).toBe(true)
    expect(firstRow.children[1].children[0]).toMatchObject({ type: 'paragraph' })
    expect(secondRow.children.every(cell => (cell.children[0] as any).type === 'paragraph')).toBe(true)
  })

  test('SplitCell is disabled for normal cells and no-ops without a table selection', () => {
    const editor = createEditor({ content: createTableContent() })
    const menu = new SplitCell()

    editor.selection = {
      anchor: { path: [0, 0, 0, 0], offset: 0 },
      focus: { path: [0, 0, 0, 0], offset: 0 },
    }

    expect(menu.isDisabled(editor)).toBe(true)
    vi.spyOn(Editor, 'nodes').mockReturnValue((function* () {
      yield* []
    }()) as any)

    expect(() => menu.split(editor, {})).not.toThrow()
  })

  test('SplitCell falls back to row-end insertion and warns when later rows are missing', () => {
    const editor = createEditor({ content: createMergedTableContent() })
    const menu = new SplitCell()
    const nodeSpy = vi.spyOn(Editor, 'node')
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    editor.selection = {
      anchor: { path: [0, 0, 0, 0], offset: 0 },
      focus: { path: [0, 0, 0, 0], offset: 0 },
    }

    let insertCall = 0

    vi.spyOn(Transforms, 'insertNodes').mockImplementation((_editor, _node, options: any) => {
      insertCall += 1
      if (insertCall === 1 && JSON.stringify(options.at) === JSON.stringify([0, 0, 1])) {
        throw new Error('insert at original position failed')
      }
    })
    nodeSpy.mockImplementation((_editor, path: any) => {
      if (JSON.stringify(path) === JSON.stringify([0, 1])) {
        throw new Error('row missing')
      }
      return [{ type: 'table-row', children: [{ type: 'table-cell' }] } as any, path]
    })

    menu.exec(editor, '')

    expect(warnSpy).toHaveBeenCalled()
  })

  test('SplitCell appends to the end of a shorter target row when the computed column is out of range', () => {
    const editor = createEditor({ content: createMergedTableContent() })
    const menu = new SplitCell()
    const insertSpy = vi.spyOn(Transforms, 'insertNodes').mockImplementation(() => {})
    const nodeSpy = vi.spyOn(Editor, 'node')

    editor.selection = {
      anchor: { path: [0, 0, 0, 0], offset: 0 },
      focus: { path: [0, 0, 0, 0], offset: 0 },
    }

    nodeSpy.mockImplementation((_editor, path: any) => {
      if (JSON.stringify(path) === JSON.stringify([0, 1])) {
        return [{ type: 'table-row', children: [] } as any, path]
      }

      return [Node.get(editor, path as any) as any, path]
    })

    menu.split(editor, {})

    expect(insertSpy).toHaveBeenCalledWith(
      editor,
      expect.objectContaining({ type: 'table-cell' }),
      { at: [0, 1, 0] },
    )
  })
})

function createDefaultEmptyTableContent(rows = 4, cols = 3) {
  return [
    {
      type: 'table',
      width: 'auto',
      columnWidths: Array(cols).fill(60),
      children: Array.from({ length: rows }, (_row, rowIndex) => ({
        type: 'table-row',
        height: 30,
        children: Array.from({ length: cols }, () => ({
          type: 'table-cell',
          ...(rowIndex === 0 ? { isHeader: true } : {}),
          children: [{ type: 'paragraph', children: [{ text: '' }] }],
        })),
      })),
    },
  ]
}

function selectCellRect(
  editor: ReturnType<typeof createEditor>,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number,
) {
  editor.select({
    anchor: Editor.start(editor, [0, startRow, startCol]),
    focus: Editor.end(editor, [0, endRow, endCol]),
  })
}

describe('MergeCell empty placeholder handling (Issue #1081)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test.each([
    {
      label: '1x2',
      start: [1, 0] as const,
      end: [1, 1] as const,
      rowSpan: 1,
      colSpan: 2,
      rowCellCounts: [3, 2, 3, 3],
    },
    {
      label: '1x3',
      start: [1, 0] as const,
      end: [1, 2] as const,
      rowSpan: 1,
      colSpan: 3,
      rowCellCounts: [3, 1, 3, 3],
    },
    {
      label: '2x1',
      start: [1, 0] as const,
      end: [2, 0] as const,
      rowSpan: 2,
      colSpan: 1,
      rowCellCounts: [3, 3, 2, 3],
    },
    {
      label: '2x2',
      start: [1, 0] as const,
      end: [2, 1] as const,
      rowSpan: 2,
      colSpan: 2,
      rowCellCounts: [3, 2, 1, 3],
    },
  ])(
    'merges $label empty cells in a 4x3 table into one empty paragraph, one undo step, and supports split/round-trip',
    ({
      start, end, rowSpan, colSpan, rowCellCounts,
    }) => {
      const editor = createEditor({ content: createDefaultEmptyTableContent(4, 3) })
      const mergeMenu = new MergeCell()
      const splitMenu = new SplitCell()

      editor.clearHistory!()
      selectCellRect(editor, start[0], start[1], end[0], end[1])
      expect(mergeMenu.isDisabled(editor)).toBe(false)

      mergeMenu.exec(editor, '')

      const table = editor.children[0] as TableElement
      const baseCell = table.children[start[0]].children[start[1]]

      expect(baseCell.rowSpan).toBe(rowSpan)
      expect(baseCell.colSpan).toBe(colSpan)
      expect(baseCell.children).toEqual([{ type: 'paragraph', children: [{ text: '' }] }])
      expect(table.children.map(row => row.children.length)).toEqual(rowCellCounts)
      expect(editor.history.undos).toHaveLength(1)

      const mergedHtml = editor.getHtml()

      expect(mergedHtml).not.toContain('<p><br></p><p><br></p>')

      const reparsed = createEditor({ html: mergedHtml })
      const reparsedBaseCell = (reparsed.children[0] as TableElement).children[start[0]].children[start[1]]

      expect(reparsedBaseCell.rowSpan).toBe(rowSpan)
      expect(reparsedBaseCell.colSpan).toBe(colSpan)
      expect(reparsedBaseCell.children).toEqual([{ type: 'paragraph', children: [{ text: '' }] }])

      // Undo restores original 4x3 cells and single empty paragraphs
      editor.undo!()
      const undoneTable = editor.children[0] as TableElement

      expect(undoneTable.children.map(row => row.children.length)).toEqual([3, 3, 3, 3])
      expect(undoneTable.children[start[0]].children[start[1]].rowSpan ?? 1).toBe(1)
      expect(undoneTable.children[start[0]].children[start[1]].colSpan ?? 1).toBe(1)

      // Redo re-applies the merge cleanly
      editor.redo!()
      const redoneTable = editor.children[0] as TableElement

      expect(redoneTable.children.map(row => row.children.length)).toEqual(rowCellCounts)
      expect(redoneTable.children[start[0]].children[start[1]].children).toEqual([
        { type: 'paragraph', children: [{ text: '' }] },
      ])

      // Subsequent SplitCell restores all 4x3 cells cleanly
      editor.select(Editor.start(editor, [0, start[0], start[1]]))
      expect(splitMenu.isDisabled(editor)).toBe(false)
      splitMenu.exec(editor, '')

      const splitTable = editor.children[0] as TableElement

      expect(splitTable.children.map(row => row.children.length)).toEqual([3, 3, 3, 3])
      expect(splitTable.children[start[0]].children[start[1]].rowSpan).toBe(1)
      expect(splitTable.children[start[0]].children[start[1]].colSpan).toBe(1)
    },
  )

  test('merges D + empty and empty + G into a single non-empty paragraph, while A + B keeps two paragraphs in order', () => {
    const mergeMenu = new MergeCell()

    // D + empty
    const dEmptyEditor = createEditor({
      html: '<table><tbody><tr><td><p>D</p></td><td><p><br></p></td></tr></tbody></table>',
    })

    dEmptyEditor.clearHistory!()
    selectCellRect(dEmptyEditor, 0, 0, 0, 1)
    mergeMenu.exec(dEmptyEditor, '')
    expect((dEmptyEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: 'D' }] },
    ])
    expect(dEmptyEditor.history.undos).toHaveLength(1)

    // empty + G
    const emptyGEditor = createEditor({
      html: '<table><tbody><tr><td><p><br></p></td><td><p>G</p></td></tr></tbody></table>',
    })

    emptyGEditor.clearHistory!()
    selectCellRect(emptyGEditor, 0, 0, 0, 1)
    mergeMenu.exec(emptyGEditor, '')
    expect((emptyGEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: 'G' }] },
    ])
    expect(emptyGEditor.history.undos).toHaveLength(1)

    emptyGEditor.undo!()
    expect((emptyGEditor.children[0] as TableElement).children[0].children).toHaveLength(2)
    expect((emptyGEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: '' }] },
    ])
    expect((emptyGEditor.children[0] as TableElement).children[0].children[1].children).toEqual([
      { type: 'paragraph', children: [{ text: 'G' }] },
    ])

    // A + B keeps two separate paragraphs in reading order
    const abEditor = createEditor({
      html: '<table><tbody><tr><td><p>A</p></td><td><p>B</p></td></tr></tbody></table>',
    })

    abEditor.clearHistory!()
    selectCellRect(abEditor, 0, 0, 0, 1)
    mergeMenu.exec(abEditor, '')
    expect((abEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: 'A' }] },
      { type: 'paragraph', children: [{ text: 'B' }] },
    ])
    expect(abEditor.history.undos).toHaveLength(1)

    // empty + G + empty + H keeps G then H with no leading/middle empty paragraphs
    const mixedEditor = createEditor({
      html: [
        '<table><tbody>',
        '<tr><td><p><br></p></td><td><p>G</p></td></tr>',
        '<tr><td><p><br></p></td><td><p>H</p></td></tr>',
        '</tbody></table>',
      ].join(''),
    })

    selectCellRect(mixedEditor, 0, 0, 1, 1)
    mergeMenu.exec(mixedEditor, '')
    expect((mixedEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: 'G' }] },
      { type: 'paragraph', children: [{ text: 'H' }] },
    ])
  })

  test('preserves image-only, generic inline-void, empty inline-link, and block-void cells whose Node.string is empty', () => {
    const mergeMenu = new MergeCell()

    // 1. empty + image-only cell (inline void)
    const imageEditor = createEditor({
      html: [
        '<table><tbody><tr>',
        '<td><p><br></p></td>',
        '<td><p><img src="https://example.com/pic.png" alt="pic" /></p></td>',
        '</tr></tbody></table>',
      ].join(''),
    })
    const imageCellBefore = (imageEditor.children[0] as TableElement).children[0].children[1]

    expect(Node.string(imageCellBefore)).toBe('')
    selectCellRect(imageEditor, 0, 0, 0, 1)
    mergeMenu.exec(imageEditor, '')

    const mergedImageCell = (imageEditor.children[0] as TableElement).children[0].children[0]

    expect(mergedImageCell.children).toHaveLength(1)
    expect(imageEditor.getHtml()).toContain('https://example.com/pic.png')

    // 2. image-only cell + empty
    const reverseImageEditor = createEditor({
      html: [
        '<table><tbody><tr>',
        '<td><p><img src="https://example.com/pic2.png" alt="pic2" /></p></td>',
        '<td><p><br></p></td>',
        '</tr></tbody></table>',
      ].join(''),
    })

    selectCellRect(reverseImageEditor, 0, 0, 0, 1)
    mergeMenu.exec(reverseImageEditor, '')
    expect((reverseImageEditor.children[0] as TableElement).children[0].children[0].children).toHaveLength(1)
    expect(reverseImageEditor.getHtml()).toContain('https://example.com/pic2.png')

    // 3. Generic custom inline-void node (unknown plugin type, no hardcoded node type)
    const inlineVoidEditor = createEditor({
      content: [
        {
          type: 'table',
          width: 'auto',
          columnWidths: [60, 60],
          children: [
            {
              type: 'table-row',
              children: [
                { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: '' }] }] },
                {
                  type: 'table-cell',
                  children: [
                    {
                      type: 'paragraph',
                      children: [
                        { text: '' },
                        { type: 'custom-inline-void', payload: 'x', children: [{ text: '' }] } as any,
                        { text: '' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    })
    const origIsInline = inlineVoidEditor.isInline
    const origIsVoid = inlineVoidEditor.isVoid

    inlineVoidEditor.isInline = elem => (elem as any).type === 'custom-inline-void' || origIsInline(elem)
    inlineVoidEditor.isVoid = elem => (elem as any).type === 'custom-inline-void' || origIsVoid(elem)

    expect(Node.string((inlineVoidEditor.children[0] as TableElement).children[0].children[1])).toBe('')
    selectCellRect(inlineVoidEditor, 0, 0, 0, 1)
    mergeMenu.exec(inlineVoidEditor, '')

    const mergedInlineVoidCell = (inlineVoidEditor.children[0] as TableElement).children[0].children[0]

    expect(mergedInlineVoidCell.children).toHaveLength(1)
    expect((mergedInlineVoidCell.children[0] as any).children).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'custom-inline-void', payload: 'x' })]),
    )

    // 4. Empty inline non-void node (e.g. link with empty text)
    const emptyLinkEditor = createEditor({
      content: [
        {
          type: 'table',
          width: 'auto',
          columnWidths: [60, 60],
          children: [
            {
              type: 'table-row',
              children: [
                { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: '' }] }] },
                {
                  type: 'table-cell',
                  children: [
                    {
                      type: 'paragraph',
                      children: [
                        { text: '' },
                        { type: 'link', url: 'https://example.com', children: [{ text: '' }] } as any,
                        { text: '' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    })

    expect(Node.string((emptyLinkEditor.children[0] as TableElement).children[0].children[1])).toBe('')
    selectCellRect(emptyLinkEditor, 0, 0, 0, 1)
    mergeMenu.exec(emptyLinkEditor, '')

    const mergedLinkCell = (emptyLinkEditor.children[0] as TableElement).children[0].children[0]

    expect(mergedLinkCell.children).toHaveLength(1)
    expect((mergedLinkCell.children[0] as any).children).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'link', url: 'https://example.com' })]),
    )

    // 5. Block-level void node (video / generic block void whose Node.string is empty)
    const blockVoidEditor = createEditor({
      content: [
        {
          type: 'table',
          width: 'auto',
          columnWidths: [60, 60],
          children: [
            {
              type: 'table-row',
              children: [
                { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: '' }] }] },
                {
                  type: 'table-cell',
                  children: [
                    { type: 'custom-block-void', id: 'v1', children: [{ text: '' }] } as any,
                  ],
                },
              ],
            },
          ],
        },
      ],
    })
    const origBlockIsVoid = blockVoidEditor.isVoid

    blockVoidEditor.isVoid = elem => (elem as any).type === 'custom-block-void' || origBlockIsVoid(elem)

    expect(Node.string((blockVoidEditor.children[0] as TableElement).children[0].children[1])).toBe('')
    selectCellRect(blockVoidEditor, 0, 0, 0, 1)
    mergeMenu.exec(blockVoidEditor, '')

    const mergedBlockVoidCell = (blockVoidEditor.children[0] as TableElement).children[0].children[0]

    expect(mergedBlockVoidCell.children).toEqual([
      expect.objectContaining({ type: 'custom-block-void', id: 'v1' }),
    ])
  })

  test('does not swallow whitespace-only cells or multi-empty-paragraph cells', () => {
    const mergeMenu = new MergeCell()

    const whitespaceEditor = createEditor({
      content: [
        {
          type: 'table',
          width: 'auto',
          columnWidths: [60, 60],
          children: [
            {
              type: 'table-row',
              children: [
                { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: '' }] }] },
                { type: 'table-cell', children: [{ type: 'paragraph', children: [{ text: ' ' }] }] },
              ],
            },
          ],
        },
      ],
    })

    selectCellRect(whitespaceEditor, 0, 0, 0, 1)
    mergeMenu.exec(whitespaceEditor, '')
    expect((whitespaceEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: ' ' }] },
    ])

    const multiEmptyEditor = createEditor({
      html: [
        '<table><tbody><tr>',
        '<td><p><br></p></td>',
        '<td><p><br></p><p><br></p></td>',
        '</tr></tbody></table>',
      ].join(''),
    })

    selectCellRect(multiEmptyEditor, 0, 0, 0, 1)
    mergeMenu.exec(multiEmptyEditor, '')
    expect((multiEmptyEditor.children[0] as TableElement).children[0].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: '' }] },
      { type: 'paragraph', children: [{ text: '' }] },
    ])
  })

  test.each(['inline', 'class'])(
    'keeps merged table setHtml(getHtml()) round-trip stable in %s textStyleMode',
    mode => {
      const editor = createEditor({
        config: { textStyleMode: mode },
        html: [
          '<table><tbody>',
          '<tr><th><p><br></p></th><th><p><br></p></th><th><p><br></p></th></tr>',
          '<tr><td><p><br></p></td><td><p><br></p></td><td><p><br></p></td></tr>',
          '<tr><td><p><br></p></td><td><p><br></p></td><td><p><br></p></td></tr>',
          '<tr><td><p><br></p></td><td><p><br></p></td><td><p><br></p></td></tr>',
          '</tbody></table>',
        ].join(''),
      })
      const mergeMenu = new MergeCell()

      selectCellRect(editor, 1, 0, 2, 1)
      mergeMenu.exec(editor, '')

      const html1 = editor.getHtml()

      editor.setHtml(html1)
      const html2 = editor.getHtml()
      const reparsed = createEditor({ config: { textStyleMode: mode }, html: html1 })

      expect(html2).toBe(html1)
      expect(reparsed.getHtml()).toBe(html1)
      expect((reparsed.children[0] as TableElement).children[1].children[0]).toMatchObject({
        rowSpan: 2,
        colSpan: 2,
        children: [{ type: 'paragraph', children: [{ text: '' }] }],
      })
    },
  )

  test('keeps merge as one undoable step alongside automatic ResizeObserver measurements', async () => {
    let resizeCallback: ResizeObserverCallback | undefined

    vi.stubGlobal('ResizeObserver', class {
      constructor(cb: ResizeObserverCallback) { resizeCallback = cb }
      observe() {}
      disconnect() {}
    })

    const editor = createEditor({ content: createDefaultEmptyTableContent(4, 3) })
    const mergeMenu = new MergeCell()

    resizeCallback?.(
      [{ contentRect: { width: 180, height: 244 } } as ResizeObserverEntry],
      {} as ResizeObserver,
    )
    await Promise.resolve()
    editor.clearHistory!()

    selectCellRect(editor, 1, 0, 2, 1)
    mergeMenu.exec(editor, '')
    await Promise.resolve()
    resizeCallback?.(
      [{ contentRect: { width: 180, height: 244 } } as ResizeObserverEntry],
      {} as ResizeObserver,
    )

    expect(editor.history.undos).toHaveLength(1)
    editor.undo!()
    expect((editor.children[0] as TableElement).children.map(r => r.children.length)).toEqual([3, 3, 3, 3])
    expect(editor.history.undos).toHaveLength(0)
    expect(editor.history.redos).toHaveLength(1)
  })

  test('collapses selection inside base cell after vertical and 2x2 empty merges without leaking into adjacent cells', () => {
    const mergeMenu = new MergeCell()
    const splitMenu = new SplitCell()

    // 1. 2x3 populated table: vertical merge of empty middle column [0,0,1] + [0,1,1]
    const verticalEditor = createEditor({
      html: [
        '<table><tbody>',
        '<tr><td><p>A</p></td><td><p><br></p></td><td><p>C</p></td></tr>',
        '<tr><td><p>D</p></td><td><p><br></p></td><td><p>F</p></td></tr>',
        '</tbody></table>',
      ].join(''),
    })

    verticalEditor.clearHistory!()
    selectCellRect(verticalEditor, 0, 1, 1, 1)
    const selectionBeforeMerge = verticalEditor.selection

    mergeMenu.exec(verticalEditor, '')

    expect(verticalEditor.selection).not.toBeNull()
    expect(Range.isCollapsed(verticalEditor.selection!)).toBe(true)
    expect(Path.isDescendant(verticalEditor.selection!.anchor.path, [0, 0, 1])).toBe(true)
    expect(Path.isDescendant(verticalEditor.selection!.focus.path, [0, 0, 1])).toBe(true)
    expect(verticalEditor.history.undos).toHaveLength(1)

    // SplitCell is immediately enabled on the merged cell without re-selecting
    expect(splitMenu.isDisabled(verticalEditor)).toBe(false)

    // Subsequent formatting and typing immediately after merge only affect the merged cell,
    // never adjacent unselected C, D, or F
    verticalEditor.addMark('bold', true)
    verticalEditor.insertText('X')

    const table = verticalEditor.children[0] as TableElement
    const cellA = table.children[0].children[0]
    const mergedCell = table.children[0].children[1]
    const cellC = table.children[0].children[2]
    const cellD = table.children[1].children[0]
    const cellF = table.children[1].children[1]

    expect(Node.string(cellA)).toBe('A')
    expect(Node.string(mergedCell)).toBe('X')
    expect((mergedCell.children[0] as any).children).toEqual([{ text: 'X', bold: true }])
    expect(cellC.children).toEqual([{ type: 'paragraph', children: [{ text: 'C' }] }])
    expect(cellD.children).toEqual([{ type: 'paragraph', children: [{ text: 'D' }] }])
    expect(cellF.children).toEqual([{ type: 'paragraph', children: [{ text: 'F' }] }])

    // 1b. Pure vertical merge undo/redo restores original 2x3 grid + selection and keeps redo collapsed
    const undoRedoEditor = createEditor({
      html: [
        '<table><tbody>',
        '<tr><td><p>A</p></td><td><p><br></p></td><td><p>C</p></td></tr>',
        '<tr><td><p>D</p></td><td><p><br></p></td><td><p>F</p></td></tr>',
        '</tbody></table>',
      ].join(''),
    })

    undoRedoEditor.clearHistory!()
    selectCellRect(undoRedoEditor, 0, 1, 1, 1)
    mergeMenu.exec(undoRedoEditor, '')
    expect(undoRedoEditor.history.undos).toHaveLength(1)

    undoRedoEditor.undo!()
    expect((undoRedoEditor.children[0] as TableElement).children.map(r => r.children.length)).toEqual([3, 3])
    expect(undoRedoEditor.selection).toEqual(selectionBeforeMerge)

    undoRedoEditor.redo!()
    expect(Range.isCollapsed(undoRedoEditor.selection!)).toBe(true)
    expect(Path.isDescendant(undoRedoEditor.selection!.anchor.path, [0, 0, 1])).toBe(true)
    expect(Path.isDescendant(undoRedoEditor.selection!.focus.path, [0, 0, 1])).toBe(true)

    // 2. 2x3 populated table: 2x2 empty merge [0,0,0]..[0,1,1] must not leak into C
    const rectEditor = createEditor({
      html: [
        '<table><tbody>',
        '<tr><td><p><br></p></td><td><p><br></p></td><td><p>C</p></td></tr>',
        '<tr><td><p><br></p></td><td><p><br></p></td><td><p>F</p></td></tr>',
        '</tbody></table>',
      ].join(''),
    })

    rectEditor.clearHistory!()
    selectCellRect(rectEditor, 0, 0, 1, 1)
    mergeMenu.exec(rectEditor, '')

    expect(rectEditor.selection).not.toBeNull()
    expect(Range.isCollapsed(rectEditor.selection!)).toBe(true)
    expect(Path.isDescendant(rectEditor.selection!.anchor.path, [0, 0, 0])).toBe(true)
    expect(Path.isDescendant(rectEditor.selection!.focus.path, [0, 0, 0])).toBe(true)
    expect(rectEditor.history.undos).toHaveLength(1)

    rectEditor.addMark('bold', true)
    rectEditor.insertText('Y')

    const rectTable = rectEditor.children[0] as TableElement

    expect(rectTable.children[0].children[1].children).toEqual([
      { type: 'paragraph', children: [{ text: 'C' }] },
    ])
    expect(rectTable.children[1].children[0].children).toEqual([
      { type: 'paragraph', children: [{ text: 'F' }] },
    ])
  })
})
