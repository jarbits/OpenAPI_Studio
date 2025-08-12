// Path: src/pages/OpenApiStudio/components/NoOpenAPIPrompt.tsx
import { FileJson, Link } from 'lucide-react'

interface NoOpenAPIPromptProps {
  onUrlInput: () => void
  onManualInput: () => void
  onFileUpload: () => void
}

/**
 * 當無默認 OpenAPI URL 時顯示的提示元件
 * 引導用戶選擇一種方式加載 OpenAPI 文檔
 */
const NoOpenAPIPrompt: React.FC<NoOpenAPIPromptProps> = ({
  onUrlInput,
  onManualInput,
  onFileUpload
}) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-violet-100 text-violet-500 mb-4">
          <FileJson size={32} />
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">No API Documentation Found</h2>
        <p className="text-gray-600">
          Please load a OpenAPI/OpenAPI documentation file to start exploring API endpoints.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div
          className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition duration-200 cursor-pointer"
          onClick={onUrlInput}
        >
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-500 mb-3">
            <Link size={20} />
          </div>
          <h3 className="font-medium text-gray-800 mb-1">URL</h3>
          <p className="text-sm text-gray-500">Load API documentation from a URL</p>
        </div>

        <div
          className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition duration-200 cursor-pointer"
          onClick={onFileUpload}
        >
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-green-100 text-green-500 mb-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <h3 className="font-medium text-gray-800 mb-1">Upload File</h3>
          <p className="text-sm text-gray-500">Upload a JSON/YAML file from your device</p>
        </div>

        <div
          className="bg-gray-50 rounded-lg p-4 text-center hover:bg-gray-100 transition duration-200 cursor-pointer"
          onClick={onManualInput}
        >
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 text-amber-500 mb-3">
            <FileJson size={20} />
          </div>
          <h3 className="font-medium text-gray-800 mb-1">Paste</h3>
          <p className="text-sm text-gray-500">Paste JSON content manually</p>
        </div>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 text-sm text-blue-700">
        <p>
          <strong>Tip:</strong> You can set a default OpenAPI URL by adding the{' '}
          <code>VITE_SWAGGER_URL</code> environment variable in your project.
        </p>
      </div>
    </div>
  )
}

export default NoOpenAPIPrompt
