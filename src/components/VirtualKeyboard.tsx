import React from 'react'

interface VirtualKeyboardProps {
  /** 当前应该按下的字符（已转小写）。例如 'A' 时仍传 'a'，由组件决定大写显示 */
  expectedChar: string | null
  /** 当前是否大写（capslock 或 shift 状态） */
  upperCase: boolean
  /** 最近一个按键的反馈状态 */
  lastKeyFeedback: { key: string; ok: boolean } | null
}

type KeyDef = {
  /** 小写（用于匹配 expectedChar） */
  lower: string
  /** 正常显示 */
  normal: string
  /** shift 后显示（如果不同） */
  shifted?: string
  /** 宽度（单位：1u = 标准键宽） */
  width?: number
  /** 类型 */
  kind?: 'modifier' | 'letter' | 'space' | 'action'
  label?: string
}

// 4 行键位定义
const ROW_1: KeyDef[] = [
  { lower: '`', normal: '`' },
  { lower: '1', normal: '1' },
  { lower: '2', normal: '2' },
  { lower: '3', normal: '3' },
  { lower: '4', normal: '4' },
  { lower: '5', normal: '5' },
  { lower: '6', normal: '6' },
  { lower: '7', normal: '7' },
  { lower: '8', normal: '8' },
  { lower: '9', normal: '9' },
  { lower: '0', normal: '0' },
  { lower: '-', normal: '-' },
  { lower: '=', normal: '=' },
  { lower: 'backspace', normal: 'back', width: 2, kind: 'action', label: 'back' },
]
const ROW_2: KeyDef[] = [
  { lower: 'tab', normal: 'tab', width: 1.5, kind: 'modifier', label: 'tab' },
  { lower: 'q', normal: 'Q', shifted: 'Q' },
  { lower: 'w', normal: 'W' },
  { lower: 'e', normal: 'E' },
  { lower: 'r', normal: 'R' },
  { lower: 't', normal: 'T' },
  { lower: 'y', normal: 'Y' },
  { lower: 'u', normal: 'U' },
  { lower: 'i', normal: 'I' },
  { lower: 'o', normal: 'O' },
  { lower: 'p', normal: 'P' },
  { lower: '[', normal: '[' },
  { lower: ']', normal: ']' },
  { lower: '\\', normal: '\\', width: 1.5 },
]
const ROW_3: KeyDef[] = [
  { lower: 'caps', normal: 'caps', width: 1.75, kind: 'modifier', label: 'caps' },
  { lower: 'a', normal: 'A' },
  { lower: 's', normal: 'S' },
  { lower: 'd', normal: 'D' },
  { lower: 'f', normal: 'F' },
  { lower: 'g', normal: 'G' },
  { lower: 'h', normal: 'H' },
  { lower: 'j', normal: 'J' },
  { lower: 'k', normal: 'K' },
  { lower: 'l', normal: 'L' },
  { lower: ';', normal: ';' },
  { lower: "'", normal: "'" },
  { lower: 'enter', normal: 'enter', width: 2.25, kind: 'action', label: 'enter' },
]
const ROW_4: KeyDef[] = [
  { lower: 'shift', normal: 'shift', width: 2.25, kind: 'modifier', label: 'shift' },
  { lower: 'z', normal: 'Z' },
  { lower: 'x', normal: 'X' },
  { lower: 'c', normal: 'C' },
  { lower: 'v', normal: 'V' },
  { lower: 'b', normal: 'B' },
  { lower: 'n', normal: 'N' },
  { lower: 'm', normal: 'M' },
  { lower: ',', normal: ',' },
  { lower: '.', normal: '.' },
  { lower: '/', normal: '/' },
  { lower: 'shift', normal: 'shift', width: 2.75, kind: 'modifier', label: 'shift' },
]
const ROW_5: KeyDef[] = [
  { lower: 'ctrl', normal: 'ctrl', width: 1.25, kind: 'modifier', label: 'ctrl' },
  { lower: 'win', normal: 'win', width: 1.25, kind: 'modifier', label: 'win' },
  { lower: 'alt', normal: 'alt', width: 1.25, kind: 'modifier', label: 'alt' },
  { lower: ' ', normal: '', width: 6.25, kind: 'space' },
  { lower: 'alt', normal: 'alt', width: 1.25, kind: 'modifier', label: 'alt' },
  { lower: 'win', normal: 'win', width: 1.25, kind: 'modifier', label: 'win' },
  { lower: 'ctrl', normal: 'ctrl', width: 1.25, kind: 'modifier', label: 'ctrl' },
]

const ROWS: KeyDef[][] = [ROW_1, ROW_2, ROW_3, ROW_4, ROW_5]

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  expectedChar,
  upperCase,
  lastKeyFeedback,
}) => {
  const expectedLower = expectedChar ? expectedChar.toLowerCase() : null

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-3 sm:p-4 relative overflow-hidden">
      <div className="space-y-1.5">
        {ROWS.map((row, ri) => (
          <div key={ri} className="flex gap-1.5 justify-center">
            {row.map((k, ki) => {
              const w = k.width ?? 1
              const isExpected = expectedLower === k.lower
              const isLast = lastKeyFeedback && lastKeyFeedback.key === k.lower
              const isOk = isLast && lastKeyFeedback?.ok
              const isBad = isLast && !lastKeyFeedback?.ok

              const baseClass =
                'h-10 sm:h-11 rounded-md flex items-center justify-center text-xs sm:text-sm font-medium select-none'
              const widthStyle = { width: `calc(${w} * 2.4rem + ${(w - 1) * 0.375}rem)` }

              if (k.kind === 'space') {
                return (
                  <div
                    key={`${ri}-${ki}`}
                    style={widthStyle}
                    className={`${baseClass} key-base text-transparent`}
                  >
                    space
                  </div>
                )
              }

              if (k.kind === 'modifier' || k.kind === 'action') {
                return (
                  <div
                    key={`${ri}-${ki}`}
                    style={widthStyle}
                    className={`${baseClass} key-base text-gray-500 capitalize`}
                  >
                    {k.label || k.normal}
                  </div>
                )
              }

              // 字母 / 符号键
              const show = upperCase ? (k.shifted || k.normal) : k.normal
              const stateClass = isExpected
                ? 'key-active'
                : isOk
                ? 'key-correct'
                : isBad
                ? 'key-error'
                : 'key-base'

              return (
                <div
                  key={`${ri}-${ki}`}
                  style={widthStyle}
                  className={`${baseClass} ${stateClass}`}
                >
                  {show}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* 手部插画（装饰） */}
      <HandsOverlay />
    </div>
  )
}

/** 简化的手部轮廓，呼应参考图手部插画 */
const HandsOverlay: React.FC = () => (
  <svg
    viewBox="0 0 800 280"
    className="pointer-events-none absolute -bottom-12 left-1/2 -translate-x-1/2 w-[80%] max-w-2xl opacity-50"
    fill="none"
    stroke="#9CA3AF"
    strokeWidth="1.5"
  >
    {/* 左手 */}
    <path
      d="M120 240
         C 130 200, 145 170, 165 145
         L 200 120
         C 220 110, 240 115, 248 130
         L 252 145
         C 262 130, 280 128, 288 142
         C 296 156, 295 175, 290 190
         L 282 215
         C 280 232, 270 248, 252 252
         L 175 260
         C 150 262, 128 256, 120 240 Z"
      fill="#F9FAFB"
    />
    {/* 左手腕 */}
    <path d="M120 240 L 95 280 L 165 280 L 175 260" fill="#F3F4F6" />

    {/* 右手 */}
    <path
      d="M680 240
         C 670 200, 655 170, 635 145
         L 600 120
         C 580 110, 560 115, 552 130
         L 548 145
         C 538 130, 520 128, 512 142
         C 504 156, 505 175, 510 190
         L 518 215
         C 520 232, 530 248, 548 252
         L 625 260
         C 650 262, 672 256, 680 240 Z"
      fill="#F9FAFB"
    />
    <path d="M680 240 L 705 280 L 635 280 L 625 260" fill="#F3F4F6" />
  </svg>
)
