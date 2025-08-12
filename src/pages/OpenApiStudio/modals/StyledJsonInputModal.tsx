// Path: src/pages/OpenApiStudio/modals/StyledJsonInputModal.tsx
import React from 'react'
import { FileJson } from 'lucide-react'
import StyledModal from './StyledModal'

interface StyledJsonInputModalProps {
  isOpen: boolean
  jsonValue: string
  onClose: () => void
  onSubmit: () => void
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
}

/**
 * 美化的 JSON 輸入模態窗口
 * 提供更現代的 UI 和用戶體驗
 */
const StyledJsonInputModal: React.FC<StyledJsonInputModalProps> = ({
  isOpen,
  jsonValue,
  onClose,
  onSubmit,
  onChange
}) => {
  // 檢查 JSON 是否有效
  const isValidJson = React.useMemo(() => {
    try {
      if (!jsonValue.trim()) return false;
      JSON.parse(jsonValue);
      return true;
    } catch (e) {
      return false;
    }
  }, [jsonValue]);
  
  return (
    <StyledModal
      isOpen={isOpen}
      onClose={onClose}
      title="Paste OpenAPI JSON"
      maxWidth="lg"
    >
      <div className="space-y-4">
        <div className="flex items-start space-x-2 text-gray-600 text-sm bg-blue-50 p-3 rounded-md border border-blue-100">
          <FileJson className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <p>
            Paste your OpenAPI/Swagger specification in JSON format. The editor will highlight syntax errors.
          </p>
        </div>
        
        <div className="relative">
          <textarea
            value={jsonValue}
            onChange={onChange}
            placeholder="Paste the OpenAPI JSON content here..."
            className={`w-full h-72 p-4 font-mono text-sm border rounded-md shadow-sm focus:ring-2 focus:outline-none transition-colors ${
              jsonValue.trim() 
                ? (isValidJson 
                  ? 'border-green-300 focus:border-green-300 focus:ring-green-200' 
                  : 'border-red-300 focus:border-red-300 focus:ring-red-200')
                : 'border-gray-300 focus:border-indigo-300 focus:ring-indigo-200'
            }`}
          />
          
          {jsonValue.trim() && (
            <div className="absolute bottom-3 right-3">
              <span className={`text-xs px-2 py-1 rounded-full ${
                isValidJson 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {isValidJson ? 'Valid JSON' : 'Invalid JSON'}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          
          <button
            onClick={onSubmit}
            disabled={!isValidJson}
            className={`px-4 py-2 rounded-md shadow-sm text-sm text-white transition-colors ${
              isValidJson
                ? 'bg-indigo-600 hover:bg-indigo-700'
                : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Load JSON
          </button>
        </div>
      </div>
    </StyledModal>
  )
}

export default StyledJsonInputModal