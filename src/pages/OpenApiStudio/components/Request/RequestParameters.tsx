// src/pages/OpenApiStudio/components/RequestParameters.tsx
import { Settings } from 'lucide-react'
import { useState } from 'react'
import { cn } from 'openapi-utils'

// 參數表格列配置接口
interface ParameterColumnConfig {
  key: string
  label: string
  visible: boolean
}

interface RequestParametersProps {
  parameters: any[]
  getParamTypeColor: (type: string) => string
}

const RequestParameters: React.FC<RequestParametersProps> = ({ parameters, getParamTypeColor }) => {
  // 參數表格列配置狀態 - 預設只顯示名稱、類型、必填和枚舉
  const [paramColumns, setParamColumns] = useState<ParameterColumnConfig[]>([
    { key: 'name', label: 'Name', visible: true },
    { key: 'in', label: 'Location', visible: true },
    { key: 'type', label: 'Type', visible: true },
    { key: 'required', label: 'Required', visible: true },
    { key: 'enum', label: 'Enum', visible: true },
    { key: 'description', label: 'Description', visible: false }
  ])

  // 列配置模態框狀態
  const [showColumnConfig, setShowColumnConfig] = useState(false)

  // 追踪展開的行和枚舉
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({})

  // 切換列可見性
  const toggleColumnVisibility = (key: string) => {
    setParamColumns(columns =>
      columns.map(col => (col.key === key ? { ...col, visible: !col.visible } : col))
    )
  }

  // 切換展開/收起枚舉
  const toggleExpand = (key: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  // 獲取參數的枚舉值
  const getParamEnumValues = (param: any) => {
    // 直接在參數中定義的枚舉
    if (param.enum && Array.isArray(param.enum)) {
      return param.enum
    }

    // 在 schema 中定義的枚舉
    if (param.schema && param.schema.enum && Array.isArray(param.schema.enum)) {
      return param.schema.enum
    }

    return null
  }

  // 格式化枚舉值顯示
  const formatEnumValues = (enumValues: any[], paramName: string) => {
    if (!enumValues || !Array.isArray(enumValues) || enumValues.length === 0) {
      return '-'
    }

    // 創建一個穩定唯一的ID，使用參數名和枚舉值數量
    const enumId = `param-enum-${paramName}-${enumValues.length}`

    // 如果枚舉值較多，提供展開/收起功能
    if (enumValues.length > 3) {
      // 檢查此枚舉是否已展開
      const isExpanded = expandedRows[enumId] || false

      return (
        <div className="flex flex-wrap gap-1">
          {/* 顯示全部或前三個枚舉值 */}
          {(isExpanded ? enumValues : enumValues.slice(0, 3)).map((value, idx) => (
            <span
              key={idx}
              className="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-800 text-xs rounded"
            >
              {String(value)}
            </span>
          ))}

          {/* 展開/收起按鈕 */}
          <button
            onClick={e => {
              e.preventDefault()
              e.stopPropagation()
              toggleExpand(enumId)
            }}
            className="inline-block px-1.5 py-0.5 bg-violet-100 text-violet-800 text-xs rounded hover:bg-violet-200 transition-colors"
          >
            {isExpanded ? 'Show less' : `+${enumValues.length - 3} more`}
          </button>
        </div>
      )
    }

    // 少量枚舉值完整顯示
    return (
      <div className="flex flex-wrap gap-1">
        {enumValues.map((value, idx) => (
          <span
            key={idx}
            className="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-800 text-xs rounded"
          >
            {String(value)}
          </span>
        ))}
      </div>
    )
  }

  // 將參數按位置分組
  const groupedParameters = parameters.reduce(
    (acc, param) => {
      const location = param.in || 'other'
      if (!acc[location]) {
        acc[location] = []
      }
      acc[location].push(param)
      return acc
    },
    {} as Record<string, any[]>
  )

  // 優先順序顯示
  const locationOrder = ['path', 'query', 'header', 'cookie']

  // 確保順序排列
  const orderedLocations = [
    ...locationOrder.filter(loc => groupedParameters[loc]?.length > 0),
    ...Object.keys(groupedParameters).filter(loc => !locationOrder.includes(loc))
  ]

  if (!parameters || parameters.length === 0) {
    return <div className="text-sm text-gray-500 mt-1 italic">No parameters for this endpoint</div>
  }

  // 參數位置的顯示標籤
  const locationLabels: Record<string, string> = {
    path: 'Path Parameters',
    query: 'Query Parameters',
    header: 'Header Parameters',
    cookie: 'Cookie Parameters',
    other: 'Other Parameters'
  }

  // 參數位置的說明文字
  const locationDescriptions: Record<string, string> = {
    path: 'Parameters that are part of the URL path',
    query: 'Parameters that are appended to the URL after ?',
    header: 'Parameters that are sent as HTTP headers',
    cookie: 'Parameters that are sent as cookies',
    other: 'Other parameter types'
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-medium text-gray-700">Request Parameters</h3>

        {/* Table columns settings button */}
        <button
          onClick={() => setShowColumnConfig(!showColumnConfig)}
          className="flex items-center px-2 py-1 text-xs bg-gray-200 hover:bg-gray-300 rounded transition-colors"
          title="Configure displayed columns"
        >
          <Settings size={14} className="mr-1" />
          Columns
        </button>
      </div>

      {/* Column configuration dropdown */}
      {showColumnConfig && (
        <div className="mb-2 p-3 bg-gray-50 rounded-md border border-gray-200">
          <h4 className="text-xs font-medium text-gray-700 mb-2">Select columns to display</h4>
          <div className="flex flex-wrap gap-2">
            {paramColumns.map(column => (
              <label key={column.key} className="flex items-center text-sm">
                <input
                  type="checkbox"
                  checked={column.visible}
                  onChange={() => toggleColumnVisibility(column.key)}
                  className="mr-1.5 h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
                {column.label}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Show parameters grouped by location */}
      <div className="space-y-6">
        {orderedLocations.map(location => (
          <div key={location} className="border rounded-md overflow-hidden">
            <div className="bg-gray-200 px-4 py-2 border-b">
              <h4 className="font-medium text-gray-800">
                {locationLabels[location] ||
                  `${location.charAt(0).toUpperCase() + location.slice(1)} Parameters`}
              </h4>
              {locationDescriptions[location] && (
                <p className="text-xs text-gray-500 mt-1">{locationDescriptions[location]}</p>
              )}
            </div>

            {/* Parameters table for this location */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-100">
                    {paramColumns.map(
                      column =>
                        column.visible && (
                          <th
                            key={column.key}
                            className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {column.label}
                          </th>
                        )
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {groupedParameters[location].map((param: any, index: number) => {
                    // Get enum values
                    const enumValues = getParamEnumValues(param)

                    return (
                      <tr key={`${param.in}-${param.name}-${index}`} className="hover:bg-gray-50">
                        {paramColumns.find(col => col.key === 'name')?.visible && (
                          <td className="px-4 py-2">
                            <div className="font-mono text-sm text-gray-900">{param.name}</div>
                            {enumValues &&
                              enumValues.length > 0 &&
                              paramColumns.find(col => col.key === 'enum')?.visible === false && (
                                <div className="mt-1 text-xs">
                                  {formatEnumValues(enumValues, param.name)}
                                </div>
                              )}
                          </td>
                        )}

                        {paramColumns.find(col => col.key === 'in')?.visible && (
                          <td className="px-4 py-2 text-sm text-gray-500">{param.in}</td>
                        )}

                        {paramColumns.find(col => col.key === 'type')?.visible && (
                          <td className="px-4 py-2">
                            <span
                              className={cn(
                                'inline-flex text-xs px-2 py-1 rounded-md border',
                                getParamTypeColor(param.schema?.type || 'string')
                              )}
                            >
                              {param.schema?.type || 'string'}
                            </span>
                          </td>
                        )}

                        {paramColumns.find(col => col.key === 'required')?.visible && (
                          <td className="px-4 py-2 text-sm">
                            {param.required ? (
                              <span className="text-red-600">Yes</span>
                            ) : (
                              <span className="text-gray-500">No</span>
                            )}
                          </td>
                        )}

                        {paramColumns.find(col => col.key === 'enum')?.visible && (
                          <td className="px-4 py-2">
                            {enumValues ? formatEnumValues(enumValues, param.name) : '-'}
                          </td>
                        )}

                        {paramColumns.find(col => col.key === 'description')?.visible && (
                          <td className="px-4 py-2 text-sm text-gray-500">
                            {param.description || '-'}
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RequestParameters
