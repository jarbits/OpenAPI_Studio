// Path: src/pages/OpenApiStudio/modals/UrlInputModal.tsx
import { Download, FileDown, Save, X } from 'lucide-react'
import React, { useState } from 'react'
import { supportsLocalStorage } from 'openapi-config'

interface UrlInputModalProps {
  isOpen: boolean
  isLoading: boolean
  defaultUrl: string
  onClose: () => void
  onSubmit: (url: string, saveAsDefault: boolean) => void
}

/**
 * URL 輸入彈窗
 * 允許用戶輸入 OpenAPI JSON URL 並選擇是否保存為默認值
 */
const UrlInputModal: React.FC<UrlInputModalProps> = ({
  isOpen,
  isLoading,
  defaultUrl,
  onClose,
  onSubmit
}) => {
  const [url, setUrl] = useState<string>(defaultUrl || '')
  const [error, setError] = useState<string | null>(null)
  const [saveAsDefault, setSaveAsDefault] = useState<boolean>(false)
  
  // 是否支援保存設置
  const canSavePreference = supportsLocalStorage()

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
      // URL 格式有效，提交給父元件
      onSubmit(url, saveAsDefault)
    } catch (err) {
      // URL 格式無效
      setError('Please enter a valid URL')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="rounded-lg overflow-hidden shadow-md z-50 w-96 md:w-1/2 m-auto bg-white relative">
        <div className="p-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-md font-semibold text-gray-800">Load OpenAPI JSON from URL</h3>
            <button
              onClick={onClose}
              className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="flex flex-col md:flex-row gap-2">
              <div className="flex-grow">
                <div className="relative">
                  <input
                    type="text"
                    value={url}
                    onChange={handleUrlChange}
                    placeholder="https://example.com/api/swagger.json"
                    className={`block w-full pl-3 pr-10 py-2 border ${
                      error
                        ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                        : 'border-gray-300 focus:ring-violet-500 focus:border-violet-500'
                    } rounded-md shadow-sm focus:outline-none focus:ring-1 sm:text-sm`}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <FileDown size={16} className="text-gray-400" />
                  </div>
                </div>
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
              </div>
              <button
                type="submit"
                disabled={isLoading || !url.trim()}
                className="px-4 py-2 bg-violet-500 text-white rounded-md hover:bg-violet-600 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isLoading ? 'Loading...' : 'Load URL'}
              </button>
            </div>
            
            {/* 保存偏好設置選項 */}
            {canSavePreference && (
              <div className="mt-3 flex items-center">
                <input
                  id="save-preference"
                  type="checkbox"
                  checked={saveAsDefault}
                  onChange={(e) => setSaveAsDefault(e.target.checked)}
                  className="h-4 w-4 text-violet-600 focus:ring-violet-500 border-gray-300 rounded"
                />
                <label htmlFor="save-preference" className="ml-2 text-sm text-gray-600">
                  Save as default URL
                </label>
              </div>
            )}
          </form>

          <div className="mt-3 text-xs text-gray-500">
            Enter the URL of a OpenAPI/OpenAPI JSON file to load it directly
          </div>
        </div>
      </div>
    </div>
  )
}

export default UrlInputModal