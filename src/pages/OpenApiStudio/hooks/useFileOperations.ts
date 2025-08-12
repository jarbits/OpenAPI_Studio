// Path: src/pages/OpenApiStudio/hooks/useFileOperations.ts
import { useState, useCallback, useRef } from 'react'

interface UseFileOperationsReturn {
  showJsonInput: boolean
  showUrlInput: boolean
  jsonInputValue: string
  fileInputRef: React.RefObject<HTMLInputElement>
  toggleJsonInput: () => void
  toggleUrlInput: () => void
  handleJsonInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>, callback: (content: string, fileName: string) => void) => void
}

/**
 * 檔案操作 Hook
 * 提供 JSON 輸入、URL 輸入和檔案上傳相關功能
 */
export function useFileOperations(): UseFileOperationsReturn {
  // 顯示狀態
  const [showJsonInput, setShowJsonInput] = useState<boolean>(false)
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false)
  const [jsonInputValue, setJsonInputValue] = useState<string>('')
  
  // 檔案上傳引用
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 切換 JSON 輸入面板顯示/隱藏
  const toggleJsonInput = useCallback(() => {
    setShowJsonInput(!showJsonInput)
    if (showUrlInput) setShowUrlInput(false)
  }, [showJsonInput, showUrlInput])

  // 切換 URL 輸入面板顯示/隱藏
  const toggleUrlInput = useCallback(() => {
    setShowUrlInput(!showUrlInput)
    if (showJsonInput) setShowJsonInput(false)
  }, [showUrlInput, showJsonInput])
  
  // 處理 JSON 文本輸入變更
  const handleJsonInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setJsonInputValue(e.target.value)
  }, [])

  // 處理文件上傳
  const handleFileUpload = useCallback((
    e: React.ChangeEvent<HTMLInputElement>,
    callback: (content: string, fileName: string) => void
  ) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = event => {
      if (event.target?.result) {
        const content = event.target.result as string
        callback(content, file.name)
      }
    }
    reader.readAsText(file)

    // 重置 input 以便於再次選擇同一文件
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [])

  return {
    showJsonInput,
    showUrlInput,
    jsonInputValue,
    fileInputRef,
    toggleJsonInput,
    toggleUrlInput,
    handleJsonInputChange,
    handleFileUpload
  }
}