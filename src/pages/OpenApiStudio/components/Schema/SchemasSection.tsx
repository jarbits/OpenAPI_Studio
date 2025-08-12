// src/pages/OpenApiStudio/components/SchemasSection.tsx
import { Check, ChevronDown, ChevronRight, Code, Copy, Eye, FileText } from 'lucide-react'
import { useState, useEffect } from 'react'
import {CodeDisplay} from 'openapi-components'
import * as openApiUtils from 'openapi-utils'

interface SchemasSectionProps {
  endpoint: {
    path: string
    method: string
    summary?: string
    description?: string
    requestBody?: any
    responses?: Record<string, any>
  }
  schemas: Record<string, any>
}

/**
 * 展示 API 端點相關數據結構的組件
 * 支持顯示請求和響應的模型結構及相關引用
 */
const SchemasSection: React.FC<SchemasSectionProps> = ({ endpoint, schemas }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [expandedSchemas, setExpandedSchemas] = useState<Record<string, boolean>>({})
  const [showJsonPreview, setShowJsonPreview] = useState<boolean>(false)
  const [previewJsonData, setPreviewJsonData] = useState<string>('')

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

  // 生成完整的 JSON 結構數據
  const generateJsonData = () => {
    // 準備該端點相關的所有JSON結構
    const modelsData = {};
    
    // 添加請求模型
    if (requestBodySchema?.schema) {
      modelsData['requestModel'] = requestBodySchema.schema;
    }
    
    // 添加響應模型
    if (responseSchemas.length > 0) {
      modelsData['responseModels'] = {};
      responseSchemas.forEach(r => {
        modelsData['responseModels'][`${r.code}`] = r.schema;
      });
    }
    
    // 格式化的JSON字符串
    return JSON.stringify(modelsData, null, 2);
  }

  // 切換 schema 的展開/折疊狀態
  const toggleSchemaExpanded = (key: string) => {
    // 防止事件冒泡
    setExpandedSchemas(prev => {
      const newState = {
        ...prev,
        [key]: !prev[key]
      };
      console.log(`Toggling schema ${key}: ${prev[key]} -> ${newState[key]}`);
      return newState;
    });
  }

  // 格式化方法為大寫，用於顯示
  const formattedMethod = endpoint.method.toUpperCase()
  
  // 獲取所有使用的模型引用
  const findAllRefs = (obj: any): string[] => {
    const refs: string[] = []
    
    if (!obj) return refs
    
    const traverse = (data: any) => {
      if (!data) return
      
      if (typeof data === 'object') {
        if (data.$ref && typeof data.$ref === 'string') {
          refs.push(data.$ref)
        }
        
        Object.values(data).forEach(value => {
          traverse(value)
        })
      }
    }
    
    traverse(obj)
    return [...new Set(refs)] // 去除重複
  }
  
  // 獲取請求體及響應中使用的所有引用
  const getUsedSchemaRefs = () => {
    const requestRefs = findAllRefs(endpoint.requestBody)
    const responseRefs = findAllRefs(endpoint.responses)
    
    return [...new Set([...requestRefs, ...responseRefs])]
      .map(ref => {
        const refName = openApiUtils.extractRefName(ref)
        return {
          name: refName,
          ref,
          schema: schemas[refName] || null
        }
      })
      .filter(item => item.schema !== null)
  }
  
  // 獲取請求體 Schema
  const getRequestBodySchema = () => {
    if (!endpoint.requestBody) return null

    const content = openApiUtils.getRequestBodyContent(endpoint.requestBody)
    if (!content || !content.schema) return null
    
    // 解析引用
    if (content.schema.$ref) {
      const refName = openApiUtils.extractRefName(content.schema.$ref)
      return {
        name: refName,
        schema: schemas[refName],
        ref: content.schema.$ref
      }
    }
    
    return {
      name: 'RequestBody',
      schema: content.schema,
      ref: null
    }
  }

  // 獲取所有可能的響應 Schemas
  const getResponseSchemas = () => {
    if (!endpoint.responses) return []

    return Object.entries(endpoint.responses)
      .map(([code, response]: [string, any]) => {
        const content = openApiUtils.getResponseContent(response)
        if (!content || !content.schema) return null
        
        // 解析引用
        if (content.schema.$ref) {
          const refName = openApiUtils.extractRefName(content.schema.$ref)
          return {
            code,
            name: refName,
            schema: schemas[refName],
            ref: content.schema.$ref,
            description: response.description
          }
        }
        
        return {
          code,
          name: `Response${code}`,
          schema: content.schema,
          ref: null,
          description: response.description
        }
      })
      .filter(Boolean) as Array<{
        code: string
        name: string
        schema: any
        ref: string | null
        description?: string
      }>
  }

  // 獲取用於顯示的模型
  const requestBodySchema = getRequestBodySchema()
  const responseSchemas = getResponseSchemas()
  const usedSchemas = getUsedSchemaRefs()
  
  // 默認展開請求和成功響應
  useEffect(() => {
    const initialExpandedState: Record<string, boolean> = {}
    
    if (requestBodySchema) {
      const requestKey = `request-${requestBodySchema.name}`;
      // 確保請求模式默認展開
      initialExpandedState[requestKey] = true;
      console.log(`Setting initial state for ${requestKey} to true`);
    }
    
    responseSchemas.forEach(schema => {
      // 默認展開 2xx 響應
      const responseKey = `response-${schema.code}-${schema.name}`;
      if (/^2\d\d$/.test(schema.code)) {
        initialExpandedState[responseKey] = true;
        console.log(`Setting initial state for ${responseKey} to true`);
      } else {
        initialExpandedState[responseKey] = false;
        console.log(`Setting initial state for ${responseKey} to false`);
      }
    });
    
    // 使用函數更新確保狀態完全替換而不是合併
    setExpandedSchemas(() => initialExpandedState);
    
    console.log("Initial expanded state:", initialExpandedState);
  }, [requestBodySchema?.name, responseSchemas.map(s => `${s.code}-${s.name}`).join(',')])

  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 mb-3">Related Data Structures</h3>

      {/* 資料架構預覽 */}
      <div className="space-y-6">
        {/* 請求相關 Schema */}
        {requestBodySchema && (
          <div className="border border-gray-200 rounded-md overflow-hidden">
            <div 
              className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                const key = `request-${requestBodySchema.name}`;
                console.log(`Clicked on request schema header. Current state: ${expandedSchemas[key]}`);
                toggleSchemaExpanded(key);
              }}
            >
              <div className="flex items-center">
                {expandedSchemas[`request-${requestBodySchema.name}`] ? (
                  <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
                )}
                <FileText className="h-4 w-4 text-gray-500 mr-2" />
                <span className="text-sm font-medium text-gray-700">Request Schema: {requestBodySchema.name}</span>
                {requestBodySchema.ref && (
                  <span className="ml-2 px-2 py-0.5 rounded-md text-xs bg-blue-100 text-blue-800 font-mono">
                    {requestBodySchema.ref}
                  </span>
                )}
              </div>
              <button
                onClick={e => {
                  e.stopPropagation()
                  handleCopy(JSON.stringify(requestBodySchema.schema, null, 2), 'schema-request')
                }}
                className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                title="Copy Schema"
              >
                {copiedField === 'schema-request' ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            {expandedSchemas[`request-${requestBodySchema.name}`] === true && (
              <div className="p-3">
                <CodeDisplay language="json" code={JSON.stringify(requestBodySchema.schema, null, 2)} />
              </div>
            )}
          </div>
        )}

        {/* 響應相關 Schema */}
        {responseSchemas.map(response => (
          <div
            key={`schema-${response.code}-${response.name}`}
            className="border border-gray-200 rounded-md overflow-hidden"
          >
            <div 
              className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                const key = `response-${response.code}-${response.name}`;
                console.log(`Clicked on response schema header. Current state: ${expandedSchemas[key]}`);
                toggleSchemaExpanded(key);
              }}
            >
              <div className="flex items-center">
                {expandedSchemas[`response-${response.code}-${response.name}`] ? (
                  <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
                )}
                <FileText className="h-4 w-4 text-gray-500 mr-2" />
                <span className="text-sm font-medium text-gray-700">
                  Response Schema: {response.name} ({response.code})
                </span>
                {response.ref && (
                  <span className="ml-2 px-2 py-0.5 rounded-md text-xs bg-blue-100 text-blue-800 font-mono">
                    {response.ref}
                  </span>
                )}
              </div>
              <button
                onClick={e => {
                  e.stopPropagation()
                  handleCopy(
                    JSON.stringify(response.schema, null, 2),
                    `schema-response-${response.code}`
                  )
                }}
                className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                title="Copy Schema"
              >
                {copiedField === `schema-response-${response.code}` ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            {expandedSchemas[`response-${response.code}-${response.name}`] && (
              <div className="p-3">
                {response.description && (
                  <div className="mb-3 text-sm text-gray-600 italic">
                    {response.description}
                  </div>
                )}
                <CodeDisplay language="json" code={JSON.stringify(response.schema, null, 2)} />
              </div>
            )}
          </div>
        ))}
        
        {/* 所有使用的模型定義 */}
        {usedSchemas.length > 0 && (
          <div className="mt-8 border-t pt-4 border-gray-300">
            <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
              <Code className="h-4 w-4 mr-2" />
              Referenced Models
            </h4>
            
            <div className="space-y-4">
              {usedSchemas.map((schema, index) => (
                <div
                  key={`ref-${schema.name}-${index}`}
                  className="border border-gray-200 rounded-md overflow-hidden"
                >
                  <div 
                    className="p-3 bg-gray-100 border-b border-gray-200 flex justify-between items-center cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      const key = `ref-${schema.name}-${index}`;
                      console.log(`Clicked on ref schema header. Current state: ${expandedSchemas[key]}`);
                      toggleSchemaExpanded(key);
                    }}
                  >
                    <div className="flex items-center">
                      {expandedSchemas[`ref-${schema.name}-${index}`] ? (
                        <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
                      )}
                      <Code className="h-4 w-4 text-blue-500 mr-2" />
                      <span className="text-sm font-medium text-gray-700">{schema.name}</span>
                      <span className="ml-2 px-2 py-0.5 rounded-md text-xs bg-blue-100 text-blue-800 font-mono">
                        {schema.ref}
                      </span>
                    </div>
                    <button
                      onClick={e => {
                        e.stopPropagation()
                        handleCopy(
                          JSON.stringify(schema.schema, null, 2),
                          `ref-schema-${schema.name}-${index}`
                        )
                      }}
                      className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                      title="Copy Schema"
                    >
                      {copiedField === `ref-schema-${schema.name}-${index}` ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {expandedSchemas[`ref-${schema.name}-${index}`] && (
                    <div className="p-3">
                      <CodeDisplay language="json" code={JSON.stringify(schema.schema, null, 2)} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 整合資訊卡片 */}
      <div className="mt-8 border border-gray-200 rounded-md overflow-hidden">
        <div className="p-3 bg-violet-50 border-b border-violet-200">
          <h3 className="text-sm font-medium text-violet-700 flex items-center">
            <Code className="h-4 w-4 mr-2" />
            Integration Snapshot (Easy Copy)
          </h3>
        </div>
        <div className="p-4 bg-white">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-xs font-medium text-gray-500">Endpoint Info</h4>
                <button
                  onClick={() =>
                    handleCopy(
                      `Endpoint: ${endpoint.path}\nMethod: ${formattedMethod}\nDescription: ${endpoint.description || endpoint.summary || ''}`,
                      'endpoint-info'
                    )
                  }
                  className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                >
                  {copiedField === 'endpoint-info' ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="bg-gray-200 p-3 rounded-md text-sm">
                <div>
                  <strong>Endpoint:</strong> {endpoint.path}
                </div>
                <div>
                  <strong>Method:</strong> {formattedMethod}
                </div>
                <div>
                  <strong>Description:</strong> {endpoint.description || endpoint.summary || '-'}
                </div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-xs font-medium text-gray-500">Models Summary</h4>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const jsonData = generateJsonData();
                      setPreviewJsonData(jsonData);
                      setShowJsonPreview(true);
                    }}
                    className="p-1 text-blue-500 hover:text-blue-700 focus:outline-none"
                    title="Preview JSON structure"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      const jsonData = generateJsonData();
                      handleCopy(jsonData, 'models-summary');
                    }}
                    className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                    title="Copy JSON structure"
                  >
                    {copiedField === 'models-summary' ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="bg-gray-200 p-3 rounded-md text-sm">
                {requestBodySchema && (
                  <div>
                    <strong>Request Model:</strong> {requestBodySchema.name}
                  </div>
                )}
                
                {responseSchemas.length > 0 && (
                  <div className="mt-1">
                    <strong>Response Models:</strong>
                    <ul className="ml-4 mt-1">
                      {responseSchemas.map(r => (
                        <li key={`${r.code}-${r.name}`}>
                          {r.code}: {r.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {usedSchemas.length > 0 && (
                  <div className="mt-1">
                    <strong>Referenced Models:</strong>{' '}
                    {usedSchemas.map(s => s.name).join(', ')}
                  </div>
                )}
                
                <div className="mt-2 text-xs text-gray-600">
                  Click the eye icon to preview or the copy button to copy the complete JSON structure.
                </div>
              </div>
            </div>

      {/* JSON 結構預覽模態窗口 */}
      {showJsonPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl w-11/12 max-w-4xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800">API Models JSON Structure</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => handleCopy(previewJsonData, 'preview-json')}
                  className="p-1.5 rounded-md hover:bg-gray-100"
                  title="Copy JSON"
                >
                  {copiedField === 'preview-json' ? (
                    <Check className="h-5 w-5 text-green-600" />
                  ) : (
                    <Copy className="h-5 w-5 text-gray-500" />
                  )}
                </button>
                <button
                  onClick={() => setShowJsonPreview(false)}
                  className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
                >
                  ✕
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <CodeDisplay 
                language="json" 
                code={previewJsonData} 
                maxHeight="calc(80vh - 120px)"
                showLineNumbers
              />
            </div>
          </div>
        </div>
      )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SchemasSection