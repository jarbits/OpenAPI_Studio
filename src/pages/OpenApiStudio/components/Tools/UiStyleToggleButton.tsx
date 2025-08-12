// Path: src/pages/OpenApiStudio/components/UiStyleToggleButton.tsx
import React from 'react'
import { Palette, Code } from 'lucide-react'
import { UiStyle } from 'openapi-hooks'

interface UiStyleToggleButtonProps {
  currentStyle: UiStyle
  onToggle: () => void
  variant?: 'default' | 'minimal' | 'text-only'
  className?: string
}

/**
 * UI 樣式切換按鈕
 * 提供多種顯示樣式，可用於不同的佈局
 */
const UiStyleToggleButton: React.FC<UiStyleToggleButtonProps> = ({
  currentStyle,
  onToggle,
  variant = 'default',
  className = ''
}) => {
  // 根據當前樣式確定顯示文本
  const buttonText = currentStyle === 'modern' 
    ? 'Switch to Old version' 
    : 'Switch to New version';
  
  // 根據當前樣式確定圖標
  const ButtonIcon = currentStyle === 'modern' ? Code : Palette;
  
  // 獲取按鈕顏色和樣式
  const getButtonStyle = () => {
    if (currentStyle === 'modern') {
      return {
        bg: 'bg-indigo-100 hover:bg-indigo-200',
        text: 'text-indigo-700',
        border: 'border-indigo-200'
      };
    } else {
      return {
        bg: 'bg-purple-100 hover:bg-purple-200',
        text: 'text-purple-700',
        border: 'border-purple-200'
      };
    }
  };
  
  const style = getButtonStyle();
  
  // 根據變體渲染不同樣式的按鈕
  switch (variant) {
    case 'minimal':
      return (
        <button
          onClick={onToggle}
          className={`p-1.5 rounded-full ${style.bg} ${style.text} ${className}`}
          title={buttonText}
        >
          <ButtonIcon size={16} />
        </button>
      );
      
    case 'text-only':
      return (
        <button
          onClick={onToggle}
          className={`px-3 py-1 text-xs ${style.bg} ${style.text} rounded-full transition-colors ${className}`}
        >
          {buttonText}
        </button>
      );
      
    default:
      return (
        <button
          onClick={onToggle}
          className={`flex items-center px-3 py-1.5 rounded-md text-sm ${style.bg} ${style.text} border ${style.border} transition-colors ${className}`}
        >
          <ButtonIcon size={16} className="mr-1.5" />
          <span>{buttonText}</span>
        </button>
      );
  }
};

export default UiStyleToggleButton;