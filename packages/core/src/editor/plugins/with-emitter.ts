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

interface IListenerRecord {
  /** 注册事件类型 */
  type: string
  /** 实际存入 event-emitter 的函数（once 为包装函数） */
  raw: Function
  /** once 包装函数标记 */
  isOnce?: boolean
  /** 普通 on 对应的 destroyed 清理记录来源 */
  cleanupFor?: { type: string; listener: any }
}

const EDITOR_TO_LISTENER_RECORDS: WeakMap<IDomEditor, IListenerRecord[]> = new WeakMap()

function getListenerRecords(editor: IDomEditor): IListenerRecord[] {
  let records = EDITOR_TO_LISTENER_RECORDS.get(editor)

  if (records == null) {
    records = []
    EDITOR_TO_LISTENER_RECORDS.set(editor, records)
  }
  return records
}

function getStoredListeners(emitter: Emitter, type: string): Function[] {
  const data = (emitter as any).__ee__

  if (data == null) { return [] }

  const listeners = data[type]

  if (listeners == null) { return [] }
  if (Array.isArray(listeners)) { return listeners.slice() }
  return [listeners]
}

function matchesOffTarget(raw: Function, target: any): boolean {
  return raw === target || (raw as any).__eeOnceListener__ === target
}

function hasMatchingStoredListener(emitter: Emitter, type: string, target: any): boolean {
  return getStoredListeners(emitter, type).some(raw => matchesOffTarget(raw, target))
}

function syncListenerRecords(editor: IDomEditor, emitter: Emitter, type: string) {
  const records = EDITOR_TO_LISTENER_RECORDS.get(editor)

  if (records == null) { return }

  const liveListeners = getStoredListeners(emitter, type)
  const liveCounts = new Map<Function, number>()

  liveListeners.forEach(raw => {
    liveCounts.set(raw, (liveCounts.get(raw) || 0) + 1)
  })

  const nextRecords: IListenerRecord[] = []

  records.forEach(record => {
    if (record.type !== type) {
      nextRecords.push(record)
      return
    }

    const count = liveCounts.get(record.raw) || 0

    if (count > 0) {
      liveCounts.set(record.raw, count - 1)
      nextRecords.push(record)
    }
  })
  EDITOR_TO_LISTENER_RECORDS.set(editor, nextRecords)

  // 普通监听已从 emitter 移除后，若不再有可被同一 off 匹配的注册，清理其 destroyed 清理记录
  const cleanupRecords = nextRecords.filter(record => (
    record.cleanupFor != null
    && record.cleanupFor.type === type
    && !hasMatchingStoredListener(emitter, type, record.cleanupFor.listener)
  ))

  if (cleanupRecords.length === 0) { return }

  cleanupRecords.forEach(record => {
    emitter.off('destroyed', record.raw as ee.EventListener)
  })
  syncListenerRecords(editor, emitter, 'destroyed')
}

export const withEmitter = <T extends Editor>(editor: T) => {
  const e = editor as T & IDomEditor

  // 自定义事件
  e.on = (type, listener) => {
    const emitter = getEmitter(e)

    // 绑定事件
    emitter.on(type, listener)

    const records = getListenerRecords(e)

    records.push({ type, raw: listener })

    // editor 销毁时，取消绑定 - 重要
    if (type !== 'destroyed') {
      const cleanup = () => emitter.off(type, listener)

      emitter.on('destroyed', cleanup)
      records.push({
        type: 'destroyed',
        raw: cleanup,
        cleanupFor: { type, listener },
      })
    }
  }
  e.once = (type, listener) => {
    const emitter = getEmitter(e)

    // event-emitter@0.3.5 会在注册时立即拒绝不可调用 listener
    if (typeof listener !== 'function') {
      throw new TypeError(`${String(listener)} is not a function`)
    }

    // 与 event-emitter@0.3.5 保持一致：先移除自身，再执行原 listener
    const onceWrapper = function (this: any, ...args: any[]) {
      emitter.off(type, onceWrapper as ee.EventListener)
      syncListenerRecords(e, emitter, type)
      Reflect.apply(listener, this, args)
    }

    ;(onceWrapper as any).__eeOnceListener__ = listener
    emitter.on(type, onceWrapper as ee.EventListener)
    getListenerRecords(e).push({ type, raw: onceWrapper, isOnce: true })
  }
  e.off = (type, listener) => {
    const emitter = getEmitter(e)

    emitter.off(type, listener)
    syncListenerRecords(e, emitter, type)
  }
  e.emit = (type, ...args: any[]) => {
    const emitter = getEmitter(e)

    emitter.emit(type, ...args)

    // editor 销毁时，off 掉 destroyed listeners
    if (type === 'destroyed') {
      const records = EDITOR_TO_LISTENER_RECORDS.get(e) || []
      const recordedDestroyed = records.filter(record => (
        record.type === 'destroyed' && !record.isOnce
      ))

      recordedDestroyed.forEach(record => {
        emitter.off('destroyed', record.raw as ee.EventListener)
      })
      EDITOR_TO_LISTENER_RECORDS.delete(e)
    }
  }

  return e
}
