// Path: src/pages/OpenApiStudio/layouts/StyledMainLayout.tsx
import React from 'react'
import { UiStyleToggleButton, StyledHeader } from '../components'
import { UiStyle } from 'openapi-hooks'
import { Code, Database, Edit, InfoIcon } from 'lucide-react'
import { cn } from 'openapi-utils'
import { JsonEditorView } from '../components/JsonEditor'
import ApiInfoSection from '../components/ApiInfo/ApiInfoSection'
import { FloatingEndpointButton } from '../components'

// 引入 OpenApiStudio 名稱與版本參數
import { SWAGGER_EXPLORER_NAME, SWAGGER_EXPLORER_VERSION } from '../config'

// Define tab type for better type safety
type MainTabType = 'endpoints' | 'components' | 'jsonEditor' | 'apiInfo';

// Define tab configuration interface
interface MainTabConfig {
  id: MainTabType;
  label: string;
  icon: React.ReactNode;
}

// 定義顯示懸浮端點按鈕的頁籤名稱
const SHOW_FLOATING_BUTTON_TABS: MainTabType[] = ['endpoints', 'components', 'jsonEditor'];

// 定義顯示API Info的頁籤名稱
const SHOW_API_INFO_TABS: MainTabType[] = ['apiInfo'];

interface StyledMainLayoutProps {
  currentSource: string | null
  isLoading: boolean
  onRefresh: () => void
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  showJsonInput: boolean
  showUrlInput: boolean
  onShowJsonInputToggle: () => void
  onShowUrlInputToggle: () => void
  children: React.ReactNode
  uiStyle: UiStyle
  onToggleUiStyle: () => void
  // 新增必要的props用於JsonEditorView
  activeMainTab?: MainTabType
  setActiveMainTab?: (tab: MainTabType) => void
  selectedEndpointDetails?: any
  updateEndpointDetails?: (data: any) => void
  swaggerData?: any
  // API Info 需要的属性
  activeServerUrl?: string
  onServerChange?: (serverUrl: string) => void
  apiUrl?: string | null
  // 浮动端点选择按钮需要的属性
  availableTags?: Array<{ name: string; description?: string }>
  selectedTag?: string | null
  onTagChange?: (tag: string) => void
  selectedEndpoint?: { path: string; method: string } | null
  selectedEndpoints?: Array<{ path: string; method: string; operation: any }>
  onEndpointSelect?: (path: string, method: string) => void
  onUrlSelect?: (url: string) => void // 新增：URL 選擇處理方法
}

/**
 * 美化的主佈局組件
 * 提供現代化的頁面結構和品牌元素
 */
const StyledMainLayout: React.FC<StyledMainLayoutProps> = ({
  currentSource,
  isLoading,
  onRefresh,
  onFileUpload,
  showJsonInput,
  showUrlInput,
  onShowJsonInputToggle,
  onShowUrlInputToggle,
  children,
  uiStyle,
  onToggleUiStyle,
  activeMainTab = 'endpoints',
  setActiveMainTab = () => {},
  selectedEndpointDetails = null,
  updateEndpointDetails = () => {},
  swaggerData = null,
  activeServerUrl = '',
  onServerChange = () => {},
  apiUrl = null,
  availableTags = [],
  selectedTag = null,
  onTagChange = () => {},
  selectedEndpoint = null,
  selectedEndpoints = [],
  onEndpointSelect = () => {},
  onUrlSelect = () => {} // 添加默认值
}) => {
  // Tab configuration array
  const mainTabs: MainTabConfig[] = [
    { id: 'apiInfo', label: 'API Info', icon: <InfoIcon className="h-4 w-4 mb-1" /> },
    { id: 'endpoints', label: 'Endpoints', icon: <Code className="h-4 w-4 mb-1" /> },
    { id: 'components', label: 'Components', icon: <Database className="h-4 w-4 mb-1" /> },
    { id: 'jsonEditor', label: 'Editor', icon: <Edit className="h-4 w-4 mb-1" /> }
  ];

  // 渲染主頁籤切換
  const renderMainTabs = () => {
    if (!swaggerData) return null;
    
    return (
      <div className="border-y border-gray-200 sticky top-12 z-20 bg-white">
        <nav className="flex overflow-x-auto">
          {mainTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveMainTab(tab.id)}
              className={cn(
                "pt-2 pb-1 px-4 text-xs font-medium border-b-2 flex flex-col items-center",
                activeMainTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    );
  };

  // 渲染主内容
  const renderMainContent = () => {
    // 如果是JsonEditor页面，显示JsonEditorView
    if (activeMainTab === 'jsonEditor' && selectedEndpointDetails) {
      return (
        <JsonEditorView
          endpoint={selectedEndpointDetails}
          isEndpoint={true}
          onSave={updateEndpointDetails}
        />
      );
    }
    
    // 如果是API Info页面，显示ApiInfoSection
    if (SHOW_API_INFO_TABS.includes(activeMainTab) && swaggerData) {
      return (
        <ApiInfoSection
          swaggerData={swaggerData}
          activeServerUrl={activeServerUrl}
          onServerChange={onServerChange}
          apiUrl={apiUrl}
          currentSource={currentSource}
        />
      );
    }
    
    // 否则显示传入的children
    return children;
  }

  // 检查当前标签是否应该显示浮动按钮
  const shouldShowFloatingButton = swaggerData && SHOW_FLOATING_BUTTON_TABS.includes(activeMainTab);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* 頂部導航 */}
      <StyledHeader
        isLoading={isLoading}
        showJsonInput={showJsonInput}
        showUrlInput={showUrlInput}
        currentSource={currentSource}
        onRefresh={onRefresh}
        onShowJsonInputToggle={onShowJsonInputToggle}
        onShowUrlInputToggle={onShowUrlInputToggle}
        onFileUpload={onFileUpload}
        onUrlSelect={onUrlSelect} // 传递URL选择处理方法
      />

      {/* 主要內容區域 */}
      <main className="flex-1">
        <div className="mx-auto">
          {/* 标签切换 */}
          {swaggerData && renderMainTabs()}
          
          {/* 主体内容 */}
          {renderMainContent()}
          
          {/* 浮動端點選擇按鈕 */}
          {shouldShowFloatingButton && (
            <FloatingEndpointButton
              availableTags={availableTags}
              selectedTag={selectedTag}
              onTagChange={onTagChange}
              selectedEndpoint={selectedEndpoint}
              endpoints={selectedEndpoints}
              onEndpointSelect={onEndpointSelect}
            />
          )}
        </div>
      </main>

      {/* 頁尾 */}
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-2">
              <img 
                src="https://s1.data.oneqr.app/00-shinedy/logo/ShinedyLogoT.png" 
                alt="SHINÉDY" 
                className="h-6 w-auto mr-2"
              />
              <span className="text-sm text-gray-600">
                {SWAGGER_EXPLORER_NAME} v{SWAGGER_EXPLORER_VERSION}
              </span>
            </div>
            
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6">
              <div className="flex items-center">
                <UiStyleToggleButton 
                  currentStyle={uiStyle}
                  onToggle={onToggleUiStyle}
                  variant="default"
                />
              </div>
              
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} SHINÉDY. All rights reserved.
              </p>
              
              <div className="flex gap-4">
                <a href="#" className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
                  Documentation
                </a>
                <a href="#" className="text-sm text-gray-500 hover:text-indigo-600 transition-colors">
                  Support
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default StyledMainLayout