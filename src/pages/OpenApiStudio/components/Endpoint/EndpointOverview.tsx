// src/pages/OpenApiStudio/components/EndpointOverview.tsx - 更新部分
import { Check, Copy, Key, Lock, Shield } from 'lucide-react'
import { useState } from 'react'
import { cn } from 'openapi-utils'
import { CodeDisplay } from 'openapi-components'

interface EndpointOverviewProps {
  endpoint: {
    path: string
    method: string
    tags?: string[]
    summary?: string
    description?: string
    security?: any[]
    operationId?: string
    parameters?: any[]
    externalDocs?: any
  }
  getMethodColor: (method: string) => string
  curlCommand: string
  onCopy: (text: string, field: string) => void
  copiedField: string | null
  baseUrl?: string // 新增：自定義基本 URL
}

/**
 * 展示 API 端點概覽信息的組件
 * 支援自定義伺服器 URL
 */
const EndpointOverview: React.FC<EndpointOverviewProps> = ({ 
  endpoint, 
  getMethodColor,
  curlCommand,
  onCopy,
  copiedField,
  baseUrl = 'https://api.example.com'
}) => {
  // 格式化方法為大寫，用於顯示
  const formattedMethod = endpoint.method.toUpperCase()
  
  // 構建完整 URL 範例
  const fullUrl = `${baseUrl}${endpoint.path}`
  
  // 獲取安全需求
  const renderSecurityRequirements = () => {
    if (!endpoint.security || endpoint.security.length === 0) {
      return (
        <div className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-xs">
          No authentication required
        </div>
      )
    }
    
    return (
      <div className="space-y-2">
        {endpoint.security.map((securityItem, index) => {
          const securityKeys = Object.keys(securityItem)
          return (
            <div key={`security-${index}`} className="space-y-1">
              {securityKeys.map(key => {
                const scopes = securityItem[key]
                return (
                  <div key={key} className="flex items-center">
                    <div className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs flex items-center">
                      <Lock className="h-3 w-3 mr-1" />
                      {key}
                    </div>
                    {scopes && scopes.length > 0 && (
                      <div className="ml-2 flex flex-wrap gap-1">
                        {scopes.map((scope: string) => (
                          <div key={scope} className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded text-xs flex items-center">
                            <Key className="h-3 w-3 mr-1" />
                            {scope}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div>
      {/* 標籤列表 */}
      {endpoint.tags && endpoint.tags.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Categories</h3>
          <div className="flex flex-wrap gap-2">
            {endpoint.tags.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-200 text-gray-800"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 端點詳細描述 */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-700 mb-2">Details</h3>
        <div className="bg-gray-100 rounded-md p-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 overflow-x-auto">
            <div className="text-sm col-span-2">
              <span className="font-medium text-gray-500">HTTP Method:</span>
              <span
                className={cn(
                  'ml-2 px-2 py-0.5 rounded-md text-xs',
                  getMethodColor(endpoint.method)
                )}
              >
                {formattedMethod}
              </span>
            </div>
            
            {endpoint.operationId && (
              <div className="text-sm col-span-2">
                <span className="font-medium text-gray-500">Operation ID:</span>
                <span className="ml-2 text-gray-900 font-mono">{endpoint.operationId}</span>
              </div>
            )}
            
            <div className="text-sm col-span-2">
              <span className="font-medium text-gray-500">Full URL:</span>
              <div className="flex items-center mt-1">
                <code className="text-xs bg-gray-200 px-2 py-1 rounded font-mono overflow-auto flex-1">
                  {fullUrl}
                </code>
                <button
                  onClick={() => onCopy(fullUrl, 'full-url')}
                  className="ml-2 p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
                  title="Copy full URL"
                >
                  {copiedField === 'full-url' ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            
            <div className="text-sm col-span-2">
              <span className="font-medium text-gray-500 flex items-center">
                <Shield className="h-4 w-4 mr-1" />
                Authentication:
              </span>
              <div className="mt-1">
                {renderSecurityRequirements()}
              </div>
            </div>
            
            {endpoint.description && (
              <div className="text-sm col-span-2">
                <span className="font-medium text-gray-500">Description:</span>
                <p className="mt-1 text-gray-600">{endpoint.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 範例請求命令 */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-medium text-gray-700">Usage Example</h3>
          <button
            onClick={() => onCopy(curlCommand, 'curl-example')}
            className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
            title="Copy Example"
          >
            {copiedField === 'curl-example' ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>
        
        <div className="bg-gray-50 rounded-md p-3 border border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-xs font-medium text-gray-500">cURL Command</h4>
          </div>
          <CodeDisplay language="bash" code={curlCommand} />
        </div>
      </div>
      
      {/* 參數說明一覽表 */}
      {endpoint.parameters && endpoint.parameters.length > 0 && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Parameters Overview</h3>
          <div className="bg-gray-50 rounded-md border border-gray-200 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Required
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                </tr>
              </thead>
              <tbody>
                {endpoint.parameters.map((param, index) => (
                  <tr key={`${param.name}-${index}`} className="hover:bg-gray-50">
                    <td className="px-4 py-2 font-mono text-sm">
                      {param.name}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs ${
                        param.in === 'path' ? 'bg-green-100 text-green-800' :
                        param.in === 'query' ? 'bg-blue-100 text-blue-800' :
                        param.in === 'header' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {param.in}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {param.required ? (
                        <span className="text-red-600">Yes</span>
                      ) : (
                        <span className="text-gray-500">No</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {param.schema?.type || param.type || 'string'}
                      {param.schema?.format && (
                        <span className="text-gray-500 ml-1">({param.schema.format})</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* 外部文檔鏈接 */}
      {endpoint.externalDocs && (
        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">External Documentation</h3>
          <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
            <div className="flex items-center">
              <a 
                href={endpoint.externalDocs.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-medium text-sm"
              >
                {endpoint.externalDocs.description || 'View external documentation'}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EndpointOverview