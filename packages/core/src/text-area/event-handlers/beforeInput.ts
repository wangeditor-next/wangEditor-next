/**
 * @description 处理 beforeInput 事件
 * @author wangfupeng
 */

import { Editor, Path, Range, Transforms } from 'slate'

import { DomEditor } from '../../editor/dom-editor'
import { IDomEditor } from '../../editor/interface'
import { DOMStaticRange, isDataTransfer } from '../../utils/dom'
import { HAS_BEFORE_INPUT_SUPPORT } from '../../utils/ua'
import {
  EDITOR_TO_CAN_PASTE,
  EDITOR_TO_PENDING_COMPOSITION_END,
} from '../../utils/weak-maps'
import { hasEditableTarget } from '../helpers'
import TextArea from '../TextArea'

// 补充 beforeInput event 的属性
interface BeforeInputEventType {
  data: string | null
  dataTransfer: DataTransfer | null
  getTargetRanges(): DOMStaticRange[]
  inputType: string
  isComposing: boolean
}

function handleBeforeInput(e: Event, textarea: TextArea, editor: IDomEditor) {
  const event = e as Event & BeforeInputEventType
  const { readOnly } = editor.getConfig()

  if (!HAS_BEFORE_INPUT_SUPPORT) { return } // 有些浏览器完全不支持 beforeInput ，会用 keypress 和 keydown 兼容
  if (readOnly) { return }
  if (!hasEditableTarget(editor, event.target)) { return }

  // 一些输入法和浏览器扩展会先改 DOM 选区，再触发 beforeinput
  textarea.flushDOMSelectionChange?.()

  let { selection } = editor
  const { inputType: type } = event
  const data = event.dataTransfer || event.data || undefined

  // These two types occur while a user is composing text and can't be
  // cancelled. Let them through and wait for the composition to end.
  if (type === 'insertCompositionText' || type === 'deleteCompositionText') {
    return
  }

  // 阻止默认行为，劫持所有的富文本输入
  event.preventDefault()

  // COMPAT: For the deleting forward/backward input types we don't want
  // to change the selection because it is the range that will be deleted,
  // and those commands determine that for themselves.
  if (!type.startsWith('delete') || type.startsWith('deleteBy')) {
    const [targetRange] = event.getTargetRanges()

    if (targetRange) {
      let range: Range | null = null

      try {
        range = DomEditor.toSlateRange(editor, targetRange, {
          exactMatch: false,
          suppressThrow: true,
        })
      } catch {
        // Undo/redo or IME transitions can leave beforeinput target ranges
        // pointing to stale DOM nodes for a short time.
        range = null
      }

      if (range && (!selection || !Range.equals(selection, range))) {
        Transforms.select(editor, range)
        selection = range
      }
    }
  }

  if (selection && Range.isExpanded(selection)) {
    const selectedElems = DomEditor.getSelectedElems(editor)

    const isTableSelected = selectedElems[0].type === 'table'
    const isLastNotTableCell = selectedElems[selectedElems.length - 1].type !== 'table-cell'

    // 如果选中的是开头表格，并且最后不是 table-cell ，则不处理，防止选区包含部分 table 时误删 table 单元格
    if (isTableSelected && isLastNotTableCell) {
      if (type !== 'insertFromPaste') { return }
      const cell = Editor.above(editor, {
        at: selection.anchor,
        match: node => DomEditor.checkNodeType(node, 'table-cell'),
      })

      if (!cell || !Path.isAncestor(cell[1], selection.focus.path)) { return }
    }

    // COMPAT: If the selection is expanded, even if the command seems like
    // a delete forward/backward command it should delete the selection.
    if (type.startsWith('delete')) {

      const direction = type.endsWith('Backward') ? 'backward' : 'forward'

      Editor.deleteFragment(editor, { direction })
      return
    }
  }

  if (selection == null && type.startsWith('insert')) {
    const root = DomEditor.findDocumentOrShadowRoot(editor)
    const domSelection = root.getSelection()

    if (domSelection) {
      const domRange = DomEditor.toSlateRange(editor, domSelection, {
        exactMatch: false,
        suppressThrow: true,
      })

      if (domRange) {
        Transforms.select(editor, domRange)
        selection = domRange
      }
    }

    if (selection == null) {
      try {
        editor.restoreSelection?.()
      } catch {
        // Undo/redo across void blocks can keep a stale cached selection path.
        // Fall through to the explicit end-of-document fallback below.
      }
      selection = editor.selection
    }

    if (selection == null) {
      const fallbackPoint = Editor.end(editor, [])
      const fallbackRange = { anchor: fallbackPoint, focus: fallbackPoint }

      Transforms.select(editor, fallbackRange)
      selection = fallbackRange
    }
  }

  // 根据 beforeInput 的 event.inputType
  switch (type) {
    case 'deleteByComposition':
    case 'deleteByCut':
    case 'deleteByDrag': {
      Editor.deleteFragment(editor)
      break
    }

    case 'deleteContent':
    case 'deleteContentForward': {
      Editor.deleteForward(editor)
      break
    }

    case 'deleteContentBackward': {
      Editor.deleteBackward(editor)
      break
    }

    case 'deleteEntireSoftLine': {
      Editor.deleteBackward(editor, { unit: 'line' })
      Editor.deleteForward(editor, { unit: 'line' })
      break
    }

    case 'deleteHardLineBackward': {
      Editor.deleteBackward(editor, { unit: 'block' })
      break
    }

    case 'deleteSoftLineBackward': {
      Editor.deleteBackward(editor, { unit: 'line' })
      break
    }

    case 'deleteHardLineForward': {
      Editor.deleteForward(editor, { unit: 'block' })
      break
    }

    case 'deleteSoftLineForward': {
      Editor.deleteForward(editor, { unit: 'line' })
      break
    }

    case 'deleteWordBackward': {
      Editor.deleteBackward(editor, { unit: 'word' })
      break
    }

    case 'deleteWordForward': {
      Editor.deleteForward(editor, { unit: 'word' })
      break
    }

    case 'insertLineBreak': {
      Editor.insertText(editor, '\n')
      break
    }

    case 'insertParagraph': {
      Editor.insertBreak(editor)
      break
    }

    case 'insertFromDrop':
    case 'insertFromComposition':
    case 'insertFromPaste':
    case 'insertFromYank':
    case 'insertReplacementText':
    case 'insertText': {
      if (type === 'insertFromComposition') {
        textarea.isComposing = false
        EDITOR_TO_PENDING_COMPOSITION_END.set(editor, true)
      }

      if (type === 'insertFromPaste') {
        if (!EDITOR_TO_CAN_PASTE.get(editor)) { break } // 不可默认粘贴
      }

      if (isDataTransfer(data)) {
        // 这里处理非纯文本（如 html 图片文件等）的粘贴。对于纯文本的粘贴，使用 paste 事件
        editor.insertData(data)
      } else if (typeof data === 'string') {
        Editor.insertText(editor, data)
      }
      break
    }
    default:
  }
}

export default handleBeforeInput
