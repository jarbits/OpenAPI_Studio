// Path: src/pages/OpenApiStudio/modals/JsonInputModal.tsx
import { X } from 'lucide-react'
import React from 'react'

interface JsonInputModalProps {
  isOpen: boolean
  jsonValue: string
  onClose: () => void
  onSubmit: () => void
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}

/**
 * JSON 輸入彈窗
 * 允許用戶手動輸入 OpenAPI JSON 文件內容
 */
const JsonInputModal: React.FC<JsonInputModalProps> = ({
  isOpen,
  jsonValue,
  onClose,
  onSubmit,
  onChange
}) => {
  if (!isOpen) return null
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <div className="rounded-lg overflow-hidden shadow-md z-50 w-96 md:w-1/2 m-auto bg-white relative">
        <div className="p-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-md font-semibold text-gray-800">
              Paste OpenAPI JSON
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-gray-500 hover:text-gray-700 focus:outline-none"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>

          <textarea
            value={jsonValue}
            onChange={onChange}
            placeholder="Paste the OpenAPI JSON content here..."
            className="w-full h-48 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
          />

          <div className="flex justify-end mt-3">
            <button
              onClick={onSubmit}
              className="px-4 py-2 bg-cyan-500 text-white rounded-md hover:bg-cyan-700"
              disabled={!jsonValue.trim()}
            >
              Load JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JsonInputModal