import React from 'react'

interface StatsPanelProps {
  wpm: number         // 字符/分钟 (cpm 风格) 或 字/分钟
  accuracy: number    // 0-100
  elapsed: number     // 秒
  totalWords: number
  completedWords: number
}

export const StatsPanel: React.FC<StatsPanelProps> = ({
  wpm,
  accuracy,
  elapsed,
  totalWords,
  completedWords,
}) => {
  return (
    <div className="text-sm text-gray-600 space-y-5 select-none">
      <StatBlock label="速度" value={`${wpm}`} unit="字/分钟" size="md" />
      <StatBlock label="准确率" value={`${accuracy}`} unit="%" size="xl" />
      <StatBlock label="用时" value={`${elapsed}`} unit="秒" size="md" />
      <StatBlock
        label="进度"
        value={`${completedWords}/${totalWords}`}
        unit="词"
        size="md"
      />
    </div>
  )
}

const StatBlock: React.FC<{
  label: string
  value: string
  unit: string
  size?: 'md' | 'xl'
}> = ({ label, value, unit, size = 'md' }) => (
  <div>
    <div className="text-xs text-gray-400 mb-1">{label}</div>
    <div className="flex items-baseline gap-1">
      <span
        className={`font-bold text-gray-700 leading-none ${
          size === 'xl' ? 'text-4xl' : 'text-2xl'
        }`}
      >
        {value}
      </span>
      <span className="text-xs text-gray-400">{unit}</span>
    </div>
  </div>
)
