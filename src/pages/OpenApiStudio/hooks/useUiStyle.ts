// Path: src/pages/OpenApiStudio/hooks/useUiStyle.ts
import { useState, useEffect } from 'react'

// UI 模式類型
export type UiStyle = 'modern' | 'classic';

// 本地存儲鍵
const UI_STYLE_STORAGE_KEY = 'swagger_explorer_ui_style';

/**
 * UI 樣式管理 Hook
 * 提供 UI 樣式切換功能和本地存儲持久化
 */
export function useUiStyle() {
  // UI 模式狀態，默認使用現代風格
  const [uiStyle, setUiStyle] = useState<UiStyle>('modern');
  
  // 從本地存儲讀取 UI 模式偏好
  useEffect(() => {
    try {
      const storedStyle = localStorage.getItem(UI_STYLE_STORAGE_KEY);
      if (storedStyle === 'classic' || storedStyle === 'modern') {
        setUiStyle(storedStyle);
      }
    } catch (e) {
      console.warn('無法從 localStorage 讀取 UI 樣式設置:', e);
    }
  }, []);
  
  // 切換 UI 樣式模式
  const toggleUiStyle = () => {
    const newStyle = uiStyle === 'modern' ? 'classic' : 'modern';
    setUiStyle(newStyle);
    
    // 保存偏好到本地存儲
    try {
      localStorage.setItem(UI_STYLE_STORAGE_KEY, newStyle);
    } catch (e) {
      console.warn('無法保存 UI 樣式設置到 localStorage:', e);
    }
  };
  
  // 顯式設置特定 UI 樣式
  const setStyle = (style: UiStyle) => {
    setUiStyle(style);
    
    // 保存偏好到本地存儲
    try {
      localStorage.setItem(UI_STYLE_STORAGE_KEY, style);
    } catch (e) {
      console.warn('無法保存 UI 樣式設置到 localStorage:', e);
    }
  };
  
  return {
    uiStyle,
    toggleUiStyle,
    setStyle,
    isModern: uiStyle === 'modern',
    isClassic: uiStyle === 'classic'
  };
}