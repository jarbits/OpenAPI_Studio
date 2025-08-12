// Path: src/pages/OpenApiStudio/layouts/EmptyStateLayout.tsx
import React from 'react'
import { NoOpenAPIPrompt } from '../components'

interface EmptyStateLayoutProps {
  onUrlInput: () => void
  onManualInput: () => void
  onFileUpload: () => void
}

/**
 * 無 OpenAPI 資料時的佈局
 * 顯示友好的提示和操作選項
 */
const EmptyStateLayout: React.FC<EmptyStateLayoutProps> = ({
  onUrlInput,
  onManualInput,
  onFileUpload
}) => {
  return (
    <div className="p-4 flex items-center justify-center min-h-full">
      <NoOpenAPIPrompt
        onUrlInput={onUrlInput}
        onManualInput={onManualInput}
        onFileUpload={onFileUpload}
      />
    </div>
  )
}

export default EmptyStateLayout