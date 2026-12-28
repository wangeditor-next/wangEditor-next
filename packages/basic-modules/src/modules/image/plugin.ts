/**
 * @description editor 插件，重写 editor API
 * @author wangfupeng
 */

import { DomEditor, IDomEditor } from '@wangeditor-next/core'
import {
  Editor,
  Element,
  insertFragment as insertSlateFragment,
  Node,
  Path,
  Point,
  Range,
  Transforms,
} from 'slate'

import { isImageParagraph } from './figure'

function isFigure(node: Node) {
  return (
    Element.isElement(node) && node.type === 'media-figure' && node.children.some(isImageParagraph)
  )
}

// Only the real payload counts. An empty padding node must never delete a
// selection before we know whether the first block will fit.
function fittingBlocks(editor: IDomEditor, fragment: Node[]) {
  const { selection, children } = editor
  let left = DomEditor.getLeftLengthOfMaxLength(editor)

  // onMaxLength can synchronously move the selection or replace the document.
  if (editor.selection !== selection || editor.children !== children) {
    return []
  }

  if (left === Infinity) {
    return fragment.slice()
  }
  left += editor.getSelectionText().replace(/[\r\n]/g, '').length
  const blocks: Node[] = []

  for (const node of fragment) {
    left -= Node.string(node).replace(/[\r\n]/g, '').length
    if (left < 0) {
      break
    }
    blocks.push(node)
  }
  return blocks
}

function isTextBlock(editor: IDomEditor, node: Node) {
  return Element.isElement(node) && !editor.isVoid(node) && Editor.hasInlines(editor, node)
}

// Slate's range deletion merges the two edge blocks. Slice them first so
// neither a retained caption nor the incoming figure absorbs the other edge.
function replaceAcrossFigure(editor: IDomEditor, start: Point, end: Point, blocks: Node[]) {
  const first = start.path[0]
  const last = end.path[0]
  const before = Editor.isStart(editor, start, [first])
    ? []
    : Editor.fragment(editor, { anchor: Editor.start(editor, [first]), focus: start })
  const after = Editor.isEnd(editor, end, [last])
    ? []
    : Editor.fragment(editor, { anchor: end, focus: Editor.end(editor, [last]) })

  // When the selection spans two children of one figure, keep the surviving
  // image and caption together. The incoming figure goes beside that pair.
  const [left] = before
  const [right] = after

  if (
    first === last &&
    Element.isElement(left) &&
    Element.isElement(right) &&
    (isFigure(left) || isFigure(right))
  ) {
    before[0] = { ...left, children: [...left.children, ...right.children] }
    after.length = 0
  }

  Editor.withoutNormalizing(editor, () => {
    for (let i = last; i >= first; i -= 1) {
      Transforms.removeNodes(editor, { at: [i] })
    }
    Transforms.insertNodes(editor, [...before, ...after], { at: [first] })
    Transforms.insertNodes(editor, blocks, { at: [first + before.length], select: true })
  })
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

    if (!selection || options?.at || !fragment.some(isFigure)) {
      return insertFragment(fragment, options)
    }

    const [start, end] = Range.edges(selection)
    const path = [start.path[0]]
    const endPath = [end.path[0]]
    const target = editor.children[path[0]]
    const tail = editor.children[endPath[0]]
    const startsInFigure = isFigure(target)
    const endsInFigure = isFigure(tail)

    if (
      (!startsInFigure && !isTextBlock(editor, target)) ||
      (!endsInFigure && !isTextBlock(editor, tail))
    ) {
      return insertFragment(fragment, options)
    }

    const blocks = fittingBlocks(editor, fragment)

    if (!blocks.length) {
      return
    }
    if (
      (startsInFigure || endsInFigure) &&
      (start.path[0] !== end.path[0] || start.path[1] !== end.path[1])
    ) {
      return replaceAcrossFigure(editor, start, end, blocks)
    }
    if (startsInFigure) {
      // Insert the sibling before deletion can normalize away the original figure.
      return Editor.withoutNormalizing(editor, () => {
        if (Range.isExpanded(selection)) {
          Transforms.delete(editor)
        }
        Transforms.insertNodes(editor, blocks, { at: Path.next(path), select: true })
      })
    }

    if (isFigure(blocks[0]) && !Editor.isStart(editor, start, path)) {
      blocks.unshift({ text: '' })
    }
    if (isFigure(blocks[blocks.length - 1]) && !Editor.isEnd(editor, end, endPath)) {
      blocks.push({ text: '' })
    }
    // The maxLength wrapper inserts trailing blocks one at a time, which can
    // nest them inside a figure. Insert the validated fragment in one pass.
    return editor.getConfig().maxLength
      ? insertSlateFragment(editor, blocks, options)
      : insertFragment(blocks, options)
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
