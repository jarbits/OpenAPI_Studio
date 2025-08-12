// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
// 使用 Vite 的 glob 匯入功能匯入所有樣式文件
import './styles/index.ts'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)