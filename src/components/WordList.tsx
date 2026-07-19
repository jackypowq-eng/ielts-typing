import React, { useRef, useEffect } from 'react'

interface WordListProps {
  words: string[]
  activeIndex: number
  /** 已完成（打对过）的下标集合 */
  doneIndices: Set<number>
  onSelect: (index: number) => void
}

export const WordList: React.FC<WordListProps> = ({
  words,
  activeIndex,
  doneIndices,
  onSelect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)

  // 当前激活的词自动滚到可视区
  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      const el = activeRef.current
      const c = containerRef.current
      const elLeft = el.offsetLeft
      const elWidth = el.offsetWidth
      const cWidth = c.clientWidth
      const target = elLeft - cWidth / 2 + elWidth / 2
      c.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
    }
  }, [activeIndex])

  return (
    <div
      ref={containerRef}
      className="flex gap-2 overflow-x-auto px-4 py-3 scrollbar-none no-scroll-on-keys"
      style={{ scrollbarWidth: 'none' }}
    >
      {words.map((w, i) => {
        const isActive = i === activeIndex
        const isDone = doneIndices.has(i)
        return (
          <button
            key={`${i}-${w}`}
            ref={isActive ? activeRef : null}
            onClick={() => onSelect(i)}
            className={`pill px-4 py-1.5 text-sm whitespace-nowrap flex-shrink-0 ${
              isActive
                ? 'bg-brand-500 text-gray-900 shadow-sm'
                : isDone
                ? 'bg-brand-100 text-brand-800 hover:bg-brand-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-400 hover:text-brand-700'
            }`}
          >
            {w}
          </button>
        )
      })}
    </div>
  )
}
