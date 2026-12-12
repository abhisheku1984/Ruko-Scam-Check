import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { Header } from './components/Header'
import { RukoConsole, type HistoryEntry } from './components/RukoConsole'
import {
  AvatarShowcase,
  Checks,
  CtaBand,
  Faq,
  Footer,
  Helpline,
  Hero,
  HowItWorks,
  LanguageWall,
  Privacy,
  Samples,
  Stats,
} from './components/AppSections'
import { RukoAvatar } from './components/RukoAvatar'
import { getLanguage, type LangId } from './data/languages'
import { greetingFor } from './i18n/compose'
import { useSpeech } from './hooks/useSpeech'
import { languagesWithVoices, loadVoices } from './lib/speech'
import { SAMPLES } from './content'

const LANG_KEY = 'ruko.lang'

function readStoredLang(): LangId {
  try {
    const v = localStorage.getItem(LANG_KEY)
    if (v) return v as LangId
  } catch {
    /* private mode */
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language : ''
  if (/^hi/i.test(nav)) return 'hi'
  if (/^bn/i.test(nav)) return 'bn'
  if (/^ta/i.test(nav)) return 'ta'
  if (/^te/i.test(nav)) return 'te'
  if (/^mr/i.test(nav)) return 'mr'
  return 'hi'
}

export default function App() {
  const [lang, setLang] = useState<LangId>(readStoredLang)
  const [voiceLangs, setVoiceLangs] = useState<LangId[]>([])
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [incoming, setIncoming] = useState<string | null>(null)
  const [voicesLoaded, setVoicesLoaded] = useState(false)
  const [voiceNotice, setVoiceNotice] = useState<LangId | null>(null)
  const [showLauncher, setShowLauncher] = useState(false)
  const speech = useSpeech()
  const consoleRef = useRef<HTMLDivElement>(null)

  /* Load device voices once */
  useEffect(() => {
    let alive = true
    void loadVoices().then((voices) => {
      if (!alive) return
      setVoiceLangs(languagesWithVoices(voices))
      setVoicesLoaded(true)
    })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang
  }, [lang])

  /* Show the floating "Ask Ruko" pill once the hero is out of view */
  useEffect(() => {
    const onScroll = () => setShowLauncher(window.scrollY > 620)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToConsole = useCallback(() => {
    consoleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const handleLang = useCallback((next: LangId) => {
    setLang(next)
    speech.stop()
    document.documentElement.lang = next
    if (voicesLoaded && !languagesWithVoices().includes(next)) {
      setVoiceNotice(next)
    }
  }, [speech, voicesLoaded])

  const startCheck = useCallback(
    (text?: string) => {
      if (text) setIncoming(text)
      scrollToConsole()
      window.setTimeout(() => {
        const ta = consoleRef.current?.querySelector<HTMLTextAreaElement>('textarea')
        if (!text) ta?.focus({ preventScroll: true })
      }, 620)
    },
    [scrollToConsole],
  )

  const speakHeroGreeting = useCallback(() => {
    if (speech.speaking) {
      speech.stop()
      return
    }
    void speech.say(greetingFor(lang), lang)
  }, [speech, lang])

  const historyAdd = useCallback((entry: HistoryEntry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 24))
  }, [])

  return (
    <div className="page">
      <Header lang={lang} onLangChange={handleLang} voiceLangs={voiceLangs} onOpenApp={() => startCheck()} />

      <main id="main">
        <Hero
          lang={lang}
          onStart={() => startCheck()}
          onSample={() => startCheck(SAMPLES[0].body)}
          onSpeakGreeting={speakHeroGreeting}
          speaking={speech.speaking}
          envelope={speech.envelope}
        />

        <Stats />

        <section className="section app-section" id="check" ref={consoleRef} style={{ scrollMarginTop: 68 }}>
          <div className="section-head" style={{ marginBottom: 28 }}>
            <span className="h-overline">The console</span>
            <h2 className="h-section">Ruko is ready.</h2>
            <p className="p-lead">
              Type, paste or speak. Every verdict is explained, and you can hear it read back in your language.
            </p>
          </div>

          <RukoConsole
            lang={lang}
            onLangChange={handleLang}
            voiceLangs={voiceLangs}
            autoSpeak={autoSpeak}
            onAutoSpeakChange={setAutoSpeak}
            history={history}
            onHistoryAdd={historyAdd}
            onHistoryClear={() => setHistory([])}
            incoming={incoming}
            onIncomingConsumed={() => setIncoming(null)}
          />
        </section>

        <AvatarShowcase lang={lang} />
        <Checks />
        <Samples onPick={(text) => startCheck(text)} lang={lang} />
        <HowItWorks />
        <LanguageWall onPick={handleLang} active={lang} voiceLangs={voiceLangs} />
        <Privacy lang={lang} />
        <Helpline />
        <Faq />
        <CtaBand onStart={() => startCheck()} lang={lang} />
      </main>

      <Footer />

      <AnimatePresence>
        {voiceNotice && (
          <motion.div
            key={voiceNotice}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            style={{
              position: 'fixed',
              left: '50%',
              bottom: 24,
              transform: 'translateX(-50%)',
              zIndex: 70,
              maxWidth: 'min(520px, calc(100vw - 32px))',
              padding: '13px 18px',
              borderRadius: 16,
              border: '1px solid rgba(255,179,64,0.35)',
              background: 'rgba(20,18,12,0.94)',
              backdropFilter: 'blur(20px)',
              color: '#ffd79a',
              fontSize: '0.83rem',
              lineHeight: 1.5,
              boxShadow: '0 24px 60px -24px rgba(0,0,0,0.9)',
            }}
          >
            {getLanguage(voiceNotice).native} — this device has no installed voice for it yet, so Ruko will show
            answers in text. Add the language in your phone's text-to-speech settings to hear it.{' '}
            <button
              type="button"
              onClick={() => setVoiceNotice(null)}
              style={{ color: '#fff', textDecoration: 'underline', padding: 0 }}
            >
              Got it
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLauncher && (
          <motion.button
            type="button"
            className="launcher"
            onClick={() => startCheck()}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Open Ruko console"
          >
            <RukoAvatar state={speech.speaking ? 'speaking' : 'idle'} size={40} compact talk={speech.envelope} />
            <span className="launcher-text">
              <b>Ruko</b>
              <span>
                <Sparkles size={9} style={{ verticalAlign: 'middle' }} />{' '}
                {lang === 'hi' ? 'स्कैम जाँचें' : 'Check a message'}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

