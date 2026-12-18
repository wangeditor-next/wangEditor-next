/**
 * @description editor eventBus API test
 * @author wangfupeng
 */

import { withEmitter } from '../../../src/editor/plugins/with-emitter'
import createCoreEditor from '../../create-core-editor' // packages/core 不依赖 packages/editor ，不能使用后者的 createEditor

function createEditor(...args) {
  return withEmitter(createCoreEditor(...args))
}

describe('eventBus API', () => {
  it('bind and emit', () => {
    const editor = createEditor()

    const fn1 = vi.fn() // vi mock function
    const fn2 = vi.fn()
    const fn3 = vi.fn()

    editor.on('key1', fn1)
    editor.on('key1', fn2)
    editor.on('xxxx', fn3)

    editor.emit('key1', 10, 20)

    expect(fn1).toBeCalledWith(10, 20)
    expect(fn2).toBeCalledWith(10, 20)
    expect(fn3).not.toBeCalled()
  })

  it('off single event', () => {
    const editor = createEditor()

    const fn1 = vi.fn()
    const fn2 = vi.fn()

    editor.on('key1', fn1)
    editor.on('key1', fn2)

    editor.off('key1', fn1)

    editor.emit('key1', 10, 20)

    expect(fn1).not.toBeCalled()
    expect(fn2).toBeCalledWith(10, 20)
  })

  it('once', () => {
    const editor = createEditor()

    let n = 1

    const fn1 = vi.fn(() => n += 1)
    const fn2 = vi.fn(() => n += 1)

    editor.once('key1', fn1)
    editor.once('key1', fn2)

    // 无论 emit 多少次，只有一次生效
    editor.emit('key1')
    editor.emit('key1')
    editor.emit('key1')
    editor.emit('key1')
    editor.emit('key1')

    expect(n).toBe(3)
  })

  it('keeps destroy cleanup aligned after mixed on + once registrations are off', () => {
    const editor1 = createEditor()
    const fn1 = vi.fn()

    editor1.on('key1', fn1)
    editor1.once('key1', fn1)
    editor1.off('key1', fn1)
    editor1.destroy()
    editor1.emit('key1')
    expect(fn1).not.toHaveBeenCalled()

    const editor2 = createEditor()
    const fn2 = vi.fn()

    editor2.once('key2', fn2)
    editor2.on('key2', fn2)
    editor2.off('key2', fn2)
    editor2.destroy()
    editor2.emit('key2')
    expect(fn2).not.toHaveBeenCalled()
  })

  it('keeps duplicate destroyed registrations clean after a single off', () => {
    const editor = createEditor()
    const fn = vi.fn()

    editor.on('destroyed', fn)
    editor.on('destroyed', fn)
    editor.off('destroyed', fn)
    editor.destroy()
    expect(fn).toHaveBeenCalledTimes(1)

    editor.emit('destroyed')
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('keeps duplicate ordinary registrations clean after off', () => {
    const editor = createEditor()
    const fn = vi.fn()

    editor.on('key1', fn)
    editor.on('key1', fn)
    editor.off('key1', fn)
    editor.destroy()
    editor.emit('key1')
    expect(fn).not.toHaveBeenCalled()
  })


  it('clears duplicate destroyed registrations after destroy', () => {
    const editor = createEditor()
    const fn = vi.fn()

    editor.on('destroyed', fn)
    editor.on('destroyed', fn)
    editor.destroy()
    expect(fn).toHaveBeenCalledTimes(2)

    editor.emit('destroyed')
    expect(fn).toHaveBeenCalledTimes(2)
  })

  it('cleans listeners removed by a destroyed listener during dispatch', () => {
    const editor = createEditor()
    const fn = vi.fn()

    editor.on('destroyed', () => {
      editor.off('key1', fn)
    })
    editor.on('key1', fn)
    editor.destroy()
    editor.emit('key1')
    editor.emit('destroyed')
    expect(fn).not.toHaveBeenCalled()
  })

})