// src/pages/OpenApiStudio/utils/openApiStudioRenderer.tsx
import {
  EmptyStateLayout,
  ErrorLayout,
  LoadingLayout,
  MainLayout,
  StyledErrorLayout,
  StyledLoadingLayout,
  StyledMainLayout
} from 'openapi-layouts'
import {
  JsonInputModal,
  StyledJsonInputModal,
  StyledUrlInputModal,
  UrlInputModal
} from 'openapi-modals'
import { MainView, StyledEmptyState, StyledMainView } from 'openapi-views'
import { getDefaultOpenAPIUrl } from 'openapi-config'

// Define which tabs should show MainView component
const SHOW_MAIN_VIEW_TABS = ['endpoints', 'components']

/**
 * Render functions for OpenApiStudio component
 * Extracts the rendering logic to make the main component cleaner
 */

// Render classic UI content (without layout)
export const renderClassicContent = ({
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
}) => {
  // Loading state
  if (isLoading && !swaggerData) {
    return <LoadingLayout />
  }

  // Error state
  if (error) {
    return <ErrorLayout error={error} />
  }

  // Empty state
  if (!swaggerData) {
    return (
      <EmptyStateLayout
        onUrlInput={toggleUrlInput}
        onManualInput={toggleJsonInput}
        onFileUpload={triggerFileUpload}
      />
    )
  }

  // Main content with data
  return (
    <MainView
      swaggerData={swaggerData}
      selectedTag={selectedTag}
      selectedEndpoint={selectedEndpoint}
      availableTags={availableTags}
      selectedEndpoints={selectedEndpoints}
      selectedEndpointDetails={selectedEndpointDetails}
      schemas={schemas}
      onTagChange={handleTagChange}
      onEndpointSelect={handleEndpointSelect}
    />
  )
}

// Render modern UI content (without layout)
export const renderModernContent = ({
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
  onServerChange,
  apiUrl
}) => {
  // Loading state
  if (isLoading && !swaggerData) {
    return <StyledLoadingLayout />
  }

  // Error state
  if (error) {
    return (
      <StyledErrorLayout
        error={error}
        onRetry={handleRetry}
        onUrlInput={toggleUrlInput}
        onManualInput={toggleJsonInput}
        onFileUpload={triggerFileUpload}
      />
    )
  }

  // Empty state
  if (!swaggerData) {
    return (
      <StyledEmptyState
        onUrlInput={toggleUrlInput}
        onManualInput={toggleJsonInput}
        onFileUpload={triggerFileUpload}
      />
    )
  }

  // Show MainView component only for certain tabs
  if (SHOW_MAIN_VIEW_TABS.includes(activeMainTab)) {
    return (
      <StyledMainView
        swaggerData={swaggerData}
        selectedTag={selectedTag}
        selectedEndpoint={selectedEndpoint}
        availableTags={availableTags}
        selectedEndpoints={selectedEndpoints}
        selectedEndpointDetails={selectedEndpointDetails}
        schemas={schemas}
        onTagChange={handleTagChange}
        onEndpointSelect={handleEndpointSelect}
        onServerChange={onServerChange}
        activeServerUrl={activeServerUrl}
        apiUrl={apiUrl}
        activeMainTab={activeMainTab}
      />
    )
  }

  // Return empty content for other tabs handled by StyledMainLayout
  return null
}

// Render complete classic UI
export const renderClassicUI = ({
  currentSource,
  isLoading,
  handleRetry,
  handleFileUploadSimple,
  uiStyle,
  toggleUiStyle,
  classicContent,
  showJsonInput,
  jsonInputValue,
  toggleJsonInput,
  handleJsonSubmit,
  handleJsonInputChange,
  showUrlInput,
  apiUrl,
  handleUrlSubmit
}) => {
  return (
    <>
      <MainLayout
        currentSource={currentSource}
        isLoading={isLoading}
        onRefresh={handleRetry}
        onFileUpload={handleFileUploadSimple}
        uiStyle={uiStyle}
        onToggleUiStyle={toggleUiStyle}
      >
        {classicContent}
      </MainLayout>

      {/* Modal windows */}
      <JsonInputModal
        isOpen={showJsonInput}
        jsonValue={jsonInputValue}
        onClose={toggleJsonInput}
        onSubmit={handleJsonSubmit}
        onChange={handleJsonInputChange}
      />

      <UrlInputModal
        isOpen={showUrlInput}
        isLoading={isLoading}
        defaultUrl={apiUrl || getDefaultOpenAPIUrl()}
        onClose={toggleJsonInput}
        onSubmit={handleUrlSubmit}
      />
    </>
  )
}

// Render complete modern UI
export const renderModernUI = ({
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
  onServerChange,
  apiUrl,
  availableTags,
  selectedTag,
  onTagChange,
  selectedEndpoint,
  selectedEndpoints,
  onEndpointSelect,
  onUrlSelect,
  modernContent,
  jsonInputValue,
  handleJsonSubmit,
  handleJsonInputChange,
  handleUrlSubmit
}) => {
  return (
    <>
      <StyledMainLayout
        currentSource={currentSource}
        isLoading={isLoading}
        onRefresh={handleRetry}
        onFileUpload={handleFileUploadSimple}
        showJsonInput={showJsonInput}
        showUrlInput={showUrlInput}
        onShowJsonInputToggle={toggleJsonInput}
        onShowUrlInputToggle={toggleUrlInput}
        uiStyle={uiStyle}
        onToggleUiStyle={toggleUiStyle}
        activeMainTab={activeMainTab}
        setActiveMainTab={setActiveMainTab}
        selectedEndpointDetails={selectedEndpointDetails}
        updateEndpointDetails={updateEndpointDetails}
        swaggerData={swaggerData}
        activeServerUrl={activeServerUrl}
        onServerChange={onServerChange}
        apiUrl={apiUrl}
        availableTags={availableTags}
        selectedTag={selectedTag}
        onTagChange={onTagChange}
        selectedEndpoint={selectedEndpoint}
        selectedEndpoints={selectedEndpoints}
        onEndpointSelect={onEndpointSelect}
        onUrlSelect={onUrlSelect}
      >
        {modernContent}
      </StyledMainLayout>

      {/* Styled modal windows */}
      <StyledJsonInputModal
        isOpen={showJsonInput}
        jsonValue={jsonInputValue}
        onClose={toggleJsonInput}
        onSubmit={handleJsonSubmit}
        onChange={handleJsonInputChange}
      />

      <StyledUrlInputModal
        isOpen={showUrlInput}
        isLoading={isLoading}
        defaultUrl={apiUrl || getDefaultOpenAPIUrl()}
        onClose={toggleUrlInput}
        onSubmit={handleUrlSubmit}
      />
    </>
  )
}