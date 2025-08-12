// src/pages/OpenApiStudio/components/Endpoint/EndpointDetail.tsx
import {
  ArrowRight,
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileJson,
  Info,
  Key,
  Server
} from 'lucide-react'
import {
  EndpointOverview,
  EndpointParameters,
  RawDataSection,
  RequestBody,
  RequestParameters,
  ResponseSection,
  SchemasSection
} from 'openapi-components'
import { cn, openApiStudioUtils } from 'openapi-utils'
import { useEffect, useState } from 'react'

interface EndpointDetailProps {
  endpoint: {
    path: string
    method: string
    tags?: string[]
    summary?: string
    description?: string
    parameters?: any[]
    requestBody?: any
    responses?: Record<string, any>
    security?: any[]
    deprecated?: boolean
    operationId?: string
    externalDocs?: any
    servers?: any[]
    pathItem?: any
  }
  schemas: Record<string, any>
  baseUrl?: string
  customServer?: string
}

// 更新 Tab 類型，新增 'parameters'
type TabType = 'overview' | 'request' | 'response' | 'schemas' | 'rawdata' | 'parameters'

interface TabConfig {
  id: TabType
  label: string
  icon: React.ReactNode
}

/**
 * 展示 API 端點詳細信息的增強組件
 * 支援伺服器選擇和自定義 URL
 */
const EndpointDetail: React.FC<EndpointDetailProps> = ({
  endpoint,
  schemas,
  baseUrl = 'https://api.example.com',
  customServer
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [curlCommand, setCurlCommand] = useState<string>('')

  // 更新 Tab 配置數組，添加新的 Parameters 頁籤
  const tabs: TabConfig[] = [
    { id: 'overview', label: 'Overview', icon: <Info className="h-4 w-4 inline" /> },
    { id: 'request', label: 'Request', icon: <ArrowRight className="h-4 w-4 inline" /> },
    { id: 'response', label: 'Response', icon: <Server className="h-4 w-4 inline" /> },
    { id: 'parameters', label: 'Parameters', icon: <Key className="h-4 w-4 inline" /> }, // 新增 Parameters 頁籤
    { id: 'schemas', label: 'Schemas', icon: <Database className="h-4 w-4 inline" /> },
    { id: 'rawdata', label: 'RawData', icon: <FileJson className="h-4 w-4 inline" /> }
  ]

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

  // 使用自定義伺服器 URL（如果提供）或端點特定的伺服器（如果定義）或默認基本 URL
  const getEffectiveBaseUrl = () => {
    // 優先級：1. 自定義伺服器 URL, 2. 端點特定伺服器, 3. 默認基本 URL
    if (customServer) {
      return customServer
    } else if (endpoint.servers && endpoint.servers.length > 0) {
      return endpoint.servers[0].url
    } else {
      return baseUrl
    }
  }

  // 生成 cURL 命令
  useEffect(() => {
    const effectiveBaseUrl = getEffectiveBaseUrl()
    const command = openApiStudioUtils.generateCurlExample(
      endpoint.path,
      endpoint.method,
      endpoint.parameters,
      endpoint.requestBody,
      effectiveBaseUrl
    )
    setCurlCommand(command)
  }, [endpoint, baseUrl, customServer])

  // 格式化方法為大寫，用於顯示
  const formattedMethod = endpoint.method.toUpperCase()

  // 獲取 HTTP 方法對應的顏色
  const getMethodColor = (method: string) => {
    return openApiStudioUtils.getMethodColorClass(method)
  }

  // 獲取參數類型標籤顏色
  const getParamTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'string':
        return 'bg-[#44475a] text-[#50fa7b] border-[#6272a4]' // 字符串 - 綠色
      case 'integer':
      case 'number':
        return 'bg-[#44475a] text-[#bd93f9] border-[#6272a4]' // 數字 - 紫色
      case 'boolean':
        return 'bg-[#44475a] text-[#ffb86c] border-[#6272a4]' // 布爾值 - 橙色
      case 'array':
        return 'bg-[#44475a] text-[#f1fa8c] border-[#6272a4]' // 數組 - 黃色
      case 'object':
        return 'bg-[#44475a] text-[#ff79c6] border-[#6272a4]' // 對象 - 粉色
      case 'reference':
        return 'bg-[#44475a] text-[#8be9fd] border-[#6272a4]' // 引用 - 青色
      default:
        return 'bg-[#44475a] text-[#8be9fd] border-[#6272a4]' // 其他 - 青色
    }
  }

  // 下載端點文檔為 JSON 格式
  const handleDownloadDocs = () => {
    try {
      // 創建包含端點詳細信息的 JSON 對象
      const endpointDocs = {
        path: endpoint.path,
        method: endpoint.method.toUpperCase(),
        operationId: endpoint.operationId,
        summary: endpoint.summary,
        description: endpoint.description,
        tags: endpoint.tags,
        deprecated: endpoint.deprecated,
        parameters: endpoint.parameters,
        requestBody: endpoint.requestBody,
        responses: endpoint.responses,
        security: endpoint.security,
        externalDocs: endpoint.externalDocs,
        servers: endpoint.servers
      }

      // 轉換為 JSON 字符串
      const jsonString = JSON.stringify(endpointDocs, null, 2)

      // 創建 Blob 對象
      const blob = new Blob([jsonString], { type: 'application/json' })

      // 創建一個鏈接元素並模擬點擊下載
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `api-${endpoint.method}-${endpoint.path.replace(/\//g, '-')}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('下載文檔失敗:', error)
    }
  }

  // 更新 renderTabContent 函數，添加對 'parameters' 頁籤的處理
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <EndpointOverview
            endpoint={endpoint}
            getMethodColor={getMethodColor}
            curlCommand={curlCommand}
            onCopy={handleCopy}
            copiedField={copiedField}
            baseUrl={getEffectiveBaseUrl()}
          />
        )
      case 'request':
        return (
          <div className="space-y-6">
            {/* 請求參數（path, query, header等） */}
            {endpoint.parameters && endpoint.parameters.length > 0 && (
              <RequestParameters
                parameters={endpoint.parameters}
                getParamTypeColor={getParamTypeColor}
              />
            )}

            {/* 請求體 */}
            {endpoint.requestBody && (
              <RequestBody
                requestBody={endpoint.requestBody}
                schemas={schemas}
                getParamTypeColor={getParamTypeColor}
              />
            )}

            {/* 當既沒有參數也沒有請求體時顯示提示 */}
            {(!endpoint.parameters || endpoint.parameters.length === 0) &&
              !endpoint.requestBody && (
                <div className="bg-gray-50 p-4 rounded-md text-center text-sm text-gray-500">
                  This endpoint does not require any parameters or request body
                </div>
              )}
          </div>
        )
      case 'response':
        return (
          <ResponseSection
            responses={endpoint.responses || {}}
            schemas={schemas}
            getParamTypeColor={getParamTypeColor}
          />
        )
        case 'parameters':
          // 修改: 傳遞 pathItem 屬性給 EndpointParameters 組件
          return (
            <EndpointParameters
              endpoint={{
                ...endpoint,
                // 添加路徑項信息，包含路徑級別參數
                pathItem: endpoint.pathItem
              }}
              schemas={schemas}
              getParamTypeColor={getParamTypeColor}
            />
          );
      case 'schemas':
        return <SchemasSection endpoint={endpoint} schemas={schemas} />
      case 'rawdata':
        return <RawDataSection endpoint={endpoint} />
      default:
        return null
    }
  }

  return (
    <div className="">
      {/* 端點標題和基本信息 */}
      <div className="">
        <div className="p-3 border-b border-gray-200 bg-white">
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <span
              className={cn(
                'inline-flex items-center px-3 py-1 rounded-md text-sm font-medium',
                getMethodColor(endpoint.method)
              )}
            >
              {formattedMethod}
            </span>
            <h2 className="text-lg font-semibold text-gray-900 flex-1">
              {endpoint.summary || endpoint.operationId || 'API Endpoint'}
              {endpoint.deprecated && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-red-100 text-red-800">
                  Deprecated
                </span>
              )}
            </h2>
            <div className="flex gap-2">
              <button
                onClick={handleDownloadDocs}
                className="p-1.5 text-gray-500 hover:text-gray-700 focus:outline-none rounded hover:bg-gray-200"
                title="Download endpoint documentation as JSON"
              >
                <Download className="h-4 w-4" />
              </button>
              {endpoint.externalDocs?.url && (
                <a
                  href={endpoint.externalDocs.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 text-gray-500 hover:text-gray-700 focus:outline-none rounded hover:bg-gray-200"
                  title={endpoint.externalDocs.description || 'External documentation'}
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center flex-wrap mt-1 mb-3">
            <code className="text-sm font-mono bg-gray-300 px-2 py-1 rounded flex-1 overflow-auto">
              {endpoint.path}
            </code>
            <button
              onClick={() => handleCopy(endpoint.path, 'path')}
              className="ml-2 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
              title="Copy endpoint path"
            >
              {copiedField === 'path' ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>

          {endpoint.description && (
            <div className="mt-2 text-sm text-gray-600 border-l-4 border-gray-300 pl-3 py-1 bg-gray-100 rounded">
              {endpoint.description}
            </div>
          )}

          {/* 顯示當前使用的伺服器/基礎 URL */}
          <div className="mt-3 bg-gray-100 rounded-md p-2 border border-gray-200">
            <div className="flex items-center">
              <Server className="h-4 w-4 text-gray-600 mr-1.5" />
              <span className="text-xs font-medium text-gray-600 mr-2">URL:</span>
              <code className="text-xs bg-gray-200 px-2 py-1 rounded flex-1 font-mono overflow-x-auto">
                {getEffectiveBaseUrl()}
              </code>
              <button
                onClick={() => handleCopy(getEffectiveBaseUrl(), 'base-url')}
                className="ml-2 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                title="Copy base URL"
              >
                {copiedField === 'base-url' ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* 自定義伺服器配置（如果有） */}
          {endpoint.servers && endpoint.servers.length > 0 && (
            <div className="mt-3">
              <div className="text-xs font-medium text-gray-500 mb-1">
                Endpoint-specific Servers:
              </div>
              <div className="space-y-1">
                {endpoint.servers.map((server, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <div className="font-mono bg-gray-200 px-2 py-1 rounded flex-1">
                      {server.url}
                    </div>
                    {server.description && (
                      <span className="text-gray-600">{server.description}</span>
                    )}
                    <button
                      onClick={() => handleCopy(server.url, `server-${idx}`)}
                      className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                      title="Copy server URL"
                    >
                      {copiedField === `server-${idx}` ? (
                        <Check className="h-3 w-3 text-green-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 標籤導航 - 使用 tab 配置陣列 */}
      <div className="sticky top-24 z-10 bg-gray-50">
        <nav className="flex gap-1 border-b border-gray-200 p-2 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex flex-col pt-2 pb-1 px-2 text-sm font-medium justify-center rounded-md items-center',
                activeTab === tab.id
                  ? 'bg-violet-500 text-violet-50'
                  : 'bg-gray-50 text-gray-500 hover:text-gray-700 hover:bg-gray-200'
              )}
            >
              {tab.icon}
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* 標籤內容 */}
      <div className="">
        <div className="p-3 bg-gray-50 rounded-b-md">
          <div className="p-3 rounded-md bg-white shadow-md">{renderTabContent()}</div>
        </div>
      </div>
    </div>
  )
}

export default EndpointDetail
