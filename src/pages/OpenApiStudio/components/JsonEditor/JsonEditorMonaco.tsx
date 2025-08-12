// src/pages/OpenApiStudio/components/JsonEditor/JsonEditorMonaco.tsx
import { useRef, useEffect } from 'react'
import * as monaco from 'monaco-editor'
import { Editor } from '@monaco-editor/react'

interface JsonEditorMonacoProps {
  value: string
  onChange: (value: string) => void
  onReady?: () => void
  errors?: Array<{
    message: string
    line: number
    column: number
    severity: 'error' | 'warning' | 'info'
  }>
  readOnly?: boolean
  height?: string
}

/**
 * Monaco 編輯器組件
 * 提供高級的代碼編輯功能，包括語法高亮、錯誤標記等
 */
const JsonEditorMonaco: React.FC<JsonEditorMonacoProps> = ({
  value,
  onChange,
  onReady,
  errors = [],
  readOnly = false,
  height = '400px'
}) => {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null)
  const monacoRef = useRef<typeof monaco | null>(null)
  
  // 設置編輯器錯誤標記
  useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel()
      if (model) {
        // 將我們的錯誤格式轉換為 Monaco 的標記格式
        const markers = errors.map(error => ({
          startLineNumber: error.line,
          startColumn: error.column,
          endLineNumber: error.line,
          endColumn: error.column + 1,
          message: error.message,
          severity: 
            error.severity === 'error' 
              ? monacoRef.current!.MarkerSeverity.Error 
              : error.severity === 'warning'
                ? monacoRef.current!.MarkerSeverity.Warning
                : monacoRef.current!.MarkerSeverity.Info
        }))
        
        // 設置模型標記
        monacoRef.current.editor.setModelMarkers(model, 'json-validation', markers)
      }
    }
  }, [errors])
  
  // 處理編輯器掛載完成
  const handleEditorDidMount = (editor: monaco.editor.IStandaloneCodeEditor, monaco: typeof monacoRef.current) => {
    editorRef.current = editor
    monacoRef.current = monaco
    
    // 設置編輯器選項
    editor.updateOptions({
      readOnly,
      minimap: { enabled: false },
      lineNumbers: 'on',
      roundedSelection: false,
      scrollBeyondLastLine: false,
      automaticLayout: true,
      folding: true,
      foldingStrategy: 'indentation',
      tabSize: 2
    })
    
    // 通知準備完成
    if (onReady) {
      onReady()
    }
  }
  
  // 設置 Monaco 編輯器的初始配置
  const editorWillMount = (monaco: typeof monacoRef.current) => {
    // 這裡可以進行 Monaco 全局配置
    // 例如註冊自定義主題、語言等
    monaco.languages.json.jsonDefaults.setDiagnosticsOptions({
      validate: true,
      allowComments: false,
      schemas: [],
      enableSchemaRequest: true,
      schemaValidation: 'error'
    })
  }

  return (
    <div style={{ height, width: '100%' }} className="monaco-editor-container relative">
      <Editor
        defaultLanguage="json"
        value={value}
        onChange={(value) => onChange(value || '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          wordWrap: 'on'
        }}
        beforeMount={editorWillMount}
        onMount={handleEditorDidMount}
        height={height}
        theme="vs-dark"
      />
    </div>
  )
}

export default JsonEditorMonaco