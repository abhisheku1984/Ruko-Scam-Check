import { useEffect, useRef, useState } from 'react'

/**
 * Requests the microphone and exposes a smoothed 0–1 loudness value for
 * animating Ruko's face while the user talks. Falls back to a gentle
 * synthetic pulse when mic access is unavailable so the avatar never
 * looks frozen.
 */
export function useMicLevel(active: boolean): { level: number; error: string | null } {
  const [level, setLevel] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const raf = useRef<number | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    if (!active) {
      setLevel(0)
      return
    }

    let cancelled = false
    let smoothed = 0
    let fallbackStart = performance.now()

    const cleanup = () => {
      if (raf.current) cancelAnimationFrame(raf.current)
      raf.current = null
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      ctxRef.current?.close().catch(() => {})
      ctxRef.current = null
    }

    const synthetic = () => {
      const t = (performance.now() - fallbackStart) / 1000
      const v = 0.16 + Math.abs(Math.sin(t * 2.4)) * 0.12 + Math.abs(Math.sin(t * 6.1)) * 0.06
      const next = smoothed + (v - smoothed) * 0.1
      if (Math.abs(next - smoothed) > 0.02) setLevel(next)
      smoothed = next
      raf.current = requestAnimationFrame(synthetic)
    }

    const run = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('no mediaDevices')
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        const AudioCtor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AudioCtor) throw new Error('no AudioContext')
        const ctx = new AudioCtor()
        ctxRef.current = ctx
        if (ctx.state === 'suspended') await ctx.resume()
        const source = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 1024
        analyser.smoothingTimeConstant = 0.75
        source.connect(analyser)
        const data = new Float32Array(analyser.fftSize)

        const tick = () => {
          if (cancelled) return
          analyser.getFloatTimeDomainData(data)
          let sum = 0
          for (let i = 0; i < data.length; i++) sum += data[i] * data[i]
          const rms = Math.sqrt(sum / data.length)
          // Map typical speech RMS (~0.01–0.2) into 0–1
          const norm = Math.min(1, Math.pow(rms * 9, 0.7))
          const next = smoothed + (norm - smoothed) * 0.25
          if (Math.abs(next - smoothed) > 0.015) setLevel(next)
          smoothed = next
          raf.current = requestAnimationFrame(tick)
        }
        tick()
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'mic unavailable')
        synthetic()
      }
    }

    void run()
    return () => {
      cancelled = true
      cleanup()
    }
  }, [active])

  return { level, error }
}
