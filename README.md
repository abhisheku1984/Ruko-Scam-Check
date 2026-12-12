# Ruko — Scam Check

**"Thoda ruko. Scam se bacho."** — Ruko is an on-device scam-check companion for India. Paste or speak any suspicious
SMS, WhatsApp forward, link or offer, and a hand-drawn avatar named **Ruko** gives you a clear verdict, a risk score
and a calm spoken answer in **13 Indian languages**.

> **"मैं रुको हूँ। आपकी क्या सहायता कर सकता हूँ?"**
> _"I am Ruko. What can I help you with?"_

---

## What's inside

| | |
|---|---|
| **Ruko, the avatar** | Custom-built in code (SVG/CSS + Framer Motion). Six moods — idle, listening, thinking, speaking, safe, alert — with blinking, idle eye drift, live lip-sync while speaking and microphone-reactive ripples while listening. |
| **Speaks 13 Indian languages** | Hindi, English, Bengali, Tamil, Telugu, Marathi, Kannada, Malayalam, Gujarati, Punjabi, Odia, Assamese, Urdu. Voice selection auto-discovers the best installed system voice per language. |
| **Listens in 13 languages** | Tap the mic and speak — recognition is wired to the correct BCP-47 locale, and it detects the language of what you *pasted* too (script-based detection, including Marathi vs Hindi and Assamese vs Bengali). |
| **Chat + voice** | A console with a chat thread, speech-to-text, text-to-speech playback per message, mute/auto-speak toggles and a session history. |
| **Real scam engine** | 19 pattern families, lookalike-domain checks, risky TLDs, shorteners, trust lists, and a diminishing-returns scoring model. Fully deterministic and unit-tested. |
| **Private by design** | No backend. Analysis runs in the browser; messages are never uploaded. |

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production bundle
npm test         # 21 tests (engine + full app render/interaction)
```

## Project map

```
src/
├── App.tsx                  # page shell, language state, voice bootstrapping
├── content.ts               # samples, features, FAQ, how-it-works copy
├── data/languages.ts        # the 13 languages: greetings, taglines, samples, voice hints
├── i18n/
│   ├── ruko.ts              # Ruko's full vocabulary in every language
│   └── compose.ts           # turns an analysis into a natural spoken reply
├── lib/
│   ├── analyze.ts           # the on-device scam engine (+ analyze.test.ts)
│   └── speech.ts            # voice picking, TTS, speech recognition
├── hooks/
│   ├── useSpeech.ts         # speaking state + mouth envelope
│   └── useMicLevel.ts       # real AudioContext loudness for the face
├── components/
│   ├── RukoAvatar.tsx       # the character
│   ├── RukoConsole.tsx      # chat/voice console + verdict card
│   ├── Header.tsx           # nav + language switcher
│   └── AppSections.tsx      # hero, features, samples, showcase, FAQ, footer
└── styles.css               # design system (dark, Apple-ish, responsive)
```

## How the scam engine scores

Each matched rule contributes a weight; weights are combined with **diminishing returns** so one strong signal doesn't
get buried, and a bonus is applied when several independent red-flag families stack up:

```
score = Σ (weight_i · 0.62^i)   for signals sorted high → low
      + 12 if 4+ families, + 8 if 6+ families
```

Verdicts: `safe < 30`, `suspicious 30–64`, `danger ≥ 65`.

Signals include risky TLDs (`.xyz`, `.top`, `.icu`, …), URL shorteners, raw-IP links, brand-lookalike hosts, login
paths, OTP *requests* (distinct from legitimate OTP *delivery*, which also credits the "never share this code" warning),
UPI pressure, urgency across 9 scripts, prize/lottery, job bait, KYC threats, delivery/customs fees, bill disconnection,
authority threats, investment lures, loan apps, family impersonation and freebie offers — plus a domain trust list
covering major Indian banks, PSUs, government and utility sites.

## Language & voice notes

- Voice replies use the **speechSynthesis voices already installed on the device**. Desktop Chrome and newer Android
  phones usually ship Hindi, Bengali, Tamil, Telugu and English; some browsers ship fewer. The UI shows a green dot
  when a language has a natural voice, and a dismissible notice explains how to add one.
- Microphone input needs `SpeechRecognition` (Chrome, Edge, Safari). When unavailable, Ruko says so and typing always
  works.
- Urdu/Nastaliq is rendered RTL inside message bubbles only, so the site layout stays stable.

## Safety

Ruko is a second opinion, not a guarantee. If money has already moved, call **1930** or file at
**cybercrime.gov.in** immediately — the first hour is what lets banks freeze the receiving account.

## Tech

React 19 · TypeScript · Vite · Framer Motion · self-hosted Inter + Noto Sans fonts (no external font CDN) · Vitest.
