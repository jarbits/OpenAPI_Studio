// Path: src/pages/OpenApiStudio/components/CodeDisplay.tsx
import { Check, Copy } from 'lucide-react'
import Prism from 'prismjs'
import 'prismjs/components/prism-bash'
import 'prismjs/components/prism-javascript'
import 'prismjs/components/prism-json'
import 'prismjs/components/prism-markup'
import 'prismjs/components/prism-typescript'
import { useEffect, useState } from 'react'
// 移除原始主題
// import 'prismjs/themes/prism.css';
// 導入自定義語法高亮
import { registerCustomBashHighlighting } from 'openapi-utils'

interface CodeDisplayProps {
  code: string
  language?: 'json' | 'javascript' | 'typescript' | 'bash' | 'html'
  maxHeight?: string
  showLineNumbers?: boolean
}

const CodeDisplay: React.FC<CodeDisplayProps> = ({
  code,
  language = 'json',
  maxHeight = '400px',
  showLineNumbers = false
}) => {
  const [copied, setCopied] = useState(false)

  // 註冊自定義語法高亮
  useEffect(() => {
    // 對 bash 應用自定義高亮，主要為 cURL 命令優化
    if (language === 'bash') {
      registerCustomBashHighlighting(Prism)
    }
  }, [language])

  // 處理複製功能
  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(
      () => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      },
      err => {
        console.error('Could not copy text: ', err)
      }
    )
  }

  // 使用 Prism 進行語法高亮
  const formattedCode = Prism.highlight(
    code,
    Prism.languages[language] || Prism.languages.javascript,
    language
  )

  // 如果開啟行號，需要為每行添加行號
  const codeLines = showLineNumbers
    ? code.split('\n').map((line, index) => {
        const lineNumber = index + 1
        return `<span class="line-number">${lineNumber}</span>${line}`
      })
    : null

  // 為 cURL 命令添加特殊處理
  const isCurlCommand = language === 'bash' && code.trim().startsWith('curl')

  return (
    <div
      className={`relative rounded-md ${isCurlCommand ? 'bg-[#282a36]' : 'bg-[#282a36]'} code-block-dracula`}
    >
      <div className="absolute bottom-2 right-2 z-10">
        <button
          onClick={handleCopy}
          className="p-1.5 bg-white/60 hover:bg-gray-600/80 rounded-md text-gray-700 hover:text-white focus:outline-none transition-colors copy-button"
          title="複製程式碼"
        >
          {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>

      <div
        className="px-4 py-3 overflow-auto text-white"
        style={{ maxHeight, fontFamily: 'Menlo, Monaco, "Courier New", monospace' }}
      >
        {showLineNumbers ? (
          <pre className="text-sm whitespace-pre line-numbers">
            <code
              className={`language-${language}`}
              dangerouslySetInnerHTML={{
                __html: codeLines ? codeLines.join('\n') : formattedCode
              }}
            />
          </pre>
        ) : (
          <pre className="text-sm whitespace-pre">
            <code
              className={`language-${language}`}
              dangerouslySetInnerHTML={{ __html: formattedCode }}
            />
          </pre>
        )}
      </div>
    </div>
  )
}

export default CodeDisplay
