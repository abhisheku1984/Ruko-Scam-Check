import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'

export type AvatarState = 'idle' | 'listening' | 'speaking' | 'thinking' | 'safe' | 'alert'

interface RukoAvatarProps {
  state: AvatarState
  /** 0–1 live microphone level while listening */
  level?: number
  /** 0–1 speech envelope while speaking */
  talk?: number
  size?: number
  className?: string
  /** hide the outer aura for compact placements */
  compact?: boolean
}

/* Deterministic pseudo-noise so SSR and client agree */
function wave(t: number, seed: number) {
  return (
    Math.sin(t * 1.7 + seed) * 0.5 +
    Math.sin(t * 2.9 + seed * 1.7) * 0.3 +
    Math.sin(t * 4.3 + seed * 2.3) * 0.2
  )
}

export function RukoAvatar({
  state,
  level = 0,
  talk = 0,
  size = 320,
  className = '',
  compact = false,
}: RukoAvatarProps) {
  const reduce = useReducedMotion()
  const [blink, setBlink] = useState(false)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [mouth, setMouth] = useState(0.12)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef<number>(0)

  const isSpeaking = state === 'speaking'
  const isListening = state === 'listening'
  const isThinking = state === 'thinking'
  const warm = state === 'safe'
  const cold = state === 'alert'

  /* Blinking */
  useEffect(() => {
    if (reduce) return
    let alive = true
    let timer: number
    const loop = () => {
      if (!alive) return
      timer = window.setTimeout(() => {
        setBlink(true)
        window.setTimeout(() => {
          setBlink(false)
          if (Math.random() > 0.72) {
            window.setTimeout(() => {
              setBlink(true)
              window.setTimeout(() => setBlink(false), 90)
            }, 130)
          }
        }, 110)
        loop()
      }, 2400 + Math.random() * 3200)
    }
    loop()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [reduce])

  /* Idle eye drift + listening attention */
  useEffect(() => {
    if (reduce) return
    if (isListening) {
      setLook({ x: 0, y: -1 })
      return
    }
    const id = window.setInterval(() => {
      if (isSpeaking || isThinking) {
        setLook({ x: (Math.random() - 0.5) * 0.8, y: -2 })
      } else {
        setLook({ x: (Math.random() - 0.5) * 3.2, y: (Math.random() - 0.5) * 1.6 })
      }
    }, 2600)
    return () => clearInterval(id)
  }, [reduce, isSpeaking, isThinking, isListening])

  /* Lip sync — real envelope when talking, gentle chatter otherwise */
  useEffect(() => {
    if (reduce) {
      setMouth(isSpeaking ? 0.5 : 0.12)
      return
    }
    startRef.current = performance.now()
    const tick = (now: number) => {
      const t = (now - startRef.current) / 1000
      if (isSpeaking) {
        const chatter = Math.abs(wave(t * 9, 1.3)) * 0.55 + Math.abs(wave(t * 15, 0.7)) * 0.3
        const target = Math.min(1, 0.28 + talk * 1.1 + chatter * 0.5)
        setMouth((m) => m + (target - m) * 0.45)
      } else if (isListening) {
        setMouth((m) => m + (0.18 + Math.min(0.5, level * 1.4) - m) * 0.2)
      } else if (isThinking) {
        setMouth((m) => m + (0.14 + Math.sin(t * 2) * 0.04 - m) * 0.1)
      } else {
        setMouth((m) => m + (0.13 - m) * 0.08)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isSpeaking, isListening, isThinking, level, talk, reduce])

  const palette = useMemo(() => {
    if (cold)
      return { core: '#ff8a7a', mid: '#ff4d6d', deep: '#8a1230', glow: 'rgba(255,77,109,0.55)' }
    if (warm)
      return { core: '#a8f0d0', mid: '#2fd28a', deep: '#0b6b47', glow: 'rgba(47,210,138,0.5)' }
    if (isThinking)
      return { core: '#cfe2ff', mid: '#6d8dff', deep: '#22307a', glow: 'rgba(109,141,255,0.55)' }
    if (isListening)
      return { core: '#cdfaff', mid: '#38d6e8', deep: '#0b5a70', glow: 'rgba(56,214,232,0.5)' }
    return { core: '#d9d0ff', mid: '#7b61ff', deep: '#241a6b', glow: 'rgba(123,97,255,0.5)' }
  }, [cold, warm, isThinking, isListening])

  const eyeH = blink ? 2 : 18
  const eyeW = 13
  const mouthW = 44 + mouth * 16
  const mouthH = 5 + mouth * 34

  return (
    <div
      className={`ruko-avatar ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Ruko avatar, ${state}`}
    >
      {/* Outer aura */}
      {!compact && (
        <>
          <motion.div
            className="ruko-aura"
            style={{ background: `radial-gradient(circle, ${palette.glow} 0%, transparent 68%)` }}
            animate={
              reduce
                ? {}
                : {
                    scale: isSpeaking ? [1, 1.09, 1] : isListening ? [1, 1.05, 1] : [1, 1.03, 1],
                    opacity: isThinking ? [0.5, 0.85, 0.5] : [0.7, 0.95, 0.7],
                  }
            }
            transition={{ duration: isSpeaking ? 0.9 : 4.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {isListening &&
            [0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="ruko-ripple"
                style={{ borderColor: palette.mid }}
                initial={{ scale: 0.72, opacity: 0 }}
                animate={{ scale: [0.72, 1.35 + i * 0.08], opacity: [0.55, 0] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  delay: i * 0.75,
                  ease: 'easeOut',
                }}
              />
            ))}
          {isThinking &&
            [0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className="ruko-spark"
                style={{
                  left: `${50 + Math.cos((i / 4) * Math.PI * 2) * 46}%`,
                  top: `${50 + Math.sin((i / 4) * Math.PI * 2) * 46}%`,
                  background: palette.core,
                }}
                animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 0.4] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.32, ease: 'easeInOut' }}
              />
            ))}
        </>
      )}

      {/* Halo ring */}
      <motion.div
        className="ruko-halo"
        style={{
          background: `conic-gradient(from 0deg, transparent 0%, ${palette.core}55 18%, transparent 38%, ${palette.mid}66 62%, transparent 84%)`,
        }}
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: isThinking ? 3.2 : 14, repeat: Infinity, ease: 'linear' }}
      />

      {/* Orb body */}
      <motion.div
        className="ruko-orb"
        style={{
          background: `radial-gradient(circle at 32% 24%, ${palette.core} 0%, ${palette.mid} 38%, ${palette.deep} 78%, #05050c 100%)`,
          boxShadow: `0 0 ${size * 0.28}px ${palette.glow}, inset 0 -${size * 0.09}px ${size * 0.16}px rgba(0,0,0,0.55), inset 0 ${size * 0.05}px ${size * 0.11}px rgba(255,255,255,0.28)`,
        }}
        animate={
          reduce
            ? {}
            : {
                y: isSpeaking ? [0, -3, 0] : [0, -6, 0],
                scale: isListening && level > 0.05 ? 1 + Math.min(0.05, level * 0.07) : 1,
              }
        }
        transition={{
          y: { duration: isSpeaking ? 1.1 : 5.4, repeat: Infinity, ease: 'easeInOut' },
          scale: { duration: 0.18 },
        }}
      >
        {/* Inner turbulence */}
        <motion.div
          className="ruko-inner"
          animate={reduce ? {} : { rotate: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
          style={{
            background: `radial-gradient(circle at 62% 68%, ${palette.core}44 0%, transparent 52%), radial-gradient(circle at 24% 72%, ${palette.mid}55 0%, transparent 46%)`,
          }}
        />

        {/* Specular sheen */}
        <div className="ruko-sheen" />
        <div className="ruko-sheen ruko-sheen--low" />

        {/* Face */}
        <div className="ruko-face">
          <div className="ruko-eyes" style={{ transform: `translate(${look.x}px, ${look.y}px)` }}>
            {[0, 1].map((i) => (
              <motion.div
                key={i}
                className="ruko-eye"
                animate={{
                  height: eyeH,
                  opacity: blink ? 0.55 : 1,
                  width: isListening ? eyeW + 1.5 : eyeW,
                }}
                transition={{ duration: 0.09 }}
                style={{ background: '#0a0616' }}
              >
                <motion.span
                  className="ruko-eye-dot"
                  style={{ background: palette.core }}
                  animate={{ opacity: [0.55, 1, 0.55] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.div>
            ))}
          </div>

          <motion.div
            className="ruko-mouth"
            animate={{ width: mouthW, height: mouthH, opacity: 0.92 }}
            transition={{ duration: 0.1 }}
            style={{ background: '#0a0616', borderRadius: mouthH / 2 + 2 }}
          >
            <span className="ruko-tongue" style={{ background: `linear-gradient(180deg, transparent, ${palette.mid})` }} />
          </motion.div>

          {/* Cheeks */}
          <motion.span
            className="ruko-cheek"
            style={{ background: palette.core, left: '8%' }}
            animate={{ opacity: isListening || warm ? 0.55 : 0.22 }}
          />
          <motion.span
            className="ruko-cheek"
            style={{ background: palette.core, right: '8%' }}
            animate={{ opacity: isListening || warm ? 0.55 : 0.22 }}
          />
        </div>
      </motion.div>

      {/* Thinking dots orbit */}
      {isThinking && (
        <motion.div
          className="ruko-thinking"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              style={{ background: palette.core }}
              animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.16 }}
            />
          ))}
        </motion.div>
      )}
    </div>
  )
}
