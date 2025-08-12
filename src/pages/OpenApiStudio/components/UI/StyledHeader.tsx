// Path: src/pages/OpenApiStudio/components/UI/StyledHeader.tsx
import React, { useState, useRef } from 'react'
import { 
  FileJson, 
  Link, 
  RefreshCw, 
  Upload,
  X,
  Menu,
  History
} from 'lucide-react'

// 引入 OpenApiStudio 名稱與版本參數
import { SWAGGER_EXPLORER_NAME, SWAGGER_EXPLORER_VERSION } from 'openapi-config'
import {UrlHistoryModal} from 'openapi-components'

// 按鈕配置介面
interface HeaderButtonConfig {
  id: string
  icon: React.ReactNode
  label: string
  onClick: () => void
  isActive?: boolean
  isDisabled?: boolean
}

interface StyledHeaderProps {
  isLoading: boolean
  showJsonInput: boolean
  showUrlInput: boolean
  currentSource: string | null
  onRefresh: () => void
  onShowJsonInputToggle: () => void
  onShowUrlInputToggle: () => void
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onUrlSelect?: (url: string) => void // 處理 URL 選擇的屬性
}

/**
 * 美化的頂部導航欄組件
 * 具有現代設計和品牌元素
 */
const StyledHeader: React.FC<StyledHeaderProps> = ({
  isLoading,
  showJsonInput,
  showUrlInput,
  currentSource,
  onRefresh,
  onShowJsonInputToggle,
  onShowUrlInputToggle,
  onFileUpload,
  onUrlSelect
}) => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [urlHistoryOpen, setUrlHistoryOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 處理上傳按鈕點擊
  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  // 處理 URL 選擇
  const handleUrlSelect = (url: string) => {
    if (onUrlSelect) {
      onUrlSelect(url)
    }
  }

  // 按鈕配置陣列 - 所有按鈕都統一處理
  const headerButtons: HeaderButtonConfig[] = [
    {
      id: 'url',
      icon: <Link size={16} className="md:mr-1.5" />,
      label: 'URL',
      onClick: () => {
        setUrlHistoryOpen(true)
        if (showJsonInput) onShowJsonInputToggle()
      }
    },
    {
      id: 'paste',
      icon: <FileJson size={16} className="md:mr-1.5" />,
      label: showJsonInput ? 'Close' : 'Paste',
      onClick: () => {
        onShowJsonInputToggle()
        if (urlHistoryOpen) setUrlHistoryOpen(false)
      },
      isActive: showJsonInput
    },
    {
      id: 'upload',
      icon: <Upload size={16} className="md:mr-1.5" />,
      label: 'Upload',
      onClick: handleUploadClick
    },
    {
      id: 'refresh',
      icon: <RefreshCw size={16} className={`md:mr-1.5 ${isLoading ? 'animate-spin text-indigo-500' : ''}`} />,
      label: 'Sync',
      onClick: onRefresh,
      isDisabled: isLoading
    }
  ]

  // 依據狀態取得按鈕樣式
  const getButtonStyle = (button: HeaderButtonConfig) => {
    if (button.isActive) {
      if (button.id === 'url') {
        return 'bg-indigo-100 text-indigo-700'
      } else if (button.id === 'paste') {
        return 'bg-purple-100 text-purple-700'
      }
      return 'bg-gray-100 text-gray-700'
    }
    return 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
  }

  // 根據選單狀態決定標頭 z-index
  const headerZIndex = menuOpen ? 'z-50' : 'z-20';

  return (
    <header className={`bg-white shadow-sm sticky top-0 ${headerZIndex}`}>
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-12">
          {/* 品牌和來源資訊 */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <img 
                src="https://s1.data.oneqr.app/00-shinedy/logo/ShinedyLogoT.png" 
                alt="SHINÉDY" 
                className="h-8 w-auto mr-3"
              />
              <span className="inline-flex items-center font-semibold text-lg text-gray-800">
                {SWAGGER_EXPLORER_NAME}
                <span className='version-tag bg-slate-200 text-xs rounded-md px-2 py-1 ml-2'>
                  v{SWAGGER_EXPLORER_VERSION}
                </span>
              </span>
            </div>
            
            {currentSource && (
              <div className="ml-6 hidden md:flex items-center">
                <span className="text-xs text-gray-500 mr-2">Source:</span>
                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-md truncate max-w-md">
                  {currentSource}
                </span>
              </div>
            )}
          </div>
          
          {/* 操作按鈕 - 桌面版 */}
          <div className="hidden md:flex items-center space-x-2">
            {/* 映射所有按鈕，包括上傳按鈕（現在是一般按鈕） */}
            {headerButtons.map(button => (
              <button
                key={button.id}
                onClick={button.onClick}
                disabled={button.isDisabled}
                data-history-button
                className={`flex items-center px-3 py-1.5 rounded-lg text-sm ${getButtonStyle(button)}`}
              >
                {button.icon}
                <span className='text-xs'>{button.label}</span>
              </button>
            ))}
            
            {/* 隱藏的檔案輸入框 */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={onFileUpload}
              accept=".json"
              className="hidden"
            />
          </div>
          
          {/* 移動端選單按鈕 */}
          <div className="md:hidden">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-gray-600 hover:bg-gray-100 focus:outline-none"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        
        {/* 移動端顯示的來源資訊 */}
        {currentSource && (
          <div className="md:hidden py-2 border-t border-gray-200">
            <div className="flex items-center">
              <span className="text-xs text-gray-500 mr-2">Source:</span>
              <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-md truncate max-w-[220px]">
                {currentSource}
              </span>
            </div>
          </div>
        )}
      </div>
      
      {/* URL 歷史彈窗 */}
      <UrlHistoryModal
        isOpen={urlHistoryOpen}
        onClose={() => setUrlHistoryOpen(false)}
        onUrlSelect={handleUrlSelect}
        onAddNewUrl={onShowUrlInputToggle}
      />
      
      {/* 移動端展開選單 - 增加z-index確保在開啟時顯示在最上層 */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-gray-50 z-50">
          <div className="grid grid-cols-4 py-2 px-3 gap-2">
            {headerButtons.map(button => (
              <button
                key={button.id}
                onClick={() => {
                  button.onClick()
                  if (button.id !== 'url') {
                    setMenuOpen(false)
                  }
                }}
                disabled={button.isDisabled}
                className={`flex flex-col w-full items-center p-2 rounded-lg text-sm ${getButtonStyle(button)}`}
              >
                {button.icon}
                <span className='text-xs mt-1.5'>{button.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

export default StyledHeader