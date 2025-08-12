// Path: src/pages/OpenApiStudio/hooks/useHistoryPrompt.ts

import { useState, useEffect } from 'react'

/**
 * 歷史記錄提示 Hook
 * 檢查是否有歷史記錄並管理相關狀態
 */
export function useHistoryPrompt() {
  const [showHistoryPrompt, setShowHistoryPrompt] = useState<boolean>(false)
  const [urlHistoryOpen, setUrlHistoryOpen] = useState<boolean>(false)

  // 檢查是否有歷史記錄
  const checkForHistory = () => {
    try {
      const storedHistory = localStorage.getItem('openapi_studio_url_history')
      
      if (storedHistory) {
        const history = JSON.parse(storedHistory)
        
        if (history && history.length > 0) {
          console.log(`找到 ${history.length} 個歷史 URL 記錄，顯示歷史選擇提示`)
          setShowHistoryPrompt(true)
          return true
        }
      }
      
      console.log('沒有找到 URL 歷史記錄')
      return false
    } catch (error) {
      console.error('讀取 URL 歷史時出錯:', error)
      return false
    }
  }

  // 關閉歷史提示並選擇性地打開歷史對話框
  const handleHistoryPromptAction = (openHistory: boolean = false) => {
    setShowHistoryPrompt(false)
    if (openHistory) {
      setUrlHistoryOpen(true)
    }
  }

  return {
    showHistoryPrompt,
    urlHistoryOpen,
    setUrlHistoryOpen,
    checkForHistory,
    handleHistoryPromptAction
  }
}