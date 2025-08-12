// Path: src/pages/OpenApiStudio/views/MainView.tsx
import { Info } from 'lucide-react'
import React from 'react'
import { 
  CategorySelector,
  EndpointDetail,
  EndpointList
} from '../components'
import { OpenAPIData } from '../types'

// 引入 OpenApiStudio 名稱與版本參數
import { SWAGGER_EXPLORER_NAME, SWAGGER_EXPLORER_VERSION } from '../config'

interface MainViewProps {
  swaggerData: OpenAPIData
  selectedTag: string | null
  selectedEndpoint: { path: string; method: string } | null
  availableTags: Array<{ name: string; description?: string }>
  selectedEndpoints: Array<{ path: string; method: string; operation: any }>
  selectedEndpointDetails: any
  schemas: Record<string, any>
  onTagChange: (tag: string) => void
  onEndpointSelect: (path: string, method: string) => void
}

/**
 * 已載入 OpenAPI 資料時的主視圖
 * 顯示 API 資訊和端點列表
 */
const MainView: React.FC<MainViewProps> = ({
  swaggerData,
  selectedTag,
  selectedEndpoint,
  availableTags,
  selectedEndpoints,
  selectedEndpointDetails,
  schemas,
  onTagChange,
  onEndpointSelect
}) => {
  return (
    <div className="grid grid-rows-[auto_1fr_auto] p-3">
      {/* 頁面標題 */}
      <div className="grid items-center justify-between mb-4">
        <div>
          <h1 className="flex justify-center items-center text-xl md:text-2xl font-bold text-gray-50">
            {SWAGGER_EXPLORER_NAME}
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs ml-2 bg-gray-200 text-gray-600 font-bold">
              v{SWAGGER_EXPLORER_VERSION}
            </span>
          </h1>
          {swaggerData?.info && (
            <div className="grid gap-2 text-sm text-gray-500 mt-2">
              <div className="flex items-center">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs mr-2 bg-gray-300 text-gray-600 font-bold">
                  OpenAPI File Title:{' '}
                </span>
                <span className="text-gray-400">{swaggerData.info.title}</span>
              </div>
              <div className="flex items-center">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs mr-2 bg-gray-300 text-gray-600 font-bold">
                  OpenAPI File Version:{' '}
                </span>
                <span className="text-gray-400">{swaggerData.info.version}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="grid grid-cols-1 grid-rows-[auto_1fr_auto] md:grid-cols-12 row-auto">
        {/* 左側分類和端點列表 */}
        <div className="md:col-span-3 mb-4">
          {/* 分類選擇器 */}
          <CategorySelector
            tags={availableTags}
            selectedTag={selectedTag}
            onTagChange={onTagChange}
          />

          {/* 端點列表 */}
          <EndpointList
            endpoints={selectedEndpoints}
            selectedEndpoint={selectedEndpoint}
            onEndpointSelect={onEndpointSelect}
          />
        </div>

        {/* 右側端點詳情 */}
        <div className="md:col-span-9 row-auto rounded-md overflow-hidden">
          {selectedEndpointDetails ? (
            <EndpointDetail 
              endpoint={selectedEndpointDetails}
              schemas={schemas}
            />
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 flex flex-col items-center justify-center text-center">
              <Info size={32} className="text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">Choose an endpoint</h3>
              <p className="text-gray-500">
                Choose an API endpoint from the left list to view details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MainView