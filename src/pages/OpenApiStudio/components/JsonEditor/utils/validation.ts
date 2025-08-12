// src/pages/OpenApiStudio/components/JsonEditor/utils/validation.ts

/**
 * 簡單驗證 JSON 是否有效
 */
export const validateJson = (jsonString: string): { 
  valid: boolean; 
  error?: string;
  line?: number;
  column?: number;
} => {
  try {
    JSON.parse(jsonString);
    return { valid: true };
  } catch (error) {
    if (error instanceof SyntaxError) {
      // 嘗試從錯誤信息中提取行號和列號
      const message = error.message;
      const positionMatch = message.match(/at position (\d+)/);
      const lineMatch = message.match(/line (\d+)/);
      const columnMatch = message.match(/column (\d+)/);
      
      return {
        valid: false,
        error: error.message,
        line: lineMatch ? parseInt(lineMatch[1]) : undefined,
        column: columnMatch ? parseInt(columnMatch[1]) : 
               (positionMatch ? parseInt(positionMatch[1]) : undefined)
      };
    }
    
    return { 
      valid: false, 
      error: error instanceof Error ? error.message : '未知錯誤' 
    };
  }
};

/**
 * 基本的 OpenAPI JSON 驗證
 * 檢查必要的字段和結構
 */
export const validateOpenApiJson = (jsonString: string): Array<{
  message: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'info';
}> => {
  const errors: Array<{
    message: string;
    line: number;
    column: number;
    severity: 'error' | 'warning' | 'info';
  }> = [];
  
  // 首先檢查是否為有效的 JSON
  const jsonValidation = validateJson(jsonString);
  if (!jsonValidation.valid) {
    return [{
      message: jsonValidation.error || 'JSON 語法錯誤',
      line: jsonValidation.line || 1,
      column: jsonValidation.column || 1,
      severity: 'error'
    }];
  }
  
  try {
    const data = JSON.parse(jsonString);
    
    // 檢查是否為端點結構
    if (data.path && data.method) {
      // 端點驗證
      validateEndpoint(data, errors);
    } 
    // 檢查是否為完整 OpenAPI 文檔
    else if (data.openapi || data.swagger) {
      // OpenAPI 文檔驗證
      validateOpenApiDocument(data, errors);
    }
    // 檢查是否為單獨的 components
    else if (data.components || data.definitions) {
      // Components 驗證
      validateComponents(data, errors);
    }
    // 其他未識別的 JSON 結構
    else {
      errors.push({
        message: '未識別的 API 文檔結構',
        line: 1,
        column: 1,
        severity: 'warning'
      });
    }
  } catch (error) {
    errors.push({
      message: error instanceof Error ? error.message : '驗證時發生錯誤',
      line: 1,
      column: 1,
      severity: 'error'
    });
  }
  
  return errors;
};

/**
 * 驗證 API 端點結構
 */
const validateEndpoint = (data: any, errors: any[]) => {
  // 檢查必要欄位
  if (!data.path) {
    errors.push({
      message: '缺少必要欄位: path',
      line: 1,
      column: 1,
      severity: 'error'
    });
  }
  
  if (!data.method) {
    errors.push({
      message: '缺少必要欄位: method',
      line: 1,
      column: 1,
      severity: 'error'
    });
  } else if (!['get', 'post', 'put', 'delete', 'patch', 'options', 'head'].includes(data.method.toLowerCase())) {
    errors.push({
      message: `無效的 HTTP 方法: ${data.method}`,
      line: 1,
      column: 1,
      severity: 'error'
    });
  }
  
  // 檢查響應結構
  if (data.responses) {
    if (typeof data.responses !== 'object') {
      errors.push({
        message: '響應必須是物件',
        line: 1,
        column: 1,
        severity: 'error'
      });
    } else {
      // 檢查是否有至少一個有效的響應
      const hasValidResponse = Object.keys(data.responses).some(statusCode => {
        return /^[1-5][0-9][0-9]$/.test(statusCode) || statusCode === 'default';
      });
      
      if (!hasValidResponse) {
        errors.push({
          message: '至少需要一個有效的響應狀態碼',
          line: 1,
          column: 1,
          severity: 'warning'
        });
      }
    }
  } else {
    errors.push({
      message: '缺少 responses 欄位',
      line: 1,
      column: 1,
      severity: 'warning'
    });
  }
  
  // 檢查參數
  if (data.parameters && !Array.isArray(data.parameters)) {
    errors.push({
      message: 'parameters 必須是陣列',
      line: 1,
      column: 1,
      severity: 'error'
    });
  }
};

/**
 * 驗證完整的 OpenAPI 文檔
 */
const validateOpenApiDocument = (data: any, errors: any[]) => {
  // 檢查版本
  if (!data.openapi && !data.swagger) {
    errors.push({
      message: '缺少 OpenAPI 版本標識 (openapi 或 swagger)',
      line: 1,
      column: 1,
      severity: 'error'
    });
  }
  
  // 檢查 info 欄位
  if (!data.info) {
    errors.push({
      message: '缺少必要欄位: info',
      line: 1,
      column: 1,
      severity: 'error'
    });
  } else {
    if (!data.info.title) {
      errors.push({
        message: '缺少必要欄位: info.title',
        line: 1,
        column: 1,
        severity: 'warning'
      });
    }
    
    if (!data.info.version) {
      errors.push({
        message: '缺少必要欄位: info.version',
        line: 1,
        column: 1,
        severity: 'warning'
      });
    }
  }
  
  // 檢查 paths 欄位
  if (!data.paths) {
    errors.push({
      message: '缺少必要欄位: paths',
      line: 1,
      column: 1,
      severity: 'error'
    });
  } else if (typeof data.paths !== 'object') {
    errors.push({
      message: 'paths 必須是物件',
      line: 1,
      column: 1,
      severity: 'error'
    });
  }
};

/**
 * 驗證 components/schemas
 */
const validateComponents = (data: any, errors: any[]) => {
  if (data.components) {
    // OpenAPI 3.0 格式
    if (typeof data.components !== 'object') {
      errors.push({
        message: 'components 必須是物件',
        line: 1,
        column: 1,
        severity: 'error'
      });
    } else if (data.components.schemas && typeof data.components.schemas !== 'object') {
      errors.push({
        message: 'components.schemas 必須是物件',
        line: 1,
        column: 1,
        severity: 'error'
      });
    }
  } else if (data.definitions) {
    // OpenAPI 2.0 格式
    if (typeof data.definitions !== 'object') {
      errors.push({
        message: 'definitions 必須是物件',
        line: 1,
        column: 1,
        severity: 'error'
      });
    }
  } else {
    errors.push({
      message: '缺少 components 或 definitions 欄位',
      line: 1,
      column: 1,
      severity: 'warning'
    });
  }
};