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
