// src/pages/OpenApiStudio/components/RawDataSection.tsx
import { Check, ChevronDown, ChevronRight, Copy, Database, Download } from 'lucide-react'
import { CodeDisplay } from 'openapi-components'
import { useState } from 'react'

interface RawDataSectionProps {
  endpoint: {
    path: string
    method: string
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
    [key: string]: any // Allow for additional properties
  }
}

/**
 * 顯示端點的原始 JSON 數據
 * 支持結構化視圖和複製功能
 */
const RawDataSection: React.FC<RawDataSectionProps> = ({ endpoint }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    main: false,
    parameters: false,
    requestBody: false,
    responses: false,
    security: false
  })

  // 將端點資料轉換為整潔的 JSON 字符串
  const endpointJson = JSON.stringify(endpoint, null, 2)

  // 根據字段創建階層式結構
  const sections = [
    {
      id: 'main',
      title: 'Basic Information',
      data: {
        path: endpoint.path,
        method: endpoint.method,
        operationId: endpoint.operationId,
        summary: endpoint.summary,
        description: endpoint.description,
        tags: endpoint.tags,
        deprecated: endpoint.deprecated
      }
    },
    {
      id: 'parameters',
      title: 'Parameters',
      data: endpoint.parameters || [],
      isEmpty: !endpoint.parameters || endpoint.parameters.length === 0
    },
    {
      id: 'requestBody',
      title: 'Request Body',
      data: endpoint.requestBody || {},
      isEmpty: !endpoint.requestBody || Object.keys(endpoint.requestBody).length === 0
    },
    {
      id: 'responses',
      title: 'Responses',
      data: endpoint.responses || {},
      isEmpty: !endpoint.responses || Object.keys(endpoint.responses).length === 0
    },
    {
      id: 'security',
      title: 'Security',
      data: endpoint.security || [],
      isEmpty: !endpoint.security || endpoint.security.length === 0
    }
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

  // 處理下載功能
  const handleDownload = () => {
    try {
      // 創建 Blob 對象
      const blob = new Blob([endpointJson], { type: 'application/json' })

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

  // 切換區段的展開/折疊狀態
  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }))
  }

  return (
    <div>
      <div className="mb-6 bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row justify-between items-center">
          <div className="flex flex-col md:flex-row items-center gap-2">
            <Database className="h-5 w-5 text-gray-600" />
            <h3 className="text-base font-medium text-gray-800">Endpoint Raw Data</h3>
          </div>

          <div className="flex gap-2 mt-2 md:mt-0">
            <button
              onClick={() => handleCopy(endpointJson, 'full-json')}
              className="flex items-center px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              title="Copy full JSON"
            >
              {copiedField === 'full-json' ? (
                <Check className="h-4 w-4 mr-1.5 text-green-600" />
              ) : (
                <Copy className="h-4 w-4 mr-1.5" />
              )}
              Copy All
            </button>

            <button
              onClick={handleDownload}
              className="flex items-center px-3 py-1.5 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-md transition-colors"
              title="Download as JSON file"
            >
              <Download className="h-4 w-4 mr-1.5" />
              Download
            </button>
          </div>
        </div>

        <div className="p-4">
          <div className="mb-4 bg-gray-100 p-3 rounded-md text-sm text-gray-700">
            This tab shows the raw JSON structure of the endpoint. You can copy parts of it or
            download the entire endpoint as a JSON file.
          </div>

          {/* 分段顯示數據 */}
          <div className="space-y-4">
            {sections.map(section => {
              const isExpanded = expandedSections[section.id] || false
              const isEmpty = 'isEmpty' in section && section.isEmpty

              // 如果該節是空的，不顯示
              if (isEmpty) return null

              return (
                <div key={section.id} className="border border-gray-200 rounded-md overflow-hidden">
                  <div
                    className="p-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center cursor-pointer"
                    onClick={() => toggleSection(section.id)}
                  >
                    <div className="flex items-center">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-gray-500 mr-2" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-gray-500 mr-2" />
                      )}
                      <span className="font-medium text-gray-700">{section.title}</span>
                    </div>

                    <button
                      onClick={e => {
                        e.stopPropagation()
                        const text = JSON.stringify(section.data, null, 2)
                        handleCopy(text, `section-${section.id}`)
                      }}
                      className="p-1.5 text-gray-500 hover:text-gray-700 focus:outline-none hover:bg-gray-200 rounded-md"
                      title={`Copy ${section.title}`}
                    >
                      {copiedField === `section-${section.id}` ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* 展開的內容顯示 */}
                  {isExpanded && (
                    <div className="p-3">
                      <CodeDisplay
                        language="json"
                        code={JSON.stringify(section.data, null, 2)}
                        showLineNumbers
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* 完整的 JSON 視圖 */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-sm font-medium text-gray-700">Complete Raw JSON</h3>
        </div>

        <div className="p-0">
          <CodeDisplay language="json" code={endpointJson} showLineNumbers maxHeight="500px" />
        </div>
      </div>
    </div>
  )
}

export default RawDataSection
