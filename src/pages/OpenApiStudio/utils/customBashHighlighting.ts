// Path: src/pages/OpenApiStudio/utils/customBashHighlighting.ts

/**
 * 自定義 cURL 語法高亮
 * 此函數重寫 Prism.js 的 bash 語法高亮以更好地支援 cURL 命令
 */
export function registerCustomBashHighlighting(Prism) {
  // 添加自定義 bash 語法定義
  Prism.languages.bash = {
    comment: /#.*/,
    string: {
      pattern: /(["'])(?:\\[\s\S]|(?!\1)[^\\])*\1/,
      greedy: true
    },
    variable: [
      // Shell variables
      /\$\{?[\w.-]+\}?/
    ],
    function: {
      pattern:
        /(^|[\s;|&])(?:curl|wget|echo|cat|ls|cp|mv|rm|cd|grep|find|awk|sed|tar|ssh|git|npm|docker|kubectl)/,
      lookbehind: true
    },
    'curl-param': {
      pattern: /\s-[a-zA-Z]\b|\s--[a-zA-Z][a-zA-Z0-9-]*/,
      alias: 'operator'
    },
    url: {
      pattern: /https?:\/\/[^\s"']*/,
      alias: 'string'
    },
    'header-value': {
      pattern: /"(?:Content-Type|Authorization|Accept)[^"]*"/,
      alias: 'string'
    },
    method: {
      pattern: /\b(?:GET|POST|PUT|DELETE|PATCH|HEAD|OPTIONS)\b/,
      alias: 'keyword'
    },
    keyword: /\b(?:if|then|else|elif|fi|for|while|in|do|done|case|esac|function)\b/,
    boolean: /\b(?:true|false)\b/,
    operator: /&&?|\|\|?|==?|!=?|<<<?|>>|[-+*/%=<>]/,
    punctuation: /[;{}[\]()]/
  }

  // 添加更多自定義令牌規則
  Prism.hooks.add('wrap', function (env) {
    // 為 curl 命令著色
    if (env.type === 'function' && env.content === 'curl') {
      env.classes.push('curl-command')
    }
    // 為 HTTP 方法著色
    else if (env.type === 'method') {
      env.classes.push('http-method')
    }
    // 為參數著色
    else if (env.type === 'curl-param') {
      env.classes.push('param')
    }
    // 為 URL 著色
    else if (env.type === 'url') {
      env.classes.push('url')
    }
    // 為標頭著色
    else if (env.type === 'header-value') {
      env.classes.push('header')
    }
  })
}
