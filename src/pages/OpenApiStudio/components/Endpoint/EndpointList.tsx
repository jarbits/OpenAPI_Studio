// Path: src/pages/OpenApiStudio/components/EndpointList.tsx
import { List, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { cn } from 'openapi-utils'

interface EndpointListProps {
  endpoints: Array<{
    path: string
    method: string
    operation: any
  }>
  selectedEndpoint: { path: string; method: string } | null
  onEndpointSelect: (path: string, method: string) => void
}

const EndpointList: React.FC<EndpointListProps> = ({
  endpoints,
  selectedEndpoint,
  onEndpointSelect
}) => {
  const [searchTerm, setSearchTerm] = useState('')

  // 根據搜索詞過濾端點
  const filteredEndpoints = useMemo(() => {
    if (!searchTerm.trim()) return endpoints

    const term = searchTerm.toLowerCase()
    return endpoints.filter(
      endpoint =>
        endpoint.path.toLowerCase().includes(term) ||
        endpoint.operation.summary?.toLowerCase().includes(term) ||
        endpoint.operation.description?.toLowerCase().includes(term) ||
        endpoint.method.toLowerCase().includes(term)
    )
  }, [endpoints, searchTerm])

  // 獲取 HTTP 方法對應的顏色和類名 (Dracula主題)
  const getMethodStyles = (method: string) => {
    switch (method.toLowerCase()) {
      case 'get':
        return {
          bgColor: 'bg-[#44475a]',
          textColor: 'text-[#8be9fd]',
          className: 'bg-[#44475a] text-[#8be9fd] font-bold',
          border: 'border-[#6272a4]'
        }
      case 'post':
        return {
          bgColor: 'bg-[#44475a]',
          textColor: 'text-[#50fa7b]',
          className: 'bg-[#44475a] text-[#50fa7b] font-bold',
          border: 'border-[#6272a4]'
        }
      case 'put':
        return {
          bgColor: 'bg-[#44475a]',
          textColor: 'text-[#f1fa8c]',
          className: 'bg-[#44475a] text-[#f1fa8c] font-bold',
          border: 'border-[#6272a4]'
        }
      case 'delete':
        return {
          bgColor: 'bg-[#44475a]',
          textColor: 'text-[#ff5555]',
          className: 'bg-[#44475a] text-[#ff5555] font-bold',
          border: 'border-[#6272a4]'
        }
      case 'patch':
        return {
          bgColor: 'bg-[#44475a]',
          textColor: 'text-[#bd93f9]',
          className: 'bg-[#44475a] text-[#bd93f9] font-bold',
          border: 'border-[#6272a4]'
        }
      default:
        return {
          bgColor: 'bg-[#44475a]',
          textColor: 'text-[#ff79c6]',
          className: 'bg-[#44475a] text-[#ff79c6] font-bold',
          border: 'border-[#6272a4]'
        }
    }
  }

  return (
    <div className="bg-gray-50 rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center mb-3">
          <List className="h-4 w-4 mr-2 text-gray-600" />
          <h2 className="text-md font-semibold text-gray-800">API Endpoint List</h2>
          <span className="ml-2 text-xs text-gray-500 font-normal">
            ({filteredEndpoints.length}/{endpoints.length})
          </span>
        </div>

        {/* 搜索框 */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-violet-500 focus:border-violet-500 sm:text-sm"
            placeholder="Search Endpoint ..."
          />
        </div>
      </div>

      {/* 端點列表 */}
      <div className="overflow-y-auto max-h-[100px] md:max-h-[600px]">
        {filteredEndpoints.length === 0 ? (
          <div className="p-4 text-sm text-gray-500 text-center">
            {searchTerm
              ? 'No endpoints matched the search criteria'
              : 'There are no endpoints available for this category.'}
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {filteredEndpoints.map((endpoint, index) => {
              const methodStyles = getMethodStyles(endpoint.method)
              const isSelected =
                selectedEndpoint?.path === endpoint.path &&
                selectedEndpoint?.method === endpoint.method
              
              // 檢查端點是否已棄用
              const isDeprecated = endpoint.operation.deprecated === true

              return (
                <li
                  key={`${endpoint.method}-${endpoint.path}-${index}`}
                  className={cn('hover:bg-gray-50 transition-colors', isSelected && 'bg-violet-50')}
                >
                  <button
                    className="w-full text-left p-3"
                    onClick={() => onEndpointSelect(endpoint.path, endpoint.method)}
                  >
                    <div className="flex items-start">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium mr-2',
                          methodStyles.className
                        )}
                      >
                        {endpoint.method.toUpperCase()}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "text-sm font-medium text-gray-900 truncate",
                          isDeprecated && "line-through decoration-red-500"
                        )}>
                          {endpoint.path}
                          {isDeprecated && (
                            <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-md text-xs bg-red-100 text-red-800 no-underline">
                              Deprecated
                            </span>
                          )}
                        </p>
                        {endpoint.operation.summary && (
                          <p className="text-xs text-gray-500 mt-1">{endpoint.operation.summary}</p>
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
    </div>
  )
}

export default EndpointList