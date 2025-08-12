// src/pages/OpenApiStudio/components/Endpoint/EndpointCategoriesDrawer.tsx
import { Search, Tag, X } from 'lucide-react'
import { cn } from 'openapi-utils'
import { useEffect, useState } from 'react'

interface EndpointCategoriesDrawerProps {
  isOpen: boolean
  onClose: () => void
  availableTags: Array<{ name: string; description?: string }>
  selectedTag: string | null
  onTagChange: (tag: string) => void
  endpoints: Array<{ path: string; method: string; operation: any }>
  selectedEndpoint: { path: string; method: string } | null
  onEndpointSelect: (path: string, method: string) => void
}

/**
 * API 端點分類和列表抽屜組件
 * 提供分類切換和端點選擇功能
 */
const EndpointCategoriesDrawer: React.FC<EndpointCategoriesDrawerProps> = ({
  isOpen,
  onClose,
  availableTags,
  selectedTag,
  onTagChange,
  endpoints,
  selectedEndpoint,
  onEndpointSelect
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredEndpoints, setFilteredEndpoints] = useState<
    Array<{ path: string; method: string; operation: any }>
  >([])

  // 過濾掉 "parameters" 標籤
  const filteredTags = availableTags.filter(tag => tag.name.toLowerCase() !== 'parameters')

  // 過濾掉 endpoints 中的 parameters 項目
  // 在 useEffect 外部先過濾一次，避免初始顯示出現 parameters
  const validEndpoints = endpoints.filter(
    endpoint =>
      // 排除 method 為 "parameters" 的端點
      endpoint.method.toLowerCase() !== 'parameters' &&
      // 排除 path 為 "parameters" 的端點
      !endpoint.path.toLowerCase().endsWith('/parameters')
  )

  // 當端點列表或搜索詞變化時，更新過濾後的端點
  useEffect(() => {
    // 首先確保排除任何與 parameters 相關的端點
    const validItems = validEndpoints

    if (!searchTerm.trim()) {
      setFilteredEndpoints(validItems)
      return
    }

    const term = searchTerm.toLowerCase()
    const filtered = validItems.filter(
      endpoint =>
        endpoint.path.toLowerCase().includes(term) ||
        endpoint.method.toLowerCase().includes(term) ||
        endpoint.operation.summary?.toLowerCase().includes(term) ||
        endpoint.operation.description?.toLowerCase().includes(term)
    )

    setFilteredEndpoints(filtered)
  }, [endpoints, searchTerm])

  // 當 endpoints 變更時進行初始化
  useEffect(() => {
    setFilteredEndpoints(validEndpoints)
  }, [endpoints])

  // 獲取 HTTP 方法對應的顏色
  const getMethodColor = (method: string) => {
    switch (method.toLowerCase()) {
      case 'get':
        return 'bg-blue-600 text-white'
      case 'post':
        return 'bg-green-600 text-white'
      case 'put':
        return 'bg-amber-600 text-white'
      case 'delete':
        return 'bg-red-600 text-white'
      case 'patch':
        return 'bg-purple-600 text-white'
      default:
        return 'bg-gray-600 text-white'
    }
  }

  return (
    <>
      {/* 黑色半透明背景遮罩 */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-30" onClick={onClose} />}

      {/* 抽屜主體 */}
      <div
        className={cn(
          'fixed top-0 bottom-0 left-0 w-full sm:w-80 md:w-96 bg-white shadow-xl z-40 transform transition-transform duration-300 flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* 抽屜頂部 */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900">API Endpoints</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 搜索欄 */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search endpoints..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
            {searchTerm && (
              <button
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setSearchTerm('')}
              >
                <X className="h-4 w-4 text-gray-400 hover:text-gray-500" />
              </button>
            )}
          </div>
        </div>

        {/* 分類選擇器 - 使用過濾後的標籤列表 */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center mb-2">
            <Tag className="h-4 w-4 text-gray-500 mr-1.5" />
            <h3 className="text-sm font-medium text-gray-700">Categories</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {filteredTags.map(tag => (
              <button
                key={tag.name}
                onClick={() => onTagChange(tag.name)}
                className={cn(
                  'px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                  tag.name === selectedTag
                    ? 'bg-indigo-100 text-indigo-800'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
                title={tag.description || tag.name}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>

        {/* 端點列表 - 使用過濾後的端點列表 */}
        <div className="flex-1 overflow-y-auto">
          {filteredEndpoints.length === 0 ? (
            <div className="p-4 text-center text-gray-500 text-sm">
              {searchTerm ? 'No endpoints match your search' : 'No endpoints available'}
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredEndpoints.map((endpoint, index) => {
                // 再次確認不顯示任何 parameters 相關的端點
                if (
                  endpoint.method.toLowerCase() === 'parameters' ||
                  endpoint.path.toLowerCase().endsWith('/parameters')
                ) {
                  return null
                }

                const isSelected =
                  selectedEndpoint?.path === endpoint.path &&
                  selectedEndpoint?.method === endpoint.method

                // 檢查是否已棄用
                const isDeprecated = endpoint.operation.deprecated === true

                return (
                  <li
                    key={`${endpoint.method}-${endpoint.path}-${index}`}
                    className={cn(
                      'hover:bg-gray-50 transition-colors',
                      isSelected && 'bg-indigo-50'
                    )}
                  >
                    <button
                      className="w-full text-left px-4 py-3"
                      onClick={() => onEndpointSelect(endpoint.path, endpoint.method)}
                    >
                      <div className="flex items-start">
                        <span
                          className={cn(
                            'inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium mr-2',
                            getMethodColor(endpoint.method)
                          )}
                        >
                          {endpoint.method.toUpperCase()}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p
                            className={cn(
                              'text-sm font-medium text-gray-900 truncate',
                              isDeprecated && 'line-through decoration-red-500'
                            )}
                          >
                            {endpoint.path}
                            {isDeprecated && (
                              <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-md text-xs bg-red-100 text-red-800 no-underline">
                                Deprecated
                              </span>
                            )}
                          </p>
                          {endpoint.operation.summary && (
                            <p className="text-xs text-gray-500 mt-1 truncate">
                              {endpoint.operation.summary}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* 抽屜底部 */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 text-center">
          {filteredEndpoints.length} {filteredEndpoints.length === 1 ? 'endpoint' : 'endpoints'}{' '}
          available
        </div>
      </div>
    </>
  )
}

export default EndpointCategoriesDrawer
