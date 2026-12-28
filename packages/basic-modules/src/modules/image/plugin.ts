/**
 * @description editor 插件，重写 editor API
 * @author wangfupeng
 */

import { DomEditor, IDomEditor } from '@wangeditor-next/core'
import { Editor, Element, Node, Path, Range, Transforms } from 'slate'

import { isImageParagraph } from './figure'

function isFigure(node: Node) {
  return (
    Element.isElement(node) && node.type === 'media-figure' && node.children.some(isImageParagraph)
  )
}

// Slate merges the nearest text blocks on deletion. Across two figures this
// would move the second image into the first caption, orphaning its own caption.
function atFigureBoundary(editor: IDomEditor, direction: -1 | 1) {
  const { selection, children } = editor

  if (!selection || Range.isExpanded(selection)) {
    return false
  }
  const { focus } = selection
  const index = focus.path[0]

  if (!isFigure(children[index]) || !isFigure(children[index + direction])) {
    return false
  }
  return direction === -1
    ? Editor.isStart(editor, focus, [index])
    : Editor.isEnd(editor, focus, [index])
}

function withImage<T extends IDomEditor>(editor: T): T {
  const { isInline, isVoid, normalizeNode, insertFragment, insertBreak } = editor
  const { deleteBackward, deleteForward } = editor
  const newEditor = editor

  newEditor.deleteBackward = unit => {
    if (!atFigureBoundary(editor, -1)) {
      deleteBackward(unit)
    }
  }
  newEditor.deleteForward = unit => {
    if (!atFigureBoundary(editor, 1)) {
      deleteForward(unit)
    }
  }

  // Enter after a final image must let the caret leave a captionless figure.
  newEditor.insertBreak = () => {
    const { selection } = editor

    if (selection && Range.isCollapsed(selection)) {
      const { focus } = selection
      const path = [focus.path[0]]

      if (isFigure(editor.children[path[0]]) && Editor.isEnd(editor, focus, path)) {
        const paragraph = { type: 'paragraph', children: [{ text: '' }] }

        return Transforms.insertNodes(editor, paragraph, { at: Path.next(path), select: true })
      }
    }
    return insertBreak()
  }

  // Slate unwraps the first and last blocks when merging a pasted fragment
  // into text. Keep complete figures intact, but let caption-only copies merge.
  newEditor.insertFragment = (fragment, options) => {
    const { selection } = editor
    const startsWithFigure = isFigure(fragment[0])
    const endsWithFigure = isFigure(fragment[fragment.length - 1])

    if (!selection || options?.at || (!startsWithFigure && !endsWithFigure)) {
      return insertFragment(fragment, options)
    }

    const [start, end] = Range.edges(selection)
    const path = [start.path[0]]
    const target = editor.children[path[0]]

    if (isFigure(target) && Range.isCollapsed(selection)) {
      // A second figure belongs next to this one, never inside its caption.
      const left = DomEditor.getLeftLengthOfMaxLength(editor)

      if (left <= 0 || left < DomEditor.getNodesStr(fragment).length) {
        return
      }
      return Transforms.insertNodes(editor, fragment, { at: Path.next(path), select: true })
    }
    if (DomEditor.checkNodeType(target, 'paragraph') && end.path[0] === path[0]) {
      // Empty text at either edge merges with the surrounding paragraph.
      const blocks = [...fragment]

      if (startsWithFigure && !Editor.isStart(editor, start, path)) {
        blocks.unshift({ text: '' })
      }
      if (endsWithFigure && !Editor.isEnd(editor, end, path)) {
        blocks.push({ text: '' })
      }
      return insertFragment(blocks, options)
    }
    return insertFragment(fragment, options)
  }

  newEditor.normalizeNode = ([node, path]) => {
    // Unwrap a deleted image's caption without losing its marks or selection.
    if (
      Element.isElement(node) &&
      node.type === 'media-figure' &&
      !node.children.some(isImageParagraph)
    ) {
      const empty = node.children.findIndex(
        child =>
          Element.isElement(child) &&
          child.type === 'paragraph' &&
          child.children.every(n => 'text' in n && !n.text)
      )

      if (node.children.length > 1 && empty !== -1) {
        return Transforms.removeNodes(editor, { at: path.concat(empty) })
      }
      return Transforms.unwrapNodes(editor, { at: path })
    }
    if (Element.isElement(node) && node.type === 'figure-caption') {
      const parent = Node.parent(editor, path)

      if (!Element.isElement(parent) || parent.type !== 'media-figure') {
        return Transforms.setNodes(editor, { type: 'paragraph' }, { at: path })
      }
      // Enter splits the caption. Move the new line out as a normal paragraph.
      const index = path[path.length - 1]
      const first = parent.children.findIndex(n => DomEditor.checkNodeType(n, 'figure-caption'))

      if (first < index) {
        const beforeImage = parent.children.findIndex(isImageParagraph) > index

        return Transforms.liftNodes(editor, { at: beforeImage ? Path.previous(path) : path })
      }
    }
    return normalizeNode([node, path])
  }

  // 重写 isInline
  newEditor.isInline = elem => {
    const { type } = elem

    if (type === 'image') {
      return true
    }

    return isInline(elem)
  }

  // 重写 isVoid
  newEditor.isVoid = elem => {
    const { type } = elem

    if (type === 'image') {
      return true
    }

    return isVoid(elem)
  }

  // 返回 editor ，重要！
  return newEditor
}

export default withImage
