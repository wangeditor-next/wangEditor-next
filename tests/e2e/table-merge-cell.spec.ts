import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

interface MergeMetrics {
  trHeights: number[]
  undos: number
  html: string
  rows: Array<Array<{
    rowSpan: number
    colSpan: number
    childCount: number
    texts: string[]
  }>>
}

async function createCleanEditor(page: Page) {
  await page.goto('/examples/default-mode.html')
  await page.getByTestId('btn-create').click()
  await page.evaluate(() => {
    const editor = (window as any).wangEditorExampleBridge?.editor

    if (!editor) {
      throw new Error('editor not ready')
    }
    editor.setHtml('<p><br></p>')
    editor.focus()
  })
}

async function insertDefault4x3Table(page: Page) {
  await createCleanEditor(page)

  const insertTableBtn = page.getByTestId('editor-toolbar').locator('[data-menu-key="insertTable"]')

  await expect(insertTableBtn).toBeVisible()
  await expect(insertTableBtn).not.toHaveClass(/disabled/)
  await insertTableBtn.click()
  await page.locator('.w-e-panel-content-table').waitFor({ state: 'visible' })
  await page.locator('.w-e-panel-content-table td[data-x="2"][data-y="3"]').click()
  await expect(page.locator('[data-testid="editor-textarea"] table tr')).toHaveCount(4)
  await expect.poll(async () => {
    return page.locator('[data-testid="editor-textarea"] table tr').evaluateAll(
      rows => rows.every(row => row.getBoundingClientRect().height > 0),
    )
  }).toBe(true)
}

async function dragSelectCells(
  page: Page,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number,
) {
  const getBox = async (rowIndex: number, colIndex: number) => {
    const cell = page
      .locator('[data-testid="editor-textarea"] table tr')
      .nth(rowIndex)
      .locator('th, td')
      .nth(colIndex)
    const box = await cell.boundingBox()

    if (!box) {
      throw new Error(`Cell (${rowIndex}, ${colIndex}) bounding box is null`)
    }
    return box
  }

  const startBox = await getBox(startRow, startCol)
  const endBox = await getBox(endRow, endCol)

  await page.mouse.move(startBox.x + startBox.width / 2, startBox.y + startBox.height / 2)
  await page.mouse.down()
  await page.mouse.move(endBox.x + endBox.width / 2, endBox.y + endBox.height / 2, { steps: 6 })
  await page.mouse.up()
}

async function clickMergeButton(page: Page) {
  const mergeBtn = page.locator('.w-e-hover-bar [data-menu-key="mergeTableCell"]:not(.disabled)')

  await expect(mergeBtn).toBeVisible()
  await mergeBtn.click()
}

async function readMergeMetrics(page: Page): Promise<MergeMetrics> {
  return page.evaluate(() => {
    const editor = (window as any).wangEditorExampleBridge.editor
    const trElements = Array.from(
      document.querySelectorAll<HTMLTableRowElement>('[data-testid="editor-textarea"] table tr'),
    )
    const trHeights = trElements.map(tr => Number(tr.getBoundingClientRect().height.toFixed(2)))
    const table = editor.children.find((node: any) => node?.type === 'table')

    const collectText = (node: any): string => {
      if (typeof node?.text === 'string') {
        return node.text
      }
      if (!Array.isArray(node?.children)) {
        return ''
      }
      return node.children.map(collectText).join('')
    }

    return {
      trHeights,
      undos: editor.history.undos.length,
      html: editor.getHtml(),
      rows: (table?.children || []).map((row: any) => row.children.map((cell: any) => ({
        rowSpan: cell.rowSpan ?? 1,
        colSpan: cell.colSpan ?? 1,
        childCount: cell.children.length,
        texts: cell.children.map(collectText),
      }))),
    }
  })
}

test.describe('table merge cell height regression (#1081)', () => {
  for (const scenario of [
    {
      name: '1x2',
      start: [1, 0] as const,
      end: [1, 1] as const,
      rowSpan: 1,
      colSpan: 2,
      rowCellCounts: [3, 2, 3, 3],
    },
    {
      name: '1x3',
      start: [1, 0] as const,
      end: [1, 2] as const,
      rowSpan: 1,
      colSpan: 3,
      rowCellCounts: [3, 1, 3, 3],
    },
    {
      name: '2x1',
      start: [1, 0] as const,
      end: [2, 0] as const,
      rowSpan: 2,
      colSpan: 1,
      rowCellCounts: [3, 3, 2, 3],
    },
    {
      name: '2x2',
      start: [1, 0] as const,
      end: [2, 1] as const,
      rowSpan: 2,
      colSpan: 2,
      rowCellCounts: [3, 2, 1, 3],
    },
  ]) {
    test(`merging ${scenario.name} empty cells in a 4x3 table keeps row heights unchanged and uses one undo step`, async ({ page }) => {
      await insertDefault4x3Table(page)
      await page.evaluate(() => {
        (window as any).wangEditorExampleBridge.editor.clearHistory()
      })

      const before = await readMergeMetrics(page)

      await dragSelectCells(page, scenario.start[0], scenario.start[1], scenario.end[0], scenario.end[1])
      await clickMergeButton(page)

      await expect.poll(async () => {
        const current = await readMergeMetrics(page)

        return current.rows.map(row => row.length)
      }).toEqual(scenario.rowCellCounts)

      const after = await readMergeMetrics(page)
      const mergedCell = after.rows[scenario.start[0]][scenario.start[1]]

      expect(mergedCell.rowSpan).toBe(scenario.rowSpan)
      expect(mergedCell.colSpan).toBe(scenario.colSpan)
      expect(mergedCell.childCount).toBe(1)
      expect(mergedCell.texts).toEqual([''])
      expect(after.trHeights).toEqual(before.trHeights)
      expect(after.undos - before.undos).toBe(1)
      expect(after.html).not.toContain('<p><br></p><p><br></p>')

      // Undo restores all rows, cells, and exact heights
      await page.evaluate(() => {
        (window as any).wangEditorExampleBridge.editor.undo()
      })
      await expect.poll(async () => {
        const undone = await readMergeMetrics(page)

        return undone.rows.map(row => row.length)
      }).toEqual([3, 3, 3, 3])

      const undone = await readMergeMetrics(page)

      expect(undone.trHeights).toEqual(before.trHeights)
      expect(undone.undos).toBe(before.undos)

      // Redo and SplitCell remain stable
      await page.evaluate(() => {
        (window as any).wangEditorExampleBridge.editor.redo()
      })
      await expect.poll(async () => {
        const redone = await readMergeMetrics(page)

        return redone.rows.map(row => row.length)
      }).toEqual(scenario.rowCellCounts)

      await page
        .locator('[data-testid="editor-textarea"] table tr')
        .nth(scenario.start[0])
        .locator('th, td')
        .nth(scenario.start[1])
        .click()
      const splitBtn = page.locator('.w-e-hover-bar [data-menu-key="splitTableCell"]:not(.disabled)')

      await expect(splitBtn).toBeVisible()
      await splitBtn.click()
      await expect.poll(async () => {
        const split = await readMergeMetrics(page)

        return split.rows.map(row => row.length)
      }).toEqual([3, 3, 3, 3])
    })
  }

  test('merges D+empty and empty+G into one paragraph without row growth, while A+B keeps two paragraphs', async ({ page }) => {
    const cases = [
      {
        html: '<table><tbody><tr><td><p>D</p></td><td><p><br></p></td></tr></tbody></table>',
        expectedTexts: ['D'],
        expectSameHeight: true,
      },
      {
        html: '<table><tbody><tr><td><p><br></p></td><td><p>G</p></td></tr></tbody></table>',
        expectedTexts: ['G'],
        expectSameHeight: true,
      },
      {
        html: '<table><tbody><tr><td><p>A</p></td><td><p>B</p></td></tr></tbody></table>',
        expectedTexts: ['A', 'B'],
        expectSameHeight: false,
      },
    ]

    for (const item of cases) {
      await createCleanEditor(page)
      await page.evaluate(html => {
        const editor = (window as any).wangEditorExampleBridge.editor

        editor.setHtml(html)
        editor.clearHistory()
      }, item.html)

      await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(2)
      const before = await readMergeMetrics(page)

      await dragSelectCells(page, 0, 0, 0, 1)
      await clickMergeButton(page)
      await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(1)

      const after = await readMergeMetrics(page)

      expect(after.rows[0][0].texts).toEqual(item.expectedTexts)
      expect(after.rows[0][0].childCount).toBe(item.expectedTexts.length)
      expect(after.undos - before.undos).toBe(1)
      if (item.expectSameHeight) {
        expect(after.trHeights).toEqual(before.trHeights)
      }
    }
  })

  test('keeps selection inside merged cell on 2x3 vertical empty merge so formatting does not affect adjacent cells', async ({ page }) => {
    await createCleanEditor(page)
    await page.evaluate(() => {
      const editor = (window as any).wangEditorExampleBridge.editor

      editor.setHtml([
        '<table><tbody>',
        '<tr><td><p>A</p></td><td><p><br></p></td><td><p>C</p></td></tr>',
        '<tr><td><p>D</p></td><td><p><br></p></td><td><p>F</p></td></tr>',
        '</tbody></table>',
      ].join(''))
      editor.clearHistory()
    })

    await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(6)
    const before = await readMergeMetrics(page)

    await dragSelectCells(page, 0, 1, 1, 1)
    await clickMergeButton(page)
    await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(5)

    const afterMerge = await page.evaluate(() => {
      const editor = (window as any).wangEditorExampleBridge.editor

      return {
        selection: editor.selection,
        undos: editor.history.undos.length,
      }
    })

    expect(afterMerge.undos).toBe(1)
    expect(afterMerge.selection).not.toBeNull()
    expect(afterMerge.selection.anchor).toEqual(afterMerge.selection.focus)
    expect(afterMerge.selection.anchor.path.slice(0, 3)).toEqual([0, 0, 1])

    // Subsequent bold + text insertion immediately after merge must only affect the merged cell,
    // leaving adjacent unselected C and D untouched
    await page.evaluate(() => {
      const editor = (window as any).wangEditorExampleBridge.editor

      editor.addMark('bold', true)
      editor.insertText('X')
    })

    const afterEdit = await readMergeMetrics(page)

    expect(afterEdit.rows[0][0].texts).toEqual(['A'])
    expect(afterEdit.rows[0][1].texts).toEqual(['X'])
    expect(afterEdit.rows[0][2].texts).toEqual(['C'])
    expect(afterEdit.rows[1][0].texts).toEqual(['D'])
    expect(afterEdit.rows[1][1].texts).toEqual(['F'])
    expect(afterEdit.html).toContain('<p><strong>X</strong></p>')
    expect(afterEdit.html).not.toContain('<strong>C</strong>')
    expect(afterEdit.html).not.toContain('<strong>D</strong>')

    // Undo text edit + undo merge restores exact 2x3 cells and heights
    await page.evaluate(() => {
      const editor = (window as any).wangEditorExampleBridge.editor

      editor.undo()
      editor.undo()
    })
    await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(6)
    const undone = await readMergeMetrics(page)

    expect(undone.trHeights).toEqual(before.trHeights)
    expect(undone.rows[0].map(cell => cell.texts)).toEqual([['A'], [''], ['C']])
    expect(undone.rows[1].map(cell => cell.texts)).toEqual([['D'], [''], ['F']])
  })

  test('preserves inline void image cell when merged with an empty base cell', async ({ page }) => {
    const inlineSvgDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"></svg>')}`

    await createCleanEditor(page)
    await page.evaluate(src => {
      const editor = (window as any).wangEditorExampleBridge.editor

      editor.setHtml(`<table><tbody><tr><td><p><br></p></td><td><p><img src="${src}" alt="cell-img" /></p></td></tr></tbody></table>`)
      editor.clearHistory()
    }, inlineSvgDataUrl)

    await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(2)

    const before = await readMergeMetrics(page)
    const beforeImg = page.locator('[data-testid="editor-textarea"] table td').nth(1).locator('img')

    expect(before.rows[0][1].texts).toEqual([''])
    await expect(beforeImg).toHaveCount(1)
    await expect(beforeImg).toHaveAttribute('alt', 'cell-img')
    await expect(beforeImg).toHaveAttribute('src', inlineSvgDataUrl)

    await dragSelectCells(page, 0, 0, 0, 1)
    await clickMergeButton(page)
    await expect(page.locator('[data-testid="editor-textarea"] table td')).toHaveCount(1)

    const after = await readMergeMetrics(page)
    const afterImg = page.locator('[data-testid="editor-textarea"] table td img')

    expect(after.rows[0][0].childCount).toBe(1)
    expect(after.rows[0][0].texts).toEqual([''])
    expect(after.undos).toBe(1)
    await expect(afterImg).toHaveCount(1)
    await expect(afterImg).toHaveAttribute('alt', 'cell-img')
    await expect(afterImg).toHaveAttribute('src', inlineSvgDataUrl)
    expect(after.html).toContain('alt="cell-img"')
  })
})
