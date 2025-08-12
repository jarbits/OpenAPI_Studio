// Path: src/pages/OpenApiStudio/components/ShareApiButton.tsx
import { Check, Share2 } from 'lucide-react'
import { useState } from 'react'

interface ShareApiButtonProps {
  apiUrl: string | null
  currentSource: string | null
}

/**
 * API 分享按鈕元件
 * 允許用戶複製當前 API 的分享連結
 */
const ShareApiButton: React.FC<ShareApiButtonProps> = ({ apiUrl, currentSource }) => {
  const [copied, setCopied] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)

  // 獲取可分享的 URL
  const getShareableUrl = () => {
    // 構建基本的URL
    const baseUrl = `${window.location.origin}${window.location.pathname}`

    // 分享按鈕應該總是包含當前查看的API URL作為查詢參數
    // 優先使用當前源（因為這最能反映用戶正在查看的內容）
    if (currentSource) {
      // 從 currentSource 提取 URL
      let extractedUrl = null
      if (currentSource.startsWith('URL: ')) {
        extractedUrl = currentSource.substring(5)
      } else if (currentSource.startsWith('API: ')) {
        extractedUrl = currentSource.substring(5)
      } else if (currentSource.startsWith('Uploaded: ') || currentSource === 'Paste') {
        // 對於上傳或貼上的內容，優先使用apiUrl參數（如果有）
        if (apiUrl) {
          return `${baseUrl}?api=${encodeURIComponent(apiUrl)}`
        }
      }

      if (extractedUrl) {
        return `${baseUrl}?api=${encodeURIComponent(extractedUrl)}`
      }
    }

    // 如果有apiUrl參數，直接使用它
    if (apiUrl) {
      return `${baseUrl}?api=${encodeURIComponent(apiUrl)}`
    }

    // 無法從當前源獲取URL，嘗試從localStorage獲取默認URL
    try {
      const defaultUrl = localStorage.getItem('openapi_studio_default_url')
      if (defaultUrl) {
        return `${baseUrl}?api=${encodeURIComponent(defaultUrl)}`
      }
    } catch (e) {
      console.error('無法讀取預設 URL:', e)
    }

    return null
  }

  const shareableUrl = getShareableUrl()

  // 處理複製連結
  const handleCopyLink = () => {
    if (!shareableUrl) return

    navigator.clipboard.writeText(shareableUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  // 如果沒有可分享的 URL，不顯示按鈕
  if (!shareableUrl) return null

  return (
    <div className="relative">
      <button
        onClick={handleCopyLink}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 text-sm transition-colors"
        title="Share API Link"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 mr-1.5" />
            <span>Copied!</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4 mr-1.5" />
            <span>Share</span>
          </>
        )}
      </button>

      {/* 工具提示 */}
      {showTooltip && !copied && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-max">
          <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
            Copy shareable link
          </div>
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-px">
            <div className="border-4 border-transparent border-t-gray-800"></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ShareApiButton
