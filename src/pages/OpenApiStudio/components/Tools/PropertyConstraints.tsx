// src/pages/OpenApiStudio/components/PropertyConstraints.tsx
import { Info } from 'lucide-react'

interface PropertyConstraintsProps {
  property: any
}

/**
 * 顯示屬性的約束條件
 * 例如字符串長度、數字範圍、正則表達式等
 */
const PropertyConstraints: React.FC<PropertyConstraintsProps> = ({ property }) => {
  if (!property) return null

  // 獲取屬性類型
  const propertyType =
    property.type ||
    (property.properties || property.additionalProperties
      ? 'object'
      : property.items
        ? 'array'
        : 'unknown')

  // 收集所有適用的約束條件
  const constraints: { label: string; value: string | number | boolean }[] = []

  // 通用約束
  if (property.nullable === true) {
    constraints.push({ label: 'Nullable', value: true })
  }

  if (property.readOnly === true) {
    constraints.push({ label: 'Read Only', value: true })
  }

  if (property.writeOnly === true) {
    constraints.push({ label: 'Write Only', value: true })
  }

  // 根據不同類型添加特定約束
  if (propertyType === 'string') {
    if (property.minLength !== undefined) {
      constraints.push({ label: 'Min Length', value: property.minLength })
    }
    if (property.maxLength !== undefined) {
      constraints.push({ label: 'Max Length', value: property.maxLength })
    }
    if (property.pattern) {
      constraints.push({ label: 'Pattern', value: property.pattern })
    }
  } else if (propertyType === 'number' || propertyType === 'integer') {
    if (property.minimum !== undefined) {
      const exclusive = property.exclusiveMinimum === true
      constraints.push({
        label: exclusive ? 'Exclusive Min' : 'Min',
        value: property.minimum
      })
    }
    if (property.maximum !== undefined) {
      const exclusive = property.exclusiveMaximum === true
      constraints.push({
        label: exclusive ? 'Exclusive Max' : 'Max',
        value: property.maximum
      })
    }
    if (property.multipleOf !== undefined) {
      constraints.push({ label: 'Multiple Of', value: property.multipleOf })
    }
  } else if (propertyType === 'array') {
    if (property.minItems !== undefined) {
      constraints.push({ label: 'Min Items', value: property.minItems })
    }
    if (property.maxItems !== undefined) {
      constraints.push({ label: 'Max Items', value: property.maxItems })
    }
    if (property.uniqueItems === true) {
      constraints.push({ label: 'Unique Items', value: true })
    }
  } else if (propertyType === 'object') {
    if (property.minProperties !== undefined) {
      constraints.push({ label: 'Min Properties', value: property.minProperties })
    }
    if (property.maxProperties !== undefined) {
      constraints.push({ label: 'Max Properties', value: property.maxProperties })
    }
  }

  // 顯示所有約束條件
  if (constraints.length === 0) {
    return <span className="text-xs text-gray-500">-</span>
  }

  return (
    <div className="space-y-1">
      {constraints.map((constraint, index) => (
        <div key={index} className="flex items-center text-xs">
          <span className="text-gray-500 mr-1">{constraint.label}:</span>
          <span className="font-medium text-gray-700">
            {typeof constraint.value === 'boolean'
              ? constraint.value
                ? 'Yes'
                : 'No'
              : constraint.value.toString()}
          </span>
        </div>
      ))}

      {/* 如果是字符串類型且有正則表達式，額外顯示提示 */}
      {propertyType === 'string' && property.pattern && (
        <div className="mt-1 flex items-start">
          <Info className="h-3 w-3 text-blue-500 mr-1 flex-shrink-0 mt-0.5" />
          <code className="text-xs bg-blue-50 px-1 py-0.5 rounded text-blue-700 break-all">
            {property.pattern}
          </code>
        </div>
      )}
    </div>
  )
}

export default PropertyConstraints
