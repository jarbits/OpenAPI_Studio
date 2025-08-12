// Path: src/pages/OpenApiStudio/components/UI/HistoryPromptDialog.tsx

import React from 'react'
import { History } from 'lucide-react'

interface HistoryPromptDialogProps {
  isOpen: boolean
  onStayInEmptyView: () => void
  onBrowseHistory: () => void
}

/**
 * 歷史提示對話框組件
 * 當應用啟動且沒有URL參數但有歷史記錄時顯示
 */
const HistoryPromptDialog: React.FC<HistoryPromptDialogProps> = ({
  isOpen,
  onStayInEmptyView,
  onBrowseHistory
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onStayInEmptyView}></div>
      <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full z-10 overflow-hidden">
        <div className="bg-indigo-50 p-4 border-b border-indigo-100">
          <div className="flex items-center">
            <History className="h-6 w-6 text-indigo-500 mr-3 flex-shrink-0" />
            <h3 className="text-lg font-medium text-indigo-800">Previous API URLs Found</h3>
          </div>
        </div>
        
        <div className="p-5">
          <p className="text-gray-600 mb-4">
            You have previously visited API URLs.
          </p>
          
          <div className="mt-5 flex justify-end gap-3">
            <button
              onClick={onBrowseHistory}
              className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-colors text-sm"
            >
              Browse History
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HistoryPromptDialog