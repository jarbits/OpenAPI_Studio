// Path: src/pages/OpenApiStudio/utils/cn.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * 合併 Tailwind 類名的工具函數
 * 結合了 clsx 和 tailwind-merge 的功能
 * 可以同時處理條件類名和解決 Tailwind 類名衝突問題
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}