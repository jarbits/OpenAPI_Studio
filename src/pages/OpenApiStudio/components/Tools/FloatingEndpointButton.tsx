// src/pages/OpenApiStudio/components/FloatingEndpointButton.tsx
import { Webhook, WebhookOff } from 'lucide-react'
import { EndpointCategoriesDrawer } from 'openapi-components'
import { cn } from 'openapi-utils'
import { useState } from 'react'

interface FloatingEndpointButtonProps {
  availableTags: Array<{ name: string; description?: string }>
  selectedTag: string | null
  onTagChange: (tag: string) => void
  selectedEndpoint: { path: string; method: string } | null
  endpoints: Array<{ path: string; method: string; operation: any }>
  onEndpointSelect: (path: string, method: string) => void
}

/**
 * 漂浮的端點選擇按鈕
 * 點擊後打開分類和端點列表抽屜
 */
const FloatingEndpointButton: React.FC<FloatingEndpointButtonProps> = ({
  availableTags,
  selectedTag,
  onTagChange,
  selectedEndpoint,
  endpoints,
  onEndpointSelect
}) => {
  const [isOpen, setIsOpen] = useState(false)

  // 開關抽屜
  const toggleDrawer = () => {
    setIsOpen(!isOpen)
  }

  // 關閉抽屜
  const closeDrawer = () => {
    setIsOpen(false)
  }

  // 選擇端點並關閉抽屜
  const handleEndpointSelect = (path: string, method: string) => {
    onEndpointSelect(path, method)
    closeDrawer()
  }

  return (
    <>
      {/* 漂浮按鈕 */}
      <button
        onClick={toggleDrawer}
        className={cn(
          'fixed bottom-6 p-3 rounded-full shadow-lg transition-all duration-300 z-50',
          isOpen
            ? 'bg-red-500 hover:bg-red-600 right-6 rotate-[1080deg]'
            : 'bg-indigo-600 hover:bg-indigo-700 right-6'
        )}
        aria-label={isOpen ? 'Close endpoint selector' : 'Open endpoint selector'}
      >
        {isOpen ? (
          <WebhookOff className="h-6 w-6 text-white" />
        ) : (
          <Webhook className="h-6 w-6 text-white" />
        )}
      </button>

      {/* 端點分類抽屜 */}
      <EndpointCategoriesDrawer
        isOpen={isOpen}
        onClose={closeDrawer}
        availableTags={availableTags}
        selectedTag={selectedTag}
        onTagChange={onTagChange}
        endpoints={endpoints}
        selectedEndpoint={selectedEndpoint}
        onEndpointSelect={handleEndpointSelect}
      />
    </>
  )
}

export default FloatingEndpointButton
