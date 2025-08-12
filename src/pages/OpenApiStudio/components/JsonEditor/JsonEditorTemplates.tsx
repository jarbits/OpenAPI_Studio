// src/pages/OpenApiStudio/components/JsonEditor/JsonEditorTemplates.tsx
import { useState } from 'react'
import { PlusCircle, Clipboard, ArrowRight, FileText } from 'lucide-react'
import { cn } from 'openapi-utils'

interface JsonEditorTemplatesProps {
  onApplyTemplate: (templateJson: string) => void
}

/**
 * JSON 編輯器模板選擇器組件
 * 提供一系列預先定義的模板，例如常用的響應結構、請求體結構等
 */
const JsonEditorTemplates: React.FC<JsonEditorTemplatesProps> = ({
  onApplyTemplate
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('responses')
  
  // 定義模板類別
  const categories = [
    { id: 'responses', name: '響應結構', icon: <ArrowRight className="h-4 w-4" /> },
    { id: 'requests', name: '請求結構', icon: <FileText className="h-4 w-4" /> },
    { id: 'parameters', name: '參數結構', icon: <Clipboard className="h-4 w-4" /> }
  ]
  
  // 定義模板內容
  const templates = {
    // 響應結構模板
    responses: [
      {
        id: 'pagination',
        name: '分頁響應',
        description: '包含分頁信息的標準響應結構',
        json: JSON.stringify({
          "responses": {
            "200": {
              "description": "成功獲取分頁數據",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "data": {
                        "type": "array",
                        "items": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "integer",
                              "format": "int64",
                              "example": 1
                            },
                            "name": {
                              "type": "string",
                              "example": "示例名稱"
                            },
                            "createdAt": {
                              "type": "string",
                              "format": "date-time",
                              "example": "2023-01-01T00:00:00Z"
                            }
                          }
                        }
                      },
                      "pagination": {
                        "type": "object",
                        "properties": {
                          "total": {
                            "type": "integer",
                            "description": "總記錄數",
                            "example": 100
                          },
                          "perPage": {
                            "type": "integer",
                            "description": "每頁記錄數",
                            "example": 10
                          },
                          "currentPage": {
                            "type": "integer",
                            "description": "當前頁碼",
                            "example": 1
                          },
                          "lastPage": {
                            "type": "integer",
                            "description": "最後一頁的頁碼",
                            "example": 10
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }, null, 2)
      },
      {
        id: 'response-success',
        name: '成功響應',
        description: '包含成功狀態和數據的響應',
        json: JSON.stringify({
          "responses": {
            "200": {
              "description": "操作成功",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "status": {
                        "type": "string",
                        "enum": ["success"],
                        "example": "success"
                      },
                      "data": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "format": "int64",
                            "example": 1
                          },
                          "name": {
                            "type": "string",
                            "example": "示例名稱"
                          },
                          "status": {
                            "type": "string",
                            "enum": ["active", "inactive"],
                            "example": "active"
                          },
                          "createdAt": {
                            "type": "string",
                            "format": "date-time",
                            "example": "2023-01-01T00:00:00Z"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }, null, 2)
      },
      {
        id: 'response-error',
        name: '錯誤響應',
        description: '包含錯誤信息的響應',
        json: JSON.stringify({
          "responses": {
            "400": {
              "description": "請求錯誤",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "object",
                    "properties": {
                      "status": {
                        "type": "string",
                        "enum": ["error"],
                        "example": "error"
                      },
                      "message": {
                        "type": "string",
                        "example": "請求參數無效"
                      },
                      "errors": {
                        "type": "object",
                        "additionalProperties": {
                          "type": "array",
                          "items": {
                            "type": "string"
                          }
                        },
                        "example": {
                          "name": ["名稱不能為空", "名稱長度不能超過50個字符"]
                        }
                      }
                    },
                    "required": ["status", "message"]
                  }
                }
              }
            }
          }
        }, null, 2)
      }
    ],
    
    // 請求結構模板
    requests: [
      {
        id: 'request-basic',
        name: '基本請求體',
        description: '包含基本字段的請求體',
        json: JSON.stringify({
          "requestBody": {
            "description": "請求體描述",
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "name": {
                      "type": "string",
                      "description": "名稱",
                      "example": "示例名稱"
                    },
                    "description": {
                      "type": "string",
                      "description": "描述信息",
                      "example": "這是一個示例描述"
                    },
                    "status": {
                      "type": "string",
                      "enum": ["active", "inactive"],
                      "description": "狀態",
                      "example": "active"
                    }
                  },
                  "required": ["name"]
                }
              }
            }
          }
        }, null, 2)
      },
      {
        id: 'request-form',
        name: '表單請求',
        description: 'Form 表單格式的請求',
        json: JSON.stringify({
          "requestBody": {
            "description": "表單數據",
            "required": true,
            "content": {
              "multipart/form-data": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "file": {
                      "type": "string",
                      "format": "binary",
                      "description": "上傳的文件"
                    },
                    "name": {
                      "type": "string",
                      "description": "文件名稱",
                      "example": "示例文件.pdf"
                    },
                    "description": {
                      "type": "string",
                      "description": "文件描述",
                      "example": "這是一個PDF文件"
                    }
                  },
                  "required": ["file"]
                }
              }
            }
          }
        }, null, 2)
      }
    ],
    
    // 參數結構模板
    parameters: [
      {
        id: 'params-pagination',
        name: '分頁參數',
        description: '常用分頁查詢參數',
        json: JSON.stringify({
          "parameters": [
            {
              "name": "page",
              "in": "query",
              "description": "頁碼，從1開始",
              "schema": {
                "type": "integer",
                "minimum": 1,
                "default": 1
              },
              "required": false
            },
            {
              "name": "pageSize",
              "in": "query",
              "description": "每頁記錄數",
              "schema": {
                "type": "integer",
                "minimum": 1,
                "maximum": 100,
                "default": 20
              },
              "required": false
            },
            {
              "name": "sortBy",
              "in": "query",
              "description": "排序字段",
              "schema": {
                "type": "string",
                "enum": ["createdAt", "updatedAt", "name"],
                "default": "createdAt"
              },
              "required": false
            },
            {
              "name": "sortOrder",
              "in": "query",
              "description": "排序方向",
              "schema": {
                "type": "string",
                "enum": ["asc", "desc"],
                "default": "desc"
              },
              "required": false
            }
          ]
        }, null, 2)
      },
      {
        id: 'params-path',
        name: '路徑參數',
        description: '常用路徑參數',
        json: JSON.stringify({
          "parameters": [
            {
              "name": "id",
              "in": "path",
              "description": "資源ID",
              "schema": {
                "type": "integer",
                "format": "int64"
              },
              "required": true
            }
          ]
        }, null, 2)
      },
      {
        id: 'params-header',
        name: '頭部參數',
        description: '常用頭部參數',
        json: JSON.stringify({
          "parameters": [
            {
              "name": "X-API-Key",
              "in": "header",
              "description": "API 密鑰",
              "schema": {
                "type": "string"
              },
              "required": true
            },
            {
              "name": "Accept-Language",
              "in": "header",
              "description": "語言偏好",
              "schema": {
                "type": "string",
                "enum": ["en", "zh-TW", "zh-CN"],
                "default": "zh-TW"
              },
              "required": false
            }
          ]
        }, null, 2)
      }
    ]
  }
  
  // 獲取當前選中類別的模板
  const currentTemplates = templates[activeCategory as keyof typeof templates] || []

  return (
    <div className="h-full flex flex-col border-gray-200">
      {/* 頂部標題 */}
      <div className="p-3 bg-gray-50 border-b border-gray-200">
        <h3 className="text-sm font-medium text-gray-700">模板庫</h3>
        <p className="text-xs text-gray-500 mt-1">
          選擇常用的 JSON 結構模板套用到您的文檔中
        </p>
      </div>
      
      {/* 分類標籤 */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-1 p-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                'flex items-center px-3 py-1.5 text-xs font-medium rounded-md',
                activeCategory === category.id
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {category.icon}
              <span className="ml-1.5">{category.name}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* 模板列表 */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-2">
          {currentTemplates.map(template => (
            <div 
              key={template.id}
              className="bg-white border border-gray-200 rounded-md p-3 hover:shadow-sm cursor-pointer"
              onClick={() => onApplyTemplate(template.json)}
            >
              <div className="flex justify-between items-start">
                <h4 className="text-sm font-medium text-gray-900">{template.name}</h4>
                <button
                  className="p-1 text-indigo-600 hover:bg-indigo-50 rounded"
                  onClick={(e) => {
                    e.stopPropagation()
                    onApplyTemplate(template.json)
                  }}
                >
                  <PlusCircle className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1">{template.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default JsonEditorTemplates