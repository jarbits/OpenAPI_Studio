// src/pages/OpenApiStudio/components/ResponseSection.tsx
import { Check, Copy } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn, openApiStudioUtils } from 'openapi-utils'
import {
  CodeDisplay,
ExampleDisplay,
SchemaTable
} from 'openapi-components'

interface ResponseSectionProps {
  responses: Record<string, any>
  schemas: Record<string, any>
  getParamTypeColor: (type: string) => string
}

const ResponseSection: React.FC<ResponseSectionProps> = ({
  responses,
  schemas,
  getParamTypeColor
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [viewModes, setViewModes] = useState<Record<string, 'table' | 'json'>>({})
  const [contentModes, setContentModes] = useState<Record<string, 'schema' | 'example'>>({})
  
  // 展開/折疊狀態
  const [expandedResponses, setExpandedResponses] = useState<Record<string, boolean>>({})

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

  // 切換特定響應的查看模式
  const toggleViewMode = (responseCode: string) => {
    setViewModes(prev => ({
      ...prev,
      [responseCode]: prev[responseCode] === 'table' ? 'json' : 'table'
    }))
  }
  
  // 切換內容模式（Schema/Example）
  const toggleContentMode = (responseCode: string) => {
    setContentModes(prev => ({
      ...prev,
      [responseCode]: prev[responseCode] === 'schema' ? 'example' : 'schema'
    }))
  }
  
  // 切換響應的展開/折疊狀態
  const toggleResponseExpanded = (responseCode: string) => {
    setExpandedResponses(prev => ({
      ...prev,
      [responseCode]: !prev[responseCode]
    }))
  }

  // 獲取 HTTP 響應狀態碼對應的顏色
  const getStatusColor = (code: string) => {
    const numCode = parseInt(code, 10)
    if (numCode >= 200 && numCode < 300) return 'bg-[#44475a] text-[#50fa7b] font-bold' // 成功 - 綠色
    if (numCode >= 300 && numCode < 400) return 'bg-[#44475a] text-[#8be9fd] font-bold' // 重定向 - 青色
    if (numCode >= 400 && numCode < 500) return 'bg-[#44475a] text-[#ffb86c] font-bold' // 客戶端錯誤 - 橙色
    if (numCode >= 500) return 'bg-[#44475a] text-[#ff5555] font-bold' // 服務器錯誤 - 紅色
    return 'bg-[#44475a] text-[#f8f8f2] font-bold' // 其他 - 白色
  }

  // 解析 schema 中的引用
  const resolveSchemaRef = (schema: any): any => {
    if (!schema) return null

    // 如果是引用，解析引用並獲取對應的 schema
    if (schema.$ref) {
      const refName = openApiStudioUtils.extractRefName(schema.$ref)
      return schemas[refName] || { type: 'unknown', description: `Reference not found: ${refName}` }
    }

    // 處理數組類型的 schema
    if (schema.type === 'array' && schema.items) {
      const resolvedItems = resolveSchemaRef(schema.items)
      return {
        ...schema,
        items: resolvedItems
      }
    }

    // 處理對象類型的 schema
    if (schema.type === 'object' && schema.properties) {
      const resolvedProperties: Record<string, any> = {}
      Object.entries(schema.properties).forEach(([key, prop]: [string, any]) => {
        resolvedProperties[key] = resolveSchemaRef(prop)
      })
      return {
        ...schema,
        properties: resolvedProperties
      }
    }

    // 如果沒有引用，直接返回原始 schema
    return schema
  }

  // 生成範例響應數據
  const generateExampleFromSchema = (schema: any): string | null => {
    if (!schema) return null
    
    try {
      // 優先使用顯式定義的範例
      if (schema.example) {
        return JSON.stringify(schema.example, null, 2)
      }
      
      return openApiStudioUtils.generateExampleFromSchema(schema, schemas, 3) 
        ? JSON.stringify(openApiStudioUtils.generateExampleFromSchema(schema, schemas, 3), null, 2) 
        : null
    } catch (e) {
      console.error('Error generating example from schema:', e)
    }
    
    // 沒有可用資訊時返回 null
    return null
  }

  // 獲取特定響應的範例
  const getResponseExamples = (response: any): Record<string, any> | null => {
    if (!response || !response.content) {
      // 嘗試處理 OpenAPI 2.0 格式
      if (response.schema) {
        const resolvedSchema = resolveSchemaRef(response.schema)
        const generatedExample = generateExampleFromSchema(resolvedSchema)
        
        if (generatedExample) {
          return {
            'application/json': {
              generated: {
                value: JSON.parse(generatedExample),
                summary: 'Generated example'
              }
            }
          }
        }
      }
      if (response.examples) {
        return response.examples
      }
      return null
    }
    
    const examples: Record<string, any> = {}
    
    Object.entries(response.content).forEach(([contentType, content]: [string, any]) => {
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
      } else if (content.schema) {
        // 從 schema 生成範例
        const resolvedSchema = resolveSchemaRef(content.schema)
        const generatedExample = generateExampleFromSchema(resolvedSchema)
        
        if (generatedExample) {
          examples[contentType] = {
            generated: {
              value: JSON.parse(generatedExample),
              summary: 'Generated example'
            }
          }
        }
      }
    })
    
    return Object.keys(examples).length > 0 ? examples : null
  }

  // 獲取所有可能的響應 Schemas
  const getResponseSchemas = () => {
    if (!responses) return []

    return Object.entries(responses).map(([code, response]: [string, any]) => {
      let schema = null
      let contentType = null
      let examples = null
      
      // 處理 OpenAPI 3.0 格式
      if (response.content) {
        // 嘗試獲取 JSON schema (優先) 或其他格式
        const jsonContent = response.content['application/json']
        const firstContent = Object.values(response.content)[0]

        const targetContent = jsonContent || firstContent
        if (targetContent) {
          if (targetContent.schema) {
            schema = resolveSchemaRef(targetContent.schema)
          }
          contentType = jsonContent ? 'application/json' : Object.keys(response.content)[0]
        }
      } 
      // 處理 OpenAPI 2.0 格式 (直接在響應對象上定義 schema)
      else if (response.schema) {
        schema = resolveSchemaRef(response.schema)
        contentType = 'application/json'  // 默認假設為 JSON
      }
      
      // 獲取範例
      examples = getResponseExamples(response)

      // 生成自動範例（如果沒有明確定義）
      let generatedExample = null
      if (schema && !examples) {
        generatedExample = generateExampleFromSchema(schema)
      }

      // 確保每個響應有默認的視圖模式
      if (schema && !viewModes[code]) {
        setViewModes(prev => ({
          ...prev,
          [code]: 'table'
        }))
      }
      
      // 確保每個響應有默認的內容模式
      if (!contentModes[code]) {
        setContentModes(prev => ({
          ...prev,
          [code]: examples || generatedExample ? 'example' : 'schema'
        }))
      }
      
      // 默認展開 2xx 響應，折疊其他
      if (expandedResponses[code] === undefined) {
        const isSuccess = /^2\d\d$/.test(code)
        setExpandedResponses(prev => ({
          ...prev,
          [code]: isSuccess
        }))
      }

      // 如果是引用，附加引用信息
      const refInfo = response.schema && response.schema.$ref 
        ? { ref: response.schema.$ref, refName: openApiStudioUtils.extractRefName(response.schema.$ref) }
        : null

      return {
        code,
        description: response.description,
        schema,
        contentType,
        examples,
        generatedExample,
        headers: response.headers || {},
        refInfo
      }
    })
  }

  // 設置初始狀態
  useEffect(() => {
    // 初始化展開狀態
    const initialExpandedState: Record<string, boolean> = {}
    
    // 預處理所有響應
    const responseSchemas = Object.entries(responses || {}).map(([code]) => {
      const isSuccess = /^2\d\d$/.test(code)
      initialExpandedState[code] = isSuccess
      return { code, isSuccess }
    })
    
    setExpandedResponses(initialExpandedState)
  }, [responses])
  
  const responseSchemas = getResponseSchemas()

  if (!responses || Object.keys(responses).length === 0) {
    return (
      <div className="bg-gray-50 text-gray-500 p-4 rounded-md text-center text-sm">
        No response information provided
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-2">Responses</h3>

      <div className="space-y-6">
        {responseSchemas.map(response => (
          <div key={response.code} className="border border-gray-200 rounded-md overflow-hidden">
            {/* 響應頭部 - 始終顯示 */}
            <div 
              className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
              onClick={() => toggleResponseExpanded(response.code)}
            >
              <div className="flex items-center">
                <span className="mr-2">{expandedResponses[response.code] ? '▼' : '►'}</span>
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium mr-2',
                    getStatusColor(response.code)
                  )}
                >
                  {response.code}
                </span>
                <span className="text-sm text-gray-600">
                  {response.description || 'No description'}
                </span>
                
                {/* 引用信息顯示 */}
                {response.refInfo && (
                  <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-mono">
                    {response.refInfo.refName}
                  </span>
                )}
              </div>
              {response.contentType && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {response.contentType}
                </span>
              )}
            </div>

            {/* 響應詳情 - 只在展開時顯示 */}
            {expandedResponses[response.code] && (
              <div className="p-3">
                {/* 響應頭部信息（如果有） */}
                {Object.keys(response.headers).length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-600 mb-2">Response Headers</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Name
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Type
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Description
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {Object.entries(response.headers).map(([name, header]: [string, any]) => (
                            <tr key={name} className="hover:bg-gray-50">
                              <td className="px-4 py-2 font-mono text-sm">{name}</td>
                              <td className="px-4 py-2">
                                <span className={cn(
                                  'inline-flex text-xs px-2 py-1 rounded-md border',
                                  getParamTypeColor(header.schema?.type || header.type || 'string')
                                )}>
                                  {header.schema?.type || header.type || 'string'}
                                </span>
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-500">
                                {header.description || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Schema/Example 切換按鈕 */}
                {(response.schema || response.examples || response.generatedExample) && (
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-medium text-gray-500">
                      Response {contentModes[response.code] === 'schema' ? 'Schema' : 'Example'}
                      {response.refInfo && contentModes[response.code] === 'schema' && (
                        <span className="ml-2 text-blue-600 font-mono">{response.refInfo.refName}</span>
                      )}
                    </h4>
                    <div className="flex gap-2">
                      {/* Schema/Example 切換 */}
                      <div className="flex rounded-md overflow-hidden border border-gray-300">
                        <button
                          onClick={() => {
                            setContentModes(prev => ({
                              ...prev,
                              [response.code]: 'schema'
                            }))
                          }}
                          className={`px-3 py-1 text-xs ${
                            contentModes[response.code] === 'schema'
                              ? 'bg-violet-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          Schema
                        </button>
                        <button
                          onClick={() => {
                            setContentModes(prev => ({
                              ...prev,
                              [response.code]: 'example'
                            }))
                          }}
                          className={`px-3 py-1 text-xs ${
                            contentModes[response.code] === 'example'
                              ? 'bg-violet-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                          disabled={!response.examples && !response.generatedExample}
                        >
                          Example
                        </button>
                      </div>
                      
                      {/* 表格/JSON 切換（僅在 Schema 模式下顯示） */}
                      {contentModes[response.code] === 'schema' && response.schema?.properties && (
                        <div className="flex rounded-md overflow-hidden border border-gray-300">
                          <button
                            onClick={() => toggleViewMode(response.code)}
                            className={`px-3 py-1 text-xs ${
                              viewModes[response.code] === 'table'
                                ? 'bg-violet-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            Table
                          </button>
                          <button
                            onClick={() => toggleViewMode(response.code)}
                            className={`px-3 py-1 text-xs ${
                              viewModes[response.code] === 'json'
                                ? 'bg-violet-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            JSON
                          </button>
                        </div>
                      )}
                      
                      {/* 複製按鈕（在 JSON 模式下顯示） */}
                      {(contentModes[response.code] === 'schema' && 
                       (viewModes[response.code] === 'json' || !response.schema?.properties)) && (
                        <button
                          onClick={() => handleCopy(
                            JSON.stringify(response.schema, null, 2), 
                            `response-schema-${response.code}`
                          )}
                          className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                          title="Copy Schema"
                        >
                          {copiedField === `response-schema-${response.code}` ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* 響應內容顯示 */}
                {response.schema && contentModes[response.code] === 'schema' && (
                  viewModes[response.code] === 'table' && response.schema.properties ? (
                    <SchemaTable
                      schema={response.schema}
                      getTypeColor={getParamTypeColor}
                      required={response.schema.required || []}
                    />
                  ) : (
                    <CodeDisplay language="json" code={JSON.stringify(response.schema, null, 2)} />
                  )
                )}
                
                {/* 範例內容顯示 */}
                {contentModes[response.code] === 'example' && (
                  <ExampleDisplay 
                    examples={response.examples}
                    generatedExample={response.generatedExample}
                    onCopy={handleCopy}
                    copiedField={copiedField}
                  />
                )}
                
                {/* 沒有 Schema 也沒有範例的情況 */}
                {!response.schema && !response.examples && !response.generatedExample && (
                  <div className="text-sm text-gray-500 italic py-2">
                    No schema or example information available
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ResponseSection