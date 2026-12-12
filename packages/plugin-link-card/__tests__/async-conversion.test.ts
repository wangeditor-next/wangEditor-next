import { $ } from 'dom7'
import { Node, Transforms } from 'slate'

import createEditor from '../../../tests/utils/create-editor'
import elemToHtmlConf from '../src/module/elem-to-html'
import ConvertToLinkCard from '../src/module/menu/ConvertToLinkCard'
import parseHtmlConf from '../src/module/parse-elem-html'
import withLinkCard from '../src/module/plugin'

const LINK_URL = 'https://example.com/docs'
const LINK_TEXT = 'Example'

function defaultChildren() {
  return [
    {
      type: 'paragraph',
      children: [
        { type: 'link', url: LINK_URL, target: '_self', children: [{ text: LINK_TEXT }] },
        { text: ' tail' },
      ],
    },
    { type: 'paragraph', children: [{ text: 'second' }] },
  ]
}

function createHarness(children: any[] = defaultChildren(), selectionPath = [0, 0, 0]) {
  const editor = withLinkCard(createEditor())
  let resolveInfo: (value: { title: string; iconImgSrc: string }) => void = () => {}
  let rejectInfo: (reason?: unknown) => void = () => {}
  let calls = 0
  const info = new Promise<{ title: string; iconImgSrc: string }>((resolve, reject) => {
    resolveInfo = resolve
    rejectInfo = reject
  })

  editor.getMenuConfig = (() => ({
    getLinkCardInfo: () => {
      calls += 1
      return info
    },
  })) as any
  editor.children = children
  editor.select({ path: selectionPath, offset: 0 })

  return {
    editor,
    menu: new ConvertToLinkCard(),
    resolveInfo,
    rejectInfo,
    getCalls: () => calls,
  }
}

function linkCards(editor: ReturnType<typeof createEditor>) {
  // Type prefix also matches link-card, so filter on the exact type.
  return (editor.getElemsByTypePrefix('link-card') as any[]).filter(
    elem => elem.type === 'link-card'
  )
}

function links(editor: ReturnType<typeof createEditor>) {
  return (editor.getElemsByTypePrefix('link') as any[]).filter(elem => elem.type === 'link')
}

function selectionTarget(editor: ReturnType<typeof createEditor>) {
  const { anchor } = editor.selection!
  const node = Node.get(editor, anchor.path.slice(0, -1)) as any

  return { type: node.type, text: Node.string(node), offset: anchor.offset }
}

function paragraphTexts(editor: ReturnType<typeof createEditor>) {
  return editor.children.filter(node => node.type === 'paragraph').map(node => Node.string(node))
}

describe('link-card async conversion', () => {
  it('converts a link and keeps url, title and target', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: 'https://example.com/icon.png' })
    await pending

    const cards = linkCards(editor)

    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({
      type: 'link-card',
      link: LINK_URL,
      title: 'Docs',
      target: '_self',
      iconImgSrc: 'https://example.com/icon.png',
    })
    expect(links(editor)).toHaveLength(0)
    expect(editor.children[0].type).toBe('link-card')
    expect(paragraphTexts(editor)).toEqual([' tail', 'second'])
    // The caret was inside the link, so it moves to the inserted card.
    expect(selectionTarget(editor)).toMatchObject({ type: 'link-card' })

    // Round-trip the produced card through the plugin's own serializer.
    const html = elemToHtmlConf.elemToHtml(cards[0], '')
    const parsed = parseHtmlConf.parseElemHtml($(html)[0], [], editor as any)

    expect(html).toContain('link-card')
    expect(parsed).toMatchObject({
      type: 'link-card',
      link: LINK_URL,
      title: 'Docs',
      target: '_self',
    })
  })

  it('places the caret on the card when parsed HTML adds a leading text node', async () => {
    const { editor, menu, resolveInfo } = createHarness([
      {
        type: 'paragraph',
        children: [
          { text: '' },
          { type: 'link', url: LINK_URL, target: '_self', children: [{ text: LINK_TEXT }] },
          { text: ' tail' },
        ],
      },
      { type: 'paragraph', children: [{ text: 'second' }] },
    ], [0, 1, 0])
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(linkCards(editor)).toHaveLength(1)
    expect(selectionTarget(editor)).toMatchObject({ type: 'link-card' })
    expect(paragraphTexts(editor)).toEqual(['', ' tail', 'second'])
  })

  it('inserts at the original link when the caret moves during the request', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    editor.select({ path: [1, 0], offset: 2 })
    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(linkCards(editor)).toHaveLength(1)
    expect(links(editor)).toHaveLength(0)
    expect(editor.children[0]).toMatchObject({ type: 'link-card', link: LINK_URL })
    expect(paragraphTexts(editor)).toEqual([' tail', 'second'])
    // The caret stays in the paragraph the user moved to.
    expect(selectionTarget(editor)).toEqual({ type: 'paragraph', text: 'second', offset: 2 })
  })

  it('splits a paragraph when the link sits in the middle', async () => {
    const { editor, menu, resolveInfo } = createHarness([
      {
        type: 'paragraph',
        children: [
          { text: 'before ' },
          { type: 'link', url: LINK_URL, target: '_self', children: [{ text: LINK_TEXT }] },
          { text: ' after' },
        ],
      },
    ], [0, 1, 0])
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(editor.children.map(node => node.type)).toEqual([
      'paragraph', 'link-card', 'paragraph',
    ])
    expect(paragraphTexts(editor)).toEqual(['before ', ' after'])
  })

  it('keeps the paragraph before a trailing link', async () => {
    const { editor, menu, resolveInfo } = createHarness([
      {
        type: 'paragraph',
        children: [
          { text: 'before ' },
          { type: 'link', url: LINK_URL, target: '_self', children: [{ text: LINK_TEXT }] },
        ],
      },
    ], [0, 1, 0])
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(editor.children[0].type).toBe('paragraph')
    expect(Node.string(editor.children[0])).toBe('before ')
    expect(linkCards(editor)).toHaveLength(1)
    expect(links(editor)).toHaveLength(0)
  })

  it('keeps inline marks and sibling inlines around the link', async () => {
    const { editor, menu, resolveInfo } = createHarness([
      {
        type: 'paragraph',
        children: [
          { text: 'bold ', bold: true },
          { type: 'link', url: LINK_URL, children: [{ text: LINK_TEXT, bold: true }] },
          { text: ' tail', italic: true },
        ],
      },
    ], [0, 1, 0])
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(editor.children[0]).toMatchObject({
      type: 'paragraph',
      children: [{ text: 'bold ', bold: true }],
    })
    expect(editor.children[2]).toMatchObject({
      type: 'paragraph',
      children: [{ text: ' tail', italic: true }],
    })
    expect(linkCards(editor)).toHaveLength(1)
  })

  it('converts a paragraph that only contains the link', async () => {
    const { editor, menu, resolveInfo } = createHarness([
      {
        type: 'paragraph',
        children: [{ type: 'link', url: LINK_URL, children: [{ text: LINK_TEXT }] }],
      },
    ])
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(editor.children.map(node => node.type)).toEqual(['link-card', 'paragraph'])
    expect(Node.string(editor.children[1])).toBe('')
    expect(links(editor)).toHaveLength(0)
  })

  it.each([
    { type: 'header1', expected: ['header1', 'link-card', 'header1'] },
    { type: 'blockquote', expected: ['blockquote', 'link-card', 'blockquote'] },
    // The plugin normalizer adds a paragraph after the card before a list item.
    { type: 'list-item', expected: ['list-item', 'link-card', 'paragraph', 'list-item'] },
  ])(
    'converts a link inside a top-level $type',
    async ({ type, expected }) => {
      const { editor, menu, resolveInfo } = createHarness([
        {
          type,
          children: [
            { text: 'before ' },
            { type: 'link', url: LINK_URL, children: [{ text: LINK_TEXT }] },
            { text: ' after' },
          ],
        },
      ], [0, 1, 0])
      const pending = menu.exec(editor, '')

      resolveInfo({ title: 'Docs', iconImgSrc: '' })
      await pending

      expect(editor.children.map(node => node.type)).toEqual(expected)
      expect(linkCards(editor)).toHaveLength(1)
      expect(links(editor)).toHaveLength(0)
    }
  )

  it('moves an expanded selection inside the link to the card', async () => {
    const { editor, menu, resolveInfo } = createHarness()

    editor.select({
      anchor: { path: [0, 0, 0], offset: 0 },
      focus: { path: [0, 0, 0], offset: 3 },
    })
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(linkCards(editor)).toHaveLength(1)
    expect(links(editor)).toHaveLength(0)
    expect(selectionTarget(editor)).toMatchObject({ type: 'link-card' })
  })

  it('keeps the link when it moves into a table cell during the request', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    // Wrap the host paragraph so the link ends up inside table > row > cell.
    Transforms.wrapNodes(editor, { type: 'table', children: [] } as any, { at: [0] })
    Transforms.wrapNodes(editor, { type: 'table-row', children: [] } as any, { at: [0, 0] })
    Transforms.wrapNodes(editor, { type: 'table-cell', children: [] } as any, { at: [0, 0, 0] })
    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(editor.children[0].type).toBe('table')
    expect(linkCards(editor)).toHaveLength(0)
    expect(links(editor)).toHaveLength(1)
  })

  it('does not convert a link nested in a table cell', async () => {
    const { editor, menu, getCalls } = createHarness()
    const linkNode = { type: 'link', url: LINK_URL, children: [{ text: LINK_TEXT }] }

    editor.children = [
      {
        type: 'table',
        children: [
          {
            type: 'table-row',
            children: [{ type: 'table-cell', children: [{ type: 'paragraph', children: [linkNode] }] }],
          },
        ],
      },
    ]
    editor.select({ path: [0, 0, 0, 0, 0], offset: 0 })

    await menu.exec(editor, '')

    expect(getCalls()).toBe(0)
    expect(linkCards(editor)).toHaveLength(0)
    expect(links(editor)).toHaveLength(1)
    expect(editor.children.map(node => node.type)).toEqual(['table'])
  })

  it('does not touch another paragraph edited during the request', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    editor.select({ path: [1, 0], offset: 6 })
    editor.insertText('!')
    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(linkCards(editor)).toHaveLength(1)
    expect(paragraphTexts(editor)).toEqual([' tail', 'second!'])
    expect(links(editor)).toHaveLength(0)
  })

  it('leaves the document untouched when the link is deleted during the request', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    Transforms.removeNodes(editor, { at: [0, 0] })
    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(linkCards(editor)).toHaveLength(0)
    expect(paragraphTexts(editor)).toEqual([' tail', 'second'])
  })

  it('keeps a link edited during the request instead of converting stale data', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    editor.select({ path: [0, 0, 0], offset: LINK_TEXT.length })
    editor.insertText('!')
    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending

    expect(linkCards(editor)).toHaveLength(0)
    expect(links(editor)).toHaveLength(1)
    expect(paragraphTexts(editor)).toEqual(['Example! tail', 'second'])
  })

  it('keeps the link when the request fails', async () => {
    const { editor, menu, rejectInfo } = createHarness()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      const pending = menu.exec(editor, '')

      rejectInfo(new Error('network'))
      await pending

      expect(error).toHaveBeenCalled()
      expect(linkCards(editor)).toHaveLength(0)
      expect(links(editor)).toHaveLength(1)
      expect(paragraphTexts(editor)).toEqual(['Example tail', 'second'])
    } finally {
      error.mockRestore()
    }
  })

  it('does nothing when the editor is destroyed before the request resolves', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    // Let the hoverbar's initial microtask observe a live editor before it is
    // destroyed; otherwise that unrelated async init rejects.
    await Promise.resolve()
    editor.destroy()
    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await expect(pending).resolves.toBeUndefined()
    expect(linkCards(editor)).toHaveLength(0)
  })

  it('creates one card for consecutive conversions', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const first = menu.exec(editor, '')
    const second = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await Promise.all([first, second])

    expect(linkCards(editor)).toHaveLength(1)
    expect(links(editor)).toHaveLength(0)
  })

  it.each([
    ['first', 'second'],
    ['second', 'first'],
  ])(
    'keeps both pending conversions when the %s link resolves first',
    async (firstResolved, secondResolved) => {
      const firstUrl = 'https://example.com/first'
      const secondUrl = 'https://example.com/second'
      const editor = withLinkCard(createEditor())
      const resolvers = new Map<string, (value: { title: string; iconImgSrc: string }) => void>()

      editor.getMenuConfig = (() => ({
        getLinkCardInfo: (_text: string, url: string) => new Promise(resolve => {
          resolvers.set(url, resolve)
        }),
      })) as any
      editor.children = [
        {
          type: 'paragraph',
          children: [
            { text: 'before ' },
            { type: 'link', url: firstUrl, children: [{ text: 'First' }] },
            { text: ' between ' },
            { type: 'link', url: secondUrl, children: [{ text: 'Second' }] },
            { text: ' after' },
          ],
        },
      ]

      const menu = new ConvertToLinkCard()

      editor.select({ path: [0, 1, 0], offset: 0 })
      const first = menu.exec(editor, '')

      editor.select({ path: [0, 3, 0], offset: 0 })
      const second = menu.exec(editor, '')

      // The user moves into surviving text while both requests are pending.
      editor.select({ path: [0, 4], offset: 3 })

      const resolve = (url: string, title: string) => {
        const resolver = resolvers.get(url)

        expect(resolver).toBeDefined()

        resolver!({ title, iconImgSrc: '' })
      }

      resolve(
        firstResolved === 'first' ? firstUrl : secondUrl,
        firstResolved === 'first' ? 'First card' : 'Second card'
      )
      await Promise.resolve()
      resolve(
        secondResolved === 'first' ? firstUrl : secondUrl,
        secondResolved === 'first' ? 'First card' : 'Second card'
      )
      await Promise.all([first, second])

      expect(linkCards(editor).map(card => card.title)).toEqual(['First card', 'Second card'])
      expect(links(editor)).toHaveLength(0)
      expect(paragraphTexts(editor)).toEqual(['before ', ' between ', ' after'])
      expect(selectionTarget(editor)).toEqual({ type: 'paragraph', text: ' after', offset: 3 })
    }
  )

  it('restores the link and its text on undo', async () => {
    const { editor, menu, resolveInfo } = createHarness()
    const pending = menu.exec(editor, '')

    resolveInfo({ title: 'Docs', iconImgSrc: '' })
    await pending
    expect(linkCards(editor)).toHaveLength(1)
    expect(editor.history.undos).toHaveLength(1)

    editor.undo!()
    expect(linkCards(editor)).toHaveLength(0)
    expect(links(editor)).toHaveLength(1)
    expect(paragraphTexts(editor)).toEqual(['Example tail', 'second'])
  })
})
