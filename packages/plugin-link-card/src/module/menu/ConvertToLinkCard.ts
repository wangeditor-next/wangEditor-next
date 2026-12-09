/**
 * @description convert link elem to link-card
 * @author wangfupeng
 */

import {
  DomEditor,
  IButtonMenu, IDomEditor,
  SlateDescendant,
  SlateEditor,
  SlateElement,
  SlateNode,
  SlatePath,
  SlateTransforms,
  t,
} from '@wangeditor-next/editor'

import { LinkCardElement, LinkElement } from '../custom-types'

class ConvertToLinkCard implements IButtonMenu {
  readonly title = t('linkCard.toCard')

  readonly iconSvg = '' // 无 icon

  readonly tag = 'button'

  private getSelectedLinkElem(editor: IDomEditor): LinkElement | null {
    const node = DomEditor.getSelectedNodeByType(editor, 'link')

    if (node == null) { return null }
    return node as LinkElement
  }

  getValue(_editor: IDomEditor): string | boolean {
    return ''
  }

  isActive(_editor: IDomEditor): boolean {
    // 无需 active
    return false
  }

  isDisabled(editor: IDomEditor): boolean {
    if (editor.selection == null) { return true }

    const linkElem = this.getSelectedLinkElem(editor)

    if (linkElem == null) {
      // 选区未处于 link node ，则禁用
      return true
    }
    return false
  }

  async exec(editor: IDomEditor, _value: string | boolean) {
    if (this.isDisabled(editor)) { return }

    const linkElem = this.getSelectedLinkElem(editor)

    if (linkElem == null) { return }

    const { getLinkCardInfo } = editor.getMenuConfig('convertToLinkCard')

    if (typeof getLinkCardInfo !== 'function') { return }

    const { url, target } = linkElem
    const text = SlateNode.string(linkElem)
    const [linkEntry] = SlateEditor.nodes(editor, {
      at: editor.selection!,
      match: node => DomEditor.checkNodeType(node, 'link'),
      mode: 'lowest',
      universal: true,
    })

    if (linkEntry == null) {
      return
    }

    // link-card is a top-level block; nested containers such as table-cell
    // cannot host it, so skip the request entirely.
    const [, initialParagraphPath] = SlateEditor.parent(editor, linkEntry[1])

    if (initialParagraphPath.length !== 1) { return }

    const linkPathRef = SlateEditor.pathRef(editor, linkEntry[1])

    try {
      const { title, iconImgSrc } = await getLinkCardInfo(text, url) // 异步生成 link-card 信息
      const linkPath = linkPathRef.current

      if (editor.isDestroyed || linkPath == null) { return }

      const currentLink = SlateNode.get(editor, linkPath) as LinkElement

      // The user edited or replaced the link while waiting: keep their content.
      if (
        DomEditor.getNodeType(currentLink) !== 'link'
        || currentLink.url !== url
        || SlateNode.string(currentLink) !== text
      ) { return }

      const [paragraph, paragraphPath] = SlateEditor.parent(editor, linkPath)

      // A table-cell or another nested container cannot host the card.
      if (paragraphPath.length !== 1) { return }

      const selection = editor.selection
      const hadSelection = selection != null
      const selectionInLink = selection != null
        && SlatePath.isAncestor(linkPath, selection.anchor.path)
        && SlatePath.isAncestor(linkPath, selection.focus.path)
      const paragraphElement = paragraph as SlateElement
      const index = linkPath[linkPath.length - 1]
      const before = paragraphElement.children.slice(0, index)
      const after = paragraphElement.children.slice(index + 1)
      const linkCard: LinkCardElement = {
        type: 'link-card',
        link: url,
        title,
        ...(target ? { target } : {}),
        iconImgSrc,
        children: [{ text: '' }],
      }
      // Replace the paragraph with [before, card, after] as one atomic edit so
      // the card stays at the link position even when the caret moved meanwhile.
      const replacements: SlateDescendant[] = []
      const cardIndex = before.length ? 1 : 0

      if (before.length) { replacements.push({ ...paragraphElement, children: before }) }
      replacements.push(linkCard)
      if (after.length) { replacements.push({ ...paragraphElement, children: after }) }

      SlateEditor.withoutNormalizing(editor, () => {
        SlateTransforms.removeNodes(editor, { at: paragraphPath })
        SlateTransforms.insertNodes(editor, replacements, { at: paragraphPath })

        // If the caret was inside the removed link, or removing nodes cleared
        // an existing selection, focus the inserted card (void with one empty
        // text child) so no stale selection remains.
        if (selectionInLink || (hadSelection && editor.selection == null)) {
          const cardPath = [paragraphPath[0] + cardIndex]

          SlateTransforms.select(editor, { path: cardPath.concat(0), offset: 0 })
        }
      })
    } catch (err) {
      console.error('Convert to link-cart error', err)
    } finally {
      linkPathRef.unref()
    }
  }
}

export default ConvertToLinkCard