// src/pages/OpenApiStudio/types/index.ts

/**
 * OpenAPI/OpenAPI 相關類型定義
 */

// 基本 OpenAPI 文檔結構
export interface OpenAPIData {
  openapi?: string
  swagger?: string
  info?: {
    title: string
    description?: string
    version: string
    license?: {
      name: string
      url?: string
    }
  }
  paths?: Record<string, Record<string, any>>
  tags?: Array<{ name: string; description?: string }>
  components?: {
    schemas?: Record<string, any>
    securitySchemes?: Record<string, any>
    parameters?: Record<string, ApiParameter>
  }
  // OpenAPI 2.0 特有屬性
  definitions?: Record<string, any>
  servers?: Array<{
    url: string
    description?: string
  }>
  host?: string
  basePath?: string
  schemes?: string[]
}

// API 端點操作定義
export interface ApiOperation {
  path: string
  method: string
  tags?: string[]
  summary?: string
  description?: string
  parameters?: ApiParameter[]
  requestBody?: ApiRequestBody
  responses?: Record<string, ApiResponse>
  security?: Array<Record<string, string[]>>
  deprecated?: boolean
  operationId?: string
  externalDocs?: {
    url: string
    description?: string
  }
  servers?: Array<{
    url: string
    description?: string
  }>
  schemas?: Record<string, any>
  consumes?: string[] // OpenAPI 2.0
  produces?: string[] // OpenAPI 2.0
}

// API 參數定義
export interface ApiParameter {
  name: string
  in: 'path' | 'query' | 'header' | 'cookie' | 'formData' // 添加 formData (OpenAPI 2.0)
  description?: string
  required?: boolean
  schema?: ApiSchema
  example?: any
  examples?: Record<string, ApiExample>
  deprecated?: boolean
  allowEmptyValue?: boolean
  style?: string
  explode?: boolean
  allowReserved?: boolean
  type?: string  // 用於 OpenAPI 2.0 兼容
  format?: string  // 用於 OpenAPI 2.0 兼容
  items?: any  // 用於 OpenAPI 2.0 兼容
  enum?: any[]  // 用於 OpenAPI 2.0 兼容
  default?: any  // 用於 OpenAPI 2.0 兼容
}

// API Schema 定義
export interface ApiSchema {
  type?: string
  format?: string
  title?: string
  description?: string
  default?: any
  $ref?: string
  required?: string[]
  enum?: any[]
  multipleOf?: number
  maximum?: number
  exclusiveMaximum?: boolean | number
  minimum?: number
  exclusiveMinimum?: boolean | number
  maxLength?: number
  minLength?: number
  pattern?: string
  maxItems?: number
  minItems?: number
  uniqueItems?: boolean
  maxProperties?: number
  minProperties?: number
  properties?: Record<string, ApiSchema>
  additionalProperties?: boolean | ApiSchema
  items?: ApiSchema
  allOf?: ApiSchema[]
  anyOf?: ApiSchema[]
  oneOf?: ApiSchema[]
  not?: ApiSchema
  nullable?: boolean
  discriminator?: any
  readOnly?: boolean
  writeOnly?: boolean
  xml?: any
  externalDocs?: any
  example?: any
  examples?: Record<string, ApiExample>
  deprecated?: boolean
}

// API 請求體定義
export interface ApiRequestBody {
  description?: string
  content?: Record<string, ApiMediaType>
  required?: boolean
  schema?: ApiSchema // OpenAPI 2.0
  example?: any // OpenAPI 2.0
  examples?: Record<string, ApiExample> // OpenAPI 2.0
}

// API 響應定義
export interface ApiResponse {
  description: string
  content?: Record<string, ApiMediaType>
  headers?: Record<string, ApiHeader>
  links?: Record<string, any>
  // OpenAPI 2.0 特有屬性
  schema?: ApiSchema
  examples?: Record<string, any>
  example?: any
}

// API 媒體類型定義
export interface ApiMediaType {
  schema?: ApiSchema
  example?: any
  examples?: Record<string, ApiExample>
  encoding?: Record<string, any>
}

// API 示例定義
export interface ApiExample {
  summary?: string
  description?: string
  value?: any
  externalValue?: string
}

// API 頭部定義
export interface ApiHeader {
  description?: string
  schema?: ApiSchema
  required?: boolean
  deprecated?: boolean
  example?: any
  examples?: Record<string, ApiExample>
  type?: string  // 用於 OpenAPI 2.0 兼容
  format?: string  // 用於 OpenAPI 2.0 兼容
}

// 內容類型和模式
export interface ContentTypeAndSchema {
  contentType: string
  schema: ApiSchema
  examples: Record<string, ApiExample> | null
}

// 模型引用
export interface SchemaReference {
  name: string
  ref: string
  schema: ApiSchema
}

// 響應模型
export interface ResponseSchema {
  code: string
  name: string
  schema: ApiSchema
  ref: string | null
  description?: string
  refInfo?: {
    ref: string
    refName: string
  }
}

// HTTP 方法類型
export type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options' | 'head'

// 源頭類型
export enum SourceType {
  API = 'API',
  UPLOAD = 'Uploaded',
  MANUAL = 'Paste',
  URL = 'URL',
  NONE = 'None Load'
}