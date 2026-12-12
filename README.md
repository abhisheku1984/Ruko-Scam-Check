# Ruko-Scam-Check

**Scam Check – Protect Your Parents** — a single self-contained web app where anyone can
paste a suspicious message (or describe a phone call) and instantly learn whether it looks
like a scam, why, and what to do next. Includes **Ruko**, a friendly in-browser avatar
assistant that chats and speaks in 11 Indian languages.

## Run it

Open `index.html` in any browser — that's it. No build step, no server, no dependencies.

```bash
# or serve it locally
python3 -m http.server 8000
```

## What's inside

| Section | What it does |
| --- | --- |
| Hero | Giant-type landing with the floating Ruko avatar and greeting |
| Checker | Paste box + "Check now" + 5 tappable example chips |
| Verdict | SCAM / SUSPICIOUS / NOTHING ALARMING FOUND with icon, colour and 2–3 reasons |
| What to do now | Don't click · Block · 1930 or cybercrime.gov.in |
| I already paid | First-hour guide + copyable complaint template |
| Scam of the week | Editable one-line example (in `CONTENT`) |
| Quiz | 5 questions, instant reasons, shareable score badge |
| Library | 8 numbered, expandable scam explainers |
| Parent safety card | 5 golden rules, designed to be screenshotted |
| **Ruko chat** | Floating avatar → chat panel with voice in/out |

## Ruko — the avatar assistant

- **Greets you:** “मैं रुको, आपकी क्या सहायता कर सकता हूँ?”
- **Speaks** your chosen language with the browser SpeechSynthesis API (speaker toggle).
- **Listens** with SpeechRecognition when available (microphone button), and **auto-detects
  the script you type in** — write Telugu, Ruko answers in Telugu.
- **11 languages:** हिन्दी, English, বাংলা, தமிழ், తెలుగు, मराठी, ಕನ್ನಡ, മലയാളം, ગુજરાતી, ਪੰਜਾਬੀ, اردو.
- **Really checks:** paste a long message into the chat and Ruko runs the same local
  detection engine, then offers “See the full report”.
- All replies live in `RUKO_REPLY` — add a language by adding one key there + one entry in
  `RUKO_LANGS`.

## Design principles

- **Hindi default, English one tap away** — one dictionary object (`I18N`).
- **Everything runs in the browser.** No logins, no ads, no tracking, no analytics.
  User messages are never stored or sent anywhere. The only external request is Google Fonts.
- **Detection config is one editable block** at the top of the script (`DETECTION`):
  hard triggers (instant SCAM), soft signals (weights summed), thresholds, keywords in
  English / Hindi / Hinglish, and the localised reason shown to the user.
- **Trust:** the word "safe" is never used, accuracy is never claimed as 100 %, and the
  "nothing alarming" verdict always ends with "still verify through the official app".
- **Accessibility:** semantic HTML, `aria-live` verdicts and chat, ≥48 px tap targets,
  thick focus rings, WCAG AA contrast in light *and* dark mode, `prefers-reduced-motion`
  respected throughout.

## Adding a scam pattern

```js
{
  id: 'my-pattern', category: 'soft', weight: 2,
  keywords: ['english phrase', 'हिंदी वाक्य', 'hinglish phrase'],
  reason: { en: 'Why this is a warning sign.', hi: 'यह चेतावनी क्यों है।' }
}
```

`category: 'hard'` = one match is enough for an instant SCAM verdict.
