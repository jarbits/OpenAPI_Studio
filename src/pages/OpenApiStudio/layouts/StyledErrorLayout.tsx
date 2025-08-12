// Path: src/pages/OpenApiStudio/layouts/StyledErrorLayout.tsx
import { AlertTriangle, FileJson, Link, RefreshCw, Upload } from 'lucide-react'
import React from 'react'

interface StyledErrorLayoutProps {
  error: string
  onRetry?: () => void
  onUrlInput?: () => void
  onManualInput?: () => void
  onFileUpload?: () => void
}

/**
 * 美化的錯誤狀態佈局
 * 提供友好的錯誤訊息和解決選項
 */
const StyledErrorLayout: React.FC<StyledErrorLayoutProps> = ({
  error,
  onRetry,
  onUrlInput,
  onManualInput,
  onFileUpload
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
      <div className="max-w-lg w-full bg-white rounded-lg shadow-md overflow-hidden">
        {/* 錯誤頂部 */}
        <div className="bg-red-50 p-4 border-b border-red-100">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-red-800">API Loading Error</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
        
        {/* 解決選項 */}
        <div className="p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Try one of these options:</h4>
          
          <div className="space-y-3">
            {onRetry && (
              <button 
                onClick={onRetry}
                className="w-full flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <RefreshCw className="h-4 w-4 text-gray-500 mr-2" />
                Try again
              </button>
            )}
            
            {onUrlInput && (
              <button 
                onClick={onUrlInput}
                className="w-full flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <Link className="h-4 w-4 text-indigo-500 mr-2" />
                Load from a different URL
              </button>
            )}
            
            {onFileUpload && (
              <button 
                onClick={onFileUpload}
                className="w-full flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <Upload className="h-4 w-4 text-green-500 mr-2" />
                Upload a JSON file
              </button>
            )}
            
            {onManualInput && (
              <button 
                onClick={onManualInput}
                className="w-full flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 text-sm text-gray-700 transition-colors"
              >
                <FileJson className="h-4 w-4 text-purple-500 mr-2" />
                Enter JSON manually
              </button>
            )}
          </div>
          
          <div className="mt-6 bg-gray-50 p-4 rounded-md border border-gray-200">
            <h5 className="text-sm font-medium text-gray-700 mb-2">Common issues:</h5>
            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>The URL might be incorrect or inaccessible</li>
              <li>The file might not be a valid OpenAPI/OpenAPI JSON</li>
              <li>The server might be down or have CORS restrictions</li>
              <li>Your network connection might be unstable</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StyledErrorLayout