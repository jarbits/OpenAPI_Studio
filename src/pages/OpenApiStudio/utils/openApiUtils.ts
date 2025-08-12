// src/pages/OpenApiStudio/utils/openApiUtils.ts
import { 
  ApiOperation, 
  ApiSchema, 
  ApiRequestBody, 
  ApiResponse, 
  ApiParameter,
  ContentTypeAndSchema,
  HttpMethod
} from '../types'

/**
 * OpenAPI 文檔處理工具函數
 * 提供各種輔助函數來解析和處理 OpenAPI/OpenAPI 規範文檔
 */

/**
 * 從引用字符串中提取模型名稱
 * 例如: "#/components/schemas/User" => "User"
 *      "#/definitions/Pet" => "Pet"
 */
export const extractRefName = (refString: string): string => {
  if (!refString) return 'Unknown'
  const parts = refString.split('/')
  return parts[parts.length - 1]
}

/**
 * 解析 schema 中的引用
 * @param schema 原始 schema 對象
 * @param schemas components/schemas 對象，包含所有模型定義
 */
export const resolveSchemaRefs = (schema: ApiSchema, schemas: Record<string, ApiSchema>): ApiSchema => {
  if (!schema) return null

  // 處理直接引用
  if (schema.$ref) {
    const refName = extractRefName(schema.$ref)
    return schemas[refName] || { type: 'unknown', description: `Reference not found: ${refName}` }
  }

  // 返回原始 schema
  return schema
}

/**
 * 獲取請求體的內容類型和 schema
 * @param requestBody 請求體對象
 * @param preferredType 優先使用的內容類型，默認為 application/json
 */
export const getRequestBodyContent = (
  requestBody: ApiRequestBody,
  preferredType = 'application/json'
): ContentTypeAndSchema | null => {
  if (!requestBody) return null
  
  // 處理 OpenAPI 3.0 格式
  if (requestBody.content) {
    // 尋找優先的內容類型
    const jsonContent = requestBody.content[preferredType]
    const firstContent = Object.entries(requestBody.content)[0]

    if (jsonContent) {
      return {
        contentType: preferredType,
        schema: jsonContent.schema,
        examples: jsonContent.examples || (jsonContent.example ? { default: { value: jsonContent.example, summary: 'Default' } } : null)
      }
    }

    // 如果沒有優先的內容類型，使用第一個可用的
    if (firstContent && firstContent.length >= 2) {
      const [contentType, content] = firstContent
      return {
        contentType,
        schema: content.schema,
        examples: content.examples || (content.example ? { default: { value: content.example, summary: 'Default' } } : null)
      }
    }
  }
  // 處理 OpenAPI 2.0 格式 (直接在請求體對象上定義 schema)
  else if (requestBody.schema) {
    return {
      contentType: preferredType,
      schema: requestBody.schema,
      examples: requestBody.examples || (requestBody.example ? { default: { value: requestBody.example, summary: 'Default' } } : null)
    }
  }

  return null
}

/**
 * 獲取響應的內容類型和 schema
 * @param response 響應對象
 * @param preferredType 優先使用的內容類型，默認為 application/json
 */
export const getResponseContent = (
  response: ApiResponse,
  preferredType = 'application/json'
): ContentTypeAndSchema | null => {
  if (!response) return null
  
  // 處理 OpenAPI 3.0 格式
  if (response.content) {
    // 尋找優先的內容類型
    const jsonContent = response.content[preferredType]
    const firstContent = Object.entries(response.content)[0]

    if (jsonContent) {
      return {
        contentType: preferredType,
        schema: jsonContent.schema,
        examples: jsonContent.examples || (jsonContent.example ? { default: { value: jsonContent.example, summary: 'Default' } } : null)
      }
    }

    // 如果沒有優先的內容類型，使用第一個可用的
    if (firstContent && firstContent.length >= 2) {
      const [contentType, content] = firstContent
      return {
        contentType,
        schema: content.schema,
        examples: content.examples || (content.example ? { default: { value: content.example, summary: 'Default' } } : null)
      }
    }
  }
  // 處理 OpenAPI 2.0 格式 (直接在響應對象上定義 schema)
  else if (response.schema) {
    return {
      contentType: preferredType,
      schema: response.schema,
      examples: response.examples || (response.example ? { default: { value: response.example, summary: 'Default' } } : null)
    }
  }

  return null
}

/**
 * 從 schema 生成範例數據
 * @param schema schema 對象
 * @param schemas 所有可用的 schema 定義 (用於解析引用)
 * @param maxDepth 最大遞歸深度，防止循環引用
 */
export const generateExampleFromSchema = (
  schema: ApiSchema, 
  schemas: Record<string, ApiSchema> = {}, 
  maxDepth = 3
): any => {
  if (!schema || maxDepth <= 0) return null

  // 處理引用
  if (schema.$ref) {
    const refName = extractRefName(schema.$ref)
    const refSchema = schemas[refName]
    if (refSchema) {
      return generateExampleFromSchema(refSchema, schemas, maxDepth - 1)
    }
    return { $ref: refName }
  }

  // 使用顯式定義的範例
  if (schema.example !== undefined) {
    return schema.example
  }

  // 根據類型生成範例
  const schemaType = schema.type || 'object'

  switch (schemaType) {
    case 'string':
      // 使用格式或枚舉生成適當的字符串範例
      if (schema.enum && schema.enum.length > 0) {
        return schema.enum[0]
      }
      switch (schema.format) {
        case 'date':
          return '2025-01-01'
        case 'date-time':
          return '2025-01-01T12:00:00Z'
        case 'email':
          return 'user@example.com'
        case 'uri':
        case 'url':
          return 'https://example.com'
        case 'uuid':
          return '00000000-0000-0000-0000-000000000000'
        case 'binary':
          return '<binary data>'
        default:
          return schema.default !== undefined ? schema.default : 'string'
      }

    case 'number':
    case 'integer':
      if (schema.enum && schema.enum.length > 0) {
        return schema.enum[0]
      }
      return schema.default !== undefined ? schema.default : 0

    case 'boolean':
      return schema.default !== undefined ? schema.default : false

    case 'array':
      if (!schema.items) return []
      
      const itemExample = generateExampleFromSchema(schema.items, schemas, maxDepth - 1)
      // 最多返回兩個項目的範例
      return itemExample !== null ? [itemExample] : []

    case 'object':
      if (!schema.properties) return {}
      
      const example: Record<string, any> = {}
      Object.entries(schema.properties).forEach(([key, prop]: [string, any]) => {
        // 設置預設值或屬性自帶的範例值
        example[key] = generateExampleFromSchema(prop, schemas, maxDepth - 1)
      })
      return example

    default:
      return null
  }
}

/**
 * 獲取 OpenAPI 操作的摘要信息
 * @param operation 操作對象
 */
export const getOperationSummary = (operation: ApiOperation): string => {
  if (!operation) return ''
  
  // 嘗試獲取摘要或描述
  return operation.summary || operation.description || ''
}

/**
 * 解析參數的類型和格式
 * @param parameter 參數對象
 */
export const getParameterType = (parameter: ApiParameter): string => {
  if (!parameter) return 'unknown'
  
  // 如果參數有 schema
  if (parameter.schema) {
    const schemaType = parameter.schema.type || 'unknown'
    const schemaFormat = parameter.schema.format
    
    if (schemaFormat) {
      return `${schemaType} (${schemaFormat})`
    }
    
    return schemaType
  }
  
  // 舊版 OpenAPI 直接在參數上定義類型
  return parameter.type || 'unknown'
}

/**
 * 提取 API 端點所需的所有標籤和分類信息
 * @param paths OpenAPI paths 對象
 */
export const extractTagsFromPaths = (paths: Record<string, Record<string, ApiOperation>>): string[] => {
  if (!paths) return []
  
  const tagSet = new Set<string>(['all'])
  
  Object.values(paths).forEach((pathItem) => {
    if (!pathItem) return
    
    // 遍歷所有 HTTP 方法
    (['get', 'post', 'put', 'delete', 'patch', 'options', 'head'] as HttpMethod[]).forEach(method => {
      const operation = pathItem[method]
      if (!operation) return
      
      // 從操作中獲取標籤
      if (operation.tags && Array.isArray(operation.tags)) {
        operation.tags.forEach((tag: string) => {
          if (tag) tagSet.add(tag)
        })
      }
    })
  })
  
  return Array.from(tagSet)
}

/**
 * 解析 URL 參數模板
 * 例如: /users/{id} => 替換為示例值
 * @param path API 路徑
 * @param parameters 參數對象數組
 */
export const getExamplePath = (path: string, parameters: ApiParameter[] = []): string => {
  if (!path) return ''
  
  // 找出所有路徑參數
  const pathParams = parameters.filter(p => p.in === 'path')
  
  // 替換路徑參數為示例值或默認值
  let examplePath = path
  pathParams.forEach(param => {
    const value = param.example || param.default || param.schema?.example || param.schema?.default || `{${param.name}}`
    examplePath = examplePath.replace(`{${param.name}}`, String(value))
  })
  
  return examplePath
}

/**
 * 獲取 API 端點的完整 URL（包括查詢參數）
 * @param path API 基本路徑
 * @param parameters 參數對象數組
 * @param baseUrl API 基礎 URL
 */
export const getFullExampleUrl = (path: string, parameters: ApiParameter[] = [], baseUrl = ''): string => {
  // 移除路徑末尾的斜線
  const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  // 確保路徑始於斜線
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  // 獲取替換了路徑參數的 URL
  const examplePath = getExamplePath(cleanPath, parameters)
  
  // 找出所有查詢參數
  const queryParams = parameters?.filter(p => p?.in === 'query') || []
  
  // 如果沒有查詢參數，直接返回路徑
  if (queryParams.length === 0) {
    return `${cleanBaseUrl}${examplePath}`
  }
  
  // 構建查詢字符串
  const queryString = queryParams
    .map(param => {
      const value = param.example || param.default || param.schema?.example || param.schema?.default || 'value'
      return `${param.name}=${encodeURIComponent(String(value))}`
    })
    .join('&')
  
  return `${cleanBaseUrl}${examplePath}?${queryString}`
}

/**
 * 獲取 HTTP 方法對應的顏色類名
 * 使用 Dracula 主題顏色
 * @param method HTTP 方法名稱
 */
export const getMethodColorClass = (method: string): string => {
  switch (method.toLowerCase()) {
    case 'get':
      return 'bg-[#44475a] text-[#8be9fd] font-bold'
    case 'post':
      return 'bg-[#44475a] text-[#50fa7b] font-bold'
    case 'put':
      return 'bg-[#44475a] text-[#f1fa8c] font-bold'
    case 'delete':
      return 'bg-[#44475a] text-[#ff5555] font-bold'
    case 'patch':
      return 'bg-[#44475a] text-[#bd93f9] font-bold'
    default:
      return 'bg-[#44475a] text-[#ff79c6] font-bold'
  }
}

/**
 * 生成 cURL 命令範例
 * @param path API 路徑
 * @param method HTTP 方法
 * @param parameters 參數對象數組
 * @param requestBody 請求體對象
 * @param baseUrl API 基礎 URL
 */
export const generateCurlExample = (
  path: string, 
  method: HttpMethod | string, 
  parameters: ApiParameter[] = [], 
  requestBody: ApiRequestBody = null,
  baseUrl = 'https://api.example.com'
): string => {
  // 移除路徑末尾的斜線
  const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  // 確保路徑始於斜線
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  
  const examplePath = getExamplePath(cleanPath, parameters)
  const fullUrl = `${cleanBaseUrl}${examplePath}`
  
  // 基本 cURL 命令
  let curl = `curl -X ${method.toUpperCase()} "${fullUrl}"`
  
  // 添加標頭參數
  const headerParams = parameters?.filter(p => p?.in === 'header') || []
  headerParams.forEach(param => {
    const value = param.example || param.default || param.schema?.example || param.schema?.default || 'value'
    curl += `\n     -H "${param.name}: ${value}"`
  })
  
  // 通用標頭
  curl += '\n     -H "Content-Type: application/json"'
  curl += '\n     -H "Authorization: Bearer YOUR_TOKEN"'
  
  // 添加請求體
  if (['post', 'put', 'patch'].includes(method.toLowerCase()) && requestBody) {
    const content = getRequestBodyContent(requestBody)
    if (content && content.schema) {
      let exampleData
      
      // 嘗試使用提供的範例
      if (content.examples && Object.keys(content.examples).length > 0) {
        const firstExample = Object.values(content.examples)[0]
        exampleData = JSON.stringify(firstExample.value, null, 2)
      } else {
        // 生成範例
        const generatedExample = generateExampleFromSchema(content.schema, {})
        exampleData = JSON.stringify(generatedExample, null, 2)
      }
      
      // 添加到 cURL 命令
      if (exampleData) {
        curl += `\n     -d '${exampleData.replace(/'/g, "\\'")}'`
      }
    }
  }
  
  return curl
}

/**
 * 格式化 schema 描述
 * @param description 原始描述文本
 */
export const formatSchemaDescription = (description: string): string => {
  if (!description) return ''
  
  // 替換 Markdown 格式的鏈接
  const formattedDesc = description.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" class="text-blue-500 hover:underline">$1</a>')
  
  return formattedDesc
}

/**
 * 支援 OpenAPI 2.0 和 OpenAPI 3.0 中的 schema 引用解析
 * @param refString 引用字符串
 * @param schemas 所有可用的 schema 定義 (包括 definitions 和 components/schemas)
 */
export const resolveRef = (refString: string, schemas: Record<string, any>): any => {
  if (!refString) return null
  
  const refName = extractRefName(refString)
  
  // 查找對應的 schema
  if (schemas && schemas[refName]) {
    return schemas[refName]
  }
  
  // 未找到對應的 schema
  return { type: 'unknown', description: `Reference not found: ${refName}` }
}

/**
 * 檢查 API 操作是否被標記為棄用
 * @param operation API 操作對象
 */
export const isOperationDeprecated = (operation: ApiOperation): boolean => {
  return operation?.deprecated === true
}