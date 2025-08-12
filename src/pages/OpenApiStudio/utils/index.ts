// Path: src/pages/OpenApiStudio/utils/index.ts

export * from './cn'
export * from './openApiUtils'
export * from './openApiProcessor'
export * from './customBashHighlighting'
export * from './urlUtils'
export * from './openApiStudioRenderer' // 新增渲染器導出

import * as openApiUtils from './openApiUtils'
import * as openApiProcessor from './openApiProcessor'
import * as customBashHighlighting from './customBashHighlighting'
import * as urlUtils from './urlUtils'
import * as openApiStudioRenderer from './openApiStudioRenderer'
import { cn } from './cn'

export const openApiStudioUtils = {
  ...openApiUtils,
  ...openApiProcessor,
  ...customBashHighlighting,
  ...urlUtils,
  ...openApiStudioRenderer, // 新增渲染器功能
  cn,
}