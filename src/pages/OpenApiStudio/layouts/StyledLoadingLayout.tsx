// Path: src/pages/OpenApiStudio/layouts/StyledLoadingLayout.tsx
import React from 'react'

/**
 * 美化的載入中佈局
 * 顯示動畫和品牌元素
 */
const StyledLoadingLayout: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="relative mb-6">
          <img 
            src="https://s1.data.oneqr.app/00-shinedy/logo/ShinedyLogoT.png" 
            alt="SHINÉDY" 
            className="h-16 opacity-50"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
        </div>
        
        <h3 className="text-xl font-medium text-gray-700 mb-2">Loading API Documentation</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          Please wait while we load and parse the OpenAPI specification...
        </p>
        
        <div className="mt-8 flex items-center justify-center space-x-2">
          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  )
}

export default StyledLoadingLayout