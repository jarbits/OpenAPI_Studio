// Path: src/pages/OpenApiStudio/views/StyledMainView.tsx - 修复类型错误
import { Webhook } from 'lucide-react'
import React from 'react'
import { 
  ApiInfoButton,
  EndpointDetail,
  ShareApiButton,
  ServerSelector,
  ComponentsExplorer,
  FloatingEndpointButton
} from '../components'
import { OpenAPIData } from '../types'

interface StyledMainViewProps {
  swaggerData: OpenAPIData
  selectedTag: string | null
  selectedEndpoint: { path: string; method: string } | null
  availableTags: Array<{ name: string; description?: string }>
  selectedEndpoints: Array<{ path: string; method: string; operation: any }>
  selectedEndpointDetails: any
  schemas: Record<string, any>
  onTagChange: (tag: string) => void
  onEndpointSelect: (path: string, method: string) => void
  onServerChange?: (serverUrl: string) => void
  activeServerUrl?: string
  currentSource?: string | null
  apiUrl?: string | null
  // 更新类型以包含 apiInfo
  activeMainTab: 'endpoints' | 'components' | 'jsonEditor' | 'apiInfo'
}

/**
 * 美化的主視圖組件
 * 展示 API 文檔的主要內容，整合伺服器選擇和 API 資訊
 * 移除重複的分類和端點列表，改用浮動按鈕
 */
const StyledMainView: React.FC<StyledMainViewProps> = ({
  swaggerData,
  selectedTag,
  selectedEndpoint,
  availableTags,
  selectedEndpoints,
  selectedEndpointDetails,
  schemas,
  onTagChange,
  onEndpointSelect,
  onServerChange,
  activeServerUrl = '',
  currentSource = null,
  apiUrl = null,
  activeMainTab
}) => {
  // 取得 Schema 類型顏色
  const getTypeColor = (type: string) => {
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

  return (
    <div>
      {/* 主內容區域 - 根據選擇的主頁籤顯示不同內容 */}
      <div className="relative">
        {/* Endpoints 頁籤內容 */}
        {activeMainTab === 'endpoints' && (
          <div className="w-full">
            {selectedEndpointDetails ? (
              <EndpointDetail 
                endpoint={selectedEndpointDetails}
                schemas={schemas}
                customServer={activeServerUrl}
              />
            ) : (
              <div className="bg-white rounded-lg shadow-sm p-8 flex flex-col items-center justify-center text-center border border-gray-200 min-h-[300px]">
                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mb-4">
                  <Webhook size={24} className="text-indigo-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">Select an API Endpoint</h3>
                <p className="text-gray-600 max-w-md">
                  Click the 
                  <span className="inline-flex items-center justify-center w-6 h-6 bg-indigo-600 rounded-full text-white text-xs mx-1">
                    <Webhook size={16} />
                  </span>button in the Bottom Right corner to browse and select an API endpoint.
                </p>
              </div>
            )}
          </div>
        )}
        
        {/* Components 頁籤內容 */}
        {activeMainTab === 'components' && (
          <div className="">
            {swaggerData?.components ? (
              <ComponentsExplorer 
                components={swaggerData.components}
                getTypeColor={getTypeColor}
              />
            ) : (
              <div className="p-8 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <Webhook size={24} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">No Components Found</h3>
                <p className="text-gray-600 max-w-md">
                  This API does not have any reusable components defined in its documentation.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default StyledMainView