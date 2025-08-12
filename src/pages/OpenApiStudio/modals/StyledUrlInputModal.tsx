// Path: src/pages/OpenApiStudio/modals/StyledUrlInputModal.tsx
import { Link, RefreshCw } from 'lucide-react'
import { addUrlToHistory } from 'openapi-components'
import { supportsLocalStorage } from 'openapi-config'
import React, { useEffect, useState } from 'react'
import StyledModal from './StyledModal'

interface StyledUrlInputModalProps {
  isOpen: boolean
  isLoading: boolean
  defaultUrl: string
  onClose: () => void
  onSubmit: (url: string, saveAsDefault: boolean) => void
}

/**
 * 美化的 URL 輸入模態窗口
 * 提供更現代的 UI 和用戶體驗
 * 支援將 URL 儲存到歷史記錄
 */
const StyledUrlInputModal: React.FC<StyledUrlInputModalProps> = ({
  isOpen,
  isLoading,
  defaultUrl,
  onClose,
  onSubmit
}) => {
  const [url, setUrl] = useState<string>(defaultUrl || '')
  const [error, setError] = useState<string | null>(null)
  const [saveAsDefault, setSaveAsDefault] = useState<boolean>(false)
  const [saveToHistory, setSaveToHistory] = useState<boolean>(true)

  // 是否支援儲存設定
  const canSavePreference = supportsLocalStorage()

  // 當 isOpen 變更時重置狀態
  useEffect(() => {
    if (isOpen) {
      setUrl(defaultUrl || '')
      setError(null)
      setSaveAsDefault(false)
      setSaveToHistory(true)
    }
  }, [isOpen, defaultUrl])

  // 處理 URL 輸入變更
  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value)
    // 清除先前的錯誤
    if (error) setError(null)
  }

  // 處理提交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // 基本驗證
    if (!url.trim()) {
      setError('Please enter a URL')
      return
    }

    // 驗證 URL 格式
    try {
      new URL(url) // 嘗試建立 URL 對象以驗證 URL 格式

      // 將 URL 儲存到歷史記錄（如果勾選）
      if (saveToHistory) {
        addUrlToHistory(url, saveAsDefault)
      }

      // URL 格式有效，提交給父元件
      onSubmit(url, saveAsDefault)
    } catch (err) {
      // URL 格式無效
      setError('Please enter a valid URL')
    }
  }

  // 檢查 URL 是否有效
  const isValidUrl = React.useMemo(() => {
    if (!url.trim()) return false
    try {
      new URL(url)
      return true
    } catch (e) {
      return false
    }
  }, [url])

  return (
    <StyledModal isOpen={isOpen} onClose={onClose} title="Load OpenAPI JSON from URL" maxWidth="md">
      <div className="space-y-4">
        <div className="flex items-start space-x-2 text-gray-600 text-sm bg-blue-50 p-3 rounded-md border border-blue-100">
          <Link className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <p>
            Enter the URL of an OpenAPI/Swagger JSON specification file to load it directly. 
            The URL will be saved in your browser for future use.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Link size={16} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={url}
                onChange={handleUrlChange}
                placeholder="https://example.com/api/swagger.json"
                className={`block w-full pl-10 pr-3 py-2 border ${
                  error
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : url && isValidUrl
                      ? 'border-green-300 focus:ring-green-500 focus:border-green-500'
                      : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
                } rounded-md shadow-sm focus:outline-none focus:ring-1 sm:text-sm`}
              />

              {url && (
                <div className="absolute inset-y-0 right-2 flex items-center">
                  {isValidUrl ? (
                    <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-800">
                      Valid URL
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-800">
                      Invalid URL
                    </span>
                  )}
                </div>
              )}
            </div>
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
          </div>

          {/* 儲存選項 */}
          {canSavePreference && (
            <div className="flex flex-col space-y-2">
              <div className="flex items-center">
                <input
                  id="save-history"
                  type="checkbox"
                  checked={saveToHistory}
                  onChange={e => setSaveToHistory(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="save-history" className="ml-2 text-sm text-gray-600">
                  Save to URL history
                </label>
              </div>

              <div className="flex items-center">
                <input
                  id="save-default"
                  type="checkbox"
                  checked={saveAsDefault}
                  onChange={e => setSaveAsDefault(e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="save-default" className="ml-2 text-sm text-gray-600">
                  Set as default URL
                </label>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading || !url.trim() || !isValidUrl}
              className={`px-4 py-2.5 rounded-md shadow-sm text-sm text-white transition-colors flex items-center ${
                isLoading
                  ? 'bg-indigo-500 cursor-wait'
                  : isValidUrl && url.trim()
                    ? 'bg-indigo-600 hover:bg-indigo-700'
                    : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              {isLoading && <RefreshCw size={14} className="animate-spin mr-2" />}
              {isLoading ? 'Loading...' : 'Load URL'}
            </button>
          </div>
        </form>
      </div>
    </StyledModal>
  )
}

export default StyledUrlInputModal