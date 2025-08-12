import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths({
      // loose: true,  // 使路徑解析更寬鬆
    })
  ],
  root: '.',
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),

      // 特別注意：vite-tsconfig-paths 插件有一定限制
      // 如果 tsconfig.json 中有 paths 配置，且該配置要解析裡面的檔案不是模組 .tsx 檔案（比如純 .ts 工具檔案），
      // 則需要在這裡明確添加路徑配置，避免 vite 編譯錯誤
      // IDE 通常不會對此報錯，但 vite 在嚴謹模式下無法正確解析這些路徑
      'openapi-hooks': path.resolve(__dirname, './src/pages/OpenApiStudio/hooks'),
      'openapi-utils': path.resolve(__dirname, './src/pages/OpenApiStudio/utils'),
      'openapi-config': path.resolve(__dirname, './src/pages/OpenApiStudio/config')
    }
  },
  server: {
    port: 3000,
    open: true
  }
})
