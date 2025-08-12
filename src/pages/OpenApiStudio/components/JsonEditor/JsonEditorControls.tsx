// src/pages/OpenApiStudio/components/JsonEditor/JsonEditorControls.tsx
import { AlertTriangle, Save, Check, RefreshCw } from 'lucide-react'

interface JsonEditorControlsProps {
  hasChanges: boolean
  hasErrors: boolean
  onSave: () => void
  onFormat: () => void
  isReady: boolean
  validationErrors: Array<{
    message: string
    line: number
    column: number
    severity: 'error' | 'warning' | 'info'
  }>
}

/**
 * JSON 編輯器底部控制區
 * 顯示狀態信息和操作按鈕
 */
const JsonEditorControls: React.FC<JsonEditorControlsProps> = ({
  hasChanges,
  hasErrors,
  onSave,
  onFormat,
  isReady,
  validationErrors
}) => {
  // 篩選出錯誤和警告
  const errors = validationErrors.filter(err => err.severity === 'error')
  const warnings = validationErrors.filter(err => err.severity === 'warning')
  
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 border-t border-gray-200">
      {/* 左側狀態信息 */}
      <div className="flex items-center">
        {isReady ? (
          <>
            {/* 錯誤和警告標記 */}
            {errors.length > 0 && (
              <div className="mr-4 inline-flex items-center text-xs text-red-600">
                <AlertTriangle className="h-4 w-4 mr-1 text-red-600" />
                {errors.length} 個錯誤
              </div>
            )}
            
            {warnings.length > 0 && (
              <div className="mr-4 inline-flex items-center text-xs text-amber-600">
                <AlertTriangle className="h-4 w-4 mr-1 text-amber-600" />
                {warnings.length} 個警告
              </div>
            )}
            
            {/* 如果沒有錯誤和警告，顯示成功提示 */}
            {errors.length === 0 && warnings.length === 0 && (
              <div className="mr-4 inline-flex items-center text-xs text-green-600">
                <Check className="h-4 w-4 mr-1 text-green-600" />
                JSON 格式有效
              </div>
            )}
          </>
        ) : (
          <div className="mr-4 inline-flex items-center text-xs text-gray-500">
            <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
            初始化編輯器...
          </div>
        )}
        
        {/* 變更提示 */}
        {hasChanges && (
          <div className="mr-4 text-xs text-blue-600">
            有未儲存的變更
          </div>
        )}
      </div>
      
      {/* 右側操作按鈕 */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onFormat}
          className="px-3 py-1 bg-white border border-gray-300 rounded shadow-sm text-xs text-gray-700 hover:bg-gray-50"
          disabled={!isReady}
        >
          格式化 JSON
        </button>
        
        <button
          onClick={onSave}
          disabled={!isReady || !hasChanges || hasErrors}
          className={`px-3 py-1 rounded shadow-sm text-xs font-medium ${
            !isReady || !hasChanges || hasErrors
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          <Save className="h-3.5 w-3.5 inline-block mr-1" />
          儲存變更
        </button>
      </div>
    </div>
  )
}

export default JsonEditorControls