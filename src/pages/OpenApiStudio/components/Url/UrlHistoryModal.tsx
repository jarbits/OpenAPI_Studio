// Path: src/pages/OpenApiStudio/components/Url/UrlHistoryModal.tsx
import { Clock, History, Link, Plus, Star, StarOff, Trash2, X } from 'lucide-react'
import React, { useEffect, useState } from 'react'

// 常數
const URL_HISTORY_KEY = 'openapi_studio_url_history'
const DEFAULT_URL_KEY = 'openapi_studio_default_url'
const MAX_HISTORY_ITEMS = 30

// URL 歷史項目類型
interface UrlHistoryItem {
  url: string
  timestamp: number
  isDefault: boolean
  label?: string
}

interface UrlHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  onUrlSelect: (url: string) => void // 這個方法需要確保能真正載入 URL 的內容
  onAddNewUrl: () => void
}

/**
 * URL 歷史管理元件
 * 提供 URL 歷史列表、設定預設 URL 及管理功能
 */
const UrlHistoryModal: React.FC<UrlHistoryModalProps> = ({
  isOpen,
  onClose,
  onUrlSelect,
  onAddNewUrl
}) => {
  const [urlHistory, setUrlHistory] = useState<UrlHistoryItem[]>([])
  const [defaultUrl, setDefaultUrl] = useState<string | null>(null)

  // 在元件掛載時從 localStorage 讀取 URL 歷史
  useEffect(() => {
    if (isOpen) {
      loadUrlHistory()
    }
  }, [isOpen])

  // 載入 URL 歷史
  const loadUrlHistory = () => {
    try {
      console.log('正在載入 URL 歷史...')

      const storedHistory = localStorage.getItem(URL_HISTORY_KEY)
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory)
        setUrlHistory(parsedHistory)

        // 檢查是否有標記為預設的項目
        const defaultItem = parsedHistory.find(item => item.isDefault === true)
        if (defaultItem) {
          console.log('在歷史記錄中找到預設項目:', defaultItem.url)
          setDefaultUrl(defaultItem.url)
        }
      }

      // 直接從 localStorage 檢查預設 URL
      const storedDefaultUrl = localStorage.getItem(DEFAULT_URL_KEY)
      if (storedDefaultUrl) {
        console.log('讀取到預設 URL:', storedDefaultUrl)

        // 如果有預設 URL，但歷史記錄中沒有對應的標記，就更新歷史記錄
        if (defaultUrl !== storedDefaultUrl) {
          setDefaultUrl(storedDefaultUrl)

          // 更新歷史記錄中的預設標記
          if (storedHistory) {
            const parsedHistory = JSON.parse(storedHistory)
            const updatedHistory = parsedHistory.map(item => ({
              ...item,
              isDefault: item.url === storedDefaultUrl
            }))

            setUrlHistory(updatedHistory)
            localStorage.setItem(URL_HISTORY_KEY, JSON.stringify(updatedHistory))
            console.log('已更新歷史記錄中的預設標記')
          }
        }
      } else {
        // 如果沒有預設 URL，但歷史記錄中有標記，就更新預設 URL
        const defaultItem = storedHistory
          ? JSON.parse(storedHistory).find(item => item.isDefault === true)
          : null
        if (defaultItem) {
          console.log('從歷史記錄更新預設 URL:', defaultItem.url)
          localStorage.setItem(DEFAULT_URL_KEY, defaultItem.url)
          setDefaultUrl(defaultItem.url)
        }
      }
    } catch (err) {
      console.error('無法從 localStorage 讀取 URL 歷史:', err)
    }
  }

  // 將 URL 儲存到歷史記錄
  const saveToHistory = (url: string, makeDefault: boolean = false) => {
    try {
      // 建立新的歷史項目
      const newItem: UrlHistoryItem = {
        url,
        timestamp: Date.now(),
        isDefault: makeDefault
      }

      // 更新歷史（避免重複並維持順序）
      const updatedHistory = urlHistory.filter(item => item.url !== url)
      updatedHistory.unshift(newItem)

      // 限制歷史項目數量不超過 MAX_HISTORY_ITEMS
      const trimmedHistory = updatedHistory.slice(0, MAX_HISTORY_ITEMS)

      // 儲存到狀態和 localStorage
      setUrlHistory(trimmedHistory)
      localStorage.setItem(URL_HISTORY_KEY, JSON.stringify(trimmedHistory))

      // 如果需要，更新預設 URL
      if (makeDefault) {
        setDefaultUrl(url)
        localStorage.setItem(DEFAULT_URL_KEY, url)
      }
    } catch (err) {
      console.error('無法儲存 URL 歷史:', err)
    }
  }

  // 設定 URL 為預設值
  const setUrlAsDefault = (url: string) => {
    try {
      console.log(`嘗試變更預設 URL 設定: ${url}`)
      const currentItem = urlHistory.find(item => item.url === url)
      const isRemovingDefault = currentItem?.isDefault === true

      console.log(`該項目目前${isRemovingDefault ? '是' : '不是'}預設`)

      // 更新歷史項目
      const updatedHistory = urlHistory.map(item => ({
        ...item,
        isDefault: item.url === url ? !isRemovingDefault : false
      }))

      setUrlHistory(updatedHistory)
      localStorage.setItem(URL_HISTORY_KEY, JSON.stringify(updatedHistory))
      console.log(`歷史記錄已更新，新狀態: ${!isRemovingDefault ? `${url} 設為預設` : '無預設'}`)

      // 更新或移除預設 URL
      if (isRemovingDefault) {
        // 如果點擊已經是預設的項目，則移除預設設定
        console.log('移除預設 URL 設定')
        setDefaultUrl(null)
        localStorage.removeItem(DEFAULT_URL_KEY)
      } else {
        // 設定為新的預設 URL
        console.log(`設定 ${url} 為新的預設 URL`)
        setDefaultUrl(url)
        localStorage.setItem(DEFAULT_URL_KEY, url)
      }

      // 驗證設定結果
      setTimeout(() => {
        const checkDefaultUrl = localStorage.getItem(DEFAULT_URL_KEY)
        console.log(`驗證設定結果 - 目前預設 URL: ${checkDefaultUrl || '無'}`)
      }, 100)
    } catch (err) {
      console.error('無法設定預設 URL:', err)
    }
  }

  // 從歷史記錄中移除 URL
  const removeFromHistory = (url: string) => {
    try {
      const updatedHistory = urlHistory.filter(item => item.url !== url)
      setUrlHistory(updatedHistory)
      localStorage.setItem(URL_HISTORY_KEY, JSON.stringify(updatedHistory))

      // 如果移除的是預設 URL，清除預設值
      if (defaultUrl === url) {
        setDefaultUrl(null)
        localStorage.removeItem(DEFAULT_URL_KEY)
      }
    } catch (err) {
      console.error('無法從歷史記錄移除 URL:', err)
    }
  }

  // 清除所有歷史記錄
  const clearHistory = () => {
    try {
      setUrlHistory([])
      localStorage.removeItem(URL_HISTORY_KEY)
      setDefaultUrl(null)
      localStorage.removeItem(DEFAULT_URL_KEY)
    } catch (err) {
      console.error('無法清除 URL 歷史:', err)
    }
  }

  // 選擇 URL 並關閉彈窗
  const handleUrlSelect = (url: string) => {
    // 檢查該URL是否是預設URL
    const isDefault = url === defaultUrl
    console.log(`選擇的 URL ${isDefault ? '是' : '不是'}預設 URL`)

    // 將此 URL 移到歷史記錄的最前面
    saveToHistory(url, isDefault)

    // 呼叫父元件的方法來真正載入 URL 的內容
    onUrlSelect(url)

    // 關閉模態窗
    onClose()
  }

  // 將時間戳轉換為「幾分鐘前」的格式
  const getTimeAgo = (timestamp: number): string => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) {
      return `${seconds} seconds ago`
    } else if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60)
      return `${minutes} minutes ago`
    } else if (seconds < 86400) {
      const hours = Math.floor(seconds / 3600)
      return `${hours} hours ago`
    } else {
      const days = Math.floor(seconds / 86400)
      return `${days} days ago`
    }
  }

  // 如果彈窗未開啟，不渲染任何內容
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>

      {/* 彈窗內容 */}
      <div className="relative bg-white rounded-lg shadow-xl md:w-[480px] w-full max-h-[85vh] flex flex-col overflow-hidden">
        {/* 頂部標題 */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-700 flex items-center">
            <History className="w-5 h-5 mr-2 text-indigo-500" />
            URL History
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 工具列 */}
        <div className="p-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {urlHistory.length > 0
              ? `Total: ${urlHistory.length} URLs`
              : 'No URL history available'}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onAddNewUrl}
              className="px-3 py-1.5 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 text-sm flex flex-col md:flex-row items-center"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add URL
            </button>
            {urlHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="px-3 py-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 text-sm flex flex-col md:flex-row items-center"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Clear History
              </button>
            )}
          </div>
        </div>

        {/* URL 列表 */}
        <div className="flex-1 overflow-y-auto p-2">
          {urlHistory.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-base">No URL History Record</p>
              <p className="text-sm mt-2">Your recently used URLs will be displayed here</p>
              <button
                onClick={onAddNewUrl}
                className="mt-6 px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 inline-flex items-center"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add URL
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {urlHistory.map(item => (
                <li key={item.url} className="p-3 hover:bg-gray-50 rounded-md">
                  <div className="flex items-start justify-between">
                    <button
                      className="flex-1 text-left flex items-start"
                      onClick={() => handleUrlSelect(item.url)}
                    >
                      <div className="bg-indigo-100 rounded-md p-1.5 mr-3 flex-shrink-0">
                        <Link className="h-4 w-4 text-indigo-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate" title={item.url}>
                          {item.url}
                        </p>
                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <Clock className="h-3 w-3 mr-1 inline" />
                          {getTimeAgo(item.timestamp)}
                          {item.isDefault && (
                            <span className="ml-2 px-1.5 py-0.5 bg-yellow-100 text-yellow-800 rounded-sm text-xs flex items-center">
                              <Star className="h-3 w-3 mr-0.5" />
                              Default
                            </span>
                          )}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center space-x-1 ml-2">
                      <button
                        onClick={() => setUrlAsDefault(item.url)}
                        className={`p-1.5 rounded-md ${item.isDefault ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                        title={item.isDefault ? 'Remove as default URL' : 'Set as default URL'}
                      >
                        {item.isDefault ? (
                          <Star className="h-4 w-4" />
                        ) : (
                          <StarOff className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => removeFromHistory(item.url)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md"
                        title="Remove from history"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 底部提示 */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
          <p>URL history is saved in your browser, up to {MAX_HISTORY_ITEMS} records.</p>
        </div>
      </div>
    </div>
  )
}

// 暴露一個可在其他元件使用的方法，用於將 URL 儲存到歷史記錄
export const addUrlToHistory = (url: string, makeDefault: boolean = false) => {
  try {
    console.log(`添加 URL 到歷史記錄: ${url}, 設為預設: ${makeDefault}`)

    // 讀取現有歷史
    let history: UrlHistoryItem[] = []
    const storedHistory = localStorage.getItem(URL_HISTORY_KEY)

    if (storedHistory) {
      history = JSON.parse(storedHistory)
      console.log(`已載入 ${history.length} 個歷史記錄`)
    }

    // 檢查是否已有預設 URL
    const storedDefaultUrl = localStorage.getItem(DEFAULT_URL_KEY)
    console.log(`目前的預設 URL: ${storedDefaultUrl || '無'}`)

    // 找到當前項目（如果已存在）
    const existingItem = history.find(item => item.url === url)

    // 決定是否設為預設 (保留現有設定或應用新設定)
    const shouldBeDefault = makeDefault || existingItem?.isDefault === true
    console.log(`該 URL ${shouldBeDefault ? '將' : '不會'}設為預設`)

    // 建立新的歷史項目
    const newItem: UrlHistoryItem = {
      url,
      timestamp: Date.now(),
      isDefault: shouldBeDefault
    }

    // 更新歷史（避免重複並維持順序）
    const updatedHistory = history
      .filter(item => item.url !== url)
      .map(item => ({
        ...item,
        // 如果這個 URL 應該是預設的，則其他 URL 不能是預設的
        isDefault: shouldBeDefault ? false : item.isDefault
      }))

    // 將新項目添加到歷史最前面
    updatedHistory.unshift(newItem)

    // 限制歷史項目數量不超過 MAX_HISTORY_ITEMS
    const trimmedHistory = updatedHistory.slice(0, MAX_HISTORY_ITEMS)

    // 儲存到 localStorage
    localStorage.setItem(URL_HISTORY_KEY, JSON.stringify(trimmedHistory))
    console.log(`已更新歷史記錄，共 ${trimmedHistory.length} 項`)

    // 處理預設 URL 設定
    if (shouldBeDefault) {
      // 設為預設 URL
      localStorage.setItem(DEFAULT_URL_KEY, url)
      console.log(`已設定 ${url} 為預設 URL`)
    } else if (storedDefaultUrl === url) {
      // 如果之前是預設但現在不是，移除預設設定
      localStorage.removeItem(DEFAULT_URL_KEY)
      console.log(`已移除預設 URL 設定`)
    }

    // 驗證處理結果
    setTimeout(() => {
      const checkHistory = localStorage.getItem(URL_HISTORY_KEY)
      const checkDefaultUrl = localStorage.getItem(DEFAULT_URL_KEY)
      const parsedHistory = checkHistory ? JSON.parse(checkHistory) : []
      const defaultItem = parsedHistory.find(item => item.isDefault === true)

      console.log('驗證結果:')
      console.log(`- 預設 URL: ${checkDefaultUrl || '無'}`)
      console.log(`- 歷史記錄中標記為預設的項目: ${defaultItem ? defaultItem.url : '無'}`)

      // 檢查是否一致
      if (
        shouldBeDefault &&
        (checkDefaultUrl !== url || (defaultItem && defaultItem.url !== url))
      ) {
        console.error('預設 URL 設定不一致！')
      } else if (
        !shouldBeDefault &&
        (checkDefaultUrl === url || (defaultItem && defaultItem.url === url))
      ) {
        console.error('URL 不應該是預設的，但仍然標記為預設！')
      } else {
        console.log('預設 URL 處理正確')
      }
    }, 100)
  } catch (err) {
    console.error('無法儲存 URL 歷史:', err)
  }
}

export default UrlHistoryModal
