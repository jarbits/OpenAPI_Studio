// Path: src/pages/OpenApiStudio/utils/openApiProcessor.ts
import { OpenAPIData } from '../types'

/**
 * 提取 OpenAPI 文檔中的標籤信息
 * 排除 "parameters" 標籤
 * @param data OpenAPI 數據對象
 * @returns 標籤數組
 */
export const extractTags = (data: OpenAPIData) => {
  // 創建標籤集合
  const tagSet = new Set<string>()

  // 首先添加 "all" 標籤 - 用於顯示所有端點
  tagSet.add('all')

  // 如果 OpenAPI 數據中已定義標籤，添加這些標籤，但排除 "parameters"
  if (data.tags && data.tags.length > 0) {
    data.tags.forEach(tag => {
      // 排除 "parameters" 標籤
      if (tag.name.toLowerCase() !== 'parameters') {
        tagSet.add(tag.name)
      }
    })
  }

  // 從所有路徑和操作中收集標籤
  if (data.paths) {
    Object.entries(data.paths).forEach(([path, methods]) => {
      if (!methods) return

      Object.entries(methods).forEach(([method, operation]) => {
        if (!operation) return

        // 跳過非操作屬性，如 parameters, servers 等
        if (method === 'parameters' || method === 'servers' || method === '$ref') {
          return
        }

        // 將標準 OpenAPI 操作屬性視為操作對象
        const op = operation as any

        if (op.tags && Array.isArray(op.tags) && op.tags.length > 0) {
          // 添加操作中定義的所有標籤，但排除 "parameters"
          op.tags.forEach((tag: string) => {
            if (tag.toLowerCase() !== 'parameters') {
              tagSet.add(tag)
            }
          })
        } else {
          // 如果操作沒有標籤，可以嘗試根據路徑推斷一個合理的標籤
          const pathParts = path.split('/').filter(Boolean)
          if (pathParts.length > 0) {
            // 使用路徑的第一部分作為標籤 (常見模式)
            const inferredTag = pathParts[0]
            if (inferredTag && inferredTag.toLowerCase() !== 'parameters') {
              tagSet.add(inferredTag)
            } else {
              // 如果無法推斷標籤或標籤是 "parameters"，使用 "default"
              tagSet.add('default')
            }
          } else {
            // 如果無法推斷標籤，使用 "default"
            tagSet.add('default')
          }
        }
      })
    })
  }

  // 構建標籤數組
  const allTags = Array.from(tagSet).map(tag => ({
    name: tag,
    description: tag === 'all' ? 'Show all API endpoints' : ''
  }))

  // 按名稱排序標籤，但確保 "all" 始終在第一位
  return allTags.sort((a, b) => {
    if (a.name === 'all') return -1
    if (b.name === 'all') return 1
    return a.name.localeCompare(b.name)
  })
}

/**
 * 處理 OpenAPI 數據
 * 標準化 OpenAPI 2.0 和 OpenAPI 3.0 數據格式
 * @param data 原始 OpenAPI 數據
 * @returns 處理後的 OpenAPI 數據
 */
export const processOpenAPIData = (data: OpenAPIData): OpenAPIData => {
  // 如果沒有 paths，返回錯誤
  if (!data.paths || Object.keys(data.paths).length === 0) {
    throw new Error('No API paths were found in the OpenAPI documentation.')
  }

  // 處理 OpenAPI 2.0 格式 (definitions -> components/schemas)
  let processedData = { ...data }

  // 如果是 OpenAPI 2.0（有 swagger 屬性而不是 openapi）
  if (data.swagger && !data.openapi) {
    console.log('Processing OpenAPI 2.0 format')

    // 將 definitions 移動到 components/schemas
    if (data.definitions && Object.keys(data.definitions).length > 0) {
      processedData = {
        ...processedData,
        components: {
          ...processedData.components,
          schemas: {
            ...(processedData.components?.schemas || {}),
            ...data.definitions
          }
        }
      }
    }

    // 處理 basePath 和 host
    if (data.host || data.basePath) {
      const baseUrl = `${data.schemes?.[0] || 'https'}://${data.host || 'api.example.com'}${data.basePath || ''}`

      // 添加一個 server 對象
      processedData.servers = [{ url: baseUrl, description: 'API server' }]
    }
  }

  // 提取或創建標籤
  const extractedTags = extractTags(processedData)
  processedData = {
    ...processedData,
    tags: extractedTags
  }

  return processedData
}

/**
 * 獲取指定端點的完整數據，包括路徑級別的參數
 * @param swaggerData OpenAPI 數據
 * @param path API 路徑
 * @param method HTTP 方法
 * @returns 完整的端點數據
 */
export const getEndpointData = (swaggerData: OpenAPIData | null, path: string, method: string) => {
  if (!swaggerData || !swaggerData.paths) {
    return null
  }

  const pathItem = swaggerData.paths[path]
  if (!pathItem) {
    return null
  }

  const endpointData = pathItem[method]
  if (!endpointData) {
    return null
  }

  // 整合 schemas (包括 OpenAPI 2.0 的 definitions)
  const schemas = {
    ...(swaggerData.components?.schemas || {}),
    ...(swaggerData.components?.parameters || {}), // 添加參數定義
    ...(swaggerData.definitions || {}) // OpenAPI 2.0 格式
  }

  return {
    path,
    method,
    ...endpointData,
    // 添加路徑項信息，包含路徑級別參數
    pathItem,
    schemas
  }
}

/**
 * 處理 API 路徑，將端點分組到標籤
 * 排除 "parameters" 標籤，確保它不會顯示在端點列表中
 * @param swaggerData OpenAPI 數據
 * @returns 按標籤分類的端點
 */
export const processPaths = (swaggerData: OpenAPIData | null) => {
  const paths = swaggerData?.paths || {}
  const result: Record<string, Array<{ path: string; method: string; operation: any }>> = {}

  // 提取所有 tags
  const tags = swaggerData?.tags || []

  // 初始化所有標籤分類，但排除 "parameters" 標籤
  tags.forEach(tag => {
    // 排除 "parameters" 標籤，不要將其添加到端點分類中
    if (tag.name.toLowerCase() !== 'parameters') {
      result[tag.name] = []
    }
  })

  // 確保 "all" 分類總是存在
  if (!result['all']) {
    result['all'] = []
  }

  // 所有端點列表 - 用於 "all" 分類
  const allEndpoints: Array<{ path: string; method: string; operation: any }> = []

  // 分類端點
  Object.entries(paths).forEach(([path, methods]) => {
    if (!methods) return

    Object.entries(methods).forEach(([method, operation]) => {
      if (!operation) return

      // 處理 OpenAPI 2.0 格式的 API 操作
      const enhancedOperation = {
        ...operation,
        // 添加標準屬性，以便於後續處理
        deprecated: operation.deprecated === true
      }

      // 創建端點對象
      const endpoint = {
        path,
        method,
        operation: enhancedOperation
      }

      // 添加到所有端點列表
      allEndpoints.push(endpoint)

      // 如果操作有標籤，使用這些標籤
      const operationTags = operation.tags && operation.tags.length > 0 ? operation.tags : [] // 沒有標籤暫時不分配

      // 如果沒有指定標籤，嘗試從路徑推斷
      if (operationTags.length === 0) {
        const pathParts = path.split('/').filter(Boolean)
        if (pathParts.length > 0) {
          // 使用路徑的第一部分作為標籤
          const inferredTag = pathParts[0]
          if (inferredTag && result[inferredTag]) {
            operationTags.push(inferredTag)
          } else if (result['default']) {
            // 如果無法推斷或推斷的標籤不存在，使用 default
            operationTags.push('default')
          }
        } else if (result['default']) {
          // 空路徑使用 default
          operationTags.push('default')
        }
      }

      // 分配端點到相應的標籤類別，同時過濾掉 "parameters" 標籤
      operationTags.forEach(tag => {
        // 檢查標籤是否是 "parameters"，如果是則跳過
        if (tag.toLowerCase() !== 'parameters' && result[tag]) {
          result[tag].push(endpoint)
        }
      })
    })
  })

  // 將所有端點添加到 "all" 分類
  if (result['all']) {
    result['all'] = allEndpoints
  }

  return result
}
