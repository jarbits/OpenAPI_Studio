// src/pages/OpenApiStudio/components/Endpoint/EndpointParameters.tsx
import { ChevronDown, ChevronRight, ExternalLink, Info, Key } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { cn, openApiStudioUtils } from 'openapi-utils'
import { PropertyConstraints } from 'openapi-components'

interface EndpointParametersProps {
  endpoint: {
    path: string
    method: string
    parameters?: any[]
    pathItem?: any
    [key: string]: any
  }
  schemas: Record<string, any>
  getParamTypeColor: (type: string) => string
}

/**
 * 端點參數頁籤組件
 * 顯示與當前端點相關的所有參數，包括內聯參數和可重用參數
 */
const EndpointParameters: React.FC<EndpointParametersProps> = ({
  endpoint,
  schemas,
  getParamTypeColor
}) => {
  const [reusableParams, setReusableParams] = useState<Record<string, any>>({})
  const [inlineParams, setInlineParams] = useState<any[]>([])
  const [expandedParams, setExpandedParams] = useState<Record<string, boolean>>({})

  // 當端點變更時，處理參數
  useEffect(() => {
    if (!endpoint) {
      setReusableParams({})
      setInlineParams([])
      return
    }

    // 創建一個包含可重用參數的物件
    const reusable: Record<string, any> = {}
    const inline: any[] = []

    // 獲取所有參數（包括路徑級別和操作級別）
    const allParams = getAllParameters()

    allParams.forEach(param => {
      if (param.$ref) {
        // 處理可重用參數
        const refName = openApiStudioUtils.extractRefName(param.$ref)
        if (refName && schemas[refName]) {
          reusable[refName] = schemas[refName]
        }
      } else {
        // 處理內聯參數
        inline.push(param)
      }
    })

    setReusableParams(reusable)
    setInlineParams(inline)

    // 設置默認展開所有必需參數
    const expanded: Record<string, boolean> = {}
    inline.forEach((param, index) => {
      if (param.required) {
        expanded[`inline-${index}`] = true
      }
    })
    setExpandedParams(expanded)
  }, [endpoint, schemas])

  // 提取所有參數（包括路徑級別和操作級別）
  const getAllParameters = () => {
    const allParams = []

    // 1. 添加路徑級別參數（如果有）
    if (endpoint.pathItem && endpoint.pathItem.parameters) {
      allParams.push(...endpoint.pathItem.parameters)
    }

    // 2. 添加操作級別參數（如果有）
    if (endpoint.parameters) {
      allParams.push(...endpoint.parameters)
    }

    return allParams
  }

  // 統計參數數量
  const paramStats = {
    total: inlineParams.length + Object.keys(reusableParams).length,
    reusable: Object.keys(reusableParams).length,
    inline: inlineParams.length
  }

  // 切換參數展開/收起狀態
  const toggleParamExpanded = (paramId: string) => {
    setExpandedParams(prev => ({
      ...prev,
      [paramId]: !prev[paramId]
    }))
  }

  // 獲取參數類型显示
  const getParameterType = (param: any) => {
    if (!param) return 'unknown'

    // 如果參數有 schema
    if (param.schema) {
      const schemaType = param.schema.type || 'unknown'
      const schemaFormat = param.schema.format

      if (schemaFormat) {
        return `${schemaType} (${schemaFormat})`
      }

      return schemaType
    }

    // 舊版 OpenAPI 直接在參數上定義類型
    return param.type || 'unknown'
  }

  // 按參數位置（in）分組
  const groupParametersByLocation = (params: any[]) => {
    const groups: Record<string, any[]> = {
      path: [],
      query: [],
      header: [],
      cookie: [],
      other: []
    }

    params.forEach(param => {
      const location = param.in || 'other'
      if (groups[location]) {
        groups[location].push(param)
      } else {
        groups.other.push(param)
      }
    })

    return groups
  }

  // 分組內聯參數
  const groupedInlineParams = groupParametersByLocation(inlineParams)

  // 參數位置的顯示標籤
  const locationLabels: Record<string, string> = {
    path: 'Path Parameters',
    query: 'Query Parameters',
    header: 'Header Parameters',
    cookie: 'Cookie Parameters',
    other: 'Other Parameters'
  }

  // 如果沒有任何參數
  if (paramStats.total === 0) {
    return (
      <div className="p-6 text-center">
        <Key className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-700">No Parameters</h3>
        <p className="mt-2 text-gray-500 max-w-md mx-auto">
          This endpoint does not define any parameters.
        </p>
        <div className="mt-4 p-4 bg-blue-50 rounded-md text-sm text-blue-700 max-w-md mx-auto">
          <p>
            <strong>Tip:</strong> Parameters can be defined at the path level, operation level, or
            as reusable components.
          </p>
          <p className="mt-2">
            For request body information, check the <strong>Request</strong> tab.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* 參數概覽區塊 */}
      <div
        className={cn(
          'mb-4 p-4 border-l-4 rounded-r-md',
          paramStats.reusable > 0 ? 'bg-green-50 border-green-400' : 'bg-amber-50 border-amber-400'
        )}
      >
        <h3
          className={cn(
            'text-md font-medium flex items-center',
            paramStats.reusable > 0 ? 'text-green-800' : 'text-amber-800'
          )}
        >
          <Key className="h-5 w-5 mr-2" />
          {paramStats.total} {paramStats.total === 1 ? 'Parameter' : 'Parameters'}
          {paramStats.reusable > 0 &&
            paramStats.inline > 0 &&
            ` (${paramStats.reusable} reusable, ${paramStats.inline} inline)`}
          {paramStats.reusable === 0 && ` (all inline)`}
          {paramStats.inline === 0 && ` (all reusable)`}
        </h3>
        <p
          className={cn(
            'mt-1 text-sm',
            paramStats.reusable > 0 ? 'text-green-700' : 'text-amber-700'
          )}
        >
          This endpoint has {paramStats.total} {paramStats.total === 1 ? 'parameter' : 'parameters'}
          .
          {paramStats.inline > 0 &&
            ` ${paramStats.inline} ${paramStats.inline === 1 ? 'is' : 'are'} defined inline within the operation.`}
          {paramStats.reusable > 0 &&
            ` ${paramStats.reusable} ${paramStats.reusable === 1 ? 'is' : 'are'} reusable components from the parameters section.`}
        </p>
      </div>

      {/* 內聯參數部分 */}
      {paramStats.inline > 0 && (
        <div className="mb-6">
          <h3 className="text-base font-medium text-gray-800 mb-3 border-b pb-2">
            Inline Parameters
          </h3>

          {Object.entries(groupedInlineParams).map(([location, params]) => {
            if (params.length === 0) return null

            return (
              <div key={location} className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  {locationLabels[location] || location}
                </h4>

                <div className="space-y-3">
                  {params.map((param, index) => {
                    const paramId = `inline-${location}-${index}`
                    const isExpanded = !!expandedParams[paramId]
                    const paramType = getParameterType(param)

                    return (
                      <div
                        key={paramId}
                        className="border border-gray-200 rounded-md overflow-hidden"
                      >
                        <div
                          className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
                          onClick={() => toggleParamExpanded(paramId)}
                        >
                          <div className="flex items-center">
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
                            )}
                            <span className="font-mono text-sm text-gray-900">
                              {param.name}
                              {param.required && <span className="text-red-500 ml-1">*</span>}
                            </span>
                            <span
                              className={cn(
                                'ml-2 inline-flex items-center px-2 py-0.5 rounded-md text-xs',
                                getParamTypeColor(paramType)
                              )}
                            >
                              {paramType}
                            </span>
                            <span className="ml-2 px-2 py-0.5 bg-gray-200 text-gray-700 rounded-md text-xs">
                              {param.in}
                            </span>
                            {param.deprecated && (
                              <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-800 rounded-md text-xs">
                                Deprecated
                              </span>
                            )}
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="p-3">
                            {param.description && (
                              <p className="text-sm text-gray-600 mb-3">{param.description}</p>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h5 className="text-xs font-medium text-gray-500 mb-1">
                                  Constraints
                                </h5>
                                <PropertyConstraints property={param} />
                              </div>

                              <div>
                                <h5 className="text-xs font-medium text-gray-500 mb-1">Details</h5>
                                <div className="space-y-1 text-sm">
                                  <div>
                                    <span className="text-gray-500">Required:</span>{' '}
                                    {param.required ? 'Yes' : 'No'}
                                  </div>
                                  {param.default !== undefined && (
                                    <div>
                                      <span className="text-gray-500">Default:</span>
                                      <code className="ml-1 px-1 py-0.5 bg-gray-100 rounded text-sm font-mono">
                                        {typeof param.default === 'object'
                                          ? JSON.stringify(param.default)
                                          : String(param.default)}
                                      </code>
                                    </div>
                                  )}
                                  {param.example !== undefined && (
                                    <div>
                                      <span className="text-gray-500">Example:</span>
                                      <code className="ml-1 px-1 py-0.5 bg-gray-100 rounded text-sm font-mono">
                                        {typeof param.example === 'object'
                                          ? JSON.stringify(param.example)
                                          : String(param.example)}
                                      </code>
                                    </div>
                                  )}
                                  {param.style && (
                                    <div>
                                      <span className="text-gray-500">Style:</span> {param.style}
                                    </div>
                                  )}
                                  {param.explode !== undefined && (
                                    <div>
                                      <span className="text-gray-500">Explode:</span>{' '}
                                      {param.explode ? 'Yes' : 'No'}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* 可重用參數部分 */}
      {paramStats.reusable > 0 && (
        <div className="mb-6">
          <h3 className="text-base font-medium text-gray-800 mb-3 border-b pb-2">
            Reusable Parameters
          </h3>

          <div className="space-y-3">
            {Object.entries(reusableParams).map(([name, param]) => {
              const paramId = `reusable-${name}`
              const isExpanded = !!expandedParams[paramId]
              const paramType = getParameterType(param)

              return (
                <div key={paramId} className="border border-gray-200 rounded-md overflow-hidden">
                  <div
                    className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
                    onClick={() => toggleParamExpanded(paramId)}
                  >
                    <div className="flex items-center">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
                      )}
                      <span className="font-mono text-sm text-gray-900">
                        {param.name}
                        {param.required && <span className="text-red-500 ml-1">*</span>}
                      </span>
                      <span
                        className={cn(
                          'ml-2 inline-flex items-center px-2 py-0.5 rounded-md text-xs',
                          getParamTypeColor(paramType)
                        )}
                      >
                        {paramType}
                      </span>
                      <span className="ml-2 px-2 py-0.5 bg-gray-200 text-gray-700 rounded-md text-xs">
                        {param.in}
                      </span>
                      <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md text-xs">
                        Reusable
                      </span>
                      {param.deprecated && (
                        <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-800 rounded-md text-xs">
                          Deprecated
                        </span>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-3">
                      {param.description && (
                        <p className="text-sm text-gray-600 mb-3">{param.description}</p>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="text-xs font-medium text-gray-500 mb-1">Constraints</h5>
                          <PropertyConstraints property={param} />
                        </div>

                        <div>
                          <h5 className="text-xs font-medium text-gray-500 mb-1">Details</h5>
                          <div className="space-y-1 text-sm">
                            <div>
                              <span className="text-gray-500">Required:</span>{' '}
                              {param.required ? 'Yes' : 'No'}
                            </div>
                            {param.default !== undefined && (
                              <div>
                                <span className="text-gray-500">Default:</span>
                                <code className="ml-1 px-1 py-0.5 bg-gray-100 rounded text-sm font-mono">
                                  {typeof param.default === 'object'
                                    ? JSON.stringify(param.default)
                                    : String(param.default)}
                                </code>
                              </div>
                            )}
                            {param.example !== undefined && (
                              <div>
                                <span className="text-gray-500">Example:</span>
                                <code className="ml-1 px-1 py-0.5 bg-gray-100 rounded text-sm font-mono">
                                  {typeof param.example === 'object'
                                    ? JSON.stringify(param.example)
                                    : String(param.example)}
                                </code>
                              </div>
                            )}
                            {param.style && (
                              <div>
                                <span className="text-gray-500">Style:</span> {param.style}
                              </div>
                            )}
                            {param.explode !== undefined && (
                              <div>
                                <span className="text-gray-500">Explode:</span>{' '}
                                {param.explode ? 'Yes' : 'No'}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 參考資訊 */}
      <div className="mt-8 p-4 bg-blue-50 rounded-md flex items-start">
        <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
        <div>
          <h4 className="text-sm font-medium text-blue-800">About OpenAPI Parameters</h4>
          <p className="mt-1 text-sm text-blue-700">
            Parameters in OpenAPI can be defined at the path level (applying to all operations) or
            at the operation level. They can also be defined as reusable components and referenced
            using $ref.
          </p>
          <a
            href="https://spec.openapis.org/oas/v3.1.0#parameter-object"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center text-sm text-blue-600 hover:text-blue-800"
          >
            <ExternalLink className="h-4 w-4 mr-1" />
            Learn more about OpenAPI parameters
          </a>
        </div>
      </div>
    </div>
  )
}

export default EndpointParameters
