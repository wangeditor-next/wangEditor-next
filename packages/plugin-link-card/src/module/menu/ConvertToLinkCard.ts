/**
 * @description convert link elem to link-card
 * @author wangfupeng
 */

import {
  DomEditor,
  IButtonMenu, IDomEditor,
  SlateEditor,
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
      const index = linkPath[linkPath.length - 1]
      const linkCard: LinkCardElement = {
        type: 'link-card',
        link: url,
        title,
        ...(target ? { target } : {}),
        iconImgSrc,
        children: [{ text: '' }],
      }
      const properties = SlateNode.extractProps(paragraph)

      SlateEditor.withoutNormalizing(editor, () => {
        // Isolate the tracked link in its own block with split operations.
        // Surviving siblings stay in the operation tree, so their path refs
        // and a selection moved into them remain valid while other async
        // conversions are still pending.
        let cardPath = paragraphPath

        if (index > 0) {
          editor.apply({
            type: 'split_node',
            path: paragraphPath,
            position: index,
            properties,
          })
          cardPath = SlatePath.next(paragraphPath)
        }

        editor.apply({
          type: 'split_node',
          path: cardPath,
          position: 1,
          properties,
        })

        const isolatedLinkPath = linkPathRef.current

        if (isolatedLinkPath == null) { return }

        // Only the isolated link and its now-empty host are removed. The
        // blocks before and after it are never deleted or recreated.
        SlateTransforms.removeNodes(editor, { at: isolatedLinkPath })
        SlateTransforms.removeNodes(editor, { at: cardPath })
        SlateTransforms.insertNodes(editor, linkCard, { at: cardPath })

        // If the caret was inside the removed link, or removing nodes cleared
        // an existing selection, focus the inserted card (void with one empty
        // text child) so no stale selection remains.
        if (selectionInLink || (hadSelection && editor.selection == null)) {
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
