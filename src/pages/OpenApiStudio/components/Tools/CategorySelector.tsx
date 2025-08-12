// Path: src/pages/OpenApiStudio/components/CategorySelector.tsx
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition
} from '@headlessui/react'
import { ChevronDown, Tag } from 'lucide-react'
import { Fragment } from 'react'
import { cn } from 'openapi-utils'

interface CategorySelectorProps {
  tags: Array<{ name: string; description?: string }>
  selectedTag: string | null
  onTagChange: (tag: string) => void
}

const CategorySelector: React.FC<CategorySelectorProps> = ({ tags, selectedTag, onTagChange }) => {
  // 如果沒有標籤，顯示缺少標籤的提示
  if (tags.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg shadow-md p-4 mb-4">
        <div className="text-sm text-gray-500">No available API categories.</div>
      </div>
    )
  }

  // 排序標籤，"all" 標籤始終在第一位，其他按字母順序排列
  const sortedTags = [...tags].sort((a, b) => {
    if (a.name === 'all') return -1
    if (b.name === 'all') return 1
    return a.name.localeCompare(b.name)
  })

  const selectedTagItem = sortedTags.find(tag => tag.name === selectedTag) || sortedTags[0]

  return (
    <div className="relative bg-gray-50 rounded-lg shadow-md p-4 mb-4">
      <div className="flex items-center mb-3">
        <Tag className="h-4 w-4 mr-2 text-gray-600" />
        <h2 className="text-md font-semibold text-gray-800">
          API Categories
          {/* 選擇的標籤描述 */}
          {selectedTagItem?.description && (
            <span className="text-xs text-gray-50 bg-violet-600 ml-2 px-2 p-1 rounded-md absolute -bottom-3 right-4 w-40">
              {selectedTagItem.description}
            </span>
          )}
        </h2>
      </div>

      {/* 標籤按鈕列表 */}
      <div className="hidden md:flex md:flex-wrap gap-2 mb-3">
        {sortedTags.map(tag => (
          <button
            key={tag.name}
            onClick={() => onTagChange(tag.name)}
            className={cn(
              'px-3 py-1.5 text-sm rounded-md transition-colors focus:outline-none',
              tag.name === selectedTag
                ? 'bg-violet-100 text-violet-800 font-medium'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
            title={tag.description || tag.name}
          >
            {tag.name}
          </button>
        ))}
      </div>

      {/* 移動設備使用下拉選單 - 僅在小屏幕顯示 */}
      <div className="md:hidden mt-2">
        <Listbox value={selectedTagItem} onChange={item => onTagChange(item.name)}>
          <div className="relative mt-1">
            <ListboxButton className="relative w-full py-2 pl-3 pr-10 text-left bg-white rounded-lg border border-gray-300 cursor-default focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 sm:text-sm">
              <span className="block truncate">{selectedTagItem.name}</span>
              <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <ChevronDown className="w-4 h-4 text-gray-400" aria-hidden="true" />
              </span>
            </ListboxButton>
            <Transition
              as={Fragment}
              leave="transition ease-in duration-100"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <ListboxOptions className="absolute z-10 w-full py-1 mt-1 overflow-auto text-base bg-white rounded-md shadow-lg max-h-60 ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                {sortedTags.map(tag => (
                  <ListboxOption
                    key={tag.name}
                    className={({ active }) =>
                      `${active ? 'text-white bg-violet-600' : 'text-gray-900'}
                      cursor-default select-none relative py-2 pl-10 pr-4`
                    }
                    value={tag}
                  >
                    {({ selected, active }) => (
                      <>
                        <span
                          className={`${selected ? 'font-medium' : 'font-normal'} block truncate`}
                        >
                          {tag.name}
                        </span>
                        {selected ? (
                          <span
                            className={`${active ? 'text-white' : 'text-violet-600'}
                              absolute inset-y-0 left-0 flex items-center pl-3`}
                          >
                            <Tag className="w-4 h-4" aria-hidden="true" />
                          </span>
                        ) : null}
                      </>
                    )}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </Transition>
          </div>
        </Listbox>
      </div>
    </div>
  )
}

export default CategorySelector
