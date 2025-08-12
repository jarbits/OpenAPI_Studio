// src/pages/OpenApiStudio/components/RequestBody.tsx
import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import {
  CodeDisplay,
  SchemaTable,
  ExampleDisplay
} from 'openapi-components'

interface RequestBodyProps {
  requestBody: any
  schemas: Record<string, any>
  getParamTypeColor: (type: string) => string
}

const RequestBody: React.FC<RequestBodyProps> = ({ requestBody, schemas, getParamTypeColor }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'table' | 'json'>('table')
  const [contentMode, setContentMode] = useState<'schema' | 'example'>('schema')

  // 處理複製功能
  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopiedField(field)
        setTimeout(() => setCopiedField(null), 2000)
      },
      err => {
        console.error('Could not copy text: ', err)
      }
    )
  }

  // 獲取 Schema
  const getSchemaExample = (schema: any) => {
    if (!schema) return null

    try {
      // 如果是引用
      if (schema.$ref) {
        const ref = schema.$ref.replace('#/components/schemas/', '')
        return schemas[ref]
      }

      // 非引用返回原始 schema
      return schema
    } catch (error) {
      console.error('Error processing schema:', error)
      return schema
    }
  }

  // 獲取請求體 Schema
  const getRequestBodySchema = () => {
    if (!requestBody) return null

    const content = requestBody.content
    if (!content) return null

    // 嘗試獲取 JSON schema (優先) 或其他格式
    const jsonContent = content['application/json']
    const formContent = content['application/x-www-form-urlencoded']
    const firstContent = Object.values(content)[0]

    const targetContent = jsonContent || formContent || firstContent
    if (!targetContent || !targetContent.schema) return null

    return getSchemaExample(targetContent.schema)
  }

  // 獲取請求標準格式化的範例
  const getRequestExample = () => {
    const schema = getRequestBodySchema()
    if (!schema) return null

    try {
      // 優先使用例子
      if (schema.example) {
        return JSON.stringify(schema.example, null, 2)
      }

      // 其次使用 properties 生成預設例子
      if (schema.properties) {
        const example: Record<string, any> = {}
        Object.entries(schema.properties).forEach(([key, value]: [string, any]) => {
          // 設置預設值或屬性自帶的範例值
          if (value.example !== undefined) {
            example[key] = value.example
          } else if (value.type === 'string') {
            example[key] = 'string'
          } else if (value.type === 'number' || value.type === 'integer') {
            example[key] = 0
          } else if (value.type === 'boolean') {
            example[key] = false
          } else if (value.type === 'array') {
            example[key] = value.items?.example ? [value.items.example] : []
          } else if (value.type === 'object') {
            example[key] = {}
          } else {
            example[key] = null
          }

          // 如果有枚舉值，使用第一個枚舉值作為範例
          if (value.enum && Array.isArray(value.enum) && value.enum.length > 0) {
            example[key] = value.enum[0]
          }
        })
        return JSON.stringify(example, null, 2)
      }
    } catch (e) {
      console.error('Error generating request example:', e)
    }

    // 沒有可用資訊時返回 schema 本身
    return JSON.stringify(schema, null, 2)
  }

  // 獲取直接提供的範例（如果存在）
  const getProvidedExamples = () => {
    if (!requestBody || !requestBody.content) return null
    
    // 尋找所有內容類型
    const examples: Record<string, any> = {}
    
    Object.entries(requestBody.content).forEach(([contentType, content]: [string, any]) => {
      if (content.examples && Object.keys(content.examples).length > 0) {
        // 有明確定義的多個範例
        examples[contentType] = content.examples
      } else if (content.example) {
        // 單個範例
        examples[contentType] = { 
          default: { 
            value: content.example,
            summary: 'Default example'
          }
        }
      }
    })
    
    return Object.keys(examples).length > 0 ? examples : null
  }

  const schema = getRequestBodySchema()
  const example = getRequestExample()
  const providedExamples = getProvidedExamples()
  
  // 檢查是否有直接提供的範例
  const hasExamples = !!providedExamples || schema?.example !== undefined

  if (!requestBody) {
    return null
  }

  return (
    <div className="mt-6">
      <h3 className="text-sm font-medium text-gray-700 mb-2">Request Body</h3>

      <div className="bg-gray-50 rounded-md p-3 mb-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-xs font-medium text-gray-500">Format</h4>
          <div>
            {requestBody.required && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                Required
              </span>
            )}
          </div>
        </div>

        <div className="mb-4">
          {requestBody.content &&
            Object.keys(requestBody.content).map(contentType => (
              <span
                key={contentType}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-200 text-gray-800 mr-2"
              >
                {contentType}
              </span>
            ))}
        </div>

        {requestBody.description && (
          <p className="text-sm text-gray-600 mb-3">{requestBody.description}</p>
        )}
      </div>

      {/* Schema 結構 - 表格/JSON 切換 */}
      {schema && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-700">
              {contentMode === 'schema' ? 'Schema Structure' : 'Request Example'}
            </h4>
            
            <div className="flex gap-2">
              {/* Schema/Example 切換 */}
              {hasExamples && (
                <div className="flex rounded-md overflow-hidden border border-gray-300">
                  <button
                    onClick={() => setContentMode('schema')}
                    className={`px-3 py-1 text-xs ${
                      contentMode === 'schema'
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Schema
                  </button>
                  <button
                    onClick={() => setContentMode('example')}
                    className={`px-3 py-1 text-xs ${
                      contentMode === 'example'
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Example
                  </button>
                </div>
              )}
              
              {/* 表格/JSON 切換 (僅在 Schema 模式下顯示) */}
              {contentMode === 'schema' && schema.properties && (
                <div className="flex rounded-md overflow-hidden border border-gray-300">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-3 py-1 text-xs ${
                      viewMode === 'table'
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Table
                  </button>
                  <button
                    onClick={() => setViewMode('json')}
                    className={`px-3 py-1 text-xs ${
                      viewMode === 'json'
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    JSON
                  </button>
                </div>
              )}
            </div>
          </div>

          {contentMode === 'schema' ? (
            // Schema 內容顯示
            viewMode === 'table' && schema.properties ? (
              <SchemaTable
                schema={schema}
                getTypeColor={getParamTypeColor}
                required={schema.required || []}
              />
            ) : (
              <div className="relative">
                <div className="absolute top-2 right-2 z-10">
                  <button
                    onClick={() => handleCopy(JSON.stringify(schema, null, 2), 'request-schema')}
                    className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 hover:text-white focus:outline-none transition-colors"
                    title="Copy Schema"
                  >
                    {copiedField === 'request-schema' ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <CodeDisplay language="json" code={JSON.stringify(schema, null, 2)} />
              </div>
            )
          ) : (
            // Examples 內容顯示
            <ExampleDisplay 
              examples={providedExamples} 
              generatedExample={example}
              onCopy={(text, field) => handleCopy(text, field)}
              copiedField={copiedField}
            />
          )}
        </div>
      )}

      {/* Request example (如果在 schema 模式下且沒有直接展示例子) */}
      {example && contentMode === 'schema' && !schema?.example && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-700">Example Request (Auto-Generated)</h4>
            <button
              onClick={() => handleCopy(example, 'request-example')}
              className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 hover:text-white focus:outline-none transition-colors"
              title="Copy Example"
            >
              {copiedField === 'request-example' ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
          <CodeDisplay language="json" code={example} />
        </div>
      )}
    </div>
  )
}

export default RequestBody