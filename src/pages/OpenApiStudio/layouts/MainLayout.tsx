// Path: src/pages/OpenApiStudio/layouts/MainLayout.tsx
import React from 'react'
import { FileOperations, UiStyleToggleButton } from '../components'
import { useFileOperations } from 'openapi-hooks'
import { UiStyle } from 'openapi-hooks'

// 引入 OpenApiStudio 名稱與版本參數
import { SWAGGER_EXPLORER_NAME, SWAGGER_EXPLORER_VERSION } from '../config'

interface MainLayoutProps {
  currentSource: string | null
  isLoading: boolean
  onRefresh: () => void
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  children: React.ReactNode
  uiStyle: UiStyle
  onToggleUiStyle: () => void
}

/**
 * OpenApiStudio 主佈局
 * 提供頂部的文件操作欄和底部的頁尾
 */
const MainLayout: React.FC<MainLayoutProps> = ({
  currentSource,
  isLoading,
  onRefresh,
  onFileUpload,
  children,
  uiStyle,
  onToggleUiStyle
}) => {
  // 使用來自 props 的 onFileUpload 而不是 useFileOperations 中的
  const { showJsonInput, showUrlInput, toggleJsonInput, toggleUrlInput } = useFileOperations()

  return (
    <div className="ss-explorer-app grid min-h-screen bg-gray-800">
      <div className="ss-explorer-wrapper grid grid-rows-[auto_1fr_auto] mx-auto swagger-explorer w-full">
        {/* 頂部操作欄 */}
        <FileOperations
          isLoading={isLoading}
          showJsonInput={showJsonInput}
          showUrlInput={showUrlInput}
          currentSource={currentSource}
          onRefresh={onRefresh}
          onShowJsonInputToggle={toggleJsonInput}
          onShowUrlInputToggle={toggleUrlInput}
          onFileUpload={onFileUpload}
        />

        {/* 主要內容區域 */}
        <main className="ss-explorer-main">{children}</main>

        {/* 頁尾 */}
        <footer className="ss-explorer-footer p-4 bg-gray-900/20 text-gray-50">
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <p className="text-sm">
              {SWAGGER_EXPLORER_NAME} v{SWAGGER_EXPLORER_VERSION}
            </p>
            <p className='mb-2 md:mb-0'>OpenAPI Studio Module - Ready for integration</p>

            {/* 添加 UI 風格切換按鈕 */}
            <div className="flex items-center">
              <UiStyleToggleButton
                currentStyle={uiStyle}
                onToggle={onToggleUiStyle}
                variant="default"
              />
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

export default MainLayout
