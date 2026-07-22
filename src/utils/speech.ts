let cachedVoices: SpeechSynthesisVoice[] | null = null

function hasSpeech(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (!hasSpeech()) return []
  try {
    cachedVoices = window.speechSynthesis.getVoices()
  } catch {
    cachedVoices = []
  }
  return cachedVoices ?? []
}

export function pickEnglishVoice(): SpeechSynthesisVoice | undefined {
  const voices = loadVoices()
  if (!voices.length) return undefined
  return (
    voices.find((v) => v.lang.startsWith('en') && /female/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith('en'))
  )
}

/**
 * 按语言选择朗读嗓音：
 *  - zh 开头 → 优先中文嗓音（找不到则回退到默认第一个）
 *  - 其它 → 沿用英文嗓音
 */
export function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  if (lang.toLowerCase().startsWith('zh')) {
    const voices = loadVoices()
    if (!voices.length) return undefined
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ?? undefined
    )
  }
  return pickEnglishVoice()
}

export interface SpeakOptions {
  rate?: number
  lang?: string
  onEnd?: () => void
  onError?: () => void
}

const LOOP_GAP_MS = 700

let currentUtterance: SpeechSynthesisUtterance | null = null
let loopState: { text: string; opts?: SpeakOptions } | null = null
let loopTimer: number | null = null

function isSameLoopRequest(text: string, opts: SpeakOptions): boolean {
  if (!loopState || loopState.text !== text) return false
  const current = loopState.opts ?? {}
  return current.rate === (opts.rate ?? current.rate) && current.lang === (opts.lang ?? current.lang)
}

function scheduleLoopReplay(text: string): void {
  if (!hasSpeech()) return
  if (loopTimer !== null) clearTimeout(loopTimer)
  loopTimer = window.setTimeout(() => {
    loopTimer = null
    if (loopState && loopState.text === text) {
      speakText(text, { ...loopState.opts })
    }
  }, LOOP_GAP_MS)
}

export function speakText(text: string, opts: SpeakOptions = {}): void {
  if (!hasSpeech() || !text) return

  const u = new SpeechSynthesisUtterance(text)
  u.lang = opts.lang ?? 'en-US'
  u.rate = opts.rate ?? 0.9
  const voice = pickVoice(u.lang)
  if (voice) u.voice = voice

  currentUtterance = u
  u.onend = () => {
    currentUtterance = null
    opts.onEnd?.()
    if (loopState && loopState.text === text) {
      scheduleLoopReplay(text)
    }
  }
  u.onerror = () => {
    currentUtterance = null
    opts.onError?.()
    if (loopState && loopState.text === text) {
      scheduleLoopReplay(text)
    }
  }

  window.speechSynthesis.cancel()
  window.setTimeout(() => {
    try {
      window.speechSynthesis.speak(u)
    } catch {
      /* noop */
    }
  }, 30)
}

export function stopSpeaking(): void {
  currentUtterance = null
  try {
    if (hasSpeech()) {
      window.speechSynthesis.cancel()
    }
  } catch {
    /* noop */
  }
}

export function startLoop(text: string, opts: SpeakOptions = {}): void {
  if (!text) return
  if (isSameLoopRequest(text, opts)) return
  stopLoop()
  loopState = { text, opts }
  speakText(text, opts)
}

export function stopLoop(): void {
  loopState = null
  currentUtterance = null
  if (loopTimer !== null) {
    clearTimeout(loopTimer)
    loopTimer = null
  }
  try {
    if (hasSpeech()) {
      window.speechSynthesis.cancel()
    }
  } catch {
    /* noop */
  }
}

export function toggleLoop(text: string, opts: SpeakOptions = {}): boolean {
  if (loopState && loopState.text === text) {
    stopLoop()
    return false
  }
  startLoop(text, opts)
  return true
}

export function isLooping(): boolean {
  return loopState !== null
}

if (hasSpeech()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices()
  }
}
