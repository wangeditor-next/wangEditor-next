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

// Image links can come from v4 metadata or directly from editor content.
export function getImageHref(value = '', decodeLegacy = false): string {
  let href = value

  // v4 encoded the entire destination. Escapes inside a current URL belong
  // to its path or query and must survive every subsequent import.
  if (decodeLegacy && /^(?:[a-z][a-z0-9+.-]*%3a|\.{0,2}%2f|%23|%3f)/i.test(value)) {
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
