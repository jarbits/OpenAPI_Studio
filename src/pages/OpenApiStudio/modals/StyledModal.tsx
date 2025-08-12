// Path: src/pages/OpenApiStudio/modals/StyledModal.tsx
import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'

interface StyledModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl'
}

/**
 * 美化的基礎模態窗口組件
 * 提供一致的設計和行為
 */
const StyledModal: React.FC<StyledModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'md'
}) => {
  const [isVisible, setIsVisible] = useState(false)
  
  // 當 isOpen 改變時控制過渡效果
  useEffect(() => {
    if (isOpen) {
      // 先設置為可見，然後添加動畫類
      setIsVisible(true)
      // 禁止背景滾動
      document.body.style.overflow = 'hidden'
    } else {
      // 關閉時，先移除動畫類，然後設置為不可見
      setIsVisible(false)
      // 恢復背景滾動
      document.body.style.overflow = ''
    }
  }, [isOpen])
  
  if (!isOpen && !isVisible) return null
  
  // 根據傳入的 maxWidth 設置寬度類
  const widthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl'
  }[maxWidth]
  
  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
    >
      {/* 背景遮罩 */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      
      {/* 模態內容 */}
      <div 
        className={`relative bg-white rounded-lg shadow-xl ${widthClass} w-full transform transition-transform duration-300 ${
          isVisible ? 'translate-y-0 scale-100' : 'translate-y-4 scale-95'
        }`}
      >
        {/* 頂部標題 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center">
            <img 
              src="https://s1.data.oneqr.app/00-shinedy/logo/ShinedyLogoT.png" 
              alt="SHINÉDY" 
              className="h-6 w-auto mr-3"
            />
            <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          </div>
          <button
            type="button"
            className="text-gray-400 hover:text-gray-500 transition-colors"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        {/* 內容區域 */}
        <div className="px-6 py-4">
          {children}
        </div>
      </div>
    </div>
  )
}

export default StyledModal