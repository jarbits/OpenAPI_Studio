// src/pages/OpenApiStudio/components/ExampleDisplay.tsx
import { Check, Copy } from 'lucide-react'
import { CodeDisplay } from 'openapi-components'
import { useState } from 'react'

interface ExampleItem {
  value: any
  summary?: string
}

interface ExampleDisplayProps {
  examples: Record<string, Record<string, ExampleItem>> | null // 遵循 OpenAPI 規範的多個範例
  generatedExample: string | null // 自動生成的範例，當沒有提供範例時使用
  onCopy: (text: string, field: string) => void
  copiedField: string | null
}

/**
 * 顯示 OpenAPI 規範中的範例數據
 * 支持多內容類型、多範例的顯示和切換
 */
const ExampleDisplay: React.FC<ExampleDisplayProps> = ({
  examples,
  generatedExample,
  onCopy,
  copiedField
}) => {
  // 追蹤選擇的內容類型和範例
  const [selectedContentType, setSelectedContentType] = useState<string | null>(null)
  const [selectedExample, setSelectedExample] = useState<string | null>(null)

  // 如果沒有提供任何範例
  if (!examples && !generatedExample) {
    return (
      <div className="text-sm text-gray-500 italic">
        No examples available for this request body
      </div>
    )
  }

  // 初始化選擇項
  if (examples && !selectedContentType) {
    const firstContentType = Object.keys(examples)[0]
    setSelectedContentType(firstContentType)

    if (firstContentType) {
      const firstExampleKey = Object.keys(examples[firstContentType])[0]
      setSelectedExample(firstExampleKey)
    }
  }

  // 格式化範例內容為字符串
  const formatExampleValue = (value: any): string => {
    if (typeof value === 'string') {
      try {
        // 嘗試解析JSON字符串
        const parsed = JSON.parse(value)
        return JSON.stringify(parsed, null, 2)
      } catch (e) {
        // 如果不是有效的JSON，直接返回原始字符串
        return value
      }
    } else {
      // 對象或數組轉為格式化的JSON字符串
      return JSON.stringify(value, null, 2)
    }
  }

  // 獲取當前選擇的範例內容
  const getCurrentExample = (): { content: string; name: string } | null => {
    if (examples && selectedContentType && selectedExample) {
      const example = examples[selectedContentType][selectedExample]
      const content = formatExampleValue(example.value)
      return { content, name: example.summary ?? selectedExample }
    }

    // 如果是 swagger 2.0 格式，它可能是一個平面對象
    if (examples && typeof examples !== 'object') {
      return { content: formatExampleValue(examples), name: 'Example' }
    }

    // 如果沒有明確的範例，使用生成的範例
    if (generatedExample) {
      return { content: generatedExample, name: 'Auto-generated example' }
    }

    return null
  }

  const currentExample = getCurrentExample()

  // 從單個範例中獲取所有範例的鍵
  const getExampleKeys = (contentType: string): { key: string; summary: string }[] => {
    if (!examples || !examples[contentType]) return []

    return Object.entries(examples[contentType]).map(([key, example]) => ({
      key,
      summary: example.summary || key
    }))
  }

  // 處理 swagger 2.0 的平面例子格式
  const handleOpenAPI2Examples = () => {
    // 如果 examples 不是嵌套結構而是一個單一值，則可能是 swagger 2.0 格式
    if (examples && typeof examples === 'object' && !Array.isArray(examples)) {
      // 檢查是否為 swagger 2.0 中的範例對象格式
      if (examples.application && examples.application.value) {
        return { content: formatExampleValue(examples.application.value), name: 'Example' }
      }

      // 如果不是規範的例子格式，嘗試直接使用整個對象
      return { content: formatExampleValue(examples), name: 'Example' }
    }
    return null
  }

  // 嘗試處理 swagger 2.0 格式
  const swagger2Example = handleOpenAPI2Examples()

  return (
    <div className="bg-white border border-gray-200 rounded-md">
      {/* 當有多個內容類型時顯示選擇器 */}
      {examples && Object.keys(examples).length > 1 && (
        <div className="border-b border-gray-200 px-4 py-2 bg-gray-50">
          <div className="text-xs font-medium text-gray-500 mb-2">Content Type:</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(examples).map(contentType => (
              <button
                key={contentType}
                onClick={() => {
                  setSelectedContentType(contentType)
                  // 重置範例選擇
                  if (examples[contentType]) {
                    setSelectedExample(Object.keys(examples[contentType])[0])
                  }
                }}
                className={`px-2 py-1 rounded-md text-xs ${
                  selectedContentType === contentType
                    ? 'bg-violet-100 text-violet-800 font-medium'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {contentType}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 當有多個範例時顯示選擇器 */}
      {selectedContentType &&
        examples &&
        examples[selectedContentType] &&
        Object.keys(examples[selectedContentType]).length > 1 && (
          <div className="border-b border-gray-200 px-4 py-2 bg-gray-50">
            <div className="text-xs font-medium text-gray-500 mb-2">Examples:</div>
            <div className="flex flex-wrap gap-2">
              {getExampleKeys(selectedContentType).map(({ key, summary }) => (
                <button
                  key={key}
                  onClick={() => setSelectedExample(key)}
                  className={`px-2 py-1 rounded-md text-xs ${
                    selectedExample === key
                      ? 'bg-violet-100 text-violet-800 font-medium'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  title={summary}
                >
                  {summary.length > 30 ? `${summary.substring(0, 27)}...` : summary}
                </button>
              ))}
            </div>
          </div>
        )}

      {/* 範例內容顯示 */}
      <div className="p-3 relative">
        {currentExample && (
          <>
            <div className="flex justify-between items-center mb-2">
              <h5 className="text-xs font-medium text-gray-500">{currentExample.name}</h5>
              <button
                onClick={() => onCopy(currentExample.content, 'example-content')}
                className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 hover:text-white focus:outline-none transition-colors"
                title="Copy Example"
              >
                {copiedField === 'example-content' ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            <CodeDisplay language="json" code={currentExample.content} />
          </>
        )}

        {/* 處理 swagger 2.0 平面範例 */}
        {!currentExample && swagger2Example && (
          <>
            <div className="flex justify-between items-center mb-2">
              <h5 className="text-xs font-medium text-gray-500">{swagger2Example.name}</h5>
              <button
                onClick={() => onCopy(swagger2Example.content, 'example-content')}
                className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-gray-300 hover:text-white focus:outline-none transition-colors"
                title="Copy Example"
              >
                {copiedField === 'example-content' ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            <CodeDisplay language="json" code={swagger2Example.content} />
          </>
        )}

        {!currentExample && !swagger2Example && (
          <div className="text-sm text-gray-500 italic text-center py-4">
            No example content available
          </div>
        )}
      </div>
    </div>
  )
}

export default ExampleDisplay
