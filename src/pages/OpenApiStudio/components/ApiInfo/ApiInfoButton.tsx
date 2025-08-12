// src/pages/OpenApiStudio/components/ApiInfoButton.tsx
import { Book, Info } from 'lucide-react'
import { useState } from 'react'
import ApiInfoCard from './ApiInfoCard'

interface ApiInfoButtonProps {
  info: {
    title: string
    version: string
    description?: string
    termsOfService?: string
    contact?: {
      name?: string
      url?: string
      email?: string
      [key: string]: any
    }
    license?: {
      name?: string
      url?: string
      [key: string]: any
    }
    'x-logo'?: {
      url?: string
      backgroundColor?: string
      altText?: string
    }
    [key: string]: any
  }
}

/**
 * API 資訊按鈕元件
 * 點擊後顯示詳細的 API 資訊對話框
 */
const ApiInfoButton: React.FC<ApiInfoButtonProps> = ({ info }) => {
  const [showInfoModal, setShowInfoModal] = useState(false)
  
  return (
    <>
      <button
        onClick={() => setShowInfoModal(true)}
        className="inline-flex items-center px-3 py-1.5 bg-white text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 text-sm transition-colors"
        title="View API Information"
      >
        <Info className="h-4 w-4 mr-1.5" />
        <span>API Info</span>
      </button>
      
      <ApiInfoCard
        info={info}
        showModal={showInfoModal}
        onClose={() => setShowInfoModal(false)}
      />
    </>
  )
}

export default ApiInfoButton