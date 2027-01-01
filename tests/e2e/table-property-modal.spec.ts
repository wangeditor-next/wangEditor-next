import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const EMPTY_4X3_TABLE_HTML = [
  '<table><tbody>',
  '<tr><th></th><th></th><th></th></tr>',
  '<tr><td></td><td></td><td></td></tr>',
  '<tr><td></td><td></td><td></td></tr>',
  '<tr><td></td><td></td><td></td></tr>',
  '</tbody></table><p><br></p>',
].join('')

const getEditable = (page: Page) => page.locator('[data-testid="editor-textarea"] [contenteditable="true"]')

async function openPropertyModal(page: Page, menuKey: 'setTableProperty' | 'setTableCellProperty') {
  await page.evaluate(html => {
    const editor = (window as any).wangEditorExampleBridge?.editor

    if (!editor) {
      throw new Error('editor instance is not ready')
    }
    editor.setHtml(html)
  }, EMPTY_4X3_TABLE_HTML)

  const cell = getEditable(page).locator('table tr').nth(1).locator('td').first()

  await expect(cell).toBeVisible()
  await cell.click()

  const menuBtn = page.locator(`.w-e-hover-bar [data-menu-key="${menuKey}"]`)

  await expect(menuBtn).toBeVisible()
  await menuBtn.click()

  const modal = page.locator('.w-e-modal:visible')

  await expect(modal).toBeVisible()
  await expect(modal.locator('.w-e-table-property-modal')).toBeVisible()
  return modal
}

async function measureModalLayout(page: Page) {
  return page.evaluate(() => {
    const modals = Array.from(document.querySelectorAll<HTMLElement>('.w-e-modal'))
    const modal = modals.find(el => getComputedStyle(el).display !== 'none')

    if (!modal) {
      throw new Error('visible modal not found')
    }

    const round = (v: number) => Math.round(v * 100) / 100
    const rectOf = (el: Element | null) => {
      if (!el) { return null }
      const r = el.getBoundingClientRect()

      return {
        x: round(r.x),
        y: round(r.y),
        width: round(r.width),
        height: round(r.height),
        right: round(r.right),
        bottom: round(r.bottom),
        midY: round(r.y + r.height / 2),
      }
    }
    const textMidY = (el: Element | null) => {
      if (!el) { return null }
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode()

      while (node) {
        if (node.textContent && node.textContent.trim()) {
          const range = document.createRange()

          range.selectNodeContents(node)
          const r = range.getBoundingClientRect()

          return round(r.y + r.height / 2)
        }
        node = walker.nextNode()
      }
      return null
    }

    const modalRect = rectOf(modal)!
    const closeRect = rectOf(modal.querySelector('.btn-close'))!
    const selectTriggerRect = rectOf(modal.querySelector('.w-e-table-property-select-trigger'))!
    const selectValueRect = rectOf(modal.querySelector('.w-e-table-property-select-value'))!
    const numberRect = rectOf(modal.querySelector('.w-e-table-property-number'))!
    const submitRect = rectOf(modal.querySelector('.button-container button'))!

    const overlapX = Math.max(
      0,
      Math.min(closeRect.right, selectTriggerRect.right) - Math.max(closeRect.x, selectTriggerRect.x)
    )
    const overlapY = Math.max(
      0,
      Math.min(closeRect.bottom, selectTriggerRect.bottom) - Math.max(closeRect.y, selectTriggerRect.y)
    )

    const rows = Array.from(modal.querySelectorAll('.babel-container')).map(row => {
      const rowRect = rectOf(row)!
      const label = row.querySelector('.w-e-table-property-label')
      const labelCenter = textMidY(label)

      return {
        label: label?.textContent?.trim() || '',
        height: rowRect.height,
        labelOffset: labelCenter != null ? round(Math.abs(labelCenter - rowRect.midY)) : 999,
      }
    })

    const leakedSpanMargins = Array.from(modal.querySelectorAll('.babel-container span'))
      .map(span => parseFloat(getComputedStyle(span).marginBottom || '0'))
      .filter(mb => mb !== 0)

    const colorGroups = Array.from(modal.querySelectorAll('.color-group')).map(cg => {
      const cgRect = rectOf(cg)!
      const blockRect = rectOf(cg.querySelector('.color-group-block'))!
      const lblRect = rectOf(cg.querySelector('.color-group-label'))!

      return {
        width: cgRect.width,
        blockOffset: round(Math.abs(blockRect.midY - cgRect.midY)),
        labelOffset: round(Math.abs(lblRect.midY - cgRect.midY)),
      }
    })

    const alignButtonWidths = Array.from(
      modal.querySelectorAll('.w-e-table-property-align-button')
    ).map(btn => round(btn.getBoundingClientRect().width))

    const verticalAlignButtonWidths = Array.from(
      modal.querySelectorAll('.w-e-table-property-segment-button:not(.w-e-table-property-align-button)')
    ).map(btn => round(btn.getBoundingClientRect().width))

    return {
      closeOverlapsRow1: overlapX > 0 && overlapY > 0,
      closeBottom: closeRect.bottom,
      selectTriggerTop: selectTriggerRect.y,
      selectValueOffset: round(Math.abs(selectValueRect.midY - selectTriggerRect.midY)),
      numberWidth: numberRect.width,
      gapBelowSubmit: round(modalRect.bottom - submitRect.bottom),
      rows,
      leakedSpanMargins,
      colorGroups,
      alignButtonWidths,
      verticalAlignButtonWidths,
    }
  })
}

test.describe('Table Property and Cell Property Modal Layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/examples/default-mode.html')
    await page.getByTestId('btn-create').click()
    await expect(getEditable(page)).toBeVisible()
  })

  test('renders TableProperty modal without overlap, alignment drift, or bottom clipping', async ({
    page,
  }) => {
    const modal = await openPropertyModal(page, 'setTableProperty')
    const metrics = await measureModalLayout(page)

    expect(metrics.closeOverlapsRow1).toBe(false)
    expect(metrics.selectTriggerTop).toBeGreaterThanOrEqual(metrics.closeBottom)
    expect(metrics.leakedSpanMargins).toEqual([])
    expect(metrics.rows).toHaveLength(4)

    const rowHeights = metrics.rows.map(r => r.height)

    expect(Math.max(...rowHeights) - Math.min(...rowHeights)).toBeLessThanOrEqual(1)
    for (const row of metrics.rows) {
      expect(row.labelOffset).toBeLessThanOrEqual(1)
    }

    expect(metrics.selectValueOffset).toBeLessThanOrEqual(1)
    expect(metrics.colorGroups).toHaveLength(2)
    for (const cg of metrics.colorGroups) {
      expect(cg.blockOffset).toBeLessThanOrEqual(1)
      expect(cg.labelOffset).toBeLessThanOrEqual(1)
      expect(cg.width).toBeLessThanOrEqual(168)
    }
    expect(metrics.numberWidth).toBe(128)
    expect(metrics.gapBelowSubmit).toBeGreaterThanOrEqual(12)

    // Verify select dropdown opens visibly and applies selection
    const selectTrigger = modal.locator('.w-e-table-property-select-trigger')
    const selectPanel = modal.locator('.w-e-table-property-select-panel')

    await selectTrigger.click()
    await expect(selectPanel).toBeVisible()
    await selectPanel.locator('.w-e-table-property-select-option[data-value="dashed"]').click()
    await expect(selectPanel).toBeHidden()
    await expect(modal.locator('input[name="borderStyle"]')).toHaveValue('dashed')

    // Verify color picker panel opens visibly and applies selection
    const borderColorGroup = modal.locator('.color-group[data-mark="color"]')

    await borderColorGroup.click()
    const colorPanel = borderColorGroup.locator('.w-e-drop-panel')

    await expect(colorPanel).toBeVisible()
    const firstColorSwatch = colorPanel.locator('li[data-value]:not(.clear)').first()
    const chosenColor = await firstColorSwatch.getAttribute('data-value')

    await firstColorSwatch.click()
    await expect(colorPanel).toBeHidden()
    await expect(modal.locator('input[name="borderColor"]')).toHaveValue(chosenColor || '')

    // Submit and verify table node updated
    await modal.locator('.button-container button').click()
    const tableProps = await page.evaluate(() => {
      const editor = (window as any).wangEditorExampleBridge?.editor
      const table = editor?.children?.[0]

      return { borderStyle: table?.borderStyle, borderColor: table?.borderColor }
    })

    expect(tableProps).toEqual({
      borderStyle: 'dashed',
      borderColor: chosenColor,
    })
  })

  test('renders CellProperty modal with uniform rows, 36px align buttons, and interactive panels', async ({
    page,
  }) => {
    const modal = await openPropertyModal(page, 'setTableCellProperty')
    const metrics = await measureModalLayout(page)

    expect(metrics.closeOverlapsRow1).toBe(false)
    expect(metrics.selectTriggerTop).toBeGreaterThanOrEqual(metrics.closeBottom)
    expect(metrics.leakedSpanMargins).toEqual([])
    expect(metrics.rows).toHaveLength(6)

    const rowHeights = metrics.rows.map(r => r.height)

    expect(Math.max(...rowHeights) - Math.min(...rowHeights)).toBeLessThanOrEqual(1)
    for (const row of metrics.rows) {
      expect(row.labelOffset).toBeLessThanOrEqual(1)
    }

    expect(metrics.selectValueOffset).toBeLessThanOrEqual(1)
    expect(metrics.colorGroups).toHaveLength(2)
    for (const cg of metrics.colorGroups) {
      expect(cg.blockOffset).toBeLessThanOrEqual(1)
      expect(cg.labelOffset).toBeLessThanOrEqual(1)
      expect(cg.width).toBeLessThanOrEqual(168)
    }
    expect(metrics.numberWidth).toBe(128)
    expect(metrics.gapBelowSubmit).toBeGreaterThanOrEqual(12)

    expect(metrics.alignButtonWidths).toHaveLength(4)
    for (const width of metrics.alignButtonWidths) {
      expect(Math.abs(width - 36)).toBeLessThanOrEqual(1)
    }
    expect(metrics.verticalAlignButtonWidths).toHaveLength(3)
    for (const width of metrics.verticalAlignButtonWidths) {
      expect(width).toBeGreaterThanOrEqual(48)
    }

    // Verify background color picker + alignment buttons + submit work end-to-end
    const bgColorGroup = modal.locator('.color-group[data-mark="bgColor"]')

    await bgColorGroup.click()
    const bgPanel = bgColorGroup.locator('.w-e-drop-panel')

    await expect(bgPanel).toBeVisible()
    const swatch = bgPanel.locator('li[data-value]:not(.clear)').first()
    const chosenBg = await swatch.getAttribute('data-value')

    await swatch.click()
    await expect(bgPanel).toBeHidden()

    await modal.locator('.w-e-table-property-align-button[data-value="center"]').click()
    await modal.locator('.w-e-table-property-segment-button[data-value="middle"]').click()
    await modal.locator('.button-container button').click()

    const cellProps = await page.evaluate(() => {
      const editor = (window as any).wangEditorExampleBridge?.editor
      const cell = editor?.children?.[0]?.children?.[1]?.children?.[0]

      return {
        backgroundColor: cell?.backgroundColor,
        textAlign: cell?.textAlign,
        verticalAlign: cell?.verticalAlign,
      }
    })

    expect(cellProps).toEqual({
      backgroundColor: chosenBg,
      textAlign: 'center',
      verticalAlign: 'middle',
    })
  })
})
