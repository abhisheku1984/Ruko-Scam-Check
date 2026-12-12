import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUp,
  BadgeCheck,
  ChevronRight,
  Copy,
  Ear,
  AlertTriangle,
  MessageCircle,
  Mic,
  MicOff,
  PhoneCall,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { analyze, type Analysis } from '../lib/analyze'
import { composeReply, greetingFor } from '../i18n/compose'
import { rukoLocale, type VerdictId } from '../i18n/ruko'
import { LANGUAGES, getLanguage, type LangId } from '../data/languages'
import { isRecognitionSupported, listen, stopListening } from '../lib/speech'
import { useMicLevel } from '../hooks/useMicLevel'
import { useSpeech } from '../hooks/useSpeech'
import { RukoAvatar, type AvatarState } from './RukoAvatar'

export interface HistoryEntry {
  id: string
  text: string
  score: number
  verdict: VerdictId
  lang: LangId
  at: number
}

interface Message {
  id: string
  role: 'ruko' | 'user'
  text: string
  analysis?: Analysis
  at: number
  lang?: LangId
  reply?: ReturnType<typeof composeReply>
}

interface RukoConsoleProps {
  lang: LangId
  onLangChange: (lang: LangId) => void
  voiceLangs: LangId[]
  autoSpeak: boolean
  onAutoSpeakChange: (v: boolean) => void
  history: HistoryEntry[]
  onHistoryAdd: (entry: HistoryEntry) => void
  onHistoryClear: () => void
  /** External prompt injected from the page (sample cards, hero CTA) */
  incoming: string | null
  onIncomingConsumed: () => void
}

const uid = () => Math.random().toString(36).slice(2, 10)

const VERDICT_ICON: Record<VerdictId, typeof ShieldCheck> = {
  safe: ShieldCheck,
  suspicious: AlertTriangle,
  danger: ShieldAlert,
}

const VERDICT_COLOR: Record<VerdictId, string> = {
  safe: '#2fd28a',
  suspicious: '#ffb340',
  danger: '#ff4d6d',
}

export function RukoConsole({
  lang,
  onLangChange,
  voiceLangs,
  autoSpeak,
  onAutoSpeakChange,
  history,
  onHistoryAdd,
  onHistoryClear,
  incoming,
  onIncomingConsumed,
}: RukoConsoleProps) {
  const t = useMemo(() => rukoLocale(lang), [lang])
  const language = getLanguage(lang)
  const speech = useSpeech()

  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: uid(),
      role: 'ruko',
      text: greetingFor(lang),
      at: Date.now(),
      lang,
    },
  ])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const [listening, setListening] = useState(false)
  const [partial, setPartial] = useState('')
  const [mode, setMode] = useState<'chat' | 'speak'>('chat')
  const [muted, setMuted] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const partialRef = useRef('')
  const stopRef = useRef<(() => void) | null>(null)
  const langRef = useRef(lang)
  langRef.current = lang
  const { level } = useMicLevel(listening && mode === 'speak')

  // Keep greeting in sync when the user changes language before chatting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'ruko' && !prev[0].analysis) {
        return [{ ...prev[0], text: greetingFor(lang), lang }]
      }
      return prev
    })
  }, [lang])

  useEffect(() => {
    if (!notice) return
    const id = window.setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(id)
  }, [notice])

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      const el = scrollRef.current
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    })
  }, [])

  useEffect(scrollToBottom, [messages, thinking, scrollToBottom])

  /* ---------------- Answering ---------------- */

  const answer = useCallback(
    (raw: string) => {
      const text = raw.trim()
      if (!text) return
      setThinking(true)
      const userMsg: Message = { id: uid(), role: 'user', text, at: Date.now(), lang: langRef.current }
      setMessages((prev) => [...prev, userMsg])

      window.setTimeout(() => {
        const result = analyze(text)
        const replyLang = langRef.current
        const reply = composeReply({ analysis: result, lang: replyLang })
        const rukoMsg: Message = {
          id: uid(),
          role: 'ruko',
          text: reply.speech,
          analysis: result,
          at: Date.now(),
          lang: replyLang,
          reply,
        }
        setMessages((prev) => [...prev, rukoMsg])
        setThinking(false)
        onHistoryAdd({
          id: rukoMsg.id,
          text,
          score: result.score,
          verdict: result.verdict,
          lang: replyLang,
          at: rukoMsg.at,
        })
        if (autoSpeak && !muted && speech.supported) {
          setSpeakingId(rukoMsg.id)
          void speech.say(reply.speech, replyLang).then(() => setSpeakingId(null))
        }
      }, 520)
    },
    [autoSpeak, muted, speech, onHistoryAdd],
  )

  /* External prompts (sample cards / hero) */
  useEffect(() => {
    if (incoming) {
      answer(incoming)
      onIncomingConsumed()
    }
  }, [incoming, answer, onIncomingConsumed])

  /* ---------------- Mic ---------------- */

  const toggleMic = useCallback(() => {
    if (listening) {
      stopListening()
      stopRef.current?.()
      stopRef.current = null
      setListening(false)
      if (partialRef.current.trim()) {
        const said = partialRef.current.trim()
        partialRef.current = ''
        setPartial('')
        answer(said)
      }
      return
    }
    if (!isRecognitionSupported()) {
      setNotice(
        langRef.current === 'en'
          ? 'Voice input needs Chrome, Edge or Safari. You can type instead.'
          : 'आवाज़ से बोलने के लिए Chrome, Edge या Safari खोलें। आप टाइप भी कर सकते हैं।',
      )
      return
    }
    speech.stop()
    setPartial('')
    partialRef.current = ''
    setListening(true)
    setMode('speak')
    let shouldRestart = true
    const start = () => {
      if (!shouldRestart) return
      listen({
        lang: langRef.current,
        onPartial: (text) => {
          partialRef.current = text
          setPartial(text)
        },
        onResult: (text) => {
          partialRef.current = text
          setPartial(text)
          shouldRestart = false
          stopListening()
          setListening(false)
          window.setTimeout(() => {
            setPartial('')
            partialRef.current = ''
            answer(text)
          }, 380)
        },
        onError: (kind) => {
          if (kind === 'denied') {
            shouldRestart = false
            setListening(false)
            setNotice(t.micDenied)
          } else if (kind === 'unsupported') {
            shouldRestart = false
            setListening(false)
            setNotice(langRef.current === 'en' ? 'Voice input is not supported here.' : t.micDenied)
          }
        },
        onEnd: () => {
          if (shouldRestart && partialRef.current.trim()) {
            shouldRestart = false
            const said = partialRef.current.trim()
            setListening(false)
            setTimeout(() => {
              setPartial('')
              partialRef.current = ''
              answer(said)
            }, 250)
          } else if (shouldRestart) {
            setTimeout(start, 260)
          }
        },
      })
    }
    start()
    stopRef.current = () => {
      shouldRestart = false
    }
  }, [listening, answer, speech, t])

  /* Stop mic when unmounting */
  useEffect(
    () => () => {
      stopListening()
      stopRef.current?.()
    },
    [],
  )

  /* ---------------- Voice controls ---------------- */

  const speakMessage = useCallback(
    (msg: Message) => {
      if (!speech.supported) {
        setNotice(t.noVoice)
        return
      }
      if (speakingId === msg.id) {
        speech.stop()
        setSpeakingId(null)
        return
      }
      setSpeakingId(msg.id)
      void speech.say(msg.text, msg.lang ?? langRef.current).then(() => setSpeakingId(null))
    },
    [speech, speakingId, t],
  )

  const toggleMute = () => {
    if (!muted) {
      speech.stop()
      setSpeakingId(null)
    }
    setMuted((m) => !m)
  }

  const newChat = () => {
    speech.stop()
    setSpeakingId(null)
    setThinking(false)
    setMessages([{ id: uid(), role: 'ruko', text: greetingFor(lang), at: Date.now(), lang }])
  }

  /* ---------------- Derived UI ---------------- */

  const lastAnalysis = [...messages].reverse().find((m) => m.analysis)?.analysis
  const avatarState: AvatarState = listening
    ? 'listening'
    : thinking
      ? 'thinking'
      : speech.speaking
        ? 'speaking'
        : lastAnalysis?.verdict === 'danger'
          ? 'alert'
          : lastAnalysis?.verdict === 'safe'
            ? 'safe'
            : 'idle'

  const statusLabel = listening
    ? t.listening
    : thinking
      ? t.thinking
      : speech.speaking
        ? lang === 'en'
          ? 'Speaking…'
          : language.greeting.split(/[।.?!]/)[0]
        : autoSpeak && !muted
          ? lang === 'en'
            ? 'Voice replies on'
            : 'आवाज़ चालू'
          : lang === 'en'
            ? 'Voice replies off'
            : 'आवाज़ बंद'

  const showSuggestions = messages.length <= 2 && !thinking && !listening

  const suggestions = useMemo(() => {
    const pool: Record<LangId, string[]> = {
      hi: [
        'मुझे OTP माँगने वाला फोन आया',
        'प्रिय ग्राहक, आपका SBI खाता 24 घंटे में बंद हो जाएगा। KYC अपडेट करें: http://sbi-kyc-verify.xyz/login',
        'मुझे 25 लाख की लॉटरी लगी है, क्या यह सच है?',
      ],
      en: [
        'Someone called and asked for my OTP',
        'Dear customer your SBI account will be blocked in 24 hours. Update KYC: http://sbi-kyc-verify.xyz/login',
        'I got an SMS saying I won 25 lakh. Is it real?',
      ],
      bn: [
        'কেউ ফোন করে OTP চাইছে',
        'প্রিয় গ্রাহক, আপনার ব্যাঙ্ক অ্যাকাউন্ট ২৪ ঘণ্টায় বন্ধ হবে। KYC আপডেট করুন: http://sbi-kyc-verify.xyz',
        'আমি ২৫ লাখ লটারি জিতেছি, এটা সত্যি?',
      ],
      ta: [
        'ஒருவர் போனில் OTP கேட்கிறார்',
        'உங்கள் வங்கிக் கணக்கு 24 மணி நேரத்தில் முடக்கப்படும். KYC அப்டேட்: http://sbi-kyc-verify.xyz',
        'நான் 25 லட்சம் லாட்டரி வென்றேன், உண்மையா?',
      ],
      te: [
        'ఎవరో కాల్ చేసి OTP అడుగుతున్నారు',
        'మీ బ్యాంక్ ఖాతా 24 గంటల్లో బ్లాక్ అవుతుంది. KYC అప్డేట్: http://sbi-kyc-verify.xyz',
        'నేను 25 లక్షల లాటరీ గెలిచాను, నిజమా?',
      ],
      mr: [
        'कोणीतरी फोन करून OTP मागत आहे',
        'तुमचे बँक खाते २४ तासांत बंद होईल. KYC अपडेट करा: http://sbi-kyc-verify.xyz',
        'मला २५ लाखांची लॉटरी लागली, खरं आहे का?',
      ],
      kn: [
        'ಯಾರೋ ಕರೆ ಮಾಡಿ OTP ಕೇಳುತ್ತಿದ್ದಾರೆ',
        'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ 24 ಗಂಟೆಗಳಲ್ಲಿ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ. KYC ಅಪ್‌ಡೇಟ್: http://sbi-kyc-verify.xyz',
        'ನಾನು 25 ಲಕ್ಷ ಲಾಟರಿ ಗೆದ್ದಿದ್ದೇನೆ, ನಿಜವೇ?',
      ],
      ml: [
        'ആരോ വിളിച്ച് OTP ആവശ്യപ്പെടുന്നു',
        'നിങ്ങളുടെ ബാങ്ക് അക്കൗണ്ട് 24 മണിക്കൂറിൽ ബ്ലോക്ക് ആകും. KYC അപ്ഡേറ്റ്: http://sbi-kyc-verify.xyz',
        'ഞാൻ 25 ലക്ഷം ലോട്ടറി നേടി, ഇത് സത്യമാണോ?',
      ],
      gu: [
        'કોઈ ફોન કરીને OTP માંગે છે',
        'તમારું બેંક ખાતું 24 કલાકમાં બ્લોક થશે. KYC અપડેટ: http://sbi-kyc-verify.xyz',
        'મેં 25 લાખની લોટરી જીતી, શું આ સાચું છે?',
      ],
      pa: [
        'ਕੋਈ ਫੋਨ ਕਰਕੇ OTP ਮੰਗ ਰਿਹਾ ਹੈ',
        'ਤੁਹਾਡਾ ਬੈਂਕ ਖਾਤਾ 24 ਘੰਟਿਆਂ ਵਿੱਚ ਬਲਾਕ ਹੋਵੇਗਾ। KYC ਅਪਡੇਟ: http://sbi-kyc-verify.xyz',
        'ਮੈਂ 25 ਲੱਖ ਦੀ ਲਾਟਰੀ ਜਿੱਤੀ, ਕੀ ਇਹ ਸੱਚ ਹੈ?',
      ],
      or: [
        'କେହି ଫୋନ୍ କରି OTP ମାଗୁଛନ୍ତି',
        'ଆପଣଙ୍କ ବ୍ୟାଙ୍କ ଖାତା 24 ଘଣ୍ଟାରେ ବନ୍ଦ ହେବ। KYC ଅପଡେଟ୍: http://sbi-kyc-verify.xyz',
        'ମୁଁ 25 ଲକ୍ଷ ଲଟେରୀ ଜିତିଛି, ଏହା ସତ୍ୟ କି?',
      ],
      as: [
        'কোনোবাই ফোন কৰি OTP বিচাৰিছে',
        'আপোনাৰ বেংক একাউণ্ট 24 ঘণ্টাত বন্ধ হ’ব। KYC আপডেট: http://sbi-kyc-verify.xyz',
        'মই 25 লাখ লটাৰী জিকিলোঁ, ই সঁচা নেকি?',
      ],
      ur: [
        'کسی نے فون کر کے OTP مانگا',
        'آپ کا بینک اکاؤنٹ 24 گھنٹوں میں بند ہو جائے گا۔ KYC اپ ڈیٹ: http://sbi-kyc-verify.xyz',
        'میں نے 25 لاکھ کی لاٹری جیتی، کیا یہ سچ ہے؟',
      ],
    }
    return pool[lang] ?? pool.hi
  }, [lang])

  const submit = () => {
    if (!draft.trim()) return
    const text = draft
    setDraft('')
    if (listening) {
      stopListening()
      stopRef.current?.()
      stopRef.current = null
      setListening(false)
      setPartial('')
    }
    answer(text)
  }

  const copyMsg = (text: string) => {
    void navigator.clipboard?.writeText(text).then(() => setNotice('Copied'))
  }

  const charLimit = 1200
  const overLimit = draft.length > charLimit

  return (
    <div className="console" id="ruko-app">
      <div className="console-main">
        <div className="console-top">
          <div className="console-identity">
            <RukoAvatar state={avatarState} size={42} compact level={level} talk={speech.envelope} />
            <div>
              <div className="console-name">
                Ruko
                <BadgeCheck size={15} style={{ color: 'var(--violet-soft)' }} aria-label="Verified assistant" />
              </div>
              <div className="console-status">
                <span className="dot" style={{ background: VERDICT_COLOR[avatarState === 'alert' ? 'danger' : 'safe'] }} />
                {statusLabel}
              </div>
            </div>
          </div>

          <div className="console-tabs" role="tablist" aria-label="Input mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'chat'}
              className="console-tab"
              data-active={mode === 'chat'}
              onClick={() => {
                setMode('chat')
                if (listening) toggleMic()
              }}
            >
              <MessageCircle size={13} />
              {t.chatTab}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'speak'}
              className="console-tab"
              data-active={mode === 'speak'}
              onClick={() => setMode('speak')}
            >
              <Waves size={13} />
              {t.speakTab}
            </button>
          </div>

          <button type="button" className="icon-btn" onClick={newChat} title={t.newChat} aria-label={t.newChat}>
            <Plus size={16} />
          </button>
        </div>

        <div className="chat-scroll" ref={scrollRef} aria-live="polite">
          {messages.map((m) => (
            <ChatMessage
              key={m.id}
              msg={m}
              lang={lang}
              speaking={speakingId === m.id}
              onSpeak={() => speakMessage(m)}
              onCopy={copyMsg}
              canSpeak={speech.supported}
            />
          ))}

          <AnimatePresence>
            {thinking && (
              <motion.div
                className="msg msg--ruko"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="msg-avatar">
                  <RukoAvatar state="thinking" size={34} compact />
                </div>
                <div className="msg-body">
                  <div className="msg-bubble" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="wavebars" aria-hidden>
                      {[0, 1, 2, 3, 4].map((i) => (
                        <motion.i
                          key={i}
                          style={{ background: 'var(--violet-soft)' }}
                          animate={{ height: [4, 13, 5, 11, 4] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
                        />
                      ))}
                    </span>
                    {t.thinking}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="composer">
          <AnimatePresence>
            {(listening || partial) && (
              <motion.div
                className="listening-strip"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                style={{ marginBottom: 10 }}
              >
                <Ear size={15} />
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {partial || t.listeningHint}
                </span>
                <span className="wavebars" aria-hidden>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <i
                      key={i}
                      style={{
                        height: `${4 + Math.min(1, level * (0.7 + (i % 4) * 0.5)) * 13}px`,
                        opacity: 0.5 + Math.min(1, level * 1.6) * 0.5,
                      }}
                    />
                  ))}
                </span>
                <button
                  type="button"
                  className="msg-tool"
                  onClick={toggleMic}
                  style={{ color: '#b6f4fb' }}
                  aria-label={t.stop}
                >
                  <Square size={11} /> {t.stop}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {notice && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <p className="p-small" style={{ margin: '0 4px 10px', color: 'var(--amber)' }}>
                  {notice}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {showSuggestions ? (
            <div className="suggestions">
              {suggestions.map((s) => (
                <button key={s} type="button" className="suggestion" onClick={() => { setMode('chat'); answer(s) }}>
                  {s}
                </button>
              ))}
            </div>
          ) : null}

          <div className="composer-box">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  if (!overLimit) submit()
                }
              }}
              placeholder={t.placeholder}
              rows={1}
              dir={language.dir}
              aria-label={t.placeholder}
              maxLength={charLimit + 200}
            />
            <button
              type="button"
              className="mic-btn"
              data-live={listening}
              onClick={toggleMic}
              aria-label={listening ? t.stop : t.speak}
              title={listening ? t.stop : t.speak}
            >
              {listening ? <MicOff size={17} /> : <Mic size={17} />}
            </button>
            <button
              type="button"
              className="send-btn"
              onClick={submit}
              disabled={!draft.trim() || overLimit}
              aria-label={t.send}
            >
              <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          </div>

          <div className="composer-foot">
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <ShieldCheck size={12} /> {lang === 'en' ? 'Nothing ever leaves your device' : 'आपका डेटा डिवाइस पर ही रहता है'}
            </span>
            <span className="mono" style={{ marginLeft: 'auto' }}>
              {draft.length > 0 ? `${draft.length}/${charLimit}` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Side panel */}
      <aside className="side">
        <div className="side-avatar">
          <RukoAvatar state={avatarState} size={132} level={level} talk={speech.envelope} />
          <div>
            <div className="side-avatar-name">
              Ruko
              <Sparkles size={14} style={{ color: 'var(--violet-soft)' }} />
            </div>
            <p className="side-avatar-sub">{language.tagline}</p>
          </div>
        </div>

        <div className="side-block">
          <div className="side-label">
            <span>Language</span>
            <span>{language.english}</span>
          </div>
          <select
            className="side-lang-select"
            value={lang}
            onChange={(e) => onLangChange(e.target.value as LangId)}
            aria-label="Language"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.native} — {l.english}
              </option>
            ))}
          </select>
          <div className="voice-status">
            {voiceLangs.includes(lang) ? (
              <>
                <span className="voice-badge" /> {lang === 'en' ? 'Natural voice found' : 'आवाज़ उपलब्ध है'}
              </>
            ) : (
              <>
                <VolumeX size={12} /> {lang === 'en' ? 'System voice unavailable — text only' : 'इस भाषा की आवाज़ अभी उपलब्ध नहीं'}
              </>
            )}
          </div>
        </div>

        <div className="side-block">
          <div className="toggle-row">
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {t.speakReply}
            </span>
            <button
              type="button"
              className="toggle"
              data-on={autoSpeak && !muted}
              onClick={() => {
                if (muted) {
                  setMuted(false)
                  onAutoSpeakChange(true)
                } else {
                  toggleMute()
                }
              }}
              aria-pressed={autoSpeak && !muted}
              aria-label={muted ? t.unmute : t.mute}
            >
              <i />
            </button>
          </div>
          <div className="toggle-row">
            <span>{lang === 'en' ? 'Auto-speak answers' : 'जवाब अपने आप बोलें'}</span>
            <button
              type="button"
              className="toggle"
              data-on={autoSpeak}
              onClick={() => {
                if (autoSpeak) speech.stop()
                onAutoSpeakChange(!autoSpeak)
              }}
              aria-pressed={autoSpeak}
              aria-label="Auto-speak"
            >
              <i />
            </button>
          </div>
        </div>

        <div className="side-block" style={{ gridTemplateColumns: '1fr', paddingBottom: 4 }}>
          <div className="side-label">
            <span>{lang === 'en' ? 'Recent checks' : 'हाल की जाँच'}</span>
            {history.length > 0 && (
              <button type="button" className="msg-tool" onClick={onHistoryClear} style={{ padding: 0, fontSize: '0.66rem' }}>
                <RotateCcw size={10} /> {t.clearChat}
              </button>
            )}
          </div>
        </div>

        <div className="side-history">
          {history.length === 0 ? (
            <p className="empty-hint">
              {lang === 'en'
                ? 'Your checked messages appear here — only on this device.'
                : 'आपके जाँचे गए संदेश यहाँ दिखेंगे — सिर्फ़ इस डिवाइस पर।'}
            </p>
          ) : (
            history.slice(0, 12).map((h) => (
              <button
                key={h.id}
                type="button"
                className="history-item"
                disabled={thinking || listening}
                onClick={() => {
                  if (thinking || listening) return
                  setMode('chat')
                  answer(h.text)
                }}
                style={{ opacity: thinking || listening ? 0.5 : 1 }}
              >
                <span className="history-dot" style={{ background: VERDICT_COLOR[h.verdict] }} />
                <span className="history-text">{h.text}</span>
                <span className="history-score mono">{h.score}</span>
                <ChevronRight size={12} style={{ color: 'var(--ink-3)' }} />
              </button>
            ))
          )}
        </div>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */

interface ChatMessageProps {
  msg: Message
  lang: LangId
  speaking: boolean
  onSpeak: () => void
  onCopy: (text: string) => void
  canSpeak: boolean
}

function ChatMessage({ msg, lang, speaking, onSpeak, onCopy }: ChatMessageProps) {
  const isUser = msg.role === 'user'
  const t = rukoLocale(lang)
  const a = msg.analysis

  return (
    <motion.div
      className={`msg ${isUser ? 'msg--user' : 'msg--ruko'}`}
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {!isUser && (
        <div className="msg-avatar">
          <RukoAvatar state={speaking ? 'speaking' : 'idle'} size={34} compact />
        </div>
      )}

      <div className="msg-body">
        <div className="msg-bubble" dir={getLanguage(msg.lang ?? lang).dir}>
          {msg.text}
        </div>

        {a && <VerdictCard analysis={a} t={t} />}

        {!isUser && (
          <div className="msg-tools">
            <button type="button" className="msg-tool" onClick={onSpeak}>
              {speaking ? <Square size={11} /> : <Volume2 size={11} />}
              {speaking ? t.stop : t.speakReply}
            </button>
            <button type="button" className="msg-tool" onClick={() => onCopy(msg.text)}>
              <Copy size={11} />
              {lang === 'en' ? 'Copy' : 'कॉपी'}
            </button>
          </div>
        )}
        {isUser && (
          <div className="msg-meta">
            {new Date(msg.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>
    </motion.div>
  )
}

function VerdictCard({ analysis, t }: { analysis: Analysis; t: ReturnType<typeof rukoLocale> }) {
  const color = VERDICT_COLOR[analysis.verdict]
  const Icon = VERDICT_ICON[analysis.verdict]

  return (
    <div className="verdict">
      <div className="verdict-head">
        <span className="verdict-pill" data-v={analysis.verdict}>
          <Icon size={12} />
          {t.verdict[analysis.verdict]}
        </span>
        <div className="verdict-score mono" style={{ color }}>
          {analysis.score}
          <small>%</small>
        </div>
      </div>
      <div className="meter">
        <motion.i
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(4, analysis.score)}%` }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          style={{ background: `linear-gradient(90deg, ${color}66, ${color})` }}
        />
      </div>
      <div className="verdict-body">
        {analysis.categories.length > 0 ? (
          <div className="chips">
            {analysis.categories.slice(0, 5).map((c) => (
              <span key={c} className="chip">
                {t.cat[c]}
              </span>
            ))}
          </div>
        ) : (
          <p className="p-small" style={{ margin: 0 }}>
            {t.clean}
          </p>
        )}

        {analysis.links.length > 0 && (
          <div className="chips">
            {analysis.links.slice(0, 3).map((l) => (
              <span
                key={l}
                className="chip"
                style={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}
              >
                {l.replace(/^https?:\/\//, '').slice(0, 46)}
              </span>
            ))}
          </div>
        )}

        <ul className="checklist">
          {(analysis.verdict === 'danger' ? t.steps : t.stepsSafe).map((s) => (
            <li key={s}>
              <ShieldCheck size={13} />
              {s}
            </li>
          ))}
        </ul>

        {analysis.verdict === 'danger' && (
          <div className="helpline-row">
            <PhoneCall size={13} style={{ color: 'var(--coral)' }} />
            <span>
              {t.report}: <b>cybercrime.gov.in</b> · <b>1930</b>
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
