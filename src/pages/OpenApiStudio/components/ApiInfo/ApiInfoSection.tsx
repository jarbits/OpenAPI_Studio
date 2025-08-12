// src/pages/OpenApiStudio/components/ApiInfoSection.tsx
import { InfoIcon, ExternalLink, Share2, Server } from 'lucide-react'
import React, { useState } from 'react'
import ApiInfoButton from './ApiInfoButton'
import ShareApiButton from '../Tools/ShareApiButton'
import ServerSelector from '../Tools/ServerSelector'

interface ApiInfoSectionProps {
  swaggerData: any
  activeServerUrl: string
  onServerChange?: (serverUrl: string) => void
  apiUrl: string | null
  currentSource: string | null
}

/**
 * API 信息部分组件
 * 显示 API 文档的基本信息、服务器选择和分享按钮
 */
const ApiInfoSection: React.FC<ApiInfoSectionProps> = ({
  swaggerData,
  activeServerUrl,
  onServerChange,
  apiUrl,
  currentSource
}) => {
  return (
    <div className='p-3'>
      {/* API 信息卡片 */}
      {swaggerData?.info && (
        <div className="mb-4 p-3 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                {swaggerData.info['x-logo']?.url && !swaggerData.info['x-logo'].url.includes("apis.guru") && (
                  <div 
                    className="w-10 h-10 rounded overflow-hidden flex-shrink-0 flex items-center justify-center"
                    style={swaggerData.info['x-logo']?.backgroundColor 
                      ? { backgroundColor: swaggerData.info['x-logo'].backgroundColor }
                      : undefined}
                  >
                    <img 
                      src={swaggerData.info['x-logo'].url} 
                      alt={`${swaggerData.info.title} logo`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
                <h1 className="text-xl font-bold text-gray-900">{swaggerData.info.title}</h1>
              </div>
              
              {swaggerData.info.description && (
                <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                  {swaggerData.info.description}
                </p>
              )}
            </div>
            
            <div className="flex flex-wrap md:flex-nowrap gap-2 items-center">
              <div className="flex items-center bg-gray-100 px-3 py-1 rounded-md">
                <span className="text-xs text-gray-500 mr-2">Version:</span>
                <span className="text-sm font-medium">{swaggerData.info.version}</span>
              </div>

              {/* 分享按钮 */}
              <ShareApiButton apiUrl={apiUrl} currentSource={currentSource} />
              
              {/* API 信息按钮 */}
              <ApiInfoButton info={swaggerData.info} />
              
              {/* 链接到外部文档 */}
              {swaggerData.externalDocs?.url && (
                <a
                  href={swaggerData.externalDocs.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100 hover:bg-blue-100 transition-colors text-sm"
                  title={swaggerData.externalDocs.description || "External Documentation"}
                >
                  <ExternalLink className="h-4 w-4 mr-1.5" />
                  {swaggerData.externalDocs.description || "Docs"}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* 服务器选择器 */}
      {swaggerData?.servers && swaggerData.servers.length > 0 && (
        <div className="">
          <ServerSelector 
            servers={swaggerData.servers}
            onServerChange={onServerChange}
            initialServerUrl={activeServerUrl}
          />
        </div>
      )}

      {/* 其他 API 资源信息 - 如有必要可扩展 */}
      {(swaggerData?.license || swaggerData?.termsOfService) && (
        <div className="mb-4 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
            <InfoIcon className="h-4 w-4 mr-1.5" />
            Additional Information
          </h3>
          
          <div className="space-y-2">
            {swaggerData.license && (
              <div className="flex items-center text-sm">
                <span className="text-gray-500 mr-2">License:</span>
                {swaggerData.license.url ? (
                  <a 
                    href={swaggerData.license.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {swaggerData.license.name}
                  </a>
                ) : (
                  <span>{swaggerData.license.name}</span>
                )}
              </div>
            )}
            
            {swaggerData.termsOfService && (
              <div className="flex items-center text-sm">
                <span className="text-gray-500 mr-2">Terms of Service:</span>
                <a 
                  href={swaggerData.termsOfService}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  View Terms of Service
                </a>
              </div>
            )}
            
            {swaggerData.contact && (
              <div className="flex items-center text-sm">
                <span className="text-gray-500 mr-2">Contact:</span>
                {swaggerData.contact.email ? (
                  <a 
                    href={`mailto:${swaggerData.contact.email}`}
                    className="text-blue-600 hover:underline"
                  >
                    {swaggerData.contact.name || swaggerData.contact.email}
                  </a>
                ) : swaggerData.contact.url ? (
                  <a 
                    href={swaggerData.contact.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {swaggerData.contact.name || swaggerData.contact.url}
                  </a>
                ) : (
                  <span>{swaggerData.contact.name}</span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ApiInfoSection