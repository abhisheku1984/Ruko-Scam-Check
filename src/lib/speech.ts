import type { LangId } from '../data/languages'
import { LANGUAGES, getLanguage } from '../data/languages'

/* ------------------------------------------------------------------ *
 *  Voice catalogue
 * ------------------------------------------------------------------ */

let cachedVoices: SpeechSynthesisVoice[] = []

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function isRecognitionSupported(): boolean {
  const w = window as unknown as Record<string, unknown>
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition)
}

export function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSupported()) return Promise.resolve([])
  const synth = window.speechSynthesis
  const existing = synth.getVoices()
  if (existing.length) {
    cachedVoices = existing
    return Promise.resolve(existing)
  }
  return new Promise((resolve) => {
    let settled = false
    const done = () => {
      if (settled) return
      settled = true
      cachedVoices = synth.getVoices()
      resolve(cachedVoices)
    }
    synth.addEventListener('voiceschanged', done, { once: true })
    // Safari / some Android builds never fire the event
    setTimeout(done, 1200)
  })
}

export function availableVoices(): SpeechSynthesisVoice[] {
  return cachedVoices
}

/** Preferred-sounding voices first (Google/Microsoft/Apple neural voices). */
const QUALITY = [/google/i, /microsoft/i, /natural/i, /neural/i, /siri/i, /samantha/i, /aditi/i, /heera/i, /swara/i, /kalpana/i]

function rankVoice(v: SpeechSynthesisVoice): number {
  let score = 0
  QUALITY.forEach((re, i) => {
    if (re.test(v.name)) score += 20 - i * 2
  })
  if (!v.localService) score += 3
  return score
}

/**
 * Find the best voice for a language. Prefers an exact locale match,
 * then an Indian-English fallback (which sounds natural reading
 * transliterated Indic text), then any voice whose name hints at
 * the language.
 */
export function pickVoice(lang: LangId, voices: SpeechSynthesisVoice[] = cachedVoices): SpeechSynthesisVoice | null {
  if (!voices.length) return null
  const target = getLanguage(lang)
  const want = target.speech.toLowerCase()
  const base = want.split('-')[0]

  const exact = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === want)
  if (exact.length) return exact.sort((a, b) => rankVoice(b) - rankVoice(a))[0]

  const sameBase = voices.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === base)
  if (sameBase.length) {
    const india = sameBase.filter((v) => /-in\b/i.test(v.lang))
    if (india.length) return india.sort((a, b) => rankVoice(b) - rankVoice(a))[0]
    return sameBase.sort((a, b) => rankVoice(b) - rankVoice(a))[0]
  }

  const hinted = voices.filter((v) => {
    const name = v.name.toLowerCase()
    return target.voiceHints.some((h) => name.includes(h.toLowerCase()) || v.lang.toLowerCase().includes(h.toLowerCase()))
  })
  if (hinted.length) return hinted.sort((a, b) => rankVoice(b) - rankVoice(a))[0]

  // Fall back to Indian English so the reply is still spoken, then any English.
  const enIn = voices.find((v) => /^en-in/i.test(v.lang.replace('_', '-')))
  if (enIn) return enIn
  return voices.find((v) => /^en/i.test(v.lang)) ?? voices[0]
}

/** True when we can actually pronounce this language. */
export function hasVoiceFor(lang: LangId, voices: SpeechSynthesisVoice[] = cachedVoices): boolean {
  if (!voices.length) return false
  const v = pickVoice(lang, voices)
  if (!v) return false
  const targetBase = getLanguage(lang).speech.split('-')[0].toLowerCase()
  const voiceBase = v.lang.toLowerCase().split(/[-_]/)[0]
  return voiceBase === targetBase
}

export function languagesWithVoices(voices: SpeechSynthesisVoice[] = cachedVoices): LangId[] {
  return LANGUAGES.filter((l) => hasVoiceFor(l.id, voices)).map((l) => l.id)
}

/* ------------------------------------------------------------------ *
 *  Speech output
 * ------------------------------------------------------------------ */

export interface SpeakOptions {
  lang: LangId
  rate?: number
  pitch?: number
  volume?: number
  onStart?: () => void
  onEnd?: () => void
  /** Fires for speech-driven lip sync */
  onBoundary?: () => void
}

let currentUtterance: SpeechSynthesisUtterance | null = null

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return
  window.speechSynthesis.cancel()
  currentUtterance = null
}

export function speak(text: string, opts: SpeakOptions): boolean {
  if (!isSpeechSupported() || !text.trim()) return false
  stopSpeaking()
  const synth = window.speechSynthesis
  const utter = new SpeechSynthesisUtterance(text)
  const voice = pickVoice(opts.lang)
  if (voice) utter.voice = voice
  utter.lang = voice ? voice.lang : getLanguage(opts.lang).speech
  utter.rate = opts.rate ?? 0.95
  utter.pitch = opts.pitch ?? 1
  utter.volume = opts.volume ?? 1
  utter.onstart = () => opts.onStart?.()
  utter.onend = () => {
    currentUtterance = null
    opts.onEnd?.()
  }
  utter.onerror = () => {
    currentUtterance = null
    opts.onEnd?.()
  }
  utter.onboundary = () => opts.onBoundary?.()
  currentUtterance = utter
  // Chrome can silently drop an utterance queued in the same tick as cancel()
  setTimeout(() => synth.speak(utter), 40)
  return true
}

export function isSpeaking(): boolean {
  return isSpeechSupported() && window.speechSynthesis.speaking
}

export function currentSpeech(): SpeechSynthesisUtterance | null {
  return currentUtterance
}

/* ------------------------------------------------------------------ *
 *  Speech recognition
 * ------------------------------------------------------------------ */

export interface ListenOptions {
  lang: LangId
  /** use 'hi-IN' style override */
  locale?: string
  onPartial?: (text: string) => void
  onResult: (text: string) => void
  onError: (kind: 'denied' | 'unsupported' | 'no-speech' | 'unknown', message?: string) => void
  onEnd?: () => void
  continuous?: boolean
}

interface RecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((e: RecognitionEventLike) => void) | null
  onerror: ((e: { error?: string; message?: string }) => void) | null
  onend: (() => void) | null
  onstart: (() => void) | null
}

interface RecognitionEventLike {
  resultIndex: number
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>
}

let activeRecognition: RecognitionLike | null = null

export function stopListening(): void {
  if (activeRecognition) {
    try {
      activeRecognition.stop()
    } catch {
      /* ignore */
    }
    activeRecognition = null
  }
}

export function listen(opts: ListenOptions): boolean {
  const w = window as unknown as {
    SpeechRecognition?: new () => RecognitionLike
    webkitSpeechRecognition?: new () => RecognitionLike
  }
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition
  if (!Ctor) {
    opts.onError('unsupported')
    return false
  }
  stopListening()
  const rec = new Ctor()
  rec.lang = opts.locale ?? getLanguage(opts.lang).speech
  rec.continuous = opts.continuous ?? false
  rec.interimResults = true
  rec.maxAlternatives = 1

  let gotResult = false
  rec.onstart = () => {}
  rec.onresult = (event) => {
    let interim = ''
    let final = ''
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i]
      const transcript = res[0]?.transcript ?? ''
      if (res.isFinal) final += transcript
      else interim += transcript
    }
    if (interim) opts.onPartial?.(interim)
    if (final.trim()) {
      gotResult = true
      opts.onResult(final.trim())
    }
  }
  rec.onerror = (e) => {
    const err = e.error ?? ''
    if (err === 'not-allowed' || err === 'service-not-allowed') opts.onError('denied', e.message)
    else if (err === 'no-speech') opts.onError('no-speech', e.message)
    else if (err === 'language-not-supported' || err === 'bad-grammar') opts.onError('unsupported', e.message)
    else if (err === 'aborted') {
      /* user stopped */
    } else opts.onError('unknown', err)
  }
  rec.onend = () => {
    if (!gotResult) opts.onError('no-speech')
    opts.onEnd?.()
    if (activeRecognition === rec) activeRecognition = null
  }

  activeRecognition = rec
  try {
    rec.start()
    return true
  } catch {
    opts.onError('unknown', 'Could not start microphone')
    return false
  }
}

/**
 * Some browsers only allow `continuous = false` capture one phrase at a
 * time. This wraps `listen` so a natural pause restarts capture, giving
 * a "push to talk, keep talking" feel while remaining compatible.
 */
export function listenContinuous(opts: ListenOptions): () => void {
  let stopped = false
  const start = () => {
    if (stopped) return
    listen({
      ...opts,
      onEnd: () => {
        if (!stopped) setTimeout(start, 120)
        else opts.onEnd?.()
      },
    })
  }
  start()
  return () => {
    stopped = true
    stopListening()
    opts.onEnd?.()
  }
}
