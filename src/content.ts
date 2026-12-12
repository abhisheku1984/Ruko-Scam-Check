import type { CategoryId, VerdictId } from './i18n/ruko'

export interface Sample {
  id: string
  title: string
  body: string
  category: CategoryId
  verdict: VerdictId
}

export const SAMPLES: Sample[] = [
  {
    id: 'sbi',
    title: 'Fake KYC SMS',
    body: 'Dear SBI customer, your account will be BLOCKED in 24 hours. Complete KYC immediately: http://sbi-kyc-verify.xyz/login',
    category: 'kyc',
    verdict: 'danger',
  },
  {
    id: 'otp',
    title: 'OTP request call',
    body: 'Sir I am calling from HDFC bank. Your transaction failed, please share the OTP you just received to reverse the payment.',
    category: 'otp',
    verdict: 'danger',
  },
  {
    id: 'bill',
    title: 'Electricity disconnect',
    body: 'Your electricity connection will be disconnected tonight because your bill is unpaid. Pay now at http://bescom-bill-update.top/pay',
    category: 'bill',
    verdict: 'danger',
  },
  {
    id: 'job',
    title: 'Work-from-home offer',
    body: 'Congratulations! Earn ₹5000 daily working part time from home. No experience needed. Join our Telegram group for details.',
    category: 'job',
    verdict: 'suspicious',
  },
  {
    id: 'delivery',
    title: 'Parcel stuck',
    body: 'India Post: Your parcel is held at customs due to an incomplete address. Pay ₹25 redelivery fee: http://inpost-deliv.icu/track',
    category: 'delivery',
    verdict: 'danger',
  },
  {
    id: 'legit',
    title: 'Genuine bank message',
    body: 'Your HDFC Bank statement for November is ready. View it in the HDFC Bank mobile app. Never share your OTP or PIN with anyone.',
    category: 'kyc',
    verdict: 'safe',
  },
]

export interface Check {
  icon: string
  title: string
  body: string
}

export const CHECKS: Check[] = [
  {
    icon: 'link',
    title: 'Lookalike links',
    body: 'Catches sbi-kyc-update.xyz, bit.ly wrappers, IP-address links and every risky TLD scammers rotate through.',
  },
  {
    icon: 'zap',
    title: 'Pressure tactics',
    body: '"Within 24 hours", "last warning", "account will be closed" — in 13 languages and 9 scripts.',
  },
  {
    icon: 'key',
    title: 'OTP & PIN requests',
    body: 'Real banks never ask. Ruko recognises an OTP request even when it is spread across 3 messages.',
  },
  {
    icon: 'wallet',
    title: 'UPI pressure',
    body: 'Collect requests disguised as refunds, QR codes for "receiving" money, fake cashback campaigns.',
  },
  {
    icon: 'banknote',
    title: 'Prize & lottery',
    body: 'KBC, crores and lucky draws you never entered. Flagged with the category that caused the score.',
  },
  {
    icon: 'briefcase',
    title: 'Job bait',
    body: 'Daily-earning tasks, Telegram "HR" recruiters and registration fees before a first paycheque.',
  },
  {
    icon: 'parcel',
    title: 'Delivery & customs',
    body: 'Fake India Post / DHL redelivery fees — the ₹25 payment that actually authorises ₹25,000.',
  },
  {
    icon: 'gavel',
    title: 'Authority threats',
    body: 'Fake e-challans, police "digital arrest", SIM blocking and income-tax notices.',
  },
  {
    icon: 'trending',
    title: 'Investment lures',
    body: 'Guaranteed returns, crypto mentors and trading groups that vanish after the first deposit.',
  },
]

export const FAQS = [
  {
    q: 'Does Ruko send my message to a server?',
    a: 'No. Every check runs inside your browser using a local rules engine. The message you paste, the microphone audio and the verdict never leave your phone or laptop. Nothing is uploaded, logged or stored beyond this device.',
  },
  {
    q: 'Which Indian languages can Ruko speak and understand?',
    a: 'Ruko speaks and listens in 13 languages: Hindi, English, Bengali, Tamil, Telugu, Marathi, Kannada, Malayalam, Gujarati, Punjabi, Odia, Assamese and Urdu. It also reads messages written in any of these scripts and replies in the language you have chosen.',
  },
  {
    q: 'Why does Ruko sometimes answer in text instead of voice?',
    a: 'Ruko uses the voices already installed on your device. Newer Android phones and desktops include many Indian-language voices; some browsers ship only a few. When a voice is missing, Ruko shows the answer in text so you are never blocked. Installing a text-to-speech language pack in your phone settings unlocks more voices.',
  },
  {
    q: 'Is a "safe" verdict a guarantee?',
    a: 'No tool can promise that. Ruko is a second opinion that catches the patterns behind the vast majority of reported Indian SMS, WhatsApp and phone scams. If money has already moved, report it at cybercrime.gov.in or call 1930 immediately — the first hour matters most.',
  },
  {
    q: 'Can I use Ruko for my family members who do not read English?',
    a: 'That is exactly who Ruko was built for. Pick a language once — the interface, the greeting, the voice and the verdict are all shown in it. Press the microphone and speak naturally; Ruko transcribes it and answers aloud.',
  },
  {
    q: 'Does it work offline?',
    a: 'The scam-check engine runs fully offline. Voice replies need your device speech voices, and microphone input uses the browser recognition service, which may need a connection on some devices. Typing always works offline.',
  },
]

export const HOW_STEPS = [
  {
    n: '01',
    title: 'Paste it, or just say it',
    body: 'Paste the suspicious SMS, WhatsApp forward or link. Or tap the mic and describe it in your own language — Ruko understands all 13.',
  },
  {
    n: '02',
    title: 'Ruko reads the signals',
    body: 'Lookalike domains, urgency language, OTP requests, payment pressure and 12 more scam families are cross-checked in milliseconds, on-device.',
  },
  {
    n: '03',
    title: 'Get a clear answer, out loud',
    body: 'A 0–100 risk score, the exact reasons, the three things to do right now — spoken back in your language if you prefer.',
  },
]

export const AVATAR_MOODS = [
  { state: 'idle', label: 'Idle', note: 'Breathing, blinking, waiting.' },
  { state: 'listening', label: 'Listening', note: 'Mouth and ripples follow your voice.' },
  { state: 'thinking', label: 'Thinking', note: 'Orbiting sparks while it checks.' },
  { state: 'speaking', label: 'Speaking', note: 'Lip-sync while the answer plays.' },
  { state: 'safe', label: 'All clear', note: 'Turns calm mint green.' },
  { state: 'alert', label: 'Danger', note: 'Turns coral red, leans in.' },
] as const
