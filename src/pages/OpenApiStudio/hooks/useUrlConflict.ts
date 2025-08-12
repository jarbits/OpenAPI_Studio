// src/pages/OpenApiStudio/hooks/useUrlConflict.ts
import { useState, useCallback } from 'react'
import { hasUrlConflict, getStoredDefaultUrl } from 'openapi-utils'

interface UrlConflictState {
  isOpen: boolean
  apiUrl: string
  defaultUrl: string
}

interface UseUrlConflictReturn {
  urlConflict: UrlConflictState
  checkUrlConflict: (apiUrl: string | null) => boolean
  showUrlConflict: (apiUrl: string, defaultUrl: string) => void
  closeUrlConflict: () => void
}

/**
 * URL 衝突處理 Hook
 * 提供檢測和處理 URL 衝突的功能
 */
export function useUrlConflict(): UseUrlConflictReturn {
  // URL 衝突狀態
  const [urlConflict, setUrlConflict] = useState<UrlConflictState>({
    isOpen: false,
    apiUrl: '',
    defaultUrl: ''
  })

  // 檢查是否存在 URL 衝突
  const checkUrlConflict = useCallback((apiUrl: string | null): boolean => {
    if (!apiUrl) return false
    
    const savedDefaultUrl = getStoredDefaultUrl()
    const hasConflict = hasUrlConflict(apiUrl, savedDefaultUrl)
    
    if (hasConflict) {
      console.log('URL 衝突: URL 參數和預設 URL 不一致')
      showUrlConflict(apiUrl, savedDefaultUrl)
    }
    
    return hasConflict
  }, [])
  
  // 顯示 URL 衝突對話框
  const showUrlConflict = useCallback((apiUrl: string, defaultUrl: string) => {
    setUrlConflict({
      isOpen: true,
      apiUrl,
      defaultUrl
    })
  }, [])
  
  // 關閉 URL 衝突對話框
  const closeUrlConflict = useCallback(() => {
    setUrlConflict(prev => ({
      ...prev,
      isOpen: false
    }))
  }, [])

  return {
    urlConflict,
    checkUrlConflict,
    showUrlConflict,
    closeUrlConflict
  }
}