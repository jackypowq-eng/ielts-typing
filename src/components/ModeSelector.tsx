import React from 'react'
import { PracticeMode } from '../hooks/useWordPractice'

interface ModeSelectorProps {
  mode: PracticeMode
  onChange: (m: PracticeMode) => void
  disabled?: boolean
}

const MODES: { value: PracticeMode; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    value: 'sequential',
    label: '排序',
    desc: '按首字母',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6h18M3 12h12M3 18h6" />
      </svg>
    ),
  },
  {
    value: 'random',
    label: '随机',
    desc: '一次打对即结束',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8" cy="8" r="1.2" fill="currentColor" />
        <circle cx="16" cy="16" r="1.2" fill="currentColor" />
        <circle cx="16" cy="8" r="1.2" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: 'infinite',
    label: '无限',
    desc: '错词循环',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 4 23 10 17 10" />
        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
      </svg>
    ),
  },
]

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onChange, disabled }) => {
  return (
    <div className="grid grid-cols-3 w-full p-1 bg-gray-100 rounded-lg gap-1">
      {MODES.map((m) => {
        const active = m.value === mode
        return (
          <button
            key={m.value}
            disabled={disabled}
            onClick={() => onChange(m.value)}
            className={`min-w-0 flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-all ${
              active
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={m.desc}
          >
            {m.icon}
            <span className="truncate">{m.label}</span>
          </button>
        )
      })}
    </div>
  )
}
