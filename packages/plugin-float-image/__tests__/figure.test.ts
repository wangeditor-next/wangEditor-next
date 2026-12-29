import { Boot } from '@wangeditor-next/editor'

import createEditor from '../../../tests/utils/create-editor'
import floatImage from '../src'

Boot.registerModule(floatImage)

it.each(['inline', 'class'] as const)(
  'keeps the floating image parser inside a %s figure',
  async textStyleMode => {
    const src = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='
    const img = `<img src="${src}" width="24px" style="float: right" loading="lazy">`
    const html = `<figure>${img}<figcaption>Map</figcaption></figure>`
    const editor = createEditor({ html, config: { textStyleMode } })
    const output = editor.getHtml()

    expect(output).toContain(textStyleMode === 'class' ? 'w-e-float-image-right' : 'float: right')
    expect(output).toContain('<figcaption>Map</figcaption>')
    const other = createEditor({
      html: output,
      config: { textStyleMode: textStyleMode === 'class' ? 'inline' : 'class' },
    })

    expect(other.getElemsByType('image')).toMatchObject([
      { style: { width: '24px', float: 'right' } },
    ])
    editor.setHtml(other.getHtml())
    expect(editor.getHtml()).toBe(output)
    expect(editor.getElemsByType('image')).toMatchObject([
      { loading: 'lazy', style: { width: '24px', float: 'right' } },
    ])
    await vi.waitFor(() => {
      const container = editor.getEditableContainer().querySelector('figure .w-e-image-container')

      expect(container).toHaveStyle({ float: 'right', width: '24px' })
    })
  }
)

it.each(['inline', 'class'] as const)(
  'round-trips quoted float image text in %s mode',
  textStyleMode => {
    const html =
      '<figure><img alt="Photo &quot;A&quot; &amp; B" src="/photo?a=1&amp;b=2" data-href="%2Fmap" style="float: right"></figure>'
    const editor = createEditor({ html, config: { textStyleMode } })
    const output = editor.getHtml()

    expect(output).toContain('alt="Photo &quot;A&quot; &amp; B"')
    expect(output).toContain('src="/photo?a=1&amp;b=2"')
    editor.setHtml(output)
    expect(editor.getElemsByType('image')).toMatchObject([
      { alt: 'Photo "A" & B', href: '/map', style: { float: 'right' } },
    ])
    expect(editor.getHtml()).toBe(output)
  }
)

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
