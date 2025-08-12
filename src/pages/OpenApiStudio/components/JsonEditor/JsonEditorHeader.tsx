// src/pages/OpenApiStudio/components/JsonEditor/JsonEditorHeader.tsx
import { FileJson, Save, Check, AlertTriangle, Code, Layout, Download, Upload } from 'lucide-react'

interface JsonEditorHeaderProps {
  isDirty: boolean
  hasErrors: boolean
  onSave: () => void
  onFormat: () => void
  showTemplateToggle: boolean
  onToggleTemplates: () => void
  isTemplatesOpen: boolean
  readOnly?: boolean
  onExport?: () => void
  onImport?: () => void
}

/**
 * JSON 編輯器頂部標題欄
 * 包含各種操作按鈕和狀態指示
 */
const JsonEditorHeader: React.FC<JsonEditorHeaderProps> = ({
  isDirty,
  hasErrors,
  onSave,
  onFormat,
  showTemplateToggle,
  onToggleTemplates,
  isTemplatesOpen,
  readOnly = false,
  onExport,
  onImport
}) => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between p-3 bg-gray-50 border-b border-gray-200">
      {/* 左側標題 */}
      <div className="flex flex-col md:flex-row items-center">
        <FileJson className="h-5 w-5 text-indigo-500 mr-2" />
        <h3 className="text-base font-medium text-gray-700">
          OpenAPI JSON {readOnly ? 'Viewer' : 'Editor'}
        </h3>
        
        {/* 變更和錯誤指示器 */}
        <div className="ml-3 flex items-center">
          {isDirty && (
            <span className="inline-flex flex-col items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 mr-1.5">
              已修改
            </span>
          )}
          
          {hasErrors && (
            <span className="inline-flex flex-col items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
              <AlertTriangle className="h-3 w-3 mr-1" />
              格式錯誤
            </span>
          )}
        </div>
      </div>
      
      {/* 右側按鈕組 */}
      <div className="flex items-center space-x-2 mt-2 md:mt-0">
        {/* 模板切換按鈕 */}
        {showTemplateToggle && (
          <button
            onClick={onToggleTemplates}
            className={`inline-flex flex-col items-center px-2.5 py-1.5 border rounded-md text-xs font-medium shadow-sm focus:outline-none ${
              isTemplatesOpen
                ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Layout className="h-3.5 w-3.5 mr-1" />
            {isTemplatesOpen ? 'Hide Templates' : 'Show Templates'}
          </button>
        )}
        
        {/* 格式化按鈕 */}
        <button
          onClick={onFormat}
          className="inline-flex flex-col items-center px-2.5 py-1.5 border border-gray-300 rounded-md text-xs font-medium bg-white text-gray-700 hover:bg-gray-50 shadow-sm focus:outline-none"
        >
          <Code className="h-3.5 w-3.5 mr-1" />
          Format
        </button>
        
        {/* 匯出按鈕 */}
        {onExport && (
          <button
            onClick={onExport}
            className="inline-flex flex-col items-center px-2.5 py-1.5 border border-gray-300 rounded-md text-xs font-medium bg-white text-gray-700 hover:bg-gray-50 shadow-sm focus:outline-none"
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            Export
          </button>
        )}
        
        {/* 匯入按鈕 */}
        {onImport && !readOnly && (
          <button
            onClick={onImport}
            className="inline-flex flex-col items-center px-2.5 py-1.5 border border-gray-300 rounded-md text-xs font-medium bg-white text-gray-700 hover:bg-gray-50 shadow-sm focus:outline-none"
          >
            <Upload className="h-3.5 w-3.5 mr-1" />
            Import
          </button>
        )}
        
        {/* 保存按鈕 */}
        {!readOnly && (
          <button
            onClick={onSave}
            disabled={!isDirty || hasErrors}
            className={`inline-flex flex-col items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm focus:outline-none ${
              !isDirty || hasErrors
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isDirty ? <Save className="h-3.5 w-3.5 mr-1" /> : <Check className="h-3.5 w-3.5 mr-1" />}
            {isDirty ? 'Save' : 'Saved'}
          </button>
        )}
      </div>
    </div>
  )
}

export default JsonEditorHeader