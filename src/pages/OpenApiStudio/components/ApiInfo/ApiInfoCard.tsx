// src/pages/OpenApiStudio/components/ApiInfoCard.tsx
import { ExternalLink, Info, Mail, Globe, FileText, Calendar, Book, Twitter } from 'lucide-react'
import { useState } from 'react'
import { cn } from 'openapi-utils'

interface ApiInfoCardProps {
  info: {
    title: string
    version: string
    description?: string
    termsOfService?: string
    contact?: {
      name?: string
      url?: string
      email?: string
      'x-twitter'?: string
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
  showModal: boolean
  onClose: () => void
}

/**
 * API 資訊卡元件
 * 展示 OpenAPI 文件中的 info 部分，包含標誌、描述等資訊
 */
const ApiInfoCard: React.FC<ApiInfoCardProps> = ({ info, showModal, onClose }) => {
  const [imageError, setImageError] = useState(false)
  
  // 處理圖片載入錯誤
  const handleImageError = () => {
    setImageError(true)
  }
  
  // 格式化 URL，確保完整性
  const formatUrl = (url?: string) => {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url
    }
    return `https://${url}`
  }
  
  // 獲取標誌 URL
  const getLogoUrl = () => {
    if (!info['x-logo']?.url || imageError) {
      return null
    }
    return info['x-logo'].url
  }
  
  // 標誌背景顏色（如果有設定）
  const logoBackground = info['x-logo']?.backgroundColor || '#ffffff'
  

  // 社交媒體圖標
  const socialIcons: Record<string, React.ReactNode> = {
    'x-twitter': <Twitter className="h-4 w-4 text-blue-400" />,
    'x-github': <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>,
    'x-linkedin': <svg className="h-4 w-4 text-blue-700" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>,
  }
  
  // 渲染社交媒體資訊
  const renderSocialLinks = () => {
    if (!info.contact) return null
    
    const socialLinks: React.ReactNode[] = []
    
    // 遍歷所有 'x-' 開頭的擴展字段
    Object.entries(info.contact).forEach(([key, value]) => {
      if (key.startsWith('x-') && socialIcons[key]) {
        socialLinks.push(
          <a 
            key={key} 
            href={formatUrl(value)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-2 py-1 bg-gray-100 rounded-md text-xs text-gray-700 hover:bg-gray-200 transition-colors mr-2 mb-2"
          >
            {socialIcons[key]}
            <span className="ml-1">{value}</span>
          </a>
        )
      }
    })
    
    return socialLinks.length > 0 ? (
      <div className="mt-4">
        <h4 className="text-xs font-medium text-gray-500 mb-2">Social</h4>
        <div className="flex flex-wrap">
          {socialLinks}
        </div>
      </div>
    ) : null
  }
  
  if (!showModal) return null
  
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* 背景遮罩 */}
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        ></div>
        
        {/* 模態視窗內容 */}
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl overflow-hidden z-10">
          {/* 頂部標題區域 */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <div className="flex items-center">
              <Info className="h-5 w-5 text-gray-600 mr-2" />
              <h2 className="text-lg font-medium text-gray-900">API Documentation</h2>
            </div>
            
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 transition-colors"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          
          {/* API 資訊內容 */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* 左側標誌區 */}
              <div className="flex-shrink-0 flex flex-col items-center">
                {getLogoUrl() ? (
                  <div 
                    className="w-32 h-32 rounded-md overflow-hidden flex items-center justify-center mb-3"
                    style={{ backgroundColor: logoBackground }}
                  >
                    <img 
                      src={getLogoUrl() || ''} 
                      alt={info['x-logo']?.altText || `${info.title} logo`}
                      className="max-w-full max-h-full object-contain"
                      onError={handleImageError}
                    />
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-md bg-gray-100 flex items-center justify-center mb-3">
                    <Book className="h-12 w-12 text-gray-400" />
                  </div>
                )}
                
                <div className="text-center">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-medium bg-indigo-100 text-indigo-800">
                    v{info.version}
                  </span>
                </div>
              </div>
              
              {/* 右側詳細資訊 */}
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">{info.title}</h3>
                
                {/* 描述 */}
                {info.description && (
                  <div className="mt-3 text-sm text-gray-600">
                    {info.description}
                  </div>
                )}
                
                {/* 聯絡資訊 */}
                {info.contact && (
                  <div className="mt-4">
                    <h4 className="text-xs font-medium text-gray-500 mb-2">Contact</h4>
                    <div className="space-y-1">
                      {info.contact.name && (
                        <div className="flex items-center text-sm">
                          <span className="text-gray-600 mr-2">{info.contact.name}</span>
                        </div>
                      )}
                      
                      {info.contact.email && (
                        <div className="flex items-center text-sm">
                          <Mail className="h-4 w-4 text-gray-500 mr-1.5" />
                          <a 
                            href={`mailto:${info.contact.email}`}
                            className="text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {info.contact.email}
                          </a>
                        </div>
                      )}
                      
                      {info.contact.url && (
                        <div className="flex items-center text-sm">
                          <Globe className="h-4 w-4 text-gray-500 mr-1.5" />
                          <a 
                            href={formatUrl(info.contact.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 hover:underline"
                          >
                            {info.contact.url}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* 社交媒體連結 */}
                {renderSocialLinks()}
                
                {/* 服務條款 */}
                {info.termsOfService && (
                  <div className="mt-4">
                    <h4 className="text-xs font-medium text-gray-500 mb-2">Terms of Service</h4>
                    <div className="flex items-center text-sm">
                      <FileText className="h-4 w-4 text-gray-500 mr-1.5" />
                      <a 
                        href={formatUrl(info.termsOfService)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        View Terms of Service
                      </a>
                    </div>
                  </div>
                )}
                
                {/* 授權資訊 */}
                {info.license && (
                  <div className="mt-4">
                    <h4 className="text-xs font-medium text-gray-500 mb-2">License</h4>
                    <div className="flex items-start">
                      <div className="mr-1.5 mt-0.5">
                        <svg className="h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm">{info.license.name}</div>
                        {info.license.url && (
                          <a 
                            href={formatUrl(info.license.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 hover:underline text-xs flex items-center"
                          >
                            View License <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* 其他可能存在的擴展屬性 */}
                {info['x-apiClientRegistration']?.url && (
                  <div className="mt-4">
                    <h4 className="text-xs font-medium text-gray-500 mb-2">API Registration</h4>
                    <a 
                      href={formatUrl(info['x-apiClientRegistration'].url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1.5 bg-indigo-600 text-white rounded-md text-sm hover:bg-indigo-700 transition-colors"
                    >
                      Register as API Client <ExternalLink className="h-3.5 w-3.5 ml-1.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
            
            {/* 底部額外資訊 */}
            {info['x-apisguru-categories'] && info['x-apisguru-categories'].length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="text-xs font-medium text-gray-500 mb-2">Categories</h4>
                <div className="flex flex-wrap gap-2">
                  {info['x-apisguru-categories'].map((category: string) => (
                    <span 
                      key={category}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApiInfoCard