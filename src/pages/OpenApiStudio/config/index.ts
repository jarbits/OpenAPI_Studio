// Path: src/pages/OpenApiStudio/config/index.ts

/**
 * OpenApiStudio 名稱與版本參數
 * 管理 OpenApiStudio 名稱與版本
 */
export const SWAGGER_EXPLORER_NAME = 'OpenAPI Studio'
export const SWAGGER_EXPLORER_VERSION = '0.3.2'
export const SWAGGER_EXPLORER_DESCRIPTION = 'A modern API documentation explorer for developers and testers.'
export const SWAGGER_EXPLORER_LOGO = 'https://s1.data.oneqr.app/00-shinedy/logo/ShinedyLogoT.png'
export const SWAGGER_EXPLORER_LOGO_ALT = 'SHINÉDY'

/**
 * OpenApiStudio 配置參數
 * 管理 OpenAPI 探索器的全局配置和用戶偏好設置
 */

// 本地儲存鍵
const STORAGE_KEYS = {
  DEFAULT_URL: 'swagger_explorer_default_url',
}

/**
 * 獲取預設的 OpenAPI URL
 * 優先順序：
 * 1. 環境變數 VITE_SWAGGER_URL
 * 2. localStorage 中儲存的 URL
 * 3. 空字串 (需要用戶手動設定)
 */
export function getDefaultOpenAPIUrl(): string {
  // 優先檢查環境變數
  const envUrl = import.meta.env.VITE_SWAGGER_URL
  if (envUrl) {
    return envUrl as string
  }
  
  // 其次檢查本地儲存
  try {
    const storedUrl = localStorage.getItem(STORAGE_KEYS.DEFAULT_URL)
    if (storedUrl) {
      return storedUrl
    }
  } catch (err) {
    console.warn('Unable to access localStorage:', err)
  }
  
  // 如果都沒有，返回空字串
  return ''
}

/**
 * 儲存 OpenAPI URL 到本地儲存
 * @param url 要儲存的 URL
 * @returns 是否成功儲存
 */
export function saveOpenAPIUrl(url: string): boolean {
  if (!url) return false
  
  try {
    localStorage.setItem(STORAGE_KEYS.DEFAULT_URL, url)
    return true
  } catch (err) {
    console.error('Failed to save URL to localStorage:', err)
    return false
  }
}

/**
 * 檢查是否有預設 URL 可用
 * 如果有環境變數或本地儲存的 URL，返回 true
 */
export function hasDefaultUrl(): boolean {
  return getDefaultOpenAPIUrl() !== ''
}

// 檢查是否支援 localStorage
export const supportsLocalStorage = (): boolean => {
  try {
    const testKey = '__test__'
    localStorage.setItem(testKey, testKey)
    localStorage.removeItem(testKey)
    return true
  } catch (e) {
    return false
  }
}

// 默認配置
export const defaultConfig = {
  // UI 配置
  ui: {
    darkMode: false,
    codeTheme: 'dracula',
    showExamples: true,
  },
  
  // 請求配置
  request: {
    timeout: 10000, // 10秒請求超時
    credentials: 'same-origin' as RequestCredentials,
    headers: {
      'Accept': 'application/json',
    }
  }
}