// Path: src/styles/index.ts
// 解決熱重載問題
// 主要的 Tailwind 樣式
import './tailwind.postcss';

// 使用 Vite 的 glob 匯入功能匯入所有樣式文件
// 這樣 Vite 可以正確追踪依賴關係並啟用熱重載
const styleModules = import.meta.glob([
  './global.postcss',
  './layout.postcss',
  './utils/*.postcss',
  './components/*.postcss'
], { eager: true });

// 主題變數可以在這裡集中定義
// 或者保留在原有的樣式文件中
export const themeConfig = {
  // 在此定義主題相關配置
};