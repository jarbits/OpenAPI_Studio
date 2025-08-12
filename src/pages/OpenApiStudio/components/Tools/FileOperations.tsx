// Path: src/pages/OpenApiStudio/components/Tools/FileOperations.tsx
import { FileJson, History, Link, RefreshCw, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { cn } from 'openapi-utils'
import { UrlHistoryModal } from 'openapi-components'
import { JsonInputModal, StyledJsonInputModal } from 'openapi-modals'

interface FileOperationsProps {
  isLoading: boolean
  showJsonInput: boolean
  showUrlInput: boolean
  currentSource: string | null
  onRefresh: () => void
  onShowJsonInputToggle: () => void
  onShowUrlInputToggle: () => void
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onUrlSelect?: (url: string) => void // Handle URL selection from history
  jsonInputValue?: string // JSON input value for the modal
  onJsonInputChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void // Handle JSON input change
  onJsonSubmit?: () => void // Handle JSON submission
  uiStyle?: 'modern' | 'classic' // UI style to determine which modal to use
}

/**
 * 文件操作組件
 * 包含手動輸入JSON、URL輸入、上傳文件和刷新等功能按鈕
 * 支援 URL 歷史記錄功能和 JSON 輸入
 */
const FileOperations: React.FC<FileOperationsProps> = ({
  isLoading,
  showJsonInput,
  showUrlInput,
  currentSource,
  onRefresh,
  onShowJsonInputToggle,
  onShowUrlInputToggle,
  onFileUpload,
  onUrlSelect,
  jsonInputValue = '',
  onJsonInputChange = () => {},
  onJsonSubmit = () => {},
  uiStyle = 'classic'
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [urlHistoryOpen, setUrlHistoryOpen] = useState<boolean>(false)
  
  // Handle URL selection from history
  const handleUrlSelect = (url: string) => {
    if (onUrlSelect) {
      onUrlSelect(url)
    }
    // Close the history modal
    setUrlHistoryOpen(false)
  }
  
  // Handle the URL button click - now should open history instead of input modal
  const handleUrlButtonClick = () => {
    if (urlHistoryOpen) {
      // If history is already open, close it
      setUrlHistoryOpen(false)
    } else {
      // Open the history modal instead of the URL input modal
      setUrlHistoryOpen(true)
      // Close JSON input if open
      if (showJsonInput) {
        onShowJsonInputToggle()
      }
    }
  }

  return (
    <header className="ss-explorer-header p-4 bg-violet-700 text-white">
      <div className="grid grid-cols-12 items-center justify-between gap-2">
        {/* 顯示當前文件來源 */}
        <div className="col-span-12 md:col-span-5 text-sm text-white flex items-center">
          <span className="mr-2 font-medium">Source:</span>
          {currentSource ? (
            <span className="bg-violet-50 text-violet-600 px-2 py-1 rounded-md w-full overflow-x-auto">
              {currentSource}
            </span>
          ) : (
            <span className="text-white italic">Not synced</span>
          )}
        </div>

        {/* 操作按鈕 */}
        <div className="col-span-12 md:col-span-7 flex flex-wrap gap-2 justify-center md:justify-end">
          <button
            onClick={handleUrlButtonClick}
            className={`flex items-center px-3 py-1.5 rounded-lg text-sm ${
              urlHistoryOpen
                ? 'bg-gray-600 text-white hover:bg-gray-700'
                : 'bg-violet-500 text-white hover:bg-violet-600'
            }`}
            title={urlHistoryOpen ? 'Close URL History' : 'Browse URL History'}
            data-history-button
          >
            {urlHistoryOpen ? (
              <X size={16} className="md:mr-1" />
            ) : (
              <History size={16} className="md:mr-1" />
            )}
            <span className="hidden md:inline-flex">{urlHistoryOpen ? 'Close' : 'URL History'}</span>
          </button>

          <button
            onClick={onShowJsonInputToggle}
            className={`flex items-center px-3 py-1.5 rounded-lg text-sm ${
              showJsonInput
                ? 'bg-gray-600 text-white hover:bg-gray-700'
                : 'bg-cyan-500 text-white hover:bg-cyan-700'
            }`}
            title={showJsonInput ? 'Close JSON Input' : 'Paste JSON'}
          >
            {showJsonInput ? (
              <X size={16} className="md:mr-1" />
            ) : (
              <FileJson size={16} className="md:mr-1" />
            )}
            <span className="hidden md:inline-flex">
              {showJsonInput ? 'Close' : 'Paste'}
            </span>
          </button>

          <label className="flex items-center px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm cursor-pointer">
            <Upload size={16} className="md:mr-1" />
            <span className="hidden md:inline-flex">Upload</span>
            <input
              type="file"
              ref={fileInputRef}
              onChange={onFileUpload}
              accept=".json"
              className="hidden"
            />
          </label>

          <button
            onClick={onRefresh}
            className="flex items-center px-3 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
            title="Sync API documentation"
          >
            <RefreshCw size={16} className={cn('md:mr-1', isLoading && 'animate-spin')} />
            <span className="hidden md:inline-flex">Sync</span>
          </button>
        </div>
      </div>
      
      {/* URL History Modal */}
      <UrlHistoryModal
        isOpen={urlHistoryOpen}
        onClose={() => setUrlHistoryOpen(false)}
        onUrlSelect={handleUrlSelect}
        onAddNewUrl={onShowUrlInputToggle}
      />
      
      {/* JSON Input Modals - render the appropriate one based on UI style */}
      {uiStyle === 'modern' ? (
        <StyledJsonInputModal
          isOpen={showJsonInput}
          jsonValue={jsonInputValue}
          onClose={onShowJsonInputToggle}
          onSubmit={onJsonSubmit}
          onChange={onJsonInputChange}
        />
      ) : (
        <JsonInputModal
          isOpen={showJsonInput}
          jsonValue={jsonInputValue}
          onClose={onShowJsonInputToggle}
          onSubmit={onJsonSubmit}
          onChange={onJsonInputChange}
        />
      )}
    </header>
  )
}

export default FileOperations