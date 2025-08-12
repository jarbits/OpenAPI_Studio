// src/pages/OpenApiStudio/components/ComponentsExplorer.tsx
import {
  Box,
  Box as BoxIcon,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Key,
  Package,
  Search,
  Shield
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { cn } from 'openapi-utils'
import {SchemaTable,CodeDisplay} from 'openapi-components'

// 增強的組件類型
interface ComponentItem {
  type?: string
  description?: string
  properties?: Record<string, any>
  items?: any
  format?: string
  enum?: any[]
  default?: any
  required?: string[]
  flows?: Record<
    string,
    {
      authorizationUrl?: string
      tokenUrl?: string
      refreshUrl?: string
      scopes?: Record<string, string>
    }
  >
  in?: string
  [key: string]: any
}

interface ComponentsExplorerProps {
  components: {
    schemas?: Record<string, ComponentItem>
    parameters?: Record<string, ComponentItem>
    requestBodies?: Record<string, ComponentItem>
    responses?: Record<string, ComponentItem>
    securitySchemes?: Record<string, ComponentItem>
    headers?: Record<string, ComponentItem>
    [key: string]: Record<string, ComponentItem> | undefined
  }
  getTypeColor: (type: string) => string
}

/**
 * OpenAPI 的 Components 瀏覽器
 * 展示 schemas、parameters、securitySchemes 等組件定義
 */
const ComponentsExplorer: React.FC<ComponentsExplorerProps> = ({ components, getTypeColor }) => {
  const [activeCategory, setActiveCategory] = useState<string>('schemas')
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({})
  const [viewMode, setViewMode] = useState<Record<string, 'table' | 'json'>>({})
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [copiedItem, setCopiedItem] = useState<string | null>(null)

  // 組件類別圖標映射
  const categoryIcons: Record<string, React.ReactNode> = {
    schemas: <Database className="h-6 w-6 inline-flex" />,
    parameters: <Box className="h-6 w-6 inline-flex" />,
    requestBodies: <BoxIcon className="h-6 w-6 inline-flex" />,
    responses: <BoxIcon className="h-6 w-6 inline-flex" />,
    securitySchemes: <Shield className="h-6 w-6 inline-flex" />,
    headers: <Box className="h-6 w-6 inline-flex" />,
    examples: <Box className="h-6 w-6 inline-flex" />,
    links: <Box className="h-6 w-6 inline-flex" />,
    callbacks: <Box className="h-6 w-6 inline-flex" />
  }

  // 獲取活動類別的組件
  const activeComponents = components[activeCategory] || {}

  // 根據搜索詞過濾組件
  const filteredComponents = useMemo(() => {
    if (!searchTerm.trim()) {
      return Object.entries(activeComponents)
    }

    const term = searchTerm.toLowerCase()
    return Object.entries(activeComponents).filter(([name, component]) => {
      // 匹配名稱
      if (name.toLowerCase().includes(term)) return true

      // 匹配描述（如果有）
      if (
        typeof component === 'object' &&
        component.description &&
        component.description.toLowerCase().includes(term)
      ) {
        return true
      }

      // 匹配屬性名稱（對於 schemas）
      if (
        activeCategory === 'schemas' &&
        component.properties &&
        Object.keys(component.properties).some(prop => prop.toLowerCase().includes(term))
      ) {
        return true
      }

      return false
    })
  }, [activeComponents, searchTerm, activeCategory])

  // 切換項目展開/折疊
  const toggleItemExpanded = (name: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [name]: !prev[name]
    }))

    // 如果沒有設置過查看模式，默認為表格模式（如果適用）
    if (viewMode[name] === undefined) {
      const component = activeComponents[name]
      const hasProperties =
        component &&
        typeof component === 'object' &&
        component.properties &&
        Object.keys(component.properties).length > 0

      setViewMode(prev => ({
        ...prev,
        [name]: hasProperties ? 'table' : 'json'
      }))
    }
  }

  // 切換查看模式（表格/JSON）
  const toggleViewMode = (name: string) => {
    setViewMode(prev => ({
      ...prev,
      [name]: prev[name] === 'table' ? 'json' : 'table'
    }))
  }

  // 複製組件內容
  const copyComponent = (name: string) => {
    const component = activeComponents[name]
    const content = JSON.stringify(component, null, 2)

    navigator.clipboard.writeText(content).then(() => {
      setCopiedItem(name)
      setTimeout(() => setCopiedItem(null), 2000)
    })
  }

  // 渲染單個組件
  const renderComponent = (name: string, component: any) => {
    const isExpanded = expandedItems[name] || false
    const mode = viewMode[name] || 'json'

    // 檢查組件是否適合用表格顯示
    const canUseTable =
      activeCategory === 'schemas' &&
      component &&
      typeof component === 'object' &&
      component.properties &&
      Object.keys(component.properties).length > 0

    return (
      <div
        key={name}
        className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-4"
      >
        <div
          className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
          onClick={() => toggleItemExpanded(name)}
        >
          <div className="flex items-center">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
            )}
            <span className="font-mono text-sm font-medium text-gray-700">{name}</span>

            {/* 顯示額外的資料類型標籤 */}
            {component.type && (
              <span
                className={cn('ml-2 px-2 py-0.5 rounded-md text-xs', getTypeColor(component.type))}
              >
                {component.type}
              </span>
            )}

            {/* 顯示安全方案類型 */}
            {activeCategory === 'securitySchemes' && component.type && (
              <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md text-xs">
                {component.type}
              </span>
            )}

            {/* 顯示參數位置 */}
            {activeCategory === 'parameters' && component.in && (
              <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 rounded-md text-xs">
                {component.in}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* 表格/JSON 切換（僅適用於 schemas） */}
            {isExpanded && canUseTable && (
              <button
                onClick={e => {
                  e.stopPropagation()
                  toggleViewMode(name)
                }}
                className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded transition-colors"
              >
                {mode === 'table' ? 'View JSON' : 'View Table'}
              </button>
            )}

            {/* 複製按鈕 */}
            <button
              onClick={e => {
                e.stopPropagation()
                copyComponent(name)
              }}
              className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
              title="Copy component"
            >
              {copiedItem === name ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* 組件詳情 */}
        {isExpanded && (
          <div className="p-3">
            {/* 描述（如果有） */}
            {component.description && (
              <div className="mb-3 text-sm text-gray-600">{component.description}</div>
            )}

            {/* Schema 表格模式 */}
            {activeCategory === 'schemas' && mode === 'table' && canUseTable ? (
              <SchemaTable
                schema={component}
                getTypeColor={getTypeColor}
                required={component.required || []}
              />
            ) : (
              <CodeDisplay language="json" code={JSON.stringify(component, null, 2)} />
            )}

            {/* 安全方案的特殊顯示 */}
            {activeCategory === 'securitySchemes' && component.flows && (
              <div className="mt-3 border-t border-gray-200 pt-3">
                <h4 className="text-sm font-medium text-gray-700 mb-2">OAuth Flows</h4>
                <div className="space-y-2">
                  {Object.entries(component.flows).map(([flowType, flowDetails]: [string, any]) => (
                    <div key={flowType} className="bg-gray-50 p-2 rounded border border-gray-200">
                      <div className="text-sm font-medium">{flowType}</div>
                      {flowDetails.authorizationUrl && (
                        <div className="text-xs mt-1">
                          <span className="font-medium">Authorization URL:</span>{' '}
                          <span className="font-mono">{flowDetails.authorizationUrl}</span>
                        </div>
                      )}
                      {flowDetails.tokenUrl && (
                        <div className="text-xs mt-1">
                          <span className="font-medium">Token URL:</span>{' '}
                          <span className="font-mono">{flowDetails.tokenUrl}</span>
                        </div>
                      )}
                      {flowDetails.refreshUrl && (
                        <div className="text-xs mt-1">
                          <span className="font-medium">Refresh URL:</span>{' '}
                          <span className="font-mono">{flowDetails.refreshUrl}</span>
                        </div>
                      )}
                      {flowDetails.scopes && Object.keys(flowDetails.scopes).length > 0 && (
                        <div className="mt-2">
                          <div className="text-xs font-medium">Scopes:</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {Object.entries(flowDetails.scopes).map(
                              ([scope, description]: [string, any]) => (
                                <div
                                  key={scope}
                                  className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-md"
                                  title={description}
                                >
                                  <Key className="h-3 w-3 inline mr-1" />
                                  {scope}
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  // 組件類別標籤（選項卡）
  const renderTabs = () => {
    const categories = Object.keys(components).filter(
      category => components[category] && Object.keys(components[category]).length > 0
    )

    if (categories.length === 0) return null

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-4">
        <nav className="flex overflow-x-auto p-2">
          {categories.map(category => {
            const count = Object.keys(components[category] || {}).length

            return (
              <button
                key={category}
                onClick={() => {
                  setActiveCategory(category)
                  setSearchTerm('')
                }}
                className={cn(
                  'flex flex-col items-center pt-4 pb-2 px-3 mr-2 text-sm font-medium whitespace-nowrap rounded-md',
                  activeCategory === category
                    ? 'bg-violet-500 text-violet-50'
                    : 'bg-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-300'
                )}
              >
                {categoryIcons[category] || <Package className="h-4 w-4 inline" />}
                <span className='mt-1 text-xs'>{category.charAt(0).toUpperCase() + category.slice(1)}</span>
                <span
                  className={cn(
                    'absolute text-xs rounded-full ml-10 -mt-2 px-1',
                    activeCategory === category
                      ? 'bg-violet-50 text-violet-500'
                      : 'bg-gray-500 text-gray-50 hover:text-gray-700 hover:bg-gray-300'
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    )
  }

  // 如果沒有組件，顯示提示訊息
  if (!components || Object.keys(components).length === 0) {
    return (
      <div className="bg-gray-50 text-gray-500 p-4 rounded-md text-center text-sm">
        No component definitions found in this API.
      </div>
    )
  }

  // 獲取活動類別的項目數量
  const itemCount = Object.keys(activeComponents).length

  return (
    <div className='p-3'>
      <h3 className="text-base font-bold text-gray-700 mb-3">API Components Library</h3>

      {/* 組件類別選項卡 */}
      {renderTabs()}

      {/* 搜索欄 */}
      {itemCount > 0 && (
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-violet-500 focus:border-violet-500 sm:text-sm"
            placeholder={`Search ${activeCategory}...`}
          />
          {searchTerm && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              <span className="text-sm text-gray-500">
                {filteredComponents.length} / {itemCount}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 組件列表 */}
      <div className="space-y-4">
        {itemCount === 0 ? (
          <div className="bg-gray-50 p-4 rounded-md text-center text-sm text-gray-500">
            No {activeCategory} found in this API.
          </div>
        ) : filteredComponents.length === 0 ? (
          <div className="bg-gray-50 p-4 rounded-md text-center text-sm text-gray-500">
            No {activeCategory} matching "{searchTerm}".
          </div>
        ) : (
          filteredComponents.map(([name, component]) => renderComponent(name, component))
        )}
      </div>
    </div>
  )
}

export default ComponentsExplorer
