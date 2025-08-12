// Path: src/pages/OpenApiStudio/hooks/useQueryParams.ts

import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * URL 查詢參數處理 Hook - 改進版
 * 提供 URL 查詢參數的讀取和更新功能，避免無限循環問題
 */
export function useQueryParams() {
  // 用於追蹤參數是否已手動更新
  const manuallyUpdated = useRef<Record<string, boolean>>({})

  // 解析當前 URL 查詢參數
  const getQueryParams = useCallback(() => {
    if (typeof window === 'undefined') return {}

    const searchParams = new URLSearchParams(window.location.search)
    const params: Record<string, string> = {}

    searchParams.forEach((value, key) => {
      params[key] = value
    })

    return params
  }, [])

  // 初始查詢參數
  const [queryParams, setQueryParams] = useState<Record<string, string>>(getQueryParams())

  // 監聽 URL 變化
  useEffect(() => {
    const handleUrlChange = () => {
      const newParams = getQueryParams()

      // 檢查每個參數是否有變化
      let hasChanges = false
      Object.entries(newParams).forEach(([key, value]) => {
        if (queryParams[key] !== value && !manuallyUpdated.current[key]) {
          hasChanges = true
        }
      })

      // 檢查是否有參數被移除
      Object.keys(queryParams).forEach(key => {
        if (!(key in newParams) && !manuallyUpdated.current[key]) {
          hasChanges = true
        }
      })

      // 只有在有變化且不是由我們手動更新的情況下才更新
      if (hasChanges) {
        setQueryParams(newParams)
      }

      // 重置手動更新標記
      manuallyUpdated.current = {}
    }

    // 監聽 popstate 事件（瀏覽器的前進/後退操作）
    window.addEventListener('popstate', handleUrlChange)

    return () => {
      window.removeEventListener('popstate', handleUrlChange)
    }
  }, [getQueryParams, queryParams])

  // 更新 URL 查詢參數
  const updateQueryParam = useCallback((key: string, value: string | null) => {
    if (typeof window === 'undefined') return

    // 標記此參數為手動更新
    manuallyUpdated.current[key] = true

    // 移除檢查預設URL的邏輯，讓所有URL參數變更都能正常進行
    // 這樣手動輸入或上傳檔案時就能正確地移除URL參數

    const searchParams = new URLSearchParams(window.location.search)

    if (value === null) {
      // 如果值為 null，移除該參數
      searchParams.delete(key)
    } else {
      // 否則設置或更新該參數
      searchParams.set(key, value)
    }

    // 構建新的 URL
    const newUrl = `${window.location.pathname}${
      searchParams.toString() ? `?${searchParams.toString()}` : ''
    }${window.location.hash}`

    // 使用 History API 更新 URL，不刷新頁面
    window.history.pushState({ path: newUrl }, '', newUrl)

    // 更新本地狀態
    setQueryParams(prev => {
      const newParams = { ...prev }
      if (value === null) {
        delete newParams[key]
      } else {
        newParams[key] = value
      }
      return newParams
    })
  }, [])

  return {
    queryParams, // 當前查詢參數
    updateQueryParam, // 更新查詢參數的方法
    apiUrl: queryParams.api || null // 便捷訪問 api 參數
  }
}
