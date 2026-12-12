export type LangId =
  | 'en'
  | 'hi'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'kn'
  | 'ml'
  | 'gu'
  | 'pa'
  | 'or'
  | 'as'
  | 'ur'

export interface Language {
  id: LangId
  /** Native endonym, e.g. हिन्दी */
  native: string
  /** English name */
  english: string
  /** BCP-47 tag used for speech synthesis + recognition */
  speech: string
  /** Regex fragments that match known system voices for this language */
  voiceHints: string[]
  /** Script family, used for typography + auto-detection */
  script: 'latin' | 'devanagari' | 'bengali' | 'tamil' | 'telugu' | 'kannada' | 'malayalam' | 'gujarati' | 'gurmukhi' | 'odia' | 'arabic'
  /** Text direction */
  dir: 'ltr' | 'rtl'
  /** What Ruko says when it greets you */
  greeting: string
  /** Short native tagline shown under the language name */
  tagline: string
  /** Sample message used by "Try a sample" */
  sample: string
}

export const LANGUAGES: Language[] = [
  {
    id: 'hi',
    native: 'हिन्दी',
    english: 'Hindi',
    speech: 'hi-IN',
    voiceHints: ['hi-in', 'hindi', 'हिन्दी', 'swara', 'neerja', 'kalpana', 'lekha', 'madhur'],
    script: 'devanagari',
    dir: 'ltr',
    greeting: 'मैं रुको हूँ। आपकी क्या सहायता कर सकता हूँ?',
    tagline: 'बोलिए या लिखिए — रुको सुन रहा है',
    sample:
      'प्रिय ग्राहक, आपका SBI खाता 24 घंटे में बंद हो जाएगा। तुरंत KYC अपडेट करें: http://sbi-kyc-verify.xyz/login',
  },
  {
    id: 'en',
    native: 'English',
    english: 'English',
    speech: 'en-IN',
    voiceHints: ['en-in', 'india', 'english'],
    script: 'latin',
    dir: 'ltr',
    greeting: "Hi, I'm Ruko. What can I help you with?",
    tagline: 'Speak or type — Ruko is listening',
    sample:
      'URGENT: Your electricity will be disconnected tonight. Pay immediately at http://bescom-bill-update.top/pay',
  },
  {
    id: 'bn',
    native: 'বাংলা',
    english: 'Bengali',
    speech: 'bn-IN',
    voiceHints: ['bn-in', 'bengali', 'bangla', 'বাংলা'],
    script: 'bengali',
    dir: 'ltr',
    greeting: 'আমি রুকো। আপনাকে কীভাবে সাহায্য করতে পারি?',
    tagline: 'বলুন বা লিখুন — রুকো শুনছে',
    sample:
      'প্রিয় গ্রাহক, আপনার ব্যাঙ্ক অ্যাকাউন্ট ব্লক হয়ে গেছে। এখনই KYC আপডেট করুন: http://kyc-update-bd.top',
  },
  {
    id: 'ta',
    native: 'தமிழ்',
    english: 'Tamil',
    speech: 'ta-IN',
    voiceHints: ['ta-in', 'tamil', 'தமிழ்', 'valluvar'],
    script: 'tamil',
    dir: 'ltr',
    greeting: 'நான் ருகோ. உங்களுக்கு எப்படி உதவலாம்?',
    tagline: 'பேசுங்கள் அல்லது எழுதுங்கள் — ருகோ கேட்கிறது',
    sample:
      'உங்கள் வங்கிக் கணக்கு முடக்கப்பட்டுள்ளது. உடனே இந்த இணைப்பைத் திறந்து சரிபார்க்கவும்: http://bank-kyc-verify.xyz',
  },
  {
    id: 'te',
    native: 'తెలుగు',
    english: 'Telugu',
    speech: 'te-IN',
    voiceHints: ['te-in', 'telugu', 'తెలుగు', 'shravani', 'mohan'],
    script: 'telugu',
    dir: 'ltr',
    greeting: 'నేను రుకో. మీకు ఎలా సహాయం చేయగలను?',
    tagline: 'మాట్లాడండి లేదా రాయండి — రుకో వింటోంది',
    sample:
      'మీ బ్యాంక్ ఖాతా బ్లాక్ అయింది. వెంటనే ఈ లింక్ తెరిచి KYC నవీకరించండి: http://bank-kyc-update.top',
  },
  {
    id: 'mr',
    native: 'मराठी',
    english: 'Marathi',
    speech: 'mr-IN',
    voiceHints: ['mr-in', 'marathi', 'मराठी', 'aarohi'],
    script: 'devanagari',
    dir: 'ltr',
    greeting: 'मी रुको आहे. मी तुम्हाला कशी मदत करू शकतो?',
    tagline: 'बोला किंवा लिहा — रुको ऐकत आहे',
    sample:
      'प्रिय ग्राहक, तुमचे बँक खाते बंद होणार आहे. त्वरित KYC अपडेट करा: http://sbi-kyc-update.xyz',
  },
  {
    id: 'kn',
    native: 'ಕನ್ನಡ',
    english: 'Kannada',
    speech: 'kn-IN',
    voiceHints: ['kn-in', 'kannada', 'ಕನ್ನಡ'],
    script: 'kannada',
    dir: 'ltr',
    greeting: 'ನಾನು ರುಕೋ. ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?',
    tagline: 'ಮಾತನಾಡಿ ಅಥವಾ ಬರೆಯಿರಿ — ರುಕೋ ಕೇಳುತ್ತಿದೆ',
    sample:
      'ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗಿದೆ. ತಕ್ಷಣ ಈ ಲಿಂಕ್ ತೆರೆದು KYC ಅಪ್‌ಡೇಟ್ ಮಾಡಿ: http://bank-kyc.xyz',
  },
  {
    id: 'ml',
    native: 'മലയാളം',
    english: 'Malayalam',
    speech: 'ml-IN',
    voiceHints: ['ml-in', 'malayalam', 'മലയാളം'],
    script: 'malayalam',
    dir: 'ltr',
    greeting: 'ഞാൻ റുക്കോ. ഞാൻ എങ്ങനെ സഹായിക്കാം?',
    tagline: 'സംസാരിക്കൂ അല്ലെങ്കിൽ എഴുതൂ — റുക്കോ കേൾക്കുന്നു',
    sample:
      'നിങ്ങളുടെ ബാങ്ക് അക്കൗണ്ട് ബ്ലോക്ക് ചെയ്തു. ഉടൻ ഈ ലിങ്കിൽ KYC അപ്ഡേറ്റ് ചെയ്യുക: http://bank-kyc.xyz',
  },
  {
    id: 'gu',
    native: 'ગુજરાતી',
    english: 'Gujarati',
    speech: 'gu-IN',
    voiceHints: ['gu-in', 'gujarati', 'ગુજરાતી'],
    script: 'gujarati',
    dir: 'ltr',
    greeting: 'હું રુકો છું. હું આપને કેવી રીતે મદદ કરી શકું?',
    tagline: 'બોલો અથવા લખો — રુકો સાંભળે છે',
    sample:
      'તમારું બેંક ખાતું બ્લોક થઈ ગયું છે. તરત જ KYC અપડેટ કરો: http://bank-kyc-update.xyz',
  },
  {
    id: 'pa',
    native: 'ਪੰਜਾਬੀ',
    english: 'Punjabi',
    speech: 'pa-IN',
    voiceHints: ['pa-in', 'punjabi', 'ਪੰਜਾਬੀ', 'gurmukhi'],
    script: 'gurmukhi',
    dir: 'ltr',
    greeting: 'ਮੈਂ ਰੂਕੋ ਹਾਂ। ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
    tagline: 'ਬੋਲੋ ਜਾਂ ਲਿਖੋ — ਰੂਕੋ ਸੁਣ ਰਿਹਾ ਹੈ',
    sample:
      'ਤੁਹਾਡਾ ਬੈਂਕ ਖਾਤਾ ਬਲਾਕ ਹੋ ਗਿਆ ਹੈ। ਤੁਰੰਤ KYC ਅਪਡੇਟ ਕਰੋ: http://bank-kyc-update.xyz',
  },
  {
    id: 'or',
    native: 'ଓଡ଼ିଆ',
    english: 'Odia',
    speech: 'or-IN',
    voiceHints: ['or-in', 'odia', 'oriya', 'ଓଡ଼ିଆ'],
    script: 'odia',
    dir: 'ltr',
    greeting: 'ମୁଁ ରୁକୋ। ମୁଁ ଆପଣଙ୍କୁ କିପରି ସାହାଯ୍ୟ କରିପାରିବି?',
    tagline: 'କୁହନ୍ତୁ କିମ୍ବା ଲେଖନ୍ତୁ — ରୁକୋ ଶୁଣୁଛି',
    sample:
      'ଆପଣଙ୍କ ବ୍ୟାଙ୍କ ଖାତା ବ୍ଲକ ହୋଇଛି। ତୁରନ୍ତ KYC ଅପଡେଟ୍ କରନ୍ତୁ: http://bank-kyc-update.xyz',
  },
  {
    id: 'as',
    native: 'অসমীয়া',
    english: 'Assamese',
    speech: 'as-IN',
    voiceHints: ['as-in', 'assamese', 'অসমীয়া'],
    script: 'bengali',
    dir: 'ltr',
    greeting: 'মই ৰুকো। মই আপোনাক কেনেকৈ সহায় কৰিব পাৰোঁ?',
    tagline: 'কওক বা লিখক — ৰুকো শুনি আছে',
    sample: 'আপোনাৰ বেংক একাউণ্ট বন্ধ হৈ গৈছে। লগে লগে KYC আপডেট কৰক: http://bank-kyc.xyz',
  },
  {
    id: 'ur',
    native: 'اردو',
    english: 'Urdu',
    speech: 'ur-IN',
    voiceHints: ['ur-in', 'urdu', 'اردو'],
    script: 'arabic',
    dir: 'rtl',
    greeting: 'میں رکو ہوں۔ میں آپ کی کیا مدد کر سکتا ہوں؟',
    tagline: 'بولیں یا لکھیں — رکو سن رہا ہے',
    sample: 'آپ کا بینک اکاؤنٹ بلاک ہو گیا ہے۔ فوراً KYC اپ ڈیٹ کریں: http://bank-kyc-update.xyz',
  },
]

export const LANG_MAP: Record<LangId, Language> = Object.fromEntries(
  LANGUAGES.map((l) => [l.id, l]),
) as Record<LangId, Language>

export const DEFAULT_LANG: LangId = 'hi'

export function getLanguage(id: LangId): Language {
  return LANG_MAP[id] ?? LANG_MAP.hi
}
