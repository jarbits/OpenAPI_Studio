// Path: src/pages/OpenApiStudio/views/StyledEmptyState.tsx
import { FileJson, Link, Upload } from 'lucide-react'
import React from 'react'

interface StyledEmptyStateProps {
  onUrlInput: () => void
  onManualInput: () => void
  onFileUpload: () => void
}

/**
 * 美化的空狀態組件
 * 融入 SHINÉDY 品牌元素的精美設計
 */
const StyledEmptyState: React.FC<StyledEmptyStateProps> = ({
  onUrlInput,
  onManualInput,
  onFileUpload
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-8">
      <div className="flex flex-col items-center max-w-3xl w-full mx-auto bg-white rounded-xl shadow-xl overflow-hidden">
        {/* 品牌頂部 */}
        <div className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-6 flex flex-col items-center">
          <img 
            src="https://s1.data.oneqr.app/00-shinedy/logo/ShinedyLogoT.png" 
            alt="SHINÉDY Logo" 
            className="h-20 mb-4"
          />
          <h1 className="text-3xl font-bold tracking-wider text-white mb-2">SHINÉDY</h1>
          <p className="text-white/80 text-center max-w-lg">API Explorer</p>
        </div>
        
        {/* 主要內容 */}
        <div className="w-full p-8 bg-white">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">Welcome to SHINÉDY API Explorer</h2>
          <p className="text-gray-600 text-center mb-10">
            Please load a OpenAPI/OpenAPI documentation to start exploring our API endpoints.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {/* URL 選項 */}
            <div 
              onClick={onUrlInput}
              className="flex flex-col items-center p-6 rounded-lg border border-gray-200 hover:border-purple-400 hover:shadow-md transition-all cursor-pointer bg-white group"
            >
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center mb-4 group-hover:bg-purple-200 transition-colors">
                <Link size={24} className="text-purple-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">URL</h3>
              <p className="text-gray-500 text-center text-sm">
                Load API documentation from a URL
              </p>
            </div>
            
            {/* 檔案上傳選項 */}
            <div 
              onClick={onFileUpload}
              className="flex flex-col items-center p-6 rounded-lg border border-gray-200 hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer bg-white group"
            >
              <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mb-4 group-hover:bg-indigo-200 transition-colors">
                <Upload size={24} className="text-indigo-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">Upload File</h3>
              <p className="text-gray-500 text-center text-sm">
                Upload a JSON/YAML file from your device
              </p>
            </div>
            
            {/* 手動輸入選項 */}
            <div 
              onClick={onManualInput}
              className="flex flex-col items-center p-6 rounded-lg border border-gray-200 hover:border-pink-400 hover:shadow-md transition-all cursor-pointer bg-white group"
            >
              <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mb-4 group-hover:bg-pink-200 transition-colors">
                <FileJson size={24} className="text-pink-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">Paste</h3>
              <p className="text-gray-500 text-center text-sm">
                Paste JSON content manually
              </p>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-indigo-500">
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Tip:</span> You can set a default OpenAPI URL by adding the <code className="bg-gray-100 px-1 py-0.5 rounded">VITE_SWAGGER_URL</code> environment variable.
            </p>
          </div>
        </div>
        
        {/* 頁尾 */}
        <div className="w-full bg-gray-50 p-4 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} SHINÉDY. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}

export default StyledEmptyState