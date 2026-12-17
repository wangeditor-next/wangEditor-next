/**
 * @description 自定义事件 插件
 * @author wangfupeng
 */

import ee, { Emitter } from 'event-emitter'
import { Editor } from 'slate'

import { EDITOR_TO_EMITTER } from '../../utils/weak-maps'
import { IDomEditor } from '../interface'

/**
 * 获取 editor 的 emitter 实例
 * @param editor editor
 */
function getEmitter(editor: IDomEditor): Emitter {
  let emitter = EDITOR_TO_EMITTER.get(editor)

  if (emitter == null) {
    emitter = ee()
    EDITOR_TO_EMITTER.set(editor, emitter)
  }
  return emitter
}

// 记录下当前 editor 的 destroy listeners
const EDITOR_TO_DESTROY_LISTENERS: WeakMap<IDomEditor, Set<Function>> = new WeakMap()

function recordDestroyListeners(editor: IDomEditor, fn: Function) {
  let listeners = EDITOR_TO_DESTROY_LISTENERS.get(editor)

  if (listeners == null) {
    listeners = new Set<Function>()
    EDITOR_TO_DESTROY_LISTENERS.set(editor, listeners)
  }
  listeners.add(fn)
}
function getDestroyListeners(editor: IDomEditor): Set<Function> {
  return EDITOR_TO_DESTROY_LISTENERS.get(editor) || new Set()
}
function clearDestroyListeners(editor: IDomEditor) {
  EDITOR_TO_DESTROY_LISTENERS.set(editor, new Set())
}

// 记录普通监听对应的 destroyed 清理函数，便于 off() 同步解绑
const EDITOR_TO_OFF_CLEANUPS: WeakMap<IDomEditor, Map<Function, Map<string, Function[]>>> = new WeakMap()

function recordOffCleanup(editor: IDomEditor, type: string, listener: any, cleanup: Function) {
  let listenerMap = EDITOR_TO_OFF_CLEANUPS.get(editor)

  if (listenerMap == null) {
    listenerMap = new Map()
    EDITOR_TO_OFF_CLEANUPS.set(editor, listenerMap)
  }

  let typeMap = listenerMap.get(listener)

  if (typeMap == null) {
    typeMap = new Map()
    listenerMap.set(listener, typeMap)
  }

  let cleanups = typeMap.get(type)

  if (cleanups == null) {
    cleanups = []
    typeMap.set(type, cleanups)
  }
  cleanups.push(cleanup)
}

function takeOffCleanup(editor: IDomEditor, type: string, listener: any): Function | undefined {
  const listenerMap = EDITOR_TO_OFF_CLEANUPS.get(editor)
  const typeMap = listenerMap?.get(listener)
  const cleanups = typeMap?.get(type)

  if (typeMap == null || cleanups == null) { return undefined }

  const cleanup = cleanups.pop()

  if (cleanups.length === 0) { typeMap.delete(type) }
  if (typeMap.size === 0 && listenerMap != null) { listenerMap.delete(listener) }

  return cleanup
}

export const withEmitter = <T extends Editor>(editor: T) => {
  const e = editor as T & IDomEditor

  // 自定义事件
  e.on = (type, listener) => {
    const emitter = getEmitter(e)

    // 绑定事件
    emitter.on(type, listener)

    // destroyed 事件需要记录下来，以便最后统一 off 掉
    if (type === 'destroyed') { recordDestroyListeners(e, listener) }

    // editor 销毁时，取消绑定 - 重要
    if (type !== 'destroyed') {
      const fn = () => emitter.off(type, listener)

      emitter.on('destroyed', fn)
      recordDestroyListeners(e, fn) // 记录下来
      recordOffCleanup(e, type, listener, fn)
    }
  }
  e.once = (type, listener) => {
    const emitter = getEmitter(e)

    emitter.once(type, listener)
  }
  e.off = (type, listener) => {
    const emitter = getEmitter(e)

    emitter.off(type, listener)

    if (type === 'destroyed') {
      getDestroyListeners(e).delete(listener)
      return
    }

    const cleanup = takeOffCleanup(e, type, listener)

    if (cleanup != null) {
      emitter.off('destroyed', cleanup as ee.EventListener)
      getDestroyListeners(e).delete(cleanup)
    }
  }
  e.emit = (type, ...args: any[]) => {
    const emitter = getEmitter(e)

    emitter.emit(type, ...args)

    // editor 销毁时，off 掉 destroyed listeners
    if (type === 'destroyed') {
      const listeners = getDestroyListeners(e)

      listeners.forEach(fn => emitter.off('destroyed', fn as ee.EventListener))
      clearDestroyListeners(e) // 清空 destroyed listeners
      EDITOR_TO_OFF_CLEANUPS.delete(e)
    }
  }

  return e
}
