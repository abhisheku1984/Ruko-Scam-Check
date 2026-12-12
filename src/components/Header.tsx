import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Globe, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { LANGUAGES, type LangId, getLanguage } from '../data/languages'

interface HeaderProps {
  lang: LangId
  onLangChange: (lang: LangId) => void
  voiceLangs: LangId[]
  onOpenApp: () => void
}

const NAV_LABELS: Record<string, { meet: string; how: string; langs: string; checks: string; faq: string; cta: string }> = {
  en: { meet: 'Meet Ruko', how: 'How it works', langs: 'Languages', checks: 'Scam checks', faq: 'FAQ', cta: 'Ask Ruko' },
  hi: { meet: 'रुको से मिलें', how: 'कैसे काम करता है', langs: 'भाषाएँ', checks: 'स्कैम जाँच', faq: 'सवाल-जवाब', cta: 'रुको से पूछें' },
  bn: { meet: 'রুকোর সাথে', how: 'কীভাবে কাজ করে', langs: 'ভাষা', checks: 'স্ক্যাম যাচাই', faq: 'প্রশ্ন', cta: 'রুকোকে জিজ্ঞাসা' },
  ta: { meet: 'ருகோவை சந்திக்க', how: 'எப்படி வேலை செய்கிறது', langs: 'மொழிகள்', checks: 'மோசடி சோதனை', faq: 'கேள்விகள்', cta: 'ருகோவிடம் கேள்' },
  te: { meet: 'రుకోను కలవండి', how: 'ఎలా పనిచేస్తుంది', langs: 'భాషలు', checks: 'స్కామ్ తనిఖీ', faq: 'ప్రశ్నలు', cta: 'రుకోను అడగండి' },
  mr: { meet: 'रुकोला भेटा', how: 'कसे चालते', langs: 'भाषा', checks: 'फसवणूक तपासणी', faq: 'प्रश्न', cta: 'रुकोला विचारा' },
  kn: { meet: 'ರುಕೋ ಭೇಟಿ', how: 'ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ', langs: 'ಭಾಷೆಗಳು', checks: 'ವಂಚನೆ ಪರಿಶೀಲನೆ', faq: 'ಪ್ರಶ್ನೆಗಳು', cta: 'ರುಕೋಗೆ ಕೇಳಿ' },
  ml: { meet: 'റുക്കോയെ കാണുക', how: 'എങ്ങനെ പ്രവർത്തിക്കുന്നു', langs: 'ഭാഷകൾ', checks: 'തട്ടിപ്പ് പരിശോധന', faq: 'ചോദ്യങ്ങൾ', cta: 'റുക്കോയോട് ചോദിക്കൂ' },
  gu: { meet: 'રુકોને મળો', how: 'કેવી રીતે કામ કરે', langs: 'ભાષાઓ', checks: 'સ્કેમ ચકાસણી', faq: 'પ્રશ્નો', cta: 'રુકોને પૂછો' },
  pa: { meet: 'ਰੂਕੋ ਨੂੰ ਮਿਲੋ', how: 'ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ', langs: 'ਭਾਸ਼ਾਵਾਂ', checks: 'ਧੋਖਾ ਜਾਂਚ', faq: 'ਸਵਾਲ', cta: 'ਰੂਕੋ ਨੂੰ ਪੁੱਛੋ' },
  or: { meet: 'ରୁକୋଙ୍କୁ ଭେଟନ୍ତୁ', how: 'କିପରି କାମ କରେ', langs: 'ଭାଷା', checks: 'ସ୍କାମ ଯାଞ୍ଚ', faq: 'ପ୍ରଶ୍ନ', cta: 'ରୁକୋଙ୍କୁ ପଚାରନ୍ତୁ' },
  as: { meet: 'ৰুকোক লগ পাওক', how: 'কেনেকৈ কাম কৰে', langs: 'ভাষা', checks: 'স্ক্যাম পৰীক্ষা', faq: 'প্ৰশ্ন', cta: 'ৰুকোক সোধক' },
  ur: { meet: 'رکو سے ملیں', how: 'کیسے کام کرتا ہے', langs: 'زبانیں', checks: 'فراڈ جانچ', faq: 'سوالات', cta: 'رکو سے پوچھیں' },
}

export function Header({ lang, onLangChange, voiceLangs, onOpenApp }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = getLanguage(lang)
  const nav = NAV_LABELS[lang] ?? NAV_LABELS.en
  const NAV = [
    { label: nav.meet, href: '#meet' },
    { label: nav.how, href: '#how' },
    { label: nav.langs, href: '#languages' },
    { label: nav.checks, href: '#checks' },
    { label: nav.faq, href: '#faq' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav-inner">
        <a className="brand" href="#top" aria-label="Ruko home">
          <span className="brand-mark" />
          Ruko
        </a>

        <nav className="nav-links" aria-label="Main">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>

        <div className="nav-right">
          <div className="lang-chip" ref={ref}>
            <button
              type="button"
              className="lang-trigger"
              aria-haspopup="listbox"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <Globe size={14} />
              {current.native}
              <ChevronDown size={13} style={{ opacity: 0.6 }} />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  className="lang-menu"
                  role="listbox"
                  aria-label="Choose language"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      role="option"
                      aria-selected={l.id === lang}
                      className="lang-option"
                      data-active={l.id === lang}
                      onClick={() => {
                        onLangChange(l.id)
                        setOpen(false)
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {voiceLangs.includes(l.id) && <span className="voice-badge" aria-hidden />}
                        {l.native}
                      </span>
                      <small>{l.id === lang ? <Check size={13} /> : l.english}</small>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button type="button" className="btn btn--primary btn--sm" onClick={onOpenApp}>
            <Sparkles size={14} />
            {nav.cta}
          </button>
        </div>
      </div>
    </header>
  )
}
