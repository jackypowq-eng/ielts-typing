import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 极简按键音反馈 - 用 Web Audio API 合成，无需音频文件
 */
export interface UseAudioFeedbackReturn {
  enabled: boolean
  toggle: () => void
  setEnabled: (v: boolean) => void
  playCorrect: () => void
  playError: () => void
  playWordComplete: () => void
  playLevelComplete: () => void
}

const STORAGE_KEY = 'ielts-typing-audio-enabled'

export function useAudioFeedback(): UseAudioFeedbackReturn {
  const [enabled, setEnabledState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved === null ? true : saved === '1'
    } catch {
      return true
    }
  })

  const ctxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)

  // 懒加载 AudioContext
  const ensureCtx = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      ctxRef.current = new Ctor()
      const gain = ctxRef.current.createGain()
      gain.gain.value = 0.15
      gain.connect(ctxRef.current.destination)
      masterGainRef.current = gain
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => undefined)
    }
    return ctxRef.current
  }, [])

  // 播放单个 tone
  const tone = useCallback(
    (freq: number, durationMs: number, type: OscillatorType = 'sine', volume = 1) => {
      if (!enabled) return
      const ctx = ensureCtx()
      if (!ctx || !masterGainRef.current) return
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      osc.connect(g)
      g.connect(masterGainRef.current)
      const dur = durationMs / 1000
      g.gain.setValueAtTime(volume, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + dur)
    },
    [enabled, ensureCtx],
  )

  const playCorrect = useCallback(() => {
    // 短促高音 "叮"
    tone(880, 60, 'sine', 0.6)
  }, [tone])

  const playError = useCallback(() => {
    // 低沉短音 "嘟"
    tone(160, 120, 'square', 0.35)
  }, [tone])

  const playWordComplete = useCallback(() => {
    // 上升三和弦 C5 → E5 → G5
    tone(523.25, 80, 'sine', 0.7)
    setTimeout(() => tone(659.25, 80, 'sine', 0.7), 80)
    setTimeout(() => tone(783.99, 120, 'sine', 0.7), 160)
  }, [tone])

  const playLevelComplete = useCallback(() => {
    // 完整上行音阶 - 庆祝
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((f, i) => {
      setTimeout(() => tone(f, 150, 'sine', 0.8), i * 100)
    })
  }, [tone])

  const setEnabled = useCallback((v: boolean) => {
    setEnabledState(v)
    try {
      localStorage.setItem(STORAGE_KEY, v ? '1' : '0')
    } catch {
      /* noop */
    }
  }, [])

  const toggle = useCallback(() => {
    setEnabled(!enabled)
  }, [enabled, setEnabled])

  // 用户首次交互时恢复 AudioContext（浏览器策略）
  useEffect(() => {
    const resume = () => {
      ensureCtx()
    }
    window.addEventListener('keydown', resume, { once: true })
    window.addEventListener('click', resume, { once: true })
    return () => {
      window.removeEventListener('keydown', resume)
      window.removeEventListener('click', resume)
    }
  }, [ensureCtx])

  return {
    enabled,
    toggle,
    setEnabled,
    playCorrect,
    playError,
    playWordComplete,
    playLevelComplete,
  }
}
