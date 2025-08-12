// src/pages/OpenApiStudio/components/JsonEditor/JsonEditorValidation.tsx
import { AlertTriangle, Check, X } from 'lucide-react'

interface JsonEditorValidationProps {
  errors: Array<{
    message: string
    line: number
    column: number
    severity: 'error' | 'warning' | 'info'
  }>
  onDismiss?: () => void
}

/**
 * JSON 編輯器驗證錯誤顯示組件
 * 顯示錯誤和警告的詳細信息
 */
const JsonEditorValidation: React.FC<JsonEditorValidationProps> = ({
  errors,
  onDismiss
}) => {
  // 按嚴重性對錯誤進行分類
  const errorCount = errors.filter(e => e.severity === 'error').length
  const warningCount = errors.filter(e => e.severity === 'warning').length
  const infoCount = errors.filter(e => e.severity === 'info').length
  
  // 如果沒有錯誤，顯示成功信息
  if (errors.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-md p-3 flex items-start">
        <Check className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
        <div className="flex-1 text-green-700 text-sm">
          <p className="font-medium">JSON 格式有效</p>
          <p className="mt-1">沒有發現任何語法或格式問題</p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-green-500 hover:text-green-700"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div className={`rounded-md p-3 flex flex-col ${
      errorCount > 0 
        ? 'bg-red-50 border border-red-200' 
        : warningCount > 0
          ? 'bg-amber-50 border border-amber-200'
          : 'bg-blue-50 border border-blue-200'
    }`}>
      {/* 標題與摘要 */}
      <div className="flex items-start justify-between">
        <div className="flex">
          <AlertTriangle className={`h-5 w-5 mr-2 flex-shrink-0 mt-0.5 ${
            errorCount > 0 
              ? 'text-red-500' 
              : warningCount > 0
                ? 'text-amber-500'
                : 'text-blue-500'
          }`} />
          <div className={`flex-1 text-sm ${
            errorCount > 0 
              ? 'text-red-700' 
              : warningCount > 0
                ? 'text-amber-700'
                : 'text-blue-700'
          }`}>
            <p className="font-medium">
              {errorCount > 0 
                ? `檢測到 ${errors.length} 個問題` 
                : warningCount > 0
                  ? `檢測到 ${warningCount} 個警告`
                  : `${infoCount} 條建議`
              }
            </p>
            <p className="mt-1">
              {errorCount > 0 
                ? '請修正以下問題以確保 JSON 格式正確' 
                : warningCount > 0
                  ? '以下警告不會阻止保存，但可能導致 API 文檔不完整'
                  : '以下是關於您的 API 文檔的建議'
              }
            </p>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`${
              errorCount > 0 
                ? 'text-red-500 hover:text-red-700' 
                : warningCount > 0
                  ? 'text-amber-500 hover:text-amber-700'
                  : 'text-blue-500 hover:text-blue-700'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      
      {/* 錯誤列表 */}
      <div className="mt-2 pl-7">
        <ul className="space-y-1 list-disc">
          {errors.map((error, index) => (
            <li key={index} className={`text-sm ${
              error.severity === 'error'
                ? 'text-red-600'
                : error.severity === 'warning'
                  ? 'text-amber-600'
                  : 'text-blue-600'
            }`}>
              行 {error.line}, 列 {error.column}: {error.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default JsonEditorValidation