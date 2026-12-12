import type { CategoryId, VerdictId } from '../i18n/ruko'
import type { LangId } from '../data/languages'

export interface Signal {
  id: string
  category: CategoryId
  weight: number
  /** Short English explanation used for the technical breakdown */
  detail: string
}

export interface Analysis {
  score: number
  verdict: VerdictId
  signals: Signal[]
  categories: CategoryId[]
  links: string[]
  text: string
  lang: LangId
  chars: number
}

interface Pattern {
  id: string
  category: CategoryId
  weight: number
  detail: string
  re: RegExp
}

/** Well-known shorteners and disguising hosts. */
const SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'shorturl.at',
  'rebrand.ly',
  'tiny.cc',
  'ow.ly',
  's.id',
  't.ly',
  'shorte.st',
  'adf.ly',
]

/** Legit Indian bank / government / utility roots. Anything "bank-like" outside these is a red flag. */
const TRUSTED_ROOTS = [
  'onlinesbi.sbi',
  'sbi.co.in',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'pnb.bank.in',
  'bankofbaroda.in',
  'canarabank.com',
  'unionbankofindia.co.in',
  'rbi.org.in',
  'npci.org.in',
  'incometax.gov.in',
  'gov.in',
  'nic.in',
  'indiapost.gov.in',
  'uidai.gov.in',
  'bescom.org',
  'tssouthernpower.com',
  'mahadiscom.in',
  'pgvcl.com',
  'tnebnet.org',
  'kseb.in',
  'amazon.in',
  'flipkart.com',
  'myntra.com',
  'swiggy.in',
  'zomato.com',
  'jiomart.com',
  'irctc.co.in',
  'airtel.in',
  'jio.com',
  'vodafone.in',
  'bsnl.co.in',
]

/** TLDs heavily abused in campaign links. */
const RISKY_TLDS = [
  '.xyz',
  '.top',
  '.icu',
  '.click',
  '.buzz',
  '.live',
  '.shop',
  '.online',
  '.site',
  '.cfd',
  '.rest',
  '.loan',
  '.win',
  '.gq',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.zip',
  '.mov',
]

/** Urgency words across the languages we support. */
const URGENCY = [
  // English
  'urgent',
  'immediately',
  'last warning',
  'final notice',
  'within 24 hours',
  'within 2 hours',
  'expire',
  'expired',
  'suspended',
  'blocked',
  'deactivated',
  'act now',
  'limited time',
  'today itself',
  'before midnight',
  // Hindi / Marathi (Devanagari)
  'तुरंत',
  'तत्काल',
  'आज ही',
  'अभी',
  '24 घंटे',
  'बंद हो जाएगा',
  'ब्लॉक',
  'निलंबित',
  'अंतिम चेतावनी',
  'त्वरित',
  'लगेच',
  'बंद होणार',
  // Bengali / Assamese
  'তুরন্ত',
  'এখনই',
  'শেষ সতর্কতা',
  'বন্ধ হয়ে যাবে',
  'তাৎক্ষণিক',
  'লগে লগে',
  'বন্ধ হৈ যাব',
  // Tamil
  'உடனே',
  'உடனடி',
  'இன்றே',
  'முடக்கப்படும்',
  'கடைசி எச்சரிக்கை',
  // Telugu
  'వెంటనే',
  'తక్షణం',
  'ఈరోజే',
  'బ్లాక్',
  'చివరి హెచ్చరిక',
  // Kannada
  'ತಕ್ಷಣ',
  'ಇಂದೇ',
  'ಬ್ಲಾಕ್',
  'ಕೊನೆಯ ಎಚ್ಚರಿಕೆ',
  // Malayalam
  'ഉടൻ',
  'ഇന്ന് തന്നെ',
  'ബ്ലോക്ക്',
  'അവസാന മുന്നറിയിപ്പ്',
  // Gujarati
  'તરત',
  'આજે જ',
  'બ્લોક',
  'છેલ્લી ચેતવણી',
  // Punjabi
  'ਤੁਰੰਤ',
  'ਅੱਜ ਹੀ',
  'ਬਲਾਕ',
  'ਆਖਰੀ ਚੇਤਾਵਨੀ',
  // Odia
  'ତୁରନ୍ତ',
  'ଆଜି',
  'ବ୍ଲକ',
  // Urdu
  'فوراً',
  'ابھی',
  'آخری تنبیہ',
  'بلاک',
]

/** Someone *asking* you for a code — the actual scam move. */
const OTP_SHARE = [
  'share otp',
  'share the otp',
  'send otp',
  'send the otp',
  'send me the otp',
  'forward the otp',
  'forward otp',
  'tell me the otp',
  'tell me the code',
  'give me the otp',
  'provide the otp',
  'read the code',
  'read out the code',
  'what is the otp',
  'otp batao',
  'otp bhejo',
  'otp dalo',
  'otp do',
  'otp shere',
  'ओटीपी बताएं',
  'ओटीपी शेयर',
  'ओटीपी भेजें',
  'ओटीपी दीजिए',
  'ওটিপি বলুন',
  'ওটিপি পাঠান',
  'ஓடிபி சொல்லுங்கள்',
  'ఓటీపీ చెప్పండి',
  'ಒಟಿಪಿ ಹೇಳಿ',
  'ഒടിപി പറയൂ',
  'ઓટીપી કહો',
  'ਓਟੀਪੀ ਦੱਸੋ',
  'ଓଟିପି କୁହନ୍ତୁ',
  'او ٹی پی بتائیں',
  // Reported speech — users describing what a scammer asked them
  'asked for my otp',
  'asked me for an otp',
  'asked for the otp',
  'asking for otp',
  'asking me for otp',
  'asked for otp',
  'asked me otp',
  'wants my otp',
  'asked for my pin',
  'asked for pin',
  'asked for otp and',
  'otp maanga',
  'otp manga',
  'otp maang',
  'otp asked',
  'asked for cvv',
  'asked for my cvv',
  'asked for card details',
  'asked for my card',
  'ओटीपी माँगा',
  'ओटीपी मांगा',
  'ओटीपी मंगा',
  'otp माँगा',
  'otp मांगा',
  'otp मंगा',
  'ओटीपी मंगाया',
  'ओटीपी पूछा',
  'otp पूछा',
  'ओटीपी माँग',
  'ओटीपी मांग',
  'otp माँग',
  'otp मांग',
  'otp mang',
  'ओटीपी मँग',
  'ओटीपी चाहिए',
  'otp chahiye',
  'otp chaiye',
  'ওটিপি চাইল',
  'ওটিপি চাইছে',
  'ஓடிபி கேட்ட',
  'ஓடிபி கேட்கிறார்கள்',
  'ఓటీపీ అడిగారు',
  'ಒಟಿಪಿ ಕೇಳಿದರು',
  'ഒടിപി ആവശ്യപ്പെട്ടു',
  'ઓટીપી માંગે',
  'ਓਟੀਪੀ ਮੰਗਿਆ',
  'ଓଟିପି ମାଗିଲେ',
  'او ٹی پی مانگا',
  'او ٹی پی مانگ',
]

/** Mentions of codes — weak on their own, since banks send them too. */
const OTP = ['otp', 'o.t.p', 'one time password', 'verification code', 'ओटीपी', 'পিন', 'ஓடிபி', 'ఓటీపీ', 'ಒಟಿಪಿ', 'ഒടിപി', 'ઓટીપી', 'ਓਟੀਪੀ', 'ଓଟିପି', 'او ٹی پی', 'pin', 'cvv']

const PAYMENT = [
  'upi',
  'gpay',
  'google pay',
  'phonepe',
  'paytm',
  'bhim',
  'neft',
  'imps',
  'rtgs',
  'send money',
  'transfer',
  'pay ₹',
  'pay rs',
  'scan this qr',
  'scan qr',
  'collect request',
  'payment request',
  'refund',
  'cashback',
  'यूपीआई',
  'पैसे भेजें',
  'भुगतान',
  'টাকা পাঠান',
  'பணம் அனுப்பு',
  'డబ్బు పంపండి',
  'हणजे पैसे',
  'પૈસા મોકલો',
  'ਪੈਸੇ ਭੇਜੋ',
]

const LOTTERY = [
  'you have won',
  'congratulations',
  'winner',
  'lucky draw',
  'lottery',
  'kbc',
  'crore',
  'lakh',
  'prize',
  'claim now',
  'जीत',
  'लॉटरी',
  'इनाम',
  'करोड़',
  'लाख',
  'বিজয়ী',
  'লটারি',
  'পুরস্কার',
  'வெற்றி',
  'பரிசு',
  'లాటరీ',
  'బహుమతి',
  'ಲಾಟರಿ',
  'ಬಹುಮಾನ',
  'ലോട്ടറി',
  'സമ്മാനം',
  'લોટરી',
  'ઇનામ',
  'ਲਾਟਰੀ',
  'ਇਨਾਮ',
  'ଲଟେରୀ',
  'ପୁରସ୍କାର',
  'لاٹری',
  'انعام',
]

const SCAM_MENTION = [
  'suspicious',
  'unusual activity',
  'suspicious activity',
  'scam',
  'fraud',
  'phishing',
  'fake',
  'ठगी',
  'धोखा',
  'धोखाधड़ी',
  'फ्रॉड',
  'स्कैम',
  'ठग',
  'फरेब',
  'প্রতারণা',
  'স্ক্যাম',
  'জালিয়াতি',
  'மோசடி',
  'மோசடி',
  'మోసం',
  'స్కామ్',
  'ವಂಚನೆ',
  'ತട്ടിപ്പ്',
  'തട്ടിപ്പ്',
  'છેતરપિંડી',
  'ਸਕੈਮ',
  'ਧੋਖਾ',
  'ପ୍ରତାରଣା',
  'فراڈ',
  'دھوکہ',
]

/** "Someone tried to…" — the user is describing an attack, not selling something. */
const REPORT_VERB = [
  'called',
  'calling',
  'asked',
  'asking',
  'asked me',
  'sms received',
  'i got',
  'i received',
  'they sent',
  'sent me',
  'told me',
  'saying',
  'fir bhi',
  'mila',
  'aaya',
  'कॉल',
  'फोन',
  'फ़ोन',
  'आया',
  'मिला',
  'माँगा',
  'मांगा',
  'बोला',
  'कहा',
  'भेजा',
  'কল',
  'ফোন',
  'এসেছে',
  'চাইল',
  'அழைப்பு',
  'தொலைபேசி',
  'வந்தது',
  'கேட்டார்',
  'కాల్',
  'ఫోన్',
  'వచ్చింది',
  'అడిగారు',
  'ಕರೆ',
  'ಫೋನ್',
  'ಬಂತು',
  'ಕೇಳಿದರು',
  'കോൾ',
  'ഫോൺ',
  'വന്നു',
  'ചോദിച്ചു',
  'કૉલ',
  'ફોન',
  'આવ્યો',
  'માંગે',
  'ਕਾਲ',
  'ਫੋਨ',
  'ਆਇਆ',
  'ਮੰਗਿਆ',
  'କଲ',
  'ଫୋନ',
  'ଆସିଲା',
  'କଲ',
  'کال',
  'فون',
  'آیا',
  'مانگا',
]

/** A demand for money / action, which turns a report into a live threat. */
const PRESSURE_DEMAND = [
  'bhejo',
  'bhej do',
  'transfer karo',
  'send the money',
  'send money',
  'pay now',
  'pay immediately',
  'bharo',
  'bhardo',
  'account pe',
  'account me',
  'bhej dijiye',
  'भेजो',
  'भेज दो',
  'भेजिए',
  'भेजें',
  'पैसे भेज',
  'ट्रांसफर कर',
  'पे करो',
  'भरो',
  'भर दो',
  'खाते में',
  'অ্যাকাউন্টে',
  'পাঠান',
  'பணம் அனுப்பு',
  'డబ్బు పంపండి',
  'ಹಣ ಕಳುಹಿಸಿ',
  'പണം അയക്കൂ',
  'પૈસા મોકલો',
  'ਪੈਸੇ ਭੇਜੋ',
  'ଟଙ୍କା ପଠାନ୍ତୁ',
  'پیسے بھیجو',
  // fees / registration
  'registration fee',
  'joining fee',
  'security deposit',
  'processing fee',
  'registration ke liye',
  'fee bharo',
  'fees bharo',
  'रजिस्ट्रेशन फीस',
  'रजिस्ट्रेशन शुल्क',
  'फीस भरो',
  'फीस जमा',
  'শুল্ক',
  'கட்டணம்',
  'ఫీజు',
  'ಶುಲ್ಕ',
  'ഫീസ്',
  'ફી',
  'ਫੀਸ',
  'ଫି',
  'فیس',
]

/** Phrasing that shows the user is asking us to judge a message, not sell one. */
const REPORTING_CONTEXT = [
  'is this',
  'is it',
  'is that',
  'kya yeh',
  'kya yah',
  'kya ye',
  'क्या यह',
  'क्या ये',
  'यह सही है',
  'सही है क्या',
  'সত্যি কি',
  'সত্যি?',
  'உண்மையா',
  'నిజమా',
  'ನಿಜವೇ',
  'സത്യമാണോ',
  'સાચું છે',
  'ਸੱਚ ਹੈ',
  'ସତ୍ୟ କି',
  'کیا یہ',
  'should i',
  'what should',
  'kya karu',
  'kya karna',
  'क्या करूँ',
  'क्या करूं',
  'क्या करना चाहिए',
  'मेरे साथ',
  'mere saath',
  'मेरे पास',
  'mere paas',
]

const JOB = [
  'work from home',
  'part time job',
  'earn 5000 daily',
  'earn per day',
  'daily income',
  'no experience',
  'telegram',
  'whatsapp me',
  'hr recruiter',
  'typing job',
  'data entry',
  'youtube like',
  'task job',
  'घर से काम',
  'नौकरी',
  'प्रतिदिन',
  'বাড়ি থেকে কাজ',
  'চাকরি',
  'வீட்டிலிருந்து வேலை',
  'ఇంటి నుండి పని',
  'ಮನೆಯಿಂದ ಕೆಲಸ',
  'വീട്ടിൽ നിന്ന് ജോലി',
  'ઘરેથી કામ',
  'ਘਰੋਂ ਕੰਮ',
  'ଘରୁ କାମ',
  'گھر سے کام',
  'घर बैठे',
  'रोज़ कमाने',
  'रोज कमाने',
  'whatsapp करो',
  'whatsapp karo',
  'telegram join',
  'part time job',
  'part-time job',
]

const KYC = [
  'kyc',
  'update your kyc',
  're-kyc',
  'pan card link',
  'aadhaar link',
  'account will be closed',
  'account blocked',
  'account suspended',
  'खाता बंद',
  'केवाईसी',
  'आधार लिंक',
  'প্যান কার্ড',
  'অ্যাকাউন্ট বন্ধ',
  'கணக்கு முடக்கம்',
  'ఖాతా బ్లాక్',
  'ಖಾತೆ ಬ್ಲಾಕ್',
  'അക്കൗണ്ട് ബ്ലോക്ക്',
  'ખાતું બંધ',
  'ਖਾਤਾ ਬਲਾਕ',
  'ଖାତା ବନ୍ଦ',
  'اکاؤنٹ بند',
]

const DELIVERY = [
  'parcel',
  'courier',
  'delivery failed',
  'customs',
  'shipment',
  'india post',
  'address incomplete',
  'reschedule delivery',
  'पार्सल',
  'डिलीवरी',
  'कूरियर',
  'পার্সেল',
  'டெலிவரி',
  'పార్సెల్',
  'ಡೆಲಿವರಿ',
  'ഡെലിവറി',
  'પાર્સલ',
  'ਪਾਰਸਲ',
  'ପାର୍ସଲ',
  'پارسل',
]

const BILL = [
  'electricity',
  'disconnection',
  'power will be cut',
  'bill not paid',
  'outstanding bill',
  'bijli',
  'बिजली',
  'कनेक्शन कट',
  'বিদ্যুৎ',
  'மின்சாரம்',
  'విద్యుత్',
  'ವಿದ್ಯುತ್',
  'വൈദ്യുതി',
  'વીજ',
  'ਬਿਜਲੀ',
  'ବିଦ୍ୟୁତ',
  'بجلی',
]

const AUTHORITY = [
  'police',
  'cbi',
  'income tax',
  'court notice',
  'case filed',
  'fir',
  'legal action',
  'traffic challan',
  'e-challan',
  'aadhaar suspended',
  'sim will be blocked',
  'पुलिस',
  'सीबीआई',
  'कोर्ट',
  'कानूनी कार्रवाई',
  'चालान',
  'पुलिस',
  'পুলিশ',
  'காவல்',
  'పోలీస్',
  'ಪೊಲೀಸ್',
  'പോലീസ്',
  'પોલીસ',
  'ਪੁਲਿਸ',
  'ପୋଲିସ',
  'پولیس',
]

const INVEST = [
  'guaranteed returns',
  'double your money',
  'crypto',
  'forex',
  'trading group',
  'mutual fund tips',
  'sure shot',
  'profit assured',
  'invest ₹',
  'निवेश',
  'गारंटीड रिटर्न',
  'মুনাফা',
  'லாபம்',
  'లాభం',
  'ಲಾಭ',
  'ലാഭം',
  'નફો',
  'ਮੁਨਾਫ਼ਾ',
  'ଲାଭ',
  'منافع',
  'guaranteed profit',
  'assured returns',
  'profit guaranteed',
]

const LOAN = [
  'instant loan',
  'pre-approved loan',
  'personal loan approved',
  'loan app',
  'without documents',
  'तुरंत लोन',
  'લોન',
  'లోన్',
  'ಲೋನ್',
  'ലോൺ',
  'ਲੋਨ',
  'ଲୋନ',
]

const FAMILY = [
  'this is your son',
  'this is your daughter',
  'new number',
  'save this number',
  'papa my phone',
  'mummy',
  'beta',
  'बेटा',
  'बेटी',
  'मम्मी',
  'पापा',
  'নতুন নম্বর',
  'புதிய எண்',
  'కొత్త నంబర్',
  'ಹೊಸ ನಂಬರ್',
  'പുതിയ നമ്പർ',
  'نمبر محفوظ',
]

const FEE_FOR_JOB = [
  'registration fee',
  'joining fee',
  'registration ke liye',
  'fee bharo',
  'fees bharo',
  'रजिस्ट्रेशन फीस',
  'रजिस्ट्रेशन शुल्क',
  'ফি দিতে',
  'கட்டணம்',
  'ఫీజు',
  'ಶುಲ್ಕ',
  'ഫീസ്',
  'ફી ભરો',
  'ਫੀਸ ਭਰੋ',
]

const FREEBIE = [
  'free recharge',
  'free data',
  'free gift',
  'click to claim',
  'claim your',
  'gift card',
  'जीतने के लिए',
  'मुफ़्त',
  'ফ্রি',
  'இலவச',
  'ఉచిత',
  'ಉಚಿತ',
  'സൗജന്യ',
  'મફત',
  'ਮੁਫ਼ਤ',
  'ମାଗଣା',
  'مفت',
]

const PATTERNS: Pattern[] = [
  // Links
  {
    id: 'risky-tld',
    category: 'fakeLink',
    weight: 34,
    detail: 'Link uses a domain ending that scam campaigns abuse heavily',
    re: new RegExp(
      `https?:\\/\\/[^\\s/]+(?:${RISKY_TLDS.map((t) => t.replace('.', '\\.')).join('|')})(?:[/?#]|\\b)`,
      'i',
    ),
  },
  {
    id: 'shortener',
    category: 'fakeLink',
    weight: 26,
    detail: 'Shortened link hides the real destination',
    re: new RegExp(`\\b(${SHORTENERS.map((s) => s.replace('.', '\\.')).join('|')})\\b`, 'i'),
  },
  {
    id: 'ip-host',
    category: 'fakeLink',
    weight: 40,
    detail: 'Link points to a raw IP address instead of a real brand domain',
    re: /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/,
  },
  {
    id: 'brand-lookalike',
    category: 'fakeLink',
    weight: 30,
    detail: 'A bank or government name appears with a non-official domain',
    re: /(sbi|hdfc|icici|axis|kotak|pnb|paytm|phonepe|gpay|amazon|flipkart|irctc|uidai|incometax|lic)[-_.](verify|secure|login|kyc|update|support|help|refund|account)/i,
  },
  {
    id: 'login-path',
    category: 'fakeLink',
    weight: 16,
    detail: 'Link asks you to log in or verify on a page reached from an SMS',
    re: /https?:\/\/[^\s]+\/(login|verify|kyc|update|account|secure|otp|pay)/i,
  },
  {
    id: 'any-link',
    category: 'fakeLink',
    weight: 8,
    detail: 'An unsolicited link is included',
    re: /https?:\/\/|www\./i,
  },

  // Behaviour
  { id: 'otp-share', category: 'otp', weight: 44, detail: 'Someone is asking you to reveal an OTP or code', re: wordRegex(OTP_SHARE) },
  { id: 'otp', category: 'otp', weight: 6, detail: 'Mentions an OTP or verification code', re: wordRegex(OTP) },
  {
    id: 'never-share',
    category: 'otp',
    weight: -20,
    detail: 'Includes the standard warning "never share this code" — a sign of a genuine sender',
    re: /(do not share|don't share|never share|not share|किसी को न बताएं|किसी को न दें|শেয়ার করবেন না|யாரிடமும் பகிர|ఎవరికీ చెప్ప|ಯಾರಿಗೂ ಹೇಳಬೇಡಿ|ആരോടും പറയരുത്|કોઈને ન કહો|ਕਿਸੇ ਨਾਲ ਸਾਂਝਾ ਨਾ ਕਰੋ|କାହାକୁ କୁହନ୍ତୁ ନାହିଁ|کسی کو نہ بتائیں)/i,
  },
  { id: 'payment', category: 'upi', weight: 24, detail: 'Message pushes a UPI transfer, QR or payment request', re: wordRegex(PAYMENT) },
  { id: 'urgency', category: 'urgency', weight: 18, detail: 'Creates time pressure to act fast', re: wordRegex(URGENCY) },
  { id: 'lottery', category: 'lottery', weight: 28, detail: 'Promises a prize or winnings you never entered for', re: wordRegex(LOTTERY) },
  { id: 'job', category: 'job', weight: 26, detail: 'Offers a too-good-to-be-true job or daily earning task', re: wordRegex(JOB) },
  { id: 'kyc', category: 'kyc', weight: 26, detail: 'Threatens that your account, KYC or card will be blocked', re: wordRegex(KYC) },
  { id: 'delivery', category: 'delivery', weight: 20, detail: 'Claims a parcel or delivery needs action or a small fee', re: wordRegex(DELIVERY) },
  { id: 'bill', category: 'bill', weight: 22, detail: 'Threatens electricity/utility disconnection', re: wordRegex(BILL) },
  { id: 'authority', category: 'authority', weight: 30, detail: 'Uses police, court, tax or SIM-blocking threats', re: wordRegex(AUTHORITY) },
  { id: 'invest', category: 'invest', weight: 26, detail: 'Promises guaranteed returns or a "sure shot" profit', re: wordRegex(INVEST) },
  { id: 'loan', category: 'loan', weight: 20, detail: 'Offers an instant loan with no paperwork', re: wordRegex(LOAN) },
  { id: 'family', category: 'family', weight: 22, detail: 'Pretends to be a relative from a "new number"', re: wordRegex(FAMILY) },
  { id: 'freebie', category: 'freebie', weight: 18, detail: 'Offers a free recharge, gift or reward to click', re: wordRegex(FREEBIE) },
  {
    id: 'credential-ask',
    category: 'otp',
    weight: 26,
    detail: 'Asks you to send account, card or password details over chat',
    re: /(password|passcode|cvv|card number|debit card|credit card|account number|net banking|internet banking|pin number|पासवर्ड|पिन संख्या)/i,
  },
  {
    id: 'scam-mention',
    category: 'authority',
    weight: 52,
    detail: 'The message itself is described as a scam — check the details before believing it',
    re: wordRegex(SCAM_MENTION),
  },
  {
    id: 'reporting',
    category: 'urgency',
    weight: 4,
    detail: 'You are asking Ruko to judge something that happened to you',
    re: wordRegex(REPORTING_CONTEXT),
  },
  {
    id: 'report-verb',
    category: 'urgency',
    weight: 9,
    detail: 'You are describing contact you received rather than a message you are sending',
    re: wordRegex(REPORT_VERB),
  },
  {
    id: 'pressure-demand',
    category: 'upi',
    weight: 24,
    detail: 'Someone is actively demanding a payment, transfer or fee',
    re: wordRegex(PRESSURE_DEMAND),
  },
  {
    id: 'fee-for-job',
    category: 'job',
    weight: 30,
    detail: 'Asks for a fee before you have earned anything — a hallmark of job scams',
    re: wordRegex(FEE_FOR_JOB),
  },
  {
    id: 'money-lost',
    category: 'upi',
    weight: 30,
    detail: 'Money may have already left the account',
    re: /(money (was )?(gone|deducted|debited|taken|cut)|amount (was )?debited|खाते से पैसे|पैसे कट गए|पैसे कटे|पैसे गए|पैसे निकल गए|টাকা কেটে|பணம் போய்|డబ్బు పోయింది|ಹಣ ಹೋಗಿದೆ|പണം പോയി|પૈસા કપાઈ|ਪੈਸੇ ਕੱਟ|ଟଙ୍କା କଟିଗଲା|پیسے کٹ گئے)/i,
  },
  {
    id: 'unknown-caller',
    category: 'authority',
    weight: 12,
    detail: 'An unknown caller or new number made contact',
    re: /(unknown (number|caller)|unknown number se|ano?nymous call|नया नंबर|अज्ञात नंबर|unknown number|নতুন নম্বর|புதிய எண்|కొత్త నంబర్|ಹೊಸ ನಂಬರ್|പുതിയ നമ്പർ|નવો નંબર|ਨਵਾਂ ਨੰਬਰ|ନୂଆ ନମ୍ବର|نئی نمبر)/i,
  },
  {
    id: 'whatsapp-call',
    category: 'urgency',
    weight: 8,
    detail: 'Contact came over WhatsApp or Telegram rather than an official channel',
    re: /(whatsapp|telegram|व्हाट्सएप|व्हाट्सऐप|হোয়াটসঅ্যাপ|வாட்ஸ்அப்|వాట్సాప్|ವಾಟ್ಸಾಪ್|വാട്സാപ്പ്|વોટ્સએપ|ਵਟਸਐਪ|ହ୍ୱାଟସଆପ|واٹس ایپ)/i,
  },
  {
    id: 'all-caps',
    category: 'urgency',
    weight: 6,
    detail: 'Written in ALL CAPS to create alarm',
    re: /(?:[A-Z]{4,}[\s!.]*){3,}/,
  },
  {
    id: 'money-amount',
    category: 'upi',
    weight: 5,
    detail: 'A specific amount is mentioned to trigger a payment',
    re: /(?:₹|rs\.?|inr)\s?\d{2,}/i,
  },
]

function wordRegex(words: string[]): RegExp {
  const escaped = words
    .map((w) => w.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((w) => w.replace(/\s+/g, '\\s+'))
  return new RegExp(`(${escaped.join('|')})`, 'i')
}

const SCRIPT_RANGES: Array<{ lang: LangId; re: RegExp; weight: number }> = [
  { lang: 'hi', re: /[\u0900-\u097F]/g, weight: 1 },
  { lang: 'bn', re: /[\u0980-\u09FF]/g, weight: 1 },
  { lang: 'ta', re: /[\u0B80-\u0BFF]/g, weight: 1 },
  { lang: 'te', re: /[\u0C00-\u0C7F]/g, weight: 1 },
  { lang: 'kn', re: /[\u0C80-\u0CFF]/g, weight: 1 },
  { lang: 'ml', re: /[\u0D00-\u0D7F]/g, weight: 1 },
  { lang: 'gu', re: /[\u0A80-\u0AFF]/g, weight: 1 },
  { lang: 'pa', re: /[\u0A00-\u0A7F]/g, weight: 1 },
  { lang: 'or', re: /[\u0B00-\u0B7F]/g, weight: 1 },
  { lang: 'ur', re: /[\u0600-\u06FF]/g, weight: 1 },
]

/** Marathi and Hindi share Devanagari — use a handful of tell-tale words. */
const MARATHI_HINTS = /(आहे|तुमच|माझ|कृपया|बंद होणार|त्वरित|लगेच|नाही|आम्ही)/
const ASSAMESE_HINTS = /(আপোন|মই|নহয়|কৰক|হৈছে|নাই)/
const BENGALI_HINTS = /(আপন|আমি|কি|করুন|হয়েছে|নেই|আছে)/

export function detectLanguage(text: string): LangId {
  if (!text.trim()) return 'hi'
  const scores = new Map<LangId, number>()
  for (const { lang, re } of SCRIPT_RANGES) {
    const hits = text.match(re)?.length ?? 0
    if (hits) scores.set(lang, hits)
  }
  if (!scores.size) return 'en'
  let best: LangId = 'en'
  let bestScore = 0
  for (const [lang, score] of scores) {
    if (score > bestScore) {
      best = lang
      bestScore = score
    }
  }
  // Resolve shared scripts
  if (best === 'hi' && MARATHI_HINTS.test(text)) return 'mr'
  if (best === 'bn') {
    if (ASSAMESE_HINTS.test(text)) return 'as'
    if (BENGALI_HINTS.test(text)) return 'bn'
  }
  return best
}

export function extractLinks(text: string): string[] {
  const links = text.match(/\bhttps?:\/\/[^\s<>"')\]]+|\bwww\.[^\s<>"')\]]+/gi) ?? []
  return [...new Set(links.map((l) => l.replace(/[.,;]+$/, '')))]
}

function hostOf(link: string): string {
  try {
    return new URL(link.startsWith('http') ? link : `http://${link}`).hostname.toLowerCase()
  } catch {
    return ''
  }
}

function isTrusted(host: string): boolean {
  return TRUSTED_ROOTS.some((root) => host === root || host.endsWith(`.${root}`))
}

function linkSignals(links: string[]): Signal[] {
  const out: Signal[] = []
  for (const link of links.slice(0, 3)) {
    const host = hostOf(link)
    if (!host) continue
    if (!isTrusted(host)) {
      const looksBranded = /(sbi|hdfc|icici|axis|kotak|bank|upi|paytm|phonepe|gov|kyc|verify|refund|amazon|flipkart|irctc|lic)/i.test(host)
      out.push({
        id: `host-${host}`,
        category: 'fakeLink',
        weight: looksBranded ? 22 : 4,
        detail: looksBranded
          ? `"${host}" copies a brand but is not an official domain`
          : `"${host}" is not a widely known official domain`,
      })
    }
  }
  return out
}

function verdictFor(score: number): VerdictId {
  if (score >= 65) return 'danger'
  if (score >= 30) return 'suspicious'
  return 'safe'
}

export function analyze(raw: string): Analysis {
  const text = raw.trim()
  if (!text) {
    return { score: 0, verdict: 'safe', signals: [], categories: [], links: [], text, lang: 'en', chars: 0 }
  }

  const links = extractLinks(text)
  const signals: Signal[] = []
  const seen = new Set<string>()

  for (const p of PATTERNS) {
    if (seen.has(p.id)) continue
    if (p.re.test(text)) {
      seen.add(p.id)
      signals.push({ id: p.id, category: p.category, weight: p.weight, detail: p.detail })
    }
  }
  signals.push(...linkSignals(links))

  // Weak signal when the message is just a bare link with no context
  if (links.length === 1 && text.replace(links[0], '').trim().length < 3 && !seen.has('any-link')) {
    signals.push({ id: 'bare-link', category: 'fakeLink', weight: 16, detail: 'A bare link with no explanation' })
  }

  // Combine weights with diminishing returns, then nudge up when several
  // independent red-flag families stack together.
  const sorted = [...signals].sort((a, b) => b.weight - a.weight)
  let score = 0
  for (let i = 0; i < sorted.length; i++) {
    score += sorted[i].weight * Math.pow(0.62, i)
  }
  const families = new Set(
    signals.filter((s) => s.weight > 0 && s.id !== 'reporting' && s.id !== 'any-link').map((s) => s.category),
  ).size
  if (families >= 4) score += 12
  if (families >= 6) score += 8
  if (signals.some((s) => s.id === 'otp-share') && links.length) score += 8
  if (
    signals.some((s) => s.category === 'family') &&
    signals.some((s) => s.category === 'upi')
  ) {
    score += 26
  }
  if (
    /* A reported OTP/call request plus a demand is a live, in-progress attack */
    (signals.some((s) => s.id === 'otp-share') || signals.some((s) => s.id === 'report-verb')) &&
    signals.some((s) => s.id === 'pressure-demand')
  ) {
    score += 10
  }
  if (signals.some((s) => s.category === 'fakeLink' && s.weight >= 20) && signals.some((s) => s.category === 'kyc' || s.category === 'bill' || s.category === 'authority' || s.category === 'delivery')) score += 8

  // A campaign link bundled with any action demand is an attack in progress,
  // so promote it out of "suspicious" even if the text is thin.
  if (
    signals.some((s) => s.id === 'risky-tld') &&
    signals.some((s) => s.weight >= 18 && s.category !== 'fakeLink')
  ) {
    score += 14
  }

  score = Math.max(0, Math.min(99, Math.round(score)))
  const verdict = verdictFor(score)
  const categories = [...new Set(signals.map((s) => s.category))].sort(
    (a, b) =>
      (signals.find((s) => s.category === b)?.weight ?? 0) -
      (signals.find((s) => s.category === a)?.weight ?? 0),
  )

  return { score, verdict, signals, categories, links, text, lang: detectLanguage(text), chars: text.length }
}
