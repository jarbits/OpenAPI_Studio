// src/pages/OpenApiStudio/components/JsonEditor/JsonEditorView.tsx
import { useState, useEffect } from 'react'
import { FileJson, AlertTriangle, Info } from 'lucide-react'
import JsonEditor from './JsonEditor'

interface JsonEditorViewProps {
  endpoint?: {
    path: string
    method: string
    [key: string]: any
  }
  component?: {
    name: string
    schema: any
  }
  isEndpoint?: boolean
  onSave?: (data: any) => void
}

/**
 * 集成到主應用的 JSON 編輯器視圖
 * 處理端點和組件的 JSON 編輯
 */
const JsonEditorView: React.FC<JsonEditorViewProps> = ({
  endpoint,
  component,
  isEndpoint = true,
  onSave
}) => {
  const [initialJson, setInitialJson] = useState<string>('')
  const [itemType, setItemType] = useState<'endpoint' | 'component'>(isEndpoint ? 'endpoint' : 'component')
  const [itemName, setItemName] = useState<string>('')
  
  // 初始化編輯器內容
  useEffect(() => {
    if (endpoint) {
      setItemType('endpoint')
      setInitialJson(JSON.stringify(endpoint, null, 2))
      setItemName(`${endpoint.method.toUpperCase()} ${endpoint.path}`)
    } else if (component) {
      setItemType('component')
      setInitialJson(JSON.stringify(component.schema, null, 2))
      setItemName(component.name)
    } else {
      setInitialJson('{}')
      setItemName('新項目')
    }
  }, [endpoint, component])
  
  // 保存修改後的 JSON
  const handleSave = (editedJson: string) => {
    try {
      const jsonObject = JSON.parse(editedJson)
      
      if (onSave) {
        onSave(jsonObject)
      }
    } catch (error) {
      console.error('保存 JSON 時發生錯誤:', error)
      // 可以在這裡添加通知或錯誤處理
    }
  }

  // 如果沒有可編輯的內容，顯示提示
  if (!endpoint && !component) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-lg text-center">
        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
          <Info className="h-8 w-8 text-gray-500" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">未選擇內容</h3>
        <p className="text-sm text-gray-600 max-w-md">
          請先從左側選擇一個 API 端點或組件進行編輯
        </p>
      </div>
    )
  }

  return (
    <div className="p-3">
      {/* 標題區域 */}
      <div className="flex items-center mb-4">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
            itemType === 'endpoint' ? 'bg-purple-100' : 'bg-blue-100'
          }`}
        >
          <FileJson
            className={`h-5 w-5 ${
              itemType === 'endpoint' ? 'text-purple-600' : 'text-blue-600'
            }`}
          />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{itemName}</h2>
          <p className="text-sm text-gray-600">
            {itemType === 'endpoint' ? 'API 端點 JSON 編輯' : '組件 JSON 編輯'}
          </p>
        </div>
      </div>

      {/* 編輯器提示卡 */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertTriangle className="h-5 w-5 text-blue-600" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">JSON 編輯器使用提示</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc pl-5 space-y-1">
                <li>您可以直接編輯 JSON 來擴充或修改 API 文檔</li>
                <li>使用右側模板按鈕快速插入常見的 JSON 結構</li>
                <li>編輯完成後請點擊「保存」按鈕</li>
                <li>編輯器會自動檢查 JSON 格式錯誤</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* JSON 編輯器 */}
      <JsonEditor 
        initialJson={initialJson}
        onSave={handleSave}
      />
    </div>
  )
}

export default JsonEditorView