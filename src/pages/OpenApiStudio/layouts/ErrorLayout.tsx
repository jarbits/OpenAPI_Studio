// Path: src/pages/OpenApiStudio/layouts/ErrorLayout.tsx
import { AlertCircle } from 'lucide-react'
import React from 'react'

interface ErrorLayoutProps {
  error: string
}

/**
 * 錯誤訊息佈局
 * 顯示友好的錯誤訊息和可能的解決方案
 */
const ErrorLayout: React.FC<ErrorLayoutProps> = ({ error }) => {
  return (
    <div className="flex items-center justify-center min-h-[200px] p-4">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-2xl w-full">
        <div className="flex">
          <AlertCircle size={20} className="text-red-500 flex-shrink-0 mr-3" />
          <div>
            <p className="text-sm text-red-700 font-medium">Loading Error</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
            <p className="text-sm text-gray-600 mt-2">
              You can try one of the following options:
            </p>
            <ul className="list-disc list-inside text-sm text-gray-600 mt-1 space-y-1">
              <li>Check if the URL is correct and accessible</li>
              <li>Try uploading a JSON file from your computer</li>
              <li>Enter JSON content manually</li>
              <li>Make sure the content follows the OpenAPI/OpenAPI specifications</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ErrorLayout