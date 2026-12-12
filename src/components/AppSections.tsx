import { motion, useInView } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Briefcase,
  ChevronRight,
  Gavel,
  KeyRound,
  Link2,
  Package,
  PhoneCall,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { SAMPLES, CHECKS, FAQS, HOW_STEPS } from '../content'
import { RukoAvatar, type AvatarState } from './RukoAvatar'
import type { LangId } from '../data/languages'
import { getLanguage } from '../data/languages'
import { rukoLocale } from '../i18n/ruko'

const ICONS = {
  link: Link2,
  zap: Zap,
  key: KeyRound,
  wallet: Wallet,
  banknote: Banknote,
  briefcase: Briefcase,
  parcel: Package,
  gavel: Gavel,
  trending: TrendingUp,
} as const

const VERDICT_TONE: Record<string, string> = {
  danger: '#ff4d6d',
  suspicious: '#ffb340',
  safe: '#2fd28a',
}

interface HeroProps {
  lang: LangId
  onStart: () => void
  onSample: () => void
  onSpeakGreeting: () => void
  speaking: boolean
  envelope: number
}

export function Hero({ lang, onStart, onSample, onSpeakGreeting, speaking, envelope }: HeroProps) {
  const language = getLanguage(lang)
  const state: AvatarState = speaking ? 'speaking' : 'idle'

  return (
    <section className="hero" id="top">
      <div>
        <motion.span
          className="hero-badge"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          <span className="dot" />
          13 languages · built in India · 100% on-device
        </motion.span>

        <motion.h1
          className="h-display"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          {lang === 'hi' ? (
            <>
              थोड़ा <span className="gradient-text">रुको.</span>
              <em>स्कैम से बचो.</em>
            </>
          ) : (
            <>
              Pause for a second.
              <em>Beat the scam.</em>
            </>
          )}
        </motion.h1>

        <motion.p
          className="p-lead"
          style={{ marginTop: 26 }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {lang === 'hi'
            ? 'रुको आपका स्कैम-जाँच साथी है। कोई भी संदिग्ध SMS, लिंक या कॉल — हिन्दी में बोलिए, और जवाब तुरंत पाइए।'
            : 'Ruko is your scam-check companion. Paste a suspicious SMS or link, or just speak — and get a clear answer, in the language you think in.'}
        </motion.p>

        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.6 }}
        >
          <button type="button" className="btn btn--primary btn--lg" onClick={onStart}>
            <Sparkles size={17} />
            {lang === 'hi' ? 'रुको से पूछें' : 'Ask Ruko'}
          </button>
          <button type="button" className="btn btn--ghost btn--lg" onClick={onSample}>
            <Play size={15} />
            {lang === 'hi' ? 'नमूना देखें' : 'See a live check'}
          </button>
        </motion.div>

        <motion.p
          className="hero-note"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {lang === 'hi'
            ? 'कोई साइन-अप नहीं · कोई डेटा अपलोड नहीं · Chrome, Safari, Edge पर काम करता है'
            : 'No sign-up · nothing uploaded · works in Chrome, Safari, Edge'}
        </motion.p>
      </div>

      <div className="hero-stage">
        {/* Soft orbital glow behind Ruko */}
        <div className="hero-glow" aria-hidden />

        <motion.div
          className="hero-orb-wrap"
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          onClick={onSpeakGreeting}
          title="Tap Ruko to hear a greeting"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSpeakGreeting()
            }
          }}
          aria-label="Hear Ruko's greeting"
        >
          <RukoAvatar state={state} size={352} talk={speaking ? envelope : 0} />
        </motion.div>

        {/* Floating verdict card */}
        <motion.div
          className="float-card float-card--verdict"
          initial={{ opacity: 0, x: -18, y: 10 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="float-card-title">
            <span className="float-dot float-dot--danger" />
            Fake KYC link
          </div>
          <div className="float-meter">
            <i style={{ width: '84%' }} />
          </div>
          <div className="float-card-foot">
            <span>Risk 84%</span>
            <span className="float-pill">Scam</span>
          </div>
        </motion.div>

        {/* Floating voice chip */}
        <motion.div
          className="float-card float-card--voice"
          initial={{ opacity: 0, x: 18, y: 10 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ delay: 0.95, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="voice-rings" aria-hidden>
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                animate={{ scale: [1, 1.55], opacity: [0.45, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.62, ease: 'easeOut' }}
              />
            ))}
            <Mic size={13} />
          </span>
          <div>
            <b>{speaking ? 'Speaking…' : 'Listening'}</b>
            <span>{language.native} · {language.english}</span>
          </div>
        </motion.div>

        {/* Greeting bubble */}
        <motion.div
          className="bubble hero-bubble"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.6 }}
          dir={language.dir}
        >
          {language.greeting}
        </motion.div>
      </div>
    </section>
  )
}

export function Stats() {
  const items = [
    { value: '13', label: 'Indian languages, spoken & heard' },
    { value: '0', label: 'Messages sent to a server' },
    { value: '<50ms', label: 'On-device check time' },
    { value: '19', label: 'Scam pattern families covered' },
  ]
  return (
    <div className="stats">
      {items.map((s) => (
        <div className="stat" key={s.label}>
          <b>{s.value}</b>
          <span>{s.label}</span>
        </div>
      ))}
    </div>
  )
}

export function Checks() {
  return (
    <section className="section" id="checks">
      <div className="section-head">
        <span className="h-overline">What Ruko catches</span>
        <h2 className="h-section">
          Nine scam families.
          <br />
          One calm answer.
        </h2>
        <p className="p-lead">
          Ruko was trained on the messages actually arriving on Indian phones — not generic spam filters.
        </p>
      </div>

      <div className="feature-grid">
        {CHECKS.map((c, i) => {
          const Icon = ICONS[c.icon as keyof typeof ICONS] ?? ShieldCheck
          return (
            <motion.div
              key={c.title}
              className="feature-card"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.06 }}
            >
              <div className="feature-icon">
                <Icon size={19} />
              </div>
              <h3 className="h-mini">{c.title}</h3>
              <p>{c.body}</p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

export function Samples({ onPick, lang }: { onPick: (text: string) => void; lang: LangId }) {
  const t = rukoLocale(lang)
  return (
    <section className="section" id="samples" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <span className="h-overline">Try it now</span>
        <h2 className="h-section">Real messages. Real verdicts.</h2>
        <p className="p-lead">
          Tap any card and Ruko checks it instantly in the console above — including the one that is genuinely safe.
        </p>
      </div>
      <div className="sample-row">
        {SAMPLES.slice(0, 6).map((s, i) => (
          <motion.button
            key={s.id}
            type="button"
            className="sample-card"
            onClick={() => onPick(s.body)}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.45, delay: (i % 3) * 0.05 }}
          >
            <span
              className="chip"
              style={{
                color: VERDICT_TONE[s.verdict],
                borderColor: `${VERDICT_TONE[s.verdict]}55`,
                background: `${VERDICT_TONE[s.verdict]}14`,
              }}
            >
              {t.verdict[s.verdict]}
            </span>
            <b>{s.title}</b>
            <p>{s.body}</p>
            <span className="p-small" style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 8 }}>
              Check this <ChevronRight size={12} />
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  )
}

export function HowItWorks() {
  return (
    <section className="section" id="how" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <span className="h-overline">How it works</span>
        <h2 className="h-section">Three seconds is all it takes.</h2>
      </div>
      <div className="steps">
        {HOW_STEPS.map((s, i) => (
          <motion.div
            key={s.n}
            className="step"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
          >
            <div className="step-num">{s.n}</div>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export function AvatarShowcase({ lang }: { lang: LangId }) {
  const [state, setState] = useState<AvatarState>('idle')
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const moods: { state: AvatarState; label: string; note: string }[] = [
    { state: 'idle', label: lang === 'hi' ? 'तैयार' : 'Idle', note: lang === 'hi' ? 'साँस लेता, पलक झपकाता है।' : 'Breathing, blinking, waiting.' },
    { state: 'listening', label: lang === 'hi' ? 'सुन रहा है' : 'Listening', note: lang === 'hi' ? 'आपकी आवाज़ पर मुँह और लहरें।' : 'Mouth and ripples follow your voice.' },
    { state: 'thinking', label: lang === 'hi' ? 'सोच रहा है' : 'Thinking', note: lang === 'hi' ? 'जाँचते समय चिंगारियाँ।' : 'Orbiting sparks while it checks.' },
    { state: 'speaking', label: lang === 'hi' ? 'बोल रहा है' : 'Speaking', note: lang === 'hi' ? 'जवाब के साथ लिप-सिंक।' : 'Lip-sync while the answer plays.' },
    { state: 'safe', label: lang === 'hi' ? 'सुरक्षित' : 'All clear', note: lang === 'hi' ? 'ठंडा हरा रंग।' : 'Turns calm mint green.' },
    { state: 'alert', label: lang === 'hi' ? 'खतरा' : 'Danger', note: lang === 'hi' ? 'लाल रंग, सतर्क।' : 'Turns coral red, leans in.' },
  ]

  return (
    <section className="section" id="meet" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <span className="h-overline">Meet Ruko</span>
        <h2 className="h-section">Not a chatbot. A character.</h2>
        <p className="p-lead">
          Ruko was drawn from scratch — no stock images, no emoji face. Tap a mood to see it react exactly as it does
          during a real conversation.
        </p>
      </div>

      <div ref={ref} className="meet-grid">
        <div className="meet-stage">
          <div className="meet-glow" aria-hidden />
          {inView && <RukoAvatar state={state} size={310} />}
          <span className="meet-caption">{moods.find((m) => m.state === state)?.note}</span>
        </div>
        <div className="meet-moods">
          {moods.map((m) => (
            <button
              key={m.state}
              type="button"
              className="mood-btn"
              data-active={state === m.state}
              onClick={() => setState(m.state)}
            >
              <span className="mood-swatch" data-mood={m.state} aria-hidden />
              <b>{m.label}</b>
            </button>
          ))}
          <p className="p-small" style={{ marginTop: 6, gridColumn: '1 / -1' }}>
            {lang === 'hi'
              ? 'रुको की आवाज़ आपके डिवाइस से आती है और हर भाषा में बदल जाती है।'
              : `Six moods, one character — all drawn in code. Ruko is currently set to ${getLanguage(lang).english}.`}
          </p>
        </div>
      </div>
    </section>
  )
}

export function LanguageWall({
  onPick,
  active,
  voiceLangs,
}: {
  onPick: (l: LangId) => void
  active: LangId
  voiceLangs: LangId[]
}) {
  return (
    <section className="section" id="languages" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <span className="h-overline">Speak your language</span>
        <h2 className="h-section">
          If you can say it,
          <br />
          Ruko can check it.
        </h2>
        <p className="p-lead">
          Pick a language and the whole experience changes — the interface, the greeting, the voice and the verdict. A
          green dot means a natural voice is ready on this device.
        </p>
      </div>
      <div className="lang-grid">
        {[
          { id: 'hi', native: 'हिन्दी', english: 'Hindi', say: 'मैं रुको हूँ' },
          { id: 'en', native: 'English', english: 'English', say: "I'm Ruko" },
          { id: 'bn', native: 'বাংলা', english: 'Bengali', say: 'আমি রুকো' },
          { id: 'ta', native: 'தமிழ்', english: 'Tamil', say: 'நான் ருகோ' },
          { id: 'te', native: 'తెలుగు', english: 'Telugu', say: 'నేను రుకో' },
          { id: 'mr', native: 'मराठी', english: 'Marathi', say: 'मी रुको' },
          { id: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada', say: 'ನಾನು ರುಕೋ' },
          { id: 'ml', native: 'മലയാളം', english: 'Malayalam', say: 'ഞാൻ റുക്കോ' },
          { id: 'gu', native: 'ગુજરાતી', english: 'Gujarati', say: 'હું રુકો' },
          { id: 'pa', native: 'ਪੰਜਾਬੀ', english: 'Punjabi', say: 'ਮੈਂ ਰੂਕੋ' },
          { id: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia', say: 'ମୁଁ ରୁକୋ' },
          { id: 'as', native: 'অসমীয়া', english: 'Assamese', say: 'মই ৰুকো' },
          { id: 'ur', native: 'اردو', english: 'Urdu', say: 'میں رکو' },
        ].map((l, i) => (
          <motion.button
            key={l.id}
            type="button"
            className="lang-tile"
            data-active={active === l.id}
            onClick={() => onPick(l.id as LangId)}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: (i % 5) * 0.04 }}
          >
            {voiceLangs.includes(l.id as LangId) && <span className="voice-badge" title="Voice available" />}
            <b>{l.native}</b>
            <span>{l.english}</span>
            <span style={{ color: 'var(--ink-3)', fontStyle: 'italic' }}>{l.say}</span>
          </motion.button>
        ))}
      </div>
    </section>
  )
}

export function Privacy({ lang }: { lang: LangId }) {
  const rows =
    lang === 'hi'
      ? [
          ['आपका संदेश', 'आपके ब्राउज़र में ही रहता है — कभी अपलोड नहीं होता'],
          ['स्कैम इंजन', 'पूरी तरह ऑफ़लाइन, नियमों पर आधारित, 19 पैटर्न परिवार'],
          ['माइक्रोफ़ोन', 'केवल जब आप बोलने का बटन दबाएं, केवल ट्रांसक्रिप्शन के लिए'],
          ['इतिहास', 'इसी डिवाइस पर, इसी टैब में — बंद करते ही चला जाता है'],
          ['कोई ट्रैकर नहीं', 'न विज्ञापन, न कुकीज़, न तीसरा पक्ष'],
        ]
      : [
          ['Your message', 'Stays in your browser — never uploaded'],
          ['Scam engine', 'Fully offline, rule-based, 19 pattern families'],
          ['Microphone', 'Only while you hold the mic, only for transcription'],
          ['History', 'On this device, this tab — gone when you close it'],
          ['No trackers', 'No ads, no cookies, no third parties'],
        ]

  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <span className="h-overline">Privacy, by design</span>
        <h2 className="h-section">Your panic stays private.</h2>
        <p className="p-lead">
          The most intimate messages you receive should not be shipped to a data centre to be judged. Ruko decides
          locally, every time.
        </p>
      </div>
      <div className="tech">
        {rows.map(([k, v]) => (
          <div className="tech-row" key={k}>
            <b>{k}</b>
            <span>{v}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Helpline() {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="tech" style={{ padding: 'clamp(24px, 4vw, 40px)', display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 12, background: 'rgba(255,77,109,0.14)', color: '#ff8fa3' }}>
            <AlertTriangle size={17} />
          </span>
          <h3 className="h-card" style={{ margin: 0 }}>
            Already lost money?
          </h3>
        </div>
        <p className="p-body" style={{ margin: 0 }}>
          Act within the first hour. Call the national cyber helpline <b style={{ color: 'var(--ink)' }}>1930</b> or
          file a complaint at <b style={{ color: 'var(--ink)' }}>cybercrime.gov.in</b>. Report the UPI ID, the phone
          number and the exact time — banks can often freeze the receiving account while the money is still traceable.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn btn--ghost btn--sm" href="tel:1930">
            <PhoneCall size={13} /> Call 1930
          </a>
          <a className="btn btn--ghost btn--sm" href="https://cybercrime.gov.in" target="_blank" rel="noreferrer noopener">
            <ArrowRight size={13} /> cybercrime.gov.in
          </a>
        </div>
      </div>
    </section>
  )
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="section" id="faq" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <span className="h-overline">Questions</span>
        <h2 className="h-section">Honest answers.</h2>
      </div>
      <div className="faq">
        {FAQS.map((f, i) => (
          <div className="faq-item" key={f.q} data-open={open === i}>
            <button type="button" className="faq-q" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              {f.q}
              <span style={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                  <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
            </button>
            <motion.div
              className="faq-a"
              initial={false}
              animate={{ height: open === i ? 'auto' : 0, opacity: open === i ? 1 : 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <p>{f.a}</p>
            </motion.div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function CtaBand({ onStart, lang }: { onStart: () => void; lang: LangId }) {
  return (
    <div className="cta">
      <RukoAvatar state="safe" size={96} compact />
      <h2>
        {lang === 'hi' ? (
          <>
            अगली बार रुकिए.
            <br />
            फिर जाँचिए.
          </>
        ) : (
          <>
            Next time, pause.
            <br />
            Then check.
          </>
        )}
      </h2>
      <p className="p-lead" style={{ textAlign: 'center', margin: '0 auto' }}>
        {lang === 'hi'
          ? 'रुको मुफ़्त है, बिना साइन-अप के, और हमेशा आपकी भाषा में।'
          : 'Ruko is free, needs no sign-up, and always answers in your language.'}
      </p>
      <button type="button" className="btn btn--primary btn--lg" onClick={onStart} style={{ marginTop: 6 }}>
        <Sparkles size={16} />
        {lang === 'hi' ? 'रुको से बात करें' : 'Talk to Ruko'}
      </button>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="brand-mark" style={{ width: 18, height: 18, borderRadius: 6 }} />
        <span>Ruko — a scam-check companion for India</span>
      </div>
      <div className="footer-links">
        <a href="#meet">Meet Ruko</a>
        <a href="#languages">Languages</a>
        <a href="#faq">FAQ</a>
        <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer noopener">
          Report a scam
        </a>
      </div>
      <p className="disclaimer">
        Ruko gives a fast second opinion, not legal or financial advice. A “safe” result is not a guarantee. If money
        has moved, call 1930 immediately. Built as a public-safety demo; no message data is collected.
      </p>
    </footer>
  )
}
