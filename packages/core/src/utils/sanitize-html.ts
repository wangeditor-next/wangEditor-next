/**
 * @description sanitize html before parsing/importing into editor
 * @author Codex
 */

const BLOCKED_TAGS = new Set([
  'base',
  'embed',
  'math',
  'meta',
  'object',
  'script',
  'svg',
])

const URL_ATTRS = new Set([
  'href',
  'poster',
  'src',
  'xlink:href',
])

const SCRIPT_SCHEME = ['java', 'script:'].join('')

function normalizeAttrValue(value: string) {
  return Array.from(value)
    .filter(char => char > ' ')
    .join('')
    .toLowerCase()
}

function isSafeUrl(tagName: string, attrName: string, value: string) {
  const normalized = normalizeAttrValue(value)

  if (!normalized) { return true }
  if (normalized.startsWith(SCRIPT_SCHEME) || normalized.startsWith('vbscript:')) { return false }

  if (!normalized.startsWith('data:')) { return true }

  if (attrName === 'href' || attrName === 'xlink:href') { return false }
  if (tagName === 'img' || attrName === 'poster') { return normalized.startsWith('data:image/') }

  return false
}

function looksLikeLegacyImageHref(value: string): boolean {
  if (/^(?:[a-z][a-z0-9+.-]*%3a|\.{0,2}%2f|%23|%3f)/i.test(value)) { return true }

  // A v4 whole-URL encoding has no literal URL delimiters. For bare paths
  // require an encoded ?name=value, leaving e.g. report%3Fdraft literal.
  if (/[:/?#&=]/.test(value)) { return false }
  const [path, query] = value.split(/%3f/i, 2)

  if (!query || /%23/i.test(path)) { return false }
  return query.split(/%26|%23/i, 1)[0].search(/%3d/i) > 0
}

// Image links can come from v4 metadata or directly from editor content.
export function getImageHref(value = '', decodeLegacy = false): string {
  let href = value

  if (decodeLegacy && looksLikeLegacyImageHref(value)) {
    try {
      href = decodeURIComponent(value)
    } catch {
      // A literal percent sign need not be part of an encoded sequence.
    }
  }
  if (!isSafeUrl('a', 'href', href)) { return '' }
  return href.trim().replace(/ /g, '%20')
}

export function escapeHtmlAttribute(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

// Mark ambiguous current paths so the next import does not reinterpret them.
export function getImageHrefAttributes(link: string) {
  const value = getImageHref(link)
  const href = escapeHtmlAttribute(value)
  const marker = looksLikeLegacyImageHref(value) ? ' data-w-e-href-format="raw"' : ''

  return { href, dataHref: `data-href="${href}"${marker}` }
}

export function defaultSanitizeHtml(html: string = '') {
  if (!html) { return '' }

  const container = document.createElement('div')

  container.innerHTML = html
  const sanitizeChildren = parent => {
    const children = Array.from(parent.childNodes)

    children.forEach(node => {
      if (!(node instanceof Element)) { return }

      const elem = node
      const tagName = elem.tagName.toLowerCase()

      if (tagName === 'template') {
        const template = elem as HTMLTemplateElement
        const sanitizedTemplateHtml = defaultSanitizeHtml(template.innerHTML)

        if (!sanitizedTemplateHtml) {
          template.remove()
          return
        }

        template.insertAdjacentHTML('beforebegin', sanitizedTemplateHtml)
        template.remove()
        return
      }

      if (BLOCKED_TAGS.has(tagName)) {
        elem.remove()
        return
      }

      Array.from(elem.attributes).forEach(attr => {
        const attrName = attr.name.toLowerCase()
        const attrValue = attr.value || ''

        if (attrName === 'srcdoc' || attrName.startsWith('on')) {
          elem.removeAttribute(attr.name)
          return
        }

        if (URL_ATTRS.has(attrName) && !isSafeUrl(tagName, attrName, attrValue)) {
          elem.removeAttribute(attr.name)
        }
      })

      sanitizeChildren(elem)
    })
  }

  sanitizeChildren(container)

  return container.innerHTML
}
