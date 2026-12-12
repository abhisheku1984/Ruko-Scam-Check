import { useCallback, useEffect, useRef, useState } from 'react'
import { isSpeechSupported, loadVoices, speak, stopSpeaking } from '../lib/speech'
import type { LangId } from '../data/languages'

export interface UseSpeechResult {
  supported: boolean
  ready: boolean
  speaking: boolean
  /** crude 0–1 envelope derived from utterance boundaries */
  envelope: number
  say: (text: string, lang: LangId) => Promise<void>
  stop: () => void
}

export function useSpeech(): UseSpeechResult {
  const supported = isSpeechSupported()
  const [ready, setReady] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [envelope, setEnvelope] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)

  useEffect(() => {
    if (!supported) return
    let alive = true
    void loadVoices().then(() => {
      if (alive) setReady(true)
    })
    return () => {
      alive = false
      stopSpeaking()
    }
  }, [supported])

  const animate = useCallback((on: boolean) => {
    if (rafRef.current) clearTimeout(rafRef.current)
    if (!on) {
      setEnvelope(0)
      return
    }
    startRef.current = performance.now()
    // ~12fps is plenty for a mouth shape and keeps React renders cheap
    const tick = () => {
      const t = (performance.now() - startRef.current) / 1000
      const v =
        0.35 +
        Math.abs(Math.sin(t * 7.3)) * 0.35 +
        Math.abs(Math.sin(t * 13.1 + 1.2)) * 0.2 +
        Math.abs(Math.sin(t * 3.1)) * 0.1
      setEnvelope(Math.min(1, v))
      rafRef.current = window.setTimeout(tick, 84) as unknown as number
    }
    tick()
  }, [])

  const say = useCallback(
    (text: string, lang: LangId) =>
      new Promise<void>((resolve) => {
        if (!supported) {
          resolve()
          return
        }
        const started = speak(text, {
          lang,
          onStart: () => {
            setSpeaking(true)
            animate(true)
          },
          onEnd: () => {
            setSpeaking(false)
            animate(false)
            resolve()
          },
        })
        if (!started) {
          setSpeaking(false)
          resolve()
        }
      }),
    [animate, supported],
  )

  const stop = useCallback(() => {
    stopSpeaking()
    setSpeaking(false)
    animate(false)
  }, [animate])

  useEffect(
    () => () => {
      if (rafRef.current) clearTimeout(rafRef.current)
    },
    [],
  )

  return { supported, ready, speaking, envelope, say, stop }
}
