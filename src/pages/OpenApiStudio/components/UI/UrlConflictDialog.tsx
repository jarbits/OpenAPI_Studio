// src/pages/OpenApiStudio/components/UI/UrlConflictDialog.tsx
import React from 'react'
import { AlertTriangle, Link } from 'lucide-react'

interface UrlConflictDialogProps {
  isOpen: boolean
  apiUrl: string
  defaultUrl: string
  onUseApiUrl: () => void
  onUseDefaultUrl: () => void
  onClose: () => void
}

/**
 * URL 衝突對話框元件
 * 當有網址參數和預設URL不同時顯示，詢問用戶要使用哪個URL
 */
const UrlConflictDialog: React.FC<UrlConflictDialogProps> = ({
  isOpen,
  apiUrl,
  defaultUrl,
  onUseApiUrl,
  onUseDefaultUrl,
  onClose
}) => {
  if (!isOpen) return null

  // 截斷URL以便顯示
  const truncateUrl = (url: string, maxLength = 40) => {
    if (url.length <= maxLength) return url
    return `${url.substring(0, maxLength / 2)}...${url.substring(url.length - maxLength / 2)}`
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* 背景遮罩 */}
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        ></div>
        
        {/* 對話框內容 */}
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden z-10">
          {/* 對話框標題 */}
          <div className="bg-amber-50 p-4 border-b border-amber-100">
            <div className="flex items-center">
              <AlertTriangle className="h-6 w-6 text-amber-500 mr-3 flex-shrink-0" />
              <h3 className="text-lg font-medium text-amber-800">URL Conflict Detected</h3>
            </div>
          </div>
          
          {/* 對話框訊息 */}
          <div className="p-5">
            <p className="text-gray-600 mb-4">
              You have a default API URL set, but a different URL was provided in the URL parameters.
              Which one would you like to use?
            </p>
            
            <div className="mb-4 space-y-3">
              <div className="bg-amber-50 border border-amber-200 rounded-md p-3 flex items-start">
                <div className="flex-shrink-0 mt-0.5">
                  <Link className="h-4 w-4 text-amber-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs font-medium text-amber-700">URL Parameter:</p>
                  <p className="text-sm break-all text-amber-800" title={apiUrl}>
                    {truncateUrl(apiUrl)}
                  </p>
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3 flex items-start">
                <div className="flex-shrink-0 mt-0.5">
                  <Link className="h-4 w-4 text-blue-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs font-medium text-blue-700">Default URL:</p>
                  <p className="text-sm break-all text-blue-800" title={defaultUrl}>
                    {truncateUrl(defaultUrl)}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={onUseDefaultUrl}
                className="px-4 py-2 border border-blue-300 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors text-sm"
              >
                Use Default URL
              </button>
              <button
                onClick={onUseApiUrl}
                className="px-4 py-2 bg-amber-500 text-white rounded-md hover:bg-amber-600 transition-colors text-sm"
              >
                Use URL Parameter
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UrlConflictDialog