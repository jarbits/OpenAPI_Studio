// Path: src/pages/OpenApiStudio/layouts/LoadingLayout.tsx
import { RefreshCw } from 'lucide-react'
import React from 'react'

/**
 * 載入中佈局
 * 顯示載入中動畫和訊息
 */
const LoadingLayout: React.FC = () => {
  return (
    <div className="flex items-center justify-center min-h-[200px] p-4">
      <div className="text-center">
        <RefreshCw size={32} className="animate-spin text-gray-400 mx-auto mb-4" />
        <span className="text-gray-500 block">Loading API documentation...</span>
      </div>
    </div>
  )
}

export default LoadingLayout