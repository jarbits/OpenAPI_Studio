// src/pages/OpenApiStudio/components/Schema/SchemaTable.tsx
import { Info } from 'lucide-react'
import { PropertyConstraints } from 'openapi-components'
import { cn } from 'openapi-utils'
import { Fragment, useState } from 'react' // 正確導入 Fragment

interface SchemaTableProps {
  schema: any
  getTypeColor: (type: string) => string
  required?: string[]
  nested?: boolean
  parentPath?: string
}

/**
 * 顯示 Schema 結構的表格組件
 * 支持嵌套對象、數組和複雜數據結構
 */
const SchemaTable: React.FC<SchemaTableProps> = ({
  schema,
  getTypeColor,
  required = [],
  nested = false,
  parentPath = ''
}) => {
  // 追踪展開的行和枚舉
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({})
  const [expandedEnums, setExpandedEnums] = useState<Record<string, boolean>>({})

  // 檢查 property 是否為必填
  const isRequired = (key: string) => {
    return required.includes(key)
  }

  // 切換展開/收起子屬性
  const toggleExpand = (key: string) => {
    setExpandedRows(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  // 切換展開/收起枚舉
  const toggleEnumExpand = (key: string) => {
    setExpandedEnums(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  // 格式化枚舉值顯示
  const formatEnumValues = (enumValues: any[], propertyName: string) => {
    if (!enumValues || !Array.isArray(enumValues) || enumValues.length === 0) {
      return '-'
    }

    // 創建一個穩定唯一的ID，使用屬性名和枚舉值數量
    const enumId = `enum-${propertyName}-${enumValues.length}`
    // 檢查此枚舉是否已展開
    const isExpanded = expandedEnums[enumId] || false

    // 如果枚舉值較多，提供展開/收起功能
    if (enumValues.length > 3) {
      return (
        <div className="flex flex-wrap gap-1">
          {/* 顯示全部或前三個枚舉值 */}
          {(isExpanded ? enumValues : enumValues.slice(0, 3)).map((value, idx) => (
            <span
              key={`${propertyName}-enum-${idx}`}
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
              toggleEnumExpand(enumId)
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
            key={`${propertyName}-enum-val-${idx}`}
            className="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-800 text-xs rounded"
          >
            {String(value)}
          </span>
        ))}
      </div>
    )
  }

  // 獲取屬性類型
  const getPropertyType = (property: any) => {
    if (!property) return 'unknown'

    // 如果有明確的類型屬性
    if (property.type) {
      return property.type
    }

    // 如果是引用類型
    if (property.$ref) {
      return 'reference'
    }

    // 檢查是否為其他數據結構
    if (property.properties || property.additionalProperties) {
      return 'object'
    }

    if (property.items) {
      return 'array'
    }

    if (property.anyOf || property.oneOf || property.allOf) {
      return 'composition'
    }

    return 'unknown'
  }

  // 獲取複合類型的顯示
  const getCompositionType = (property: any) => {
    if (property.anyOf) return `anyOf (${property.anyOf.length} schemas)`
    if (property.oneOf) return `oneOf (${property.oneOf.length} schemas)`
    if (property.allOf) return `allOf (${property.allOf.length} schemas)`
    return 'composition'
  }

  // 獲取引用類型的名稱
  const getReferenceName = (refString: string) => {
    if (!refString) return 'Reference'
    const parts = refString.split('/')
    return parts[parts.length - 1]
  }

  // 處理單一層級的屬性
  const renderProperties = () => {
    if (!schema || (!schema.properties && !schema.additionalProperties)) {
      return (
        <tr>
          <td colSpan={5} className="px-4 py-2 text-sm text-gray-500 text-center">
            No property definitions found
          </td>
        </tr>
      )
    }

    // 處理固定屬性
    const propertyEntries = schema.properties ? Object.entries(schema.properties) : []

    // 處理額外屬性
    if (schema.additionalProperties) {
      propertyEntries.push([
        '[additionalProperties]',
        {
          ...schema.additionalProperties,
          description: 'Additional properties allowed with any key'
        }
      ])
    }

    return propertyEntries.map(([key, property]: [string, any], rowIndex: number) => {
      const propertyType = getPropertyType(property)
      const fullPath = parentPath ? `${parentPath}.${key}` : key
      const isExpanded = expandedRows[fullPath] || false

      // 檢查是否有子屬性
      const hasSubProperties =
        propertyType === 'object' ||
        propertyType === 'composition' ||
        (propertyType === 'array' &&
          property.items &&
          (property.items.properties || property.items.type === 'object' || property.items.$ref))

      // 為每行創建唯一key
      const rowKey = `row-${fullPath}-${rowIndex}`
      const subRowKey = `subrow-${fullPath}-${rowIndex}`

      return (
        <Fragment key={rowKey}>
          <tr className={nested ? 'bg-gray-50' : 'hover:bg-gray-50'}>
            {/* 屬性名和描述 */}
            <td className="px-4 py-2">
              <div className="flex items-end">
                {hasSubProperties && (
                  <button
                    onClick={() => toggleExpand(fullPath)}
                    className="mr-1 text-gray-500 hover:text-gray-700 focus:outline-none flex-shrink-0"
                  >
                    <span className="inline-block w-4 text-center">{isExpanded ? '−' : '+'}</span>
                  </button>
                )}
                <div>
                  <div className="font-mono text-sm text-gray-900">
                    {nested && '↳ '}
                    {key}
                    {isRequired(key) && <span className="text-red-500 ml-1">*</span>}
                  </div>

                  {/* 描述信息 */}
                  {property.description && (
                    <div className="text-xs text-gray-500 mt-1">{property.description}</div>
                  )}

                  {/* 其他元數據 */}
                  {property.deprecated && (
                    <div className="mt-1">
                      <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-xs rounded">
                        Deprecated
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </td>

            {/* 類型 */}
            <td className="px-4 py-2">
              <span
                className={cn(
                  'inline-flex text-xs px-2 py-1 rounded-md border',
                  getTypeColor(propertyType)
                )}
              >
                {propertyType === 'reference' && property.$ref
                  ? getReferenceName(property.$ref)
                  : propertyType === 'composition'
                    ? getCompositionType(property)
                    : propertyType === 'array' && property.items
                      ? `array<${property.items.type || getReferenceName(property.items.$ref) || 'any'}>`
                      : propertyType}
              </span>

              {/* 格式信息（如果有） */}
              {property.format && (
                <div className="mt-1 text-xs text-gray-500">
                  Format: <code className="bg-gray-100 px-1 rounded">{property.format}</code>
                </div>
              )}
            </td>

            {/* 屬性約束 */}
            <td className="px-4 py-2">
              <PropertyConstraints property={property} />
            </td>

            {/* 枚舉值 */}
            <td className="px-4 py-2">
              {property.enum ? formatEnumValues(property.enum, key) : '-'}
            </td>

            {/* 默認值 */}
            <td className="px-4 py-2 text-sm text-gray-500">
              {property.default !== undefined ? (
                <code className="px-1 py-0.5 bg-gray-100 rounded font-mono text-xs">
                  {typeof property.default === 'object'
                    ? JSON.stringify(property.default)
                    : String(property.default)}
                </code>
              ) : (
                '-'
              )}
            </td>
          </tr>

          {/* 子屬性表格 */}
          {hasSubProperties && isExpanded && (
            <tr key={subRowKey}>
              <td colSpan={5} className="px-0 py-0 border-t-0">
                <div className="ml-8 my-1 border-l-2 border-gray-200 pl-2">
                  {propertyType === 'object' && property.properties && (
                    <SchemaTable
                      schema={property}
                      getTypeColor={getTypeColor}
                      required={property.required || []}
                      nested={true}
                      parentPath={fullPath}
                    />
                  )}
                  {propertyType === 'array' && property.items && property.items.properties && (
                    <SchemaTable
                      schema={property.items}
                      getTypeColor={getTypeColor}
                      required={property.items.required || []}
                      nested={true}
                      parentPath={`${fullPath}[]`}
                    />
                  )}
                  {propertyType === 'array' && property.items && property.items.$ref && (
                    <div className="px-4 py-2 text-sm text-gray-600">
                      <Info className="inline-block h-4 w-4 mr-1 text-blue-500" />
                      Array items reference:{' '}
                      <code className="bg-gray-100 px-1 rounded">
                        {getReferenceName(property.items.$ref)}
                      </code>
                    </div>
                  )}
                  {propertyType === 'composition' && (
                    <div className="px-4 py-2">
                      <div className="text-sm text-gray-600 mb-2">
                        This property uses schema composition with{' '}
                        {property.anyOf ? 'anyOf' : property.oneOf ? 'oneOf' : 'allOf'}
                      </div>
                      <div className="space-y-4">
                        {(property.anyOf || property.oneOf || property.allOf)?.map(
                          (subSchema: any, index: number) => (
                            <div
                              key={`${fullPath}-composition-${index}`}
                              className="border border-gray-200 rounded-md overflow-hidden"
                            >
                              <div className="bg-gray-100 px-4 py-2 text-xs font-medium">
                                Schema Option {index + 1}
                                {subSchema.$ref && (
                                  <span className="ml-2 text-blue-600">
                                    References: {getReferenceName(subSchema.$ref)}
                                  </span>
                                )}
                              </div>
                              {subSchema.properties && (
                                <SchemaTable
                                  schema={subSchema}
                                  getTypeColor={getTypeColor}
                                  required={subSchema.required || []}
                                  nested={true}
                                  parentPath={`${fullPath}.option${index}`}
                                />
                              )}
                              {!subSchema.properties && subSchema.$ref && (
                                <div className="px-4 py-2 text-sm text-gray-500">
                                  Referenced schema: {getReferenceName(subSchema.$ref)}
                                </div>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          )}
        </Fragment>
      )
    })
  }

  return (
    <div className={cn('overflow-x-auto', nested ? 'border-0' : 'border rounded-md')}>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-200">
          <tr className="bg-gray-100">
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Type
            </th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Constraints
            </th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Enum
            </th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Default
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">{renderProperties()}</tbody>
      </table>
    </div>
  )
}

export default SchemaTable
