import { Editor, Element, Node } from 'slate'

import createEditor from '../../../../tests/utils/create-editor'
import DeleteImage from '../../src/modules/image/menu/DeleteImage'

const src = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='
const img = `<img src="${src}" alt="map" width="24" loading="lazy">`
const caption = '<figcaption>North <strong>and <em>south</em></strong></figcaption>'
const figure = `<figure>\n  ${img}\n  ${caption}\n</figure>`
const html = `<p>before</p>${figure}<p>after</p>`

describe.each(['inline', 'class'] as const)('image figure in %s mode', textStyleMode => {
  it('keeps the existing inline image and an editable caption between paragraphs', async () => {
    const editor = createEditor({ html, config: { textStyleMode } })

    expect(editor.getElemsByType('image')).toMatchObject([
      { src, alt: 'map', width: '24', loading: 'lazy' },
    ])
    expect(editor.getElemsByTypePrefix('image')).toEqual(editor.getElemsByType('image'))
    expect(editor.children.map(Node.string)).toEqual(['before', 'North and south', 'after'])
    const image = Node.get(editor, [1, 0, 1])

    expect(Element.isElement(image) && editor.isInline(image) && editor.isVoid(image)).toBe(true)
    expect(Node.get(editor, [1, 1, 2])).toMatchObject({ text: 'south', bold: true, italic: true })
    await vi.waitFor(() => {
      const dom = editor.getEditableContainer()

      expect(dom.querySelector('figure img')?.getAttribute('src')).toBe(src)
      expect(dom.querySelector('figure > figcaption')?.textContent).toBe('North and south')
    })

    editor.select(Editor.end(editor, [1, 1]))
    editor.insertText('!')
    expect(editor.getHtml()).toContain('south!')
    editor.deleteBackward('character')
    const output = editor.getHtml()
    const content = editor.children

    expect(output).toContain('<figure>')
    expect(output).toContain('<figcaption>North')
    expect(
      createEditor({
        content: JSON.parse(JSON.stringify(content)),
        config: { textStyleMode },
      }).getHtml()
    ).toBe(output)
    expect(createEditor({ html: output, config: { textStyleMode } }).children).toEqual(content)
    for (let i = 0; i < 2; i += 1) {
      editor.setHtml(editor.getHtml())
      expect(editor.getHtml()).toBe(output)
      expect(editor.children).toEqual(content)
    }
  })

  it('keeps adjacent figures separate on Delete and Backspace at their shared edge', () => {
    const next = `<figure>${img.replace('map', 'key')}<figcaption>Key</figcaption></figure>`
    const editor = createEditor({ html: figure + next, config: { textStyleMode } })
    const original = editor.getHtml()

    editor.select(Editor.end(editor, [0]))
    editor.deleteForward('character')
    expect(editor.getHtml()).toBe(original)
    editor.select(Editor.start(editor, [1]))
    editor.deleteBackward('character')
    expect(editor.getHtml()).toBe(original)
    editor.select(Editor.range(editor, [1]))
    editor.deleteFragment()
    expect(editor.getElemsByType('image')).toMatchObject([{ alt: 'map' }])
    expect(editor.children.map(Node.string)).toEqual(['North and south', ''])
  })

  it.each(['rgb(0, 0, 0)', 'rgb(1, 2, 3)'])(
    'round-trips caption color %s across modes',
    async color => {
      const tokens = color === 'rgb(1, 2, 3)' ? { styleClassTokens: { color: [color] } } : {}
      const config = { textStyleMode, ...tokens }
      const label = `<figcaption><span style="color: ${color}">key</span></figcaption>`
      const editor = createEditor({ html: `<figure>${label}${img}</figure>`, config })
      const output = editor.getHtml()
      const classMode = textStyleMode === 'class'
      const other = createEditor({
        html: output,
        config: { ...tokens, textStyleMode: classMode ? 'inline' : 'class' },
      })

      expect(output).toContain(classMode ? 'class="w-e-color-' : `color: ${color}`)
      expect(other.children).toEqual(editor.children)
      expect(other.getHtml()).toContain(classMode ? `color: ${color}` : 'class="w-e-color-')
      await vi.waitFor(() => {
        const dom = editor.getEditableContainer()
        const styled = dom.querySelector(
          classMode ? 'figcaption [data-w-e-color]' : 'figcaption [style*="color"]'
        )

        expect(styled?.textContent).toBe('key')
      })
      editor.setHtml(other.getHtml())
      expect(editor.getHtml()).toBe(output)
    }
  )

  it.each(['', '<figcaption></figcaption>'])('distinguishes an absent caption from %j', value => {
    const editor = createEditor({
      html: `<figure>${img}${value}</figure>`,
      config: { textStyleMode },
    })
    const output = editor.getHtml()

    expect(output).toContain('<figure>')
    expect(output.includes('<figcaption>')).toBe(Boolean(value))
    if (value) {
      editor.select(Editor.start(editor, [0, 1]))
      editor.insertText('Map')
      expect(editor.getHtml()).toContain('<figcaption>Map</figcaption>')
    }
    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
    editor.select(Editor.end(editor, []))
    editor.insertBreak()
    editor.insertText('after')
    expect(editor.getHtml()).toBe(`${output}<p>after</p>`)
  })
})

it('preserves caption text as a paragraph after deleting its image', () => {
  const editor = createEditor({ html })

  editor.select(Editor.start(editor, [1, 0, 1]))
  new DeleteImage().exec(editor, '')
  expect(editor.getHtml()).not.toContain('figure')
  expect(editor.children.map(Node.string)).toEqual(['before', 'North and south', 'after'])
  expect(editor.getHtml()).toContain('<p>North')
  editor.undo?.()
  expect(editor.getHtml()).toContain('<figure>')
  editor.redo?.()
  expect(editor.getHtml()).not.toContain('figure')
})

it('copies a figure through the in-memory Slate fragment transfer', async () => {
  const editor = createEditor({ html })
  const values = new Map<string, string>()
  const data = Object.assign(new DataTransfer(), {
    getData: (key: string) => values.get(key) || '',
    setData: (key: string, value: string) => values.set(key, value),
  })

  await vi.waitFor(() => expect(editor.getEditableContainer().querySelector('figure')).toBeTruthy())
  editor.select(Editor.range(editor, [1]))
  editor.setFragmentData(data)
  const target = createEditor()

  target.select(Editor.start(target, []))
  target.insertData(data)
  expect(target.children).toEqual([editor.children[1]])
  expect(target.getHtml()).toContain('<figcaption>North')
  target.setHtml('<p>AB</p>')
  target.select({ path: [0, 0], offset: 1 })
  target.insertData(data)
  expect(target.children.map(Node.string)).toEqual(['A', 'North and south', 'B'])
  expect(target.children[1]).toEqual(editor.children[1])
  target.select(Editor.end(target, [1, 1]))
  target.insertData(data)
  expect(target.children[2]).toEqual(editor.children[1])
  const output = target.getHtml()

  target.setHtml(output)
  expect(target.getHtml()).toBe(output)
})

it('keeps a single caption when Enter splits its text', () => {
  const editor = createEditor({ html })

  editor.select({ path: [1, 1, 0], offset: 3 })
  editor.insertBreak()
  editor.insertText('X')
  expect(editor.getHtml()).toContain('<figcaption>Nor</figcaption></figure><p>Xth')
  expect(editor.children.map(Node.string)).toEqual(['before', 'Nor', 'Xth and south', 'after'])
})

it('pastes native HTML and replays legacy image links without changing ordinary images', () => {
  const linked = img.replace('<img ', '<img data-href="%2Fmap" ')
  const ordinary = createEditor({ html: `<p>A${linked}B</p>` }).getHtml()
  const editor = createEditor({ html: ordinary })

  editor.select(Editor.end(editor, []))
  editor.dangerouslyInsertHtml(`<figure>${linked}${caption}</figure>`)
  const output = editor.getHtml()

  expect(output.startsWith(`${ordinary}<figure>`)).toBe(true)
  expect(editor.getElemsByType('image')).toMatchObject([{ href: '/map' }, { href: '/map' }])
  editor.setHtml(editor.getHtmlWithId())
  expect(editor.getHtml()).toBe(output)
})

it('leaves typed video figures and non-image figures to their existing parsers', () => {
  const video = '<figure data-w-e-type="video" data-w-e-is-void><video></video></figure>'
  const editor = createEditor({ html: `${video}<figure>text</figure>` })

  expect(editor.getElemsByType('video')).toHaveLength(1)
  expect(editor.getHtml()).toContain('</figure><p>text</p>')
})

it('replaces selected text with a figure and deletes both parts together', () => {
  const editor = createEditor({ html: '<p>ABC</p>' })

  editor.select({ anchor: { path: [0, 0], offset: 1 }, focus: { path: [0, 0], offset: 2 } })
  editor.insertFragment(createEditor({ html: figure }).children)
  expect(editor.children.map(Node.string)).toEqual(['A', 'North and south', 'C'])
  expect(editor.getElemsByType('media-figure')).toHaveLength(1)
  editor.select(Editor.range(editor, [1]))
  editor.deleteFragment()
  expect(editor.children.map(Node.string)).toEqual(['A', '', 'C'])
  expect(editor.getElemsByType('image')).toHaveLength(0)
  expect(editor.getHtml()).not.toContain('figure')
})

it('keeps links, adjacent equivalent marks and a leading caption editable', () => {
  const label = '<figcaption><b>No</b><strong>rth</strong> <a href="/key">key</a></figcaption>'
  const editor = createEditor({ html: `<figure>${label}<a href="/map">${img}</a></figure>` })
  const output = editor.getHtml()

  expect(editor.getElemsByType('image')).toMatchObject([{ src, href: '/map' }])
  expect(editor.getElemsByType('link')).toMatchObject([{ url: '/key' }])
  editor.setHtml(output)
  expect(editor.getHtml()).toBe(output)
  editor.select({ path: [0, 0, 0], offset: 2 })
  editor.insertBreak()
  editor.insertText('X')
  expect(editor.getHtml()).toContain('<p><strong>No</strong></p><figure><figcaption><strong>Xrth')
})

const mapFigure = `<figure>${img}<figcaption>Map</figcaption></figure>`
const shortFigure = mapFigure.replace('Map', 'X')
const longFigure = mapFigure.replace('Map', 'TOOLONG')

describe.each(['inline', 'class'] as const)('figure boundaries in %s mode', textStyleMode => {
  it('preserves a single linked image with surrounding whitespace and inline separators', () => {
    const input = `<figure>\n<a href="/map"> ${img} </a><b>a</b> <i>b</i>\n${caption}</figure>`
    const editor = createEditor({ config: { textStyleMode } })

    editor.setHtml(input)
    expect(editor.getElemsByType('image')).toMatchObject([{ href: '/map', src, width: '24' }])
    expect(Node.string(Node.get(editor, [0, 0]))).toBe('a b')
    const output = editor.getHtml()

    expect(output).toContain('<strong>a</strong> <em>b</em>')
    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
    editor.clear()
    editor.select(Editor.start(editor, []))
    editor.dangerouslyInsertHtml(input)
    expect(editor.getHtml()).toBe(output)
  })

  it('rejects an oversized figure without changing the selection and accepts an exact fit', () => {
    const editor = createEditor({ html: '<p>ABC</p>', config: { maxLength: 3, textStyleMode } })
    const selection = { anchor: { path: [0, 0], offset: 2 }, focus: { path: [0, 0], offset: 1 } }

    editor.select(selection)
    editor.insertFragment(createEditor({ html: longFigure }).children)
    expect(editor.getHtml()).toBe('<p>ABC</p>')
    expect(editor.selection).toEqual(selection)
    editor.insertFragment(createEditor({ html: shortFigure }).children)
    expect(editor.children.map(Node.string)).toEqual(['A', 'X', 'C'])
    const output = editor.getHtml()

    editor.undo?.()
    expect(editor.getHtml()).toBe('<p>ABC</p>')
    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
  })

  it('replaces only the selected caption text and inserts a sibling in one undo step', () => {
    const editor = createEditor({ html: mapFigure, config: { maxLength: 5, textStyleMode } })
    const original = editor.getHtml()
    const selection = {
      anchor: { path: [0, 1, 0], offset: 1 },
      focus: { path: [0, 1, 0], offset: 2 },
    }

    editor.select(selection)
    editor.insertFragment(createEditor({ html: longFigure }).children)
    expect(editor.selection).toEqual(selection)
    editor.insertFragment(createEditor({ html: mapFigure }).children)
    expect(editor.getHtml()).toBe(original.replace('Map', 'Mp') + original)
    editor.undo?.()
    expect(editor.getHtml()).toBe(original)
  })

  it('keeps a fitting whole figure prefix and reloads adjacent figures as siblings', () => {
    const editor = createEditor({ html: mapFigure, config: { maxLength: 4, textStyleMode } })
    const original = editor.getHtml()

    editor.select(Editor.end(editor, [0, 1]))
    editor.insertFragment(createEditor({ html: shortFigure + longFigure }).children)
    expect(editor.getHtml()).toBe(original + original.replace('Map', 'X'))
    const output = editor.getHtml()

    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
    expect(editor.children).toHaveLength(2)
  })
})

it.each([
  ['<h1>AB</h1>', '<h1>A</h1>', '<h1>B</h1>'],
  ['<blockquote>AB</blockquote>', '<blockquote>A</blockquote>', '<blockquote>B</blockquote>'],
  ['<ul><li>AB</li></ul>', '<ul><li>A</li></ul>', '<ul><li>B</li></ul>'],
  ['<p>AX</p><p>YB</p>', '<p>A</p>', '<p>B</p>'],
])('preserves figure edges when replacing text in %s', (input, left, right) => {
  const editor = createEditor({ html: input })
  const source = createEditor({ html: mapFigure })

  editor.select({
    anchor: { path: [0, 0], offset: 1 },
    focus: { path: [editor.children.length - 1, 0], offset: 1 },
  })
  editor.insertFragment(source.children)
  expect(editor.getHtml()).toBe(left + source.getHtml() + right)
  editor.undo?.()
  expect(editor.getHtml()).toBe(input)
})

it.each(['inline', 'class'] as const)(
  'keeps quoted image attributes in %s HTML',
  async textStyleMode => {
    const url = '/map?area=north&level=2'
    const input =
      '<figure><img src="/photo?a=1&amp;b=2" alt="Map &quot;A&quot; &amp; B" data-href="%2Fmap%3Farea%3Dnorth%26level%3D2"></figure>'
    const editor = createEditor({ html: input, config: { textStyleMode } })
    const output = editor.getHtml()
    const template = document.createElement('template')

    template.innerHTML = output
    expect(template.content.querySelector('img')?.alt).toBe('Map "A" & B')
    expect(template.content.querySelector('a')?.getAttribute('href')).toBe(url)
    expect(output).toContain('src="/photo?a=1&amp;b=2"')
    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
    await vi.waitFor(() => {
      expect(editor.getEditableContainer().querySelector('figure a')?.getAttribute('href')).toBe(
        url
      )
    })
  }
)

it('declines paste if onMaxLength moves the caret to a selection', () => {
  const editor = createEditor({
    html: mapFigure,
    config: { maxLength: 3, onMaxLength: e => e.select(Editor.range(e, [0, 1])) },
  })
  const before = editor.getHtml()

  editor.select(Editor.end(editor, [0, 1]))
  editor.insertFragment(createEditor({ html: mapFigure }).children)
  expect(editor.getHtml()).toBe(before)
  expect(editor.getSelectionText()).toBe('Map')
})

it.each([0, 50])('replaces text beside an image without merging figures (limit %i)', maxLength => {
  const editor = createEditor({
    html: mapFigure.replace(img, img + '<b>a</b> <i>b</i>'),
    config: { maxLength },
  })
  const before = editor.getHtml()
  const incoming = createEditor({ html: mapFigure })

  editor.select(Editor.range(editor, [0, 0, 2]))
  expect(editor.getSelectionText()).toBe('a')
  editor.insertFragment(incoming.children)
  expect(editor.children.map(Node.string)).toEqual([' bMap', 'Map'])
  expect(editor.getElemsByType('media-figure')).toHaveLength(2)
  const output = editor.getHtml()

  editor.undo?.()
  expect(editor.getHtml()).toBe(before)
  editor.setHtml(output)
  expect(editor.getHtml()).toBe(output)
})

it.each(['inline', 'class'] as const)(
  'exports marked captions for older %s readers',
  textStyleMode => {
    const native = createEditor({ html, config: { textStyleMode } })
    const original = native.getHtml()
    const editor = createEditor({
      content: native.children,
      config: { textStyleMode, imageFigureExport: 'paragraphs' },
    })
    const output = editor.getHtml()

    expect(output).not.toContain('<figure')
    expect(output).toContain('<p>North <strong>')
    expect(editor.getHtmlWithId()).not.toContain('<figcaption')
    expect(editor.getElemsByType('media-figure')).toHaveLength(1)
    expect(native.getHtml()).toBe(original)
    editor.setHtml(output)
    expect(editor.getElemsByType('image')).toHaveLength(1)
    expect(editor.getHtml()).toBe(output)
  }
)

it('inserts a complete figure even if removing the selected image unwraps its caption', () => {
  const editor = createEditor({ html: mapFigure })
  const incoming = createEditor({ html: shortFigure })
  const before = editor.getHtml()

  editor.select(Editor.range(editor, [0, 0]))
  editor.insertFragment(incoming.children)
  expect(editor.getHtml()).toBe('<p>Map</p>' + incoming.getHtml())
  editor.undo?.()
  expect(editor.getHtml()).toBe(before)
})

it('keeps a leading empty caption as an ordinary blank line in paragraph exports', () => {
  const editor = createEditor({
    html: `<figure><figcaption></figcaption>${img}</figure>`,
    config: { imageFigureExport: 'paragraphs' },
  })
  const output = editor.getHtml()

  expect(output.startsWith('<p><br></p><p><img')).toBe(true)
  editor.setHtml(output)
  expect(editor.getHtml()).toBe(output)
})

it.each(['inline', 'class'] as const)(
  'keeps image URL escapes across repeated %s imports',
  textStyleMode => {
    const url = 'https://e.com/?q=a%26b'
    const editor = createEditor({ config: { textStyleMode } })

    for (const [input, expected] of [
      [url, url],
      [encodeURIComponent(url), url],
      ['/map?q=上海 北站', '/map?q=上海%20北站'],
      ['https://e.com/?q=a%2526b', 'https://e.com/?q=a%2526b'],
      ['/map?q=上海%20北站', '/map?q=上海%20北站'],
      ['/map?q=%E4%B8%AD%20B%2526', '/map?q=%E4%B8%AD%20B%2526'],
      ['%2Fmap', '/map'],
      ['https://e.com/map', 'https://e.com/map'],
    ]) {
      editor.setHtml(
        `<figure><img src="map.png" data-href="${input}"><figcaption>Map</figcaption></figure>`
      )
      const output = editor.getHtml()

      expect(output).toContain(`data-href="${expected}"`)
      for (let i = 0; i < 3; i += 1) {
        editor.setHtml(editor.getHtml())
        expect(editor.getElemsByType('image')).toMatchObject([{ href: expected }])
        expect(editor.getHtml()).toBe(output)
      }
    }
  }
)

it.each(['inline', 'class'] as const)(
  'switches figure output after warming the %s cache',
  textStyleMode => {
    const native = createEditor({ html: mapFigure })
    const group = { type: 'section', children: native.children }
    const editor = createEditor({
      content: [
        ...createEditor({ html: '<p>Before</p>' }).children,
        group,
        ...createEditor({ html: mapFigure }).children,
      ],
      config: { textStyleMode },
    })

    for (const mode of ['figure', 'paragraphs', 'figure', 'paragraphs'] as const) {
      editor.getConfig().imageFigureExport = mode
      const output = editor.getHtml()

      expect(editor.getHtml()).toBe(output)
      expect(
        editor
          .getHtmlWithId()
          .replace(/ data-w-e-id="[^"]+"/g, '')
          .replace(/ \/>/g, '/>')
      ).toBe(output)
      expect(output.match(/<figure>/g) || []).toHaveLength(mode === 'figure' ? 2 : 0)
      expect(output.match(/<img /g)).toHaveLength(2)
      expect(output).toContain('<p>Before</p>')
    }
  }
)

const bodyFigure = mapFigure.replace(img, img + 'AB')
const selectionCases = [
  {
    name: 'leading caption to image paragraph',
    input: `<figure><figcaption>Map</figcaption>AB${img}</figure>`,
    start: [0, 0, 0],
    end: [0, 1, 0],
    kept: ['MB', 'X'],
    images: 2,
  },
  {
    name: 'captions with both images retained',
    input: mapFigure + `<figure><figcaption>Key</figcaption>${img}</figure>`,
    start: [0, 1, 0],
    end: [1, 0, 0],
    kept: ['M', 'X', 'ey'],
    images: 3,
  },
  {
    name: 'caption to paragraph',
    input: mapFigure + '<p>AB</p>',
    start: [0, 1, 0],
    end: [1, 0],
    kept: ['M', 'X', 'B'],
    images: 2,
  },
  {
    name: 'paragraph to caption',
    input: '<p>AB</p>' + mapFigure,
    start: [0, 0],
    end: [1, 1, 0],
    kept: ['A', 'X', 'ap'],
    images: 1,
  },
  {
    name: 'body to caption',
    input: bodyFigure,
    start: [0, 0, 2],
    end: [0, 1, 0],
    kept: ['Aap', 'X'],
    images: 2,
  },
  {
    name: 'body to paragraph',
    input: bodyFigure + '<p>AB</p>',
    start: [0, 0, 2],
    end: [1, 0],
    kept: ['A', 'X', 'B'],
    images: 2,
  },
  {
    name: 'across several figures',
    input: mapFigure + shortFigure + mapFigure,
    start: [0, 1, 0],
    end: [2, 1, 0],
    kept: ['M', 'X', 'ap'],
    images: 2,
  },
]

describe.each([false, true])('cross-block paste with backward selection %s', backward => {
  it.each(selectionCases)('$name', ({ input, start, end, kept, images }) => {
    const editor = createEditor({ html: input, config: { maxLength: 8 } })
    const before = editor.getHtml()
    const a = { path: start, offset: 1 }
    const b = { path: end, offset: 1 }
    const selection = backward ? { anchor: b, focus: a } : { anchor: a, focus: b }

    editor.select(selection)
    editor.insertFragment(createEditor({ html: longFigure }).children)
    expect(editor.getHtml()).toBe(before)
    expect(editor.selection).toEqual(selection)
    const incoming = createEditor({ html: shortFigure })

    editor.insertFragment(incoming.children)
    const output = editor.getHtml()

    expect(editor.children.map(Node.string)).toEqual(kept)
    expect(editor.getElemsByType('image')).toHaveLength(images)
    expect(editor.children[1]).toEqual(incoming.children[0])
    editor.undo?.()
    expect(editor.getHtml()).toBe(before)
    editor.redo?.()
    expect(editor.getHtml()).toBe(output)
    editor.setHtml(output)
    expect(editor.getHtml()).toBe(output)
  })
})

it('cancels a cross-figure paste if the length callback changes the selection', () => {
  const editor = createEditor({
    html: mapFigure + '<p>AB</p>',
    config: {
      maxLength: 5,
      onMaxLength: (e: ReturnType<typeof createEditor>) => e.select(Editor.start(e, [])),
    },
  })
  const before = editor.getHtml()

  editor.select({ anchor: { path: [0, 1, 0], offset: 1 }, focus: { path: [1, 0], offset: 1 } })
  editor.insertFragment(createEditor({ html: mapFigure }).children)
  expect(editor.getHtml()).toBe(before)
  expect(editor.selection).toEqual(Editor.range(editor, Editor.start(editor, [])))
})

it.each(['inline', 'class'] as const)(
  'reads a legacy bare-relative query once in %s mode',
  textStyleMode => {
    const editor = createEditor({ config: { textStyleMode } })

    for (const [input, expected] of [
      ['map%3Fq%3Da%2526b', 'map?q=a%26b'],
      ['map%3fq%3d1%26page%3d2', 'map?q=1&page=2'],
      [encodeURIComponent('maps/view?q=上海%20北站#top'), 'maps/view?q=上海%20北站#top'],
      ['map?q=a%26b', 'map?q=a%26b'],
      ['report%3Fdraft', 'report%3Fdraft'],
      ['report%3Fdraft?tag=a%3Db', 'report%3Fdraft?tag=a%3Db'],
      ['maps/report%3Fq%3D1', 'maps/report%3Fq%3D1'],
      ['report%3F%3D1', 'report%3F%3D1'],
    ]) {
      editor.setHtml(
        `<figure><img src="map.png" data-href="${input}"><figcaption>Map</figcaption></figure>`
      )
      const output = editor.getHtml()

      for (let i = 0; i < 3; i += 1) {
        expect(editor.getElemsByType('image')).toMatchObject([{ href: expected }])
        editor.setHtml(editor.getHtml())
        expect(editor.getHtml()).toBe(output)
      }
    }
  }
)

it('preserves a literal path that resembles a whole encoded query', () => {
  const path = 'map%3Fq%3Da%2526b'
  const editor = createEditor({
    html: `<figure><img src="map.png" data-href="${path}" data-w-e-href-format="raw"></figure>`,
  })
  const output = editor.getHtml()

  expect(output).toContain('data-w-e-href-format="raw"')
  editor.setHtml(output)
  expect(editor.getElemsByType('image')).toMatchObject([{ href: path }])
  expect(editor.getHtml()).toBe(output)
})
