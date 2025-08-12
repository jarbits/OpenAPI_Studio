// src/pages/OpenApiStudio/hooks/useOpenApiStudioInteractions.ts
import { useCallback } from 'react'
import { isDefaultUrl, safeAddUrlToHistory } from 'openapi-utils'
import { getDefaultOpenAPIUrl } from 'openapi-config'

/**
 * Hook to manage all user interactions in the OpenApiStudio component
 * Extracts all the handlers from the main component to reduce its size
 */
export function useOpenApiStudioInteractions({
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
}) {
  // Handle URL selection from history
  const handleUrlSelect = useCallback((url: string) => {
    console.log(`Selected URL from history: ${url}`)

    // Check if the URL is default
    const urlIsDefault = isDefaultUrl(url)
    console.log(`Selected URL ${urlIsDefault ? 'is' : 'is not'} default URL`)

    // Cancel current loading operation if any
    if (isLoading) {
      console.log('Canceling current load operation to load newly selected URL')
    }

    // Set loading flag to prevent duplicate loading
    setInitialApiUrlProcessed(true)

    // Update URL parameter based on selection
    if (apiUrl) {
      if (urlIsDefault) {
        // Remove URL parameter only when selecting default URL
        console.log('Selected default URL, removing URL parameter')
        updateQueryParam('api', null)
      } else {
        // Otherwise update URL parameter to new selection
        console.log('Selected non-default URL, updating URL parameter')
        updateQueryParam('api', url)
      }
    } else if (!urlIsDefault) {
      // If no URL parameter and selection is not default, add URL parameter
      console.log('No URL parameter, adding newly selected non-default URL as parameter')
      updateQueryParam('api', url)
    }

    // Load selected URL
    fetchOpenAPIFromUrl(url, urlIsDefault)
  }, [apiUrl, isLoading, fetchOpenAPIFromUrl, updateQueryParam, setInitialApiUrlProcessed])

  // Handle URL input submission
  const handleUrlSubmit = useCallback((url: string, saveAsDefault: boolean) => {
    setInitialApiUrlProcessed(true)

    // Handle URL parameters based on save preference
    if (saveAsDefault) {
      if (apiUrl) {
        console.log('Saving as default URL, removing URL parameter')
        updateQueryParam('api', null)
      }
    } else if (apiUrl !== url) {
      // Update URL parameter
      console.log('Updating URL parameter to newly entered URL')
      updateQueryParam('api', url)
    }

    fetchOpenAPIFromUrl(url, saveAsDefault)
    toggleUrlInput()
  }, [apiUrl, fetchOpenAPIFromUrl, toggleUrlInput, updateQueryParam, setInitialApiUrlProcessed])

  // Handle file upload
  const handleFileUploadSimple = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileUpload(e, (content, fileName) => {
      // Remove URL parameter when uploading file
      if (apiUrl) {
        console.log('Uploading file, removing URL parameter')
        updateQueryParam('api', null)
      }

      setInitialApiUrlProcessed(true)
      processOpenAPIFile(content, fileName)
    })
  }, [apiUrl, processOpenAPIFile, updateQueryParam, setInitialApiUrlProcessed, handleFileUpload])

  // Trigger file upload
  const triggerFileUpload = useCallback(() => {
    fileInputRef.current?.click()
  }, [fileInputRef])

  // Handle manual JSON input
  const handleJsonSubmit = useCallback(() => {
    if (processManualJson(jsonInputValue)) {
      // Remove URL parameter when manually entering JSON
      if (apiUrl) {
        console.log('Detected URL parameter, removing it to allow loading manual JSON')
        updateQueryParam('api', null)
      }

      setInitialApiUrlProcessed(true)
      toggleJsonInput()
    }
  }, [apiUrl, jsonInputValue, processManualJson, toggleJsonInput, updateQueryParam, setInitialApiUrlProcessed])

  // Handle retry
  const handleRetry = useCallback(() => {
    if (apiUrl) {
      setInitialApiUrlProcessed(true)
      fetchOpenAPIFromUrl(apiUrl, false)
    } else {
      // Try loading default URL
      const savedDefaultUrl = localStorage.getItem('openapi_studio_default_url')
      if (savedDefaultUrl) {
        console.log(`Retry: Loading default URL: ${savedDefaultUrl}`)
        fetchOpenAPIFromUrl(savedDefaultUrl, true)
      } else {
        // Try using environment default URL
        const fallbackUrl = getDefaultOpenAPIUrl()
        if (fallbackUrl) {
          console.log(`Retry: Loading environment variable URL: ${fallbackUrl}`)
          fetchOpenAPIFromUrl(fallbackUrl, false)
        } else {
          console.log('Retry: No URL available, resetting state')
          setInitialApiUrlProcessed(true)
        }
      }
    }
  }, [apiUrl, fetchOpenAPIFromUrl, setInitialApiUrlProcessed])

  // URL conflict handlers
  const handleUseApiUrl = useCallback((conflictApiUrl) => {
    if (!conflictApiUrl) return

    console.log(`User chose to use URL parameter: ${conflictApiUrl}`)
    setInitialApiUrlProcessed(true)
    fetchOpenAPIFromUrl(conflictApiUrl, false)
    closeUrlConflict()
  }, [fetchOpenAPIFromUrl, closeUrlConflict, setInitialApiUrlProcessed])

  const handleUseDefaultUrl = useCallback((conflictDefaultUrl) => {
    if (!conflictDefaultUrl) return

    console.log(`User chose to use default URL: ${conflictDefaultUrl}`)
    setInitialApiUrlProcessed(true)
    fetchOpenAPIFromUrl(conflictDefaultUrl, true)
    updateQueryParam('api', null)
    closeUrlConflict()
  }, [fetchOpenAPIFromUrl, updateQueryParam, closeUrlConflict, setInitialApiUrlProcessed])

  return {
    handleUrlSelect,
    handleUrlSubmit,
    handleFileUploadSimple,
    triggerFileUpload,
    handleJsonSubmit,
    handleRetry,
    handleUseApiUrl,
    handleUseDefaultUrl
  }
}