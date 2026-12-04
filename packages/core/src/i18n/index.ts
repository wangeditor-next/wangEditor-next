/**
 * @description i18n entry
 * @author wangfupeng
 */

import i18next from 'i18next'

// i18n nameSpace
const NS = 'translation'

i18next.init({
  lng: 'zh-CN',
  // debug: true,
  resources: {}, // 资源为空，随后添加
})

/**
 * 添加多语言配置
 * @param lng 语言
 * @param resources 多语言配置
 */
export function i18nAddResources(lng: string, resources: object) {
  i18next.addResourceBundle(lng, NS, resources, true, true)
}

/**
 * 设置语言
 * @param lng 语言
 */
export function i18nChangeLanguage(lng: string) {
  i18next.changeLanguage(lng)
}

/**
 * 获取多语言配置
 * @param lng lang
 */
export function i18nGetResources(lng: string) {
  return i18next.getResourceBundle(lng, NS)
}

/**
 * 监听语言变更
 * @param callback
 * @returns
 */
export function i18nListenLanguage(callback: (lng: string) => void) {
  i18next.on('languageChanged', callback)
  return () => i18next.off('languageChanged', callback)
}

/**
 * 翻译函数签名
 *
 * 显式声明对外暴露的签名，避免 i18next 内部的 `TFunction` 泛型进入本包的公开类型声明：
 * 该泛型会随 i18next 主版本变化（例如 26 引入的 `TFunctionSignature` 分发），
 * 使用方仅升级核心包就会遇到类型检查差异。运行时仍由 i18next 提供翻译能力。
 */
export interface I18nTranslate {
  (key: string): string
  (key: string, options: Record<string, unknown>): string
  (key: string, defaultValue: string, options?: Record<string, unknown>): string
}

/**
 * 翻译
 */
export const t: I18nTranslate = i18next.t.bind(i18next) as unknown as I18nTranslate

export default i18next
