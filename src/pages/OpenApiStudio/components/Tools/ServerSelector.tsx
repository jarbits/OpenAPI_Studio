// src/pages/OpenApiStudio/components/ServerSelector.tsx - 更新支援初始 URL
import { Globe, Copy, Check, Server } from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from 'openapi-utils'

interface ServerSelectorProps {
  servers?: Array<{
    url: string
    description?: string
    variables?: Record<string, {
      default?: string
      enum?: string[]
      description?: string
    }>
  }>
  onServerChange?: (serverUrl: string) => void
  className?: string
  initialServerUrl?: string  // 新增：指定初始伺服器 URL
}

/**
 * 伺服器選擇器元件
 * 允許使用者選擇 OpenAPI 文件中定義的不同伺服器
 * 支援伺服器變數設定及複製伺服器 URL
 */
const ServerSelector: React.FC<ServerSelectorProps> = ({ 
  servers = [],
  onServerChange,
  className = '',
  initialServerUrl = ''  // 提供默認值
}) => {
  const [selectedServerIndex, setSelectedServerIndex] = useState<number>(0)
  const [copiedServer, setCopiedServer] = useState<number | null>(null)
  const [expandedServer, setExpandedServer] = useState<number | null>(null)
  const [serverVariables, setServerVariables] = useState<Record<string, Record<string, string>>>({})

  // 只有在沒有伺服器定義時使用預設伺服器
  // 這樣可以尊重 OpenAPI 文件中的伺服器設定
  const effectiveServers = servers && servers.length > 0 
    ? servers 
    : [{ url: 'https://api.example.com', description: 'Default API server' }]

  // 初始化伺服器變數及處理初始伺服器 URL
  useEffect(() => {
    const initialVariables: Record<string, Record<string, string>> = {}
    
    // 初始化變數
    effectiveServers.forEach((server, index) => {
      if (server.variables) {
        initialVariables[index] = {}
        Object.entries(server.variables).forEach(([varName, varConfig]) => {
          initialVariables[index][varName] = varConfig.default || ''
        })
      }
    })
    
    setServerVariables(initialVariables)
    
    // 如果提供了初始伺服器 URL，嘗試匹配並選擇對應的伺服器
    if (initialServerUrl) {
      // 尋找匹配的伺服器
      const serverIndex = effectiveServers.findIndex(server => server.url === initialServerUrl)
      if (serverIndex !== -1) {
        setSelectedServerIndex(serverIndex)
      }
    }
  }, [effectiveServers, initialServerUrl])

  // 當伺服器列表變更時，觸發一次 onServerChange
  useEffect(() => {
    if (effectiveServers.length > 0 && onServerChange) {
      const serverUrl = getResolvedUrl(effectiveServers[selectedServerIndex], selectedServerIndex)
      onServerChange(serverUrl)
    }
  }, [effectiveServers, selectedServerIndex]) // 依賴於伺服器列表和選擇的索引

  // 替換變數在伺服器 URL
  const getResolvedUrl = (server: typeof effectiveServers[0], serverIdx: number) => {
    if (!server.variables) return server.url
    
    let url = server.url
    Object.entries(server.variables).forEach(([varName]) => {
      const value = serverVariables[serverIdx]?.[varName] || ''
      url = url.replace(new RegExp(`{${varName}}`, 'g'), value)
    })
    
    return url
  }

  // 處理伺服器選擇變更
  const handleServerChange = (index: number) => {
    setSelectedServerIndex(index)
    if (onServerChange) {
      onServerChange(getResolvedUrl(effectiveServers[index], index))
    }
  }

  // 處理伺服器變數變更
  const handleVariableChange = (serverIdx: number, varName: string, value: string) => {
    setServerVariables(prev => ({
      ...prev,
      [serverIdx]: {
        ...prev[serverIdx],
        [varName]: value
      }
    }))
    
    // 如果這是當前選擇的伺服器，觸發 onServerChange
    if (serverIdx === selectedServerIndex && onServerChange) {
      const updatedUrl = getResolvedUrl(
        effectiveServers[serverIdx],
        serverIdx
      )
      onServerChange(updatedUrl)
    }
  }

  // 切換伺服器詳情展開/折疊
  const toggleServerDetails = (index: number) => {
    setExpandedServer(expandedServer === index ? null : index)
  }

  // 複製伺服器 URL 到剪貼簿
  const copyServerUrl = (index: number) => {
    const url = getResolvedUrl(effectiveServers[index], index)
    navigator.clipboard.writeText(url).then(() => {
      setCopiedServer(index)
      setTimeout(() => setCopiedServer(null), 2000)
    })
  }

  if (effectiveServers.length <= 0) {
    return null
  }

  return (
    <div className={cn("bg-white rounded-lg shadow-sm border border-gray-200", className)}>
      <div className="p-3 border-b border-gray-200 flex items-center">
        <Server className="w-4 h-4 text-gray-500 mr-2" />
        <h3 className="text-sm font-medium text-gray-700">API Servers</h3>
      </div>
      
      <div className="p-3 space-y-2">
        {/* 伺服器選擇頁籤 */}
        {effectiveServers.length > 1 ? (
          <div className="flex flex-wrap gap-2 mb-2">
            {effectiveServers.map((server, index) => (
              <button
                key={`server-${index}`}
                onClick={() => handleServerChange(index)}
                className={cn(
                  "px-3 py-1.5 text-sm rounded-md transition-colors",
                  selectedServerIndex === index
                    ? "bg-indigo-100 text-indigo-700 font-medium"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                )}
              >
                {server.description || `Server ${index + 1}`}
              </button>
            ))}
          </div>
        ) : null}
        
        {/* 選擇的伺服器詳情 */}
        <div className="border border-gray-200 rounded-md overflow-hidden">
          {effectiveServers.map((server, index) => (
            selectedServerIndex === index && (
              <div key={`server-details-${index}`} className="bg-gray-50">
                <div className="p-3 flex justify-between items-center">
                  <div className="flex-1 mr-2">
                    <div className="font-mono text-sm bg-gray-100 text-gray-800 px-3 py-2 rounded-md overflow-x-auto">
                      {getResolvedUrl(server, index)}
                    </div>
                  </div>
                  <button
                    onClick={() => copyServerUrl(index)}
                    className="p-1.5 text-gray-500 hover:text-gray-700 focus:outline-none"
                    title="Copy server URL"
                  >
                    {copiedServer === index ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
                
                {/* 伺服器變數（如果有） */}
                {server.variables && Object.keys(server.variables).length > 0 && (
                  <div 
                    className="p-3 border-t border-gray-200 cursor-pointer"
                    onClick={() => toggleServerDetails(index)}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-500">
                        Server Variables
                        <span className="text-xs text-gray-400 ml-2">
                          ({Object.keys(server.variables).length})
                        </span>
                      </span>
                      <span className="text-gray-500">
                        {expandedServer === index ? '▼' : '▶'}
                      </span>
                    </div>
                    
                    {/* 變數編輯器 */}
                    {expandedServer === index && (
                      <div className="mt-2 space-y-2">
                        {Object.entries(server.variables).map(([varName, varConfig]) => (
                          <div key={`var-${varName}`} className="space-y-1">
                            <label className="block text-xs font-medium text-gray-700">
                              {varName}
                              {varConfig.description && (
                                <span className="ml-2 text-gray-400 font-normal">
                                  ({varConfig.description})
                                </span>
                              )}
                            </label>
                            
                            {varConfig.enum && varConfig.enum.length > 0 ? (
                              <select
                                value={serverVariables[index]?.[varName] || ''}
                                onChange={e => handleVariableChange(index, varName, e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                              >
                                {varConfig.enum.map(option => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={serverVariables[index]?.[varName] || ''}
                                onChange={e => handleVariableChange(index, varName, e.target.value)}
                                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                
                {/* 伺服器描述 */}
                {server.description && (
                  <div className="px-3 py-2 text-xs text-gray-500 border-t border-gray-200">
                    {server.description}
                  </div>
                )}
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  )
}

export default ServerSelector