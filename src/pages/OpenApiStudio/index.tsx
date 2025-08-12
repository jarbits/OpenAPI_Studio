// src/pages/OpenApiStudio/index.tsx
import { HistoryPromptDialog, UrlConflictDialog, UrlHistoryModal } from 'openapi-components'
import {
  useFileOperations,
  useHistoryPrompt,
  useOpenAPI,
  useQueryParams,
  useUiStyle,
  useUrlConflict,
  useOpenApiStudioInteractions
} from 'openapi-hooks'
import { 
  renderClassicContent, 
  renderClassicUI, 
  renderModernContent, 
  renderModernUI 
} from 'openapi-utils'
import React, { useEffect, useState } from 'react'
import './OpenApiStudio.css'

/**
 * OpenAPI Documentation Browser Component
 * Provides modern design integrated with SHINÉDY brand elements while retaining classic UI option
 * Supports loading API files directly via URL query parameter ?api=...
 * Improves UI layout and simplifies navigation structure
 */
const OpenApiStudio: React.FC = () => {
  // UI style management hook
  const { uiStyle, toggleUiStyle, isModern } = useUiStyle()

  // URL query parameters hook
  const { apiUrl, updateQueryParam } = useQueryParams()

  // URL conflict management hook
  const { urlConflict, checkUrlConflict, closeUrlConflict } = useUrlConflict()

  // OpenAPI data management hook
  const {
    swaggerData,
    isLoading,
    error,
    selectedTag,
    selectedEndpoint,
    currentSource,
    activeServerUrl,
    availableTags,
    selectedEndpoints,
    selectedEndpointDetails,
    schemas,
    fetchOpenAPIData,
    fetchOpenAPIFromUrl,
    processOpenAPIFile,
    processManualJson,
    handleTagChange,
    handleEndpointSelect,
    handleServerChange,
    updateEndpointDetails
  } = useOpenAPI()

  // File operations hook
  const {
    showJsonInput,
    showUrlInput,
    jsonInputValue,
    fileInputRef,
    toggleJsonInput,
    toggleUrlInput,
    handleJsonInputChange,
    handleFileUpload
  } = useFileOperations()

  // History prompt hook
  const {
    showHistoryPrompt,
    urlHistoryOpen,
    setUrlHistoryOpen,
    checkForHistory,
    handleHistoryPromptAction
  } = useHistoryPrompt()

  // Main tab state, now including apiInfo option
  const [activeMainTab, setActiveMainTab] = useState<
    'endpoints' | 'components' | 'jsonEditor' | 'apiInfo'
  >('endpoints')

  // Track if URL parameter has been processed
  const [initialApiUrlProcessed, setInitialApiUrlProcessed] = useState(false)

  // Track default URL
  const [defaultUrl, setDefaultUrl] = useState<string | null>(null)

  // User interaction handlers hook
  const {
    handleUrlSelect,
    handleUrlSubmit,
    handleFileUploadSimple,
    triggerFileUpload,
    handleJsonSubmit,
    handleRetry,
    handleUseApiUrl,
    handleUseDefaultUrl
  } = useOpenApiStudioInteractions({
    apiUrl,
    isLoading,
    swaggerData,
    error,
    availableTags,
    selectedEndpoints,
    selectedEndpointDetails,
    schemas,
    selectedTag,
    selectedEndpoint,
    currentSource,
    activeMainTab,
    jsonInputValue,
    toggleJsonInput,
    toggleUrlInput,
    fileInputRef,
    fetchOpenAPIFromUrl,
    processOpenAPIFile,
    processManualJson,
    handleTagChange,
    handleEndpointSelect,
    updateQueryParam,
    setInitialApiUrlProcessed,
    closeUrlConflict,
    handleFileUpload
  })

  // Initialize by loading default URL and processing API URL once
  useEffect(() => {
    // Only run once on mount, handling all URL logic
    if (!initialApiUrlProcessed && !isLoading) {
      // Synchronously check URL parameter and default URL
      const savedDefaultUrl = localStorage.getItem('openapi_studio_default_url')
      console.log('Initializing URL logic check:', { apiUrl, savedDefaultUrl })

      // Check for URL conflict
      if (apiUrl && savedDefaultUrl && apiUrl !== savedDefaultUrl) {
        console.log('URL conflict: URL parameter and default URL differ, showing conflict dialog')

        // Show URL conflict dialog without setting initialization flag
        checkUrlConflict(apiUrl)

        // Save default URL for later use
        setDefaultUrl(savedDefaultUrl)

        return
      }

      // Avoid duplicate processing
      setInitialApiUrlProcessed(true)

      // Standard URL logic (no conflict)
      if (apiUrl) {
        console.log(`Loading API from URL parameter: ${apiUrl}`)

        // Check if API URL matches default URL
        const isApiUrlDefault = apiUrl === savedDefaultUrl
        console.log(`URL parameter ${isApiUrlDefault ? 'is' : 'is not'} default URL`)

        // Load API URL, marking as default if matching default URL
        fetchOpenAPIFromUrl(apiUrl, isApiUrlDefault)

        // Still save default URL for later use
        if (savedDefaultUrl) {
          setDefaultUrl(savedDefaultUrl)
        }
      } else if (savedDefaultUrl) {
        console.log(`Loading default URL: ${savedDefaultUrl}`)
        setDefaultUrl(savedDefaultUrl)
        fetchOpenAPIFromUrl(savedDefaultUrl, true)
        // Don't update query parameters, default URL shouldn't appear in query
      } else {
        console.log('No URL parameter or default URL, checking for history')

        // Use hook method to check history
        const hasHistory = checkForHistory()
        if (!hasHistory) {
          console.log('No URL history found, showing empty state')
        }
      }
    }
  }, [
    apiUrl,
    initialApiUrlProcessed,
    isLoading,
    fetchOpenAPIFromUrl,
    checkUrlConflict,
    checkForHistory
  ])

  // Prepare content for rendering
  const classicContentElement = renderClassicContent({
    isLoading,
    error,
    swaggerData,
    selectedTag,
    selectedEndpoint,
    availableTags,
    selectedEndpoints,
    selectedEndpointDetails,
    schemas,
    handleTagChange,
    handleEndpointSelect,
    toggleUrlInput,
    toggleJsonInput,
    triggerFileUpload
  })

  const modernContentElement = renderModernContent({
    isLoading,
    error,
    swaggerData,
    selectedTag,
    selectedEndpoint,
    availableTags,
    selectedEndpoints,
    selectedEndpointDetails,
    schemas,
    handleTagChange,
    handleEndpointSelect,
    activeMainTab,
    handleRetry,
    toggleUrlInput,
    toggleJsonInput,
    triggerFileUpload,
    activeServerUrl,
    onServerChange: handleServerChange,
    apiUrl
  })

  return (
    <>
      {isModern ? 
        renderModernUI({
          currentSource,
          isLoading,
          handleRetry,
          handleFileUploadSimple,
          showJsonInput,
          showUrlInput,
          toggleJsonInput,
          toggleUrlInput,
          uiStyle,
          toggleUiStyle,
          activeMainTab,
          setActiveMainTab,
          selectedEndpointDetails,
          updateEndpointDetails,
          swaggerData,
          activeServerUrl,
          onServerChange: handleServerChange,
          apiUrl,
          availableTags,
          selectedTag,
          onTagChange: handleTagChange,
          selectedEndpoint,
          selectedEndpoints,
          onEndpointSelect: handleEndpointSelect,
          onUrlSelect: handleUrlSelect,
          modernContent: modernContentElement,
          jsonInputValue,
          handleJsonSubmit,
          handleJsonInputChange,
          handleUrlSubmit
        }) 
        : 
        renderClassicUI({
          currentSource,
          isLoading,
          handleRetry,
          handleFileUploadSimple,
          uiStyle,
          toggleUiStyle,
          classicContent: classicContentElement,
          showJsonInput,
          jsonInputValue,
          toggleJsonInput,
          handleJsonSubmit,
          handleJsonInputChange,
          showUrlInput,
          apiUrl,
          handleUrlSubmit
        })
      }

      {/* Hidden file input - shared between UI styles */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUploadSimple}
        accept=".json"
        className="hidden"
      />

      {/* URL conflict dialog */}
      <UrlConflictDialog
        isOpen={urlConflict.isOpen}
        apiUrl={urlConflict.apiUrl}
        defaultUrl={urlConflict.defaultUrl}
        onUseApiUrl={() => handleUseApiUrl(urlConflict.apiUrl)}
        onUseDefaultUrl={() => handleUseDefaultUrl(urlConflict.defaultUrl)}
        onClose={closeUrlConflict}
      />

      {/* History prompt dialog */}
      <HistoryPromptDialog
        isOpen={showHistoryPrompt}
        onStayInEmptyView={() => handleHistoryPromptAction(false)}
        onBrowseHistory={() => handleHistoryPromptAction(true)}
      />

      {/* URL history modal */}
      <UrlHistoryModal
        isOpen={urlHistoryOpen}
        onClose={() => setUrlHistoryOpen(false)}
        onUrlSelect={handleUrlSelect}
        onAddNewUrl={toggleUrlInput}
      />
    </>
  )
}

export default OpenApiStudio