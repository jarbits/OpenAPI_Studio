// src/pages/OpenApiStudio/components/JsonEditor/JsonEditor.tsx
import { useState, useEffect } from 'react'
import JsonEditorHeader from './JsonEditorHeader'
import JsonEditorMonaco from './JsonEditorMonaco'
import JsonEditorControls from './JsonEditorControls'
import JsonEditorTemplates from './JsonEditorTemplates'
import { validateOpenApiJson } from './utils/validation'

interface JsonEditorProps {
  initialJson: string
  onSave?: (editedJson: string) => void
  readOnly?: boolean
}

/**
 * JSON 編輯器主組件
 * 提供完整的 OpenAPI JSON 編輯功能，包括語法檢查、自動格式化等
 */
const JsonEditor: React.FC<JsonEditorProps> = ({ 
  initialJson, 
  onSave,
  readOnly = false
}) => {
  // 編輯器內容狀態
  const [jsonContent, setJsonContent] = useState<string>(initialJson || '{}')
  const [formattedJson, setFormattedJson] = useState<string>('')
  const [validationErrors, setValidationErrors] = useState<Array<{
    message: string
    line: number
    column: number
    severity: 'error' | 'warning' | 'info'
  }>>([])
  
  // UI 狀態
  const [isEditorReady, setIsEditorReady] = useState<boolean>(false)
  const [showTemplates, setShowTemplates] = useState<boolean>(false)
  const [isDirty, setIsDirty] = useState<boolean>(false)
  
  // 初始化和格式化 JSON
  useEffect(() => {
    if (initialJson) {
      try {
        // 格式化 JSON（確保排版整齊）
        const parsed = JSON.parse(initialJson)
        const formattedContent = JSON.stringify(parsed, null, 2)
        setJsonContent(formattedContent)
        setFormattedJson(formattedContent)
        
        // 驗證 JSON 格式
        validateJson(formattedContent)
      } catch (error) {
        console.error('JSON 解析錯誤:', error)
        setJsonContent(initialJson)
        setValidationErrors([{
          message: '無效的 JSON 格式',
          line: 1,
          column: 1,
          severity: 'error'
        }])
      }
    }
  }, [initialJson])
  
  // 驗證 JSON 內容
  const validateJson = (content: string) => {
    try {
      // 基本 JSON 語法驗證
      JSON.parse(content)
      
      // OpenAPI 格式驗證
      const openApiErrors = validateOpenApiJson(content)
      setValidationErrors(openApiErrors)
      
      return openApiErrors.length === 0
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '未知錯誤'
      setValidationErrors([{
        message: `JSON 語法錯誤: ${errorMessage}`,
        line: 1, // 這是簡化的處理，實際應該定位到確切的錯誤行
        column: 1,
        severity: 'error'
      }])
      return false
    }
  }
  
  // 處理內容變更
  const handleContentChange = (newContent: string) => {
    setJsonContent(newContent)
    setIsDirty(newContent !== formattedJson)
    
    // 不要在每次按鍵都驗證，這可能會影響性能
    // 可以考慮使用防抖動（debounce）技術
  }
  
  // 格式化 JSON
  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonContent)
      const formatted = JSON.stringify(parsed, null, 2)
      setJsonContent(formatted)
      setFormattedJson(formatted)
    } catch (error) {
      console.error('格式化錯誤:', error)
      // 可以考慮向用戶顯示格式化錯誤
    }
  }
  
  // 保存編輯的 JSON
  const handleSave = () => {
    // 先驗證
    if (validateJson(jsonContent)) {
      // 格式化
      handleFormat()
      
      // 調用保存回調
      if (onSave) {
        onSave(jsonContent)
      }
      
      // 重置變更狀態
      setIsDirty(false)
    }
  }
  
  // 應用模板
  const handleApplyTemplate = (templateJson: string) => {
    try {
      // 合併當前 JSON 和模板
      const currentJson = JSON.parse(jsonContent)
      const templateObj = JSON.parse(templateJson)
      
      // 深度合併邏輯可能需要更複雜的實現
      const merged = { ...currentJson, ...templateObj }
      
      // 更新編輯器內容
      const mergedString = JSON.stringify(merged, null, 2)
      setJsonContent(mergedString)
      setIsDirty(true)
      
      // 隱藏模板選擇器
      setShowTemplates(false)
    } catch (error) {
      console.error('應用模板錯誤:', error)
    }
  }
  
  // 處理編輯器初始化完成
  const handleEditorReady = () => {
    setIsEditorReady(true)
  }

  return (
    <div className="json-editor-container bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      {/* 編輯器標題和控制區 */}
      <JsonEditorHeader 
        isDirty={isDirty}
        hasErrors={validationErrors.filter(e => e.severity === 'error').length > 0}
        onSave={handleSave}
        onFormat={handleFormat}
        showTemplateToggle={!readOnly}
        onToggleTemplates={() => setShowTemplates(!showTemplates)}
        isTemplatesOpen={showTemplates}
        readOnly={readOnly}
      />
      
      {/* 主要編輯區域 */}
      <div className="flex flex-col md:flex-row">
        {/* 左側編輯器區域 */}
        <div className={`${showTemplates ? 'md:w-2/3' : 'w-full'}`}>
          <JsonEditorMonaco 
            value={jsonContent}
            onChange={handleContentChange}
            onReady={handleEditorReady}
            errors={validationErrors}
            readOnly={readOnly}
          />
          
          {/* 底部控制區（僅在編輯模式下顯示） */}
          {!readOnly && (
            <JsonEditorControls 
              hasChanges={isDirty}
              hasErrors={validationErrors.filter(e => e.severity === 'error').length > 0}
              onSave={handleSave}
              onFormat={handleFormat}
              isReady={isEditorReady}
              validationErrors={validationErrors}
            />
          )}
        </div>
        
        {/* 右側模板區域（僅在顯示模板時） */}
        {showTemplates && (
          <div className="md:w-1/3 border-l border-gray-200">
            <JsonEditorTemplates onApplyTemplate={handleApplyTemplate} />
          </div>
        )}
      </div>
    </div>
  )
}

export default JsonEditor