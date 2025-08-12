// Path: src/pages/OpenApiStudio/hooks/useOpenAPI.ts - 新增更新端點詳情方法

import { getDefaultOpenAPIUrl, hasDefaultUrl, saveOpenAPIUrl } from 'openapi-config'
import {
  getEndpointData,
  processOpenAPIData,
  processPaths,
  safeAddUrlToHistory
} from 'openapi-utils'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { OpenAPIData } from '../types'

/**
 * OpenAPI 數據管理 Hook
 * 提供 OpenAPI 數據加載和處理功能，並管理伺服器 URL
 */
export function useOpenAPI() {
  // 狀態管理
  const [swaggerData, setOpenAPIData] = useState<OpenAPIData | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [selectedEndpoint, setSelectedEndpoint] = useState<{ path: string; method: string } | null>(
    null
  )
  const [currentSource, setCurrentSource] = useState<string | null>(null)
  const [hasDefaultOpenAPIUrl, setHasDefaultOpenAPIUrl] = useState<boolean>(hasDefaultUrl())

  // 管理當前選擇的伺服器 URL
  const [activeServerUrl, setActiveServerUrl] = useState<string>('')

  // 初始化時檢查默認 URL
  useEffect(() => {
    const defaultUrl = getDefaultOpenAPIUrl()
    if (defaultUrl) {
      fetchOpenAPIData(defaultUrl)
    }
  }, []) // 僅在組件掛載時執行一次

  // 當 swaggerData 變更時，重置伺服器 URL
  useEffect(() => {
    if (swaggerData && swaggerData.servers && swaggerData.servers.length > 0) {
      // 設置為第一個伺服器的 URL
      setActiveServerUrl(swaggerData.servers[0].url)
    } else {
      // 如果沒有伺服器定義，重置為空字串
      setActiveServerUrl('')
    }
  }, [swaggerData])

  // 從 URL 加載 OpenAPI JSON
  const fetchOpenAPIData = useCallback(async (url: string = '') => {
    // 如果沒有提供 URL，嘗試使用默認 URL
    if (!url) {
      url = getDefaultOpenAPIUrl()
      // 如果仍然沒有 URL，返回錯誤
      if (!url) {
        setError('No OpenAPI URL provided and no default URL found')
        return
      }
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }

      const data = await response.json()
      const processedData = processOpenAPIData(data)

      setOpenAPIData(processedData)

      // 自動選擇第一個標籤（如果有）
      if (processedData.tags && processedData.tags.length > 0) {
        setSelectedTag(processedData.tags[0].name)
      }

      // 設置來源為 API
      setCurrentSource(`API: ${url}`)

      // 重置選擇的端點
      setSelectedEndpoint(null)

      // 重置伺服器 URL（在 useEffect 中處理）
    } catch (err) {
      console.error('Error fetching OpenAPI data:', err)
      setError(err instanceof Error ? err.message : '加載 OpenAPI 數據時出錯')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 從 URL 獲取 OpenAPI JSON 並可選擇保存
  const fetchOpenAPIFromUrl = useCallback(async (url: string, saveAsDefault: boolean = false) => {
    setIsLoading(true)
    setError(null)

    try {
      console.log(`正在從 URL 加載 OpenAPI 數據: ${url}${saveAsDefault ? ' (將保存為預設)' : ''}`)
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`)
      }

      const data = await response.json()
      const processedData = processOpenAPIData(data)

      setOpenAPIData(processedData)

      // 自動選擇第一個標籤（如果有）
      if (processedData.tags && processedData.tags.length > 0) {
        setSelectedTag(processedData.tags[0].name)
      }

      // 設置來源為 URL
      setCurrentSource(`URL: ${url}`)

      // 重置選擇的端點
      setSelectedEndpoint(null)

      // 如果用戶選擇保存，將 URL 保存為默認值
      if (saveAsDefault) {
        console.log(`將 URL 保存為預設值: ${url}`)
        saveOpenAPIUrl(url)
        setHasDefaultOpenAPIUrl(true)
      }

      // 將 URL 添加到歷史記錄，使用導入的工具函數
      safeAddUrlToHistory(url, saveAsDefault)
    } catch (err) {
      console.error('Error fetching OpenAPI data from URL:', err)
      setError(err instanceof Error ? err.message : 'Failed to load OpenAPI data from URL')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 處理上傳的 JSON 文件
  const processOpenAPIFile = useCallback((fileContent: string, fileName: string) => {
    try {
      const data = JSON.parse(fileContent)
      const processedData = processOpenAPIData(data)

      setOpenAPIData(processedData)

      // 自動選擇第一個標籤（如果有）
      if (processedData.tags && processedData.tags.length > 0) {
        setSelectedTag(processedData.tags[0].name)
      }

      setCurrentSource(`Uploaded: ${fileName}`)

      // 重置選擇的端點
      setSelectedEndpoint(null)

      setError(null)
    } catch (err) {
      console.error('Error processing uploaded file:', err)
      setError(err instanceof Error ? err.message : 'Unable to parse uploaded JSON file')
    }
  }, [])

  // 處理手動輸入的 JSON
  const processManualJson = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString)
      const processedData = processOpenAPIData(data)

      setOpenAPIData(processedData)

      // 自動選擇第一個標籤（如果有）
      if (processedData.tags && processedData.tags.length > 0) {
        setSelectedTag(processedData.tags[0].name)
      }

      setCurrentSource('Paste')

      // 重置選擇的端點
      setSelectedEndpoint(null)

      setError(null)
      return true
    } catch (err) {
      console.error('Error processing manual JSON:', err)
      setError(
        err instanceof Error ? err.message : 'JSON format is incorrect, please check and try again'
      )
      return false
    }
  }, [])

  // 處理標籤選擇變更
  const handleTagChange = useCallback((tag: string) => {
    setSelectedTag(tag)
    setSelectedEndpoint(null)
  }, [])

  // 處理端點選擇
  const handleEndpointSelect = useCallback((path: string, method: string) => {
    setSelectedEndpoint({ path, method })
  }, [])

  // 處理伺服器選擇變更
  const handleServerChange = useCallback((serverUrl: string) => {
    setActiveServerUrl(serverUrl)
  }, [])

  // 新增：更新端點詳情的方法
  const updateEndpointDetails = useCallback(
    (updatedData: any) => {
      if (!swaggerData || !selectedEndpoint) return false

      try {
        // 創建 swaggerData 的深拷貝以進行修改
        const updatedSwaggerData = JSON.parse(JSON.stringify(swaggerData))

        // 確保路徑和方法存在
        const { path, method } = selectedEndpoint
        if (!updatedSwaggerData.paths[path] || !updatedSwaggerData.paths[path][method]) {
          console.error('路徑或方法在 API 文檔中不存在')
          return false
        }

        // 更新端點數據
        Object.keys(updatedData).forEach(key => {
          // 如果是特殊處理的字段，如 schemas，則不直接複製
          if (key === 'schemas') return

          // 更新端點的對應字段
          updatedSwaggerData.paths[path][method][key] = updatedData[key]
        })

        // 處理 schemas 部分（如果有）
        if (updatedData.schemas && Object.keys(updatedData.schemas).length > 0) {
          // 確保 components/schemas 存在
          if (!updatedSwaggerData.components) updatedSwaggerData.components = {}
          if (!updatedSwaggerData.components.schemas) updatedSwaggerData.components.schemas = {}

          // 複製新的 schemas
          Object.entries(updatedData.schemas).forEach(([schemaName, schema]) => {
            updatedSwaggerData.components.schemas[schemaName] = schema
          })
        }

        // 處理後更新 swaggerData
        const processedData = processOpenAPIData(updatedSwaggerData)
        setOpenAPIData(processedData)

        // 保持當前選中的端點和標籤
        return true
      } catch (error) {
        console.error('更新端點數據時出錯:', error)
        return false
      }
    },
    [swaggerData, selectedEndpoint]
  )

  // 獲取所有標籤
  const availableTags = swaggerData?.tags || []

  // 獲取分類後的端點列表
  const categorizedEndpoints = swaggerData ? processPaths(swaggerData) : {}

  // 獲取當前選擇的端點列表
  const selectedEndpoints = selectedTag ? categorizedEndpoints[selectedTag] || [] : []

  // 獲取當前選擇的端點詳情
  const selectedEndpointDetails = selectedEndpoint
    ? getEndpointData(swaggerData, selectedEndpoint.path, selectedEndpoint.method)
    : null

  // 獲取所有可用的 schemas (包括 OpenAPI 2.0 的 definitions)
  const schemas = useMemo(() => {
    if (!swaggerData) return {}

    return {
      ...(swaggerData.components?.schemas || {}),
      ...(swaggerData.definitions || {})
    }
  }, [swaggerData])

  return {
    // 狀態
    swaggerData,
    isLoading,
    error,
    selectedTag,
    selectedEndpoint,
    currentSource,
    hasDefaultOpenAPIUrl,
    activeServerUrl,

    // 資料來源
    availableTags,
    selectedEndpoints,
    selectedEndpointDetails,
    schemas,

    // 方法
    fetchOpenAPIData,
    fetchOpenAPIFromUrl,
    processOpenAPIFile,
    processManualJson,
    handleTagChange,
    handleEndpointSelect,
    handleServerChange,
    updateEndpointDetails, // 新增：更新端點詳情的方法

    // 操作
    setError
  }
}
