// src/pages/OpenApiStudio/utils/urlUtils.ts
import { addUrlToHistory } from 'openapi-components'

/**
 * URL 相關工具函數
 * 處理 URL 參數和預設 URL 之間的關係
 */

/**
 * 檢查是否有 URL 衝突
 * @param apiUrl URL 參數
 * @param defaultUrl 預設 URL
 * @returns 是否有衝突
 */
export const hasUrlConflict = (apiUrl: string | null, defaultUrl: string | null): boolean => {
  return !!(apiUrl && defaultUrl && apiUrl !== defaultUrl)
}

/**
 * 從 localStorage 獲取預設 URL
 * @returns 預設 URL 或 null
 */
export const getStoredDefaultUrl = (): string | null => {
  try {
    return localStorage.getItem('openapi_studio_default_url')
  } catch (e) {
    console.error('讀取預設 URL 時出錯:', e)
    return null
  }
}

/**
 * 檢查 URL 是否是預設 URL
 * @param url 要檢查的 URL
 * @returns 是否是預設 URL
 */
export const isDefaultUrl = (url: string): boolean => {
  try {
    const defaultUrl = getStoredDefaultUrl()
    
    // 檢查直接匹配
    if (defaultUrl === url) {
      return true
    }
    
    // 檢查歷史記錄中的標記
    const storedHistory = localStorage.getItem('openapi_studio_url_history')
    if (storedHistory) {
      const history = JSON.parse(storedHistory)
      const historyItem = history.find(item => item.url === url)
      return historyItem?.isDefault === true
    }
    
    return false
  } catch (e) {
    console.error('檢查預設 URL 時出錯:', e)
    return false
  }
}

/**
 * 安全地將 URL 加入歷史記錄
 * @param url URL
 * @param makeDefault 是否設為預設
 */
export const safeAddUrlToHistory = (url: string, makeDefault: boolean = false): void => {
  try {
    if (typeof addUrlToHistory === 'function') {
      addUrlToHistory(url, makeDefault)
    }
  } catch (e) {
    console.warn('添加 URL 到歷史記錄時出錯:', e)
  }
}