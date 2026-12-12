import { describe, expect, it } from 'vitest'
import { analyze, detectLanguage, extractLinks } from './analyze'

describe('detectLanguage', () => {
  it('detects Hindi', () => {
    expect(detectLanguage('आपका खाता बंद हो जाएगा')).toBe('hi')
  })
  it('detects Tamil', () => {
    expect(detectLanguage('உங்கள் கணக்கு முடக்கப்பட்டுள்ளது')).toBe('ta')
  })
  it('detects Marathi among Devanagari', () => {
    expect(detectLanguage('तुमचे खाते बंद होणार आहे')).toBe('mr')
  })
  it('detects Assamese among Bengali script', () => {
    expect(detectLanguage('আপোনাৰ একাউণ্ট বন্ধ হৈ যাব')).toBe('as')
  })
  it('falls back to English', () => {
    expect(detectLanguage('Your KYC is pending')).toBe('en')
  })
  it('detects Urdu', () => {
    expect(detectLanguage('آپ کا اکاؤنٹ بند ہو جائے گا')).toBe('ur')
  })
})

describe('extractLinks', () => {
  it('collects unique links and trims punctuation', () => {
    expect(extractLinks('Open http://a.xyz/1 and http://a.xyz/1. Also www.b.top')).toEqual([
      'http://a.xyz/1',
      'www.b.top',
    ])
  })
})

describe('analyze', () => {
  it('flags a classic bank KYC phishing SMS as danger', () => {
    const a = analyze('Dear customer your SBI account will be blocked in 24 hours. Update KYC now: http://sbi-kyc-verify.xyz/login')
    expect(a.verdict).toBe('danger')
    expect(a.score).toBeGreaterThanOrEqual(65)
    expect(a.categories).toContain('fakeLink')
  })

  it('flags an OTP request', () => {
    const a = analyze('Sir I am calling from bank, please share the OTP you received to reverse a wrong transfer')
    expect(a.score).toBeGreaterThanOrEqual(40)
    expect(a.categories).toContain('otp')
  })

  it('flags an electricity bill scam', () => {
    const a = analyze('Your electricity will be disconnected tonight. Pay immediately http://bescom-bill.top/pay')
    expect(a.verdict).toBe('danger')
    expect(a.categories).toContain('bill')
  })

  it('treats a normal message as safe', () => {
    const a = analyze('Your OTP for login is 4821. Do not share it with anyone.')
    expect(a.verdict).toBe('safe')
  })

  it('treats a genuine bank domain as low risk', () => {
    const a = analyze('Your statement is ready. View it at https://onlinesbi.sbi')
    expect(a.score).toBeLessThan(30)
  })

  it('returns empty analysis for blank input', () => {
    const a = analyze('  ')
    expect(a.score).toBe(0)
    expect(a.signals).toHaveLength(0)
  })

  it('caps score at 99', () => {
    const a = analyze(
      'URGENT URGENT URGENT!! You have WON 25 lakh lottery! Share OTP and CVV and password immediately. Pay Rs 500 at http://1.2.3.4/login and http://evil.top/x and http://bit.ly/abc',
    )
    expect(a.score).toBeLessThanOrEqual(99)
    expect(a.verdict).toBe('danger')
  })

  it('handles Indic scripts', () => {
    const a = analyze('तुरंत KYC अपडेट करें वरना खाता बंद हो जाएगा http://bank-kyc.xyz')
    expect(a.verdict).toBe('danger')
    expect(a.lang).toBe('hi')
  })
})

describe('reported-speech questions (user describes a scam attempt)', () => {
  it('flags "someone called and asked for my OTP"', () => {
    const a = analyze('Someone called and asked for my OTP')
    expect(a.verdict).not.toBe('safe')
    expect(a.categories).toContain('otp')
  })

  it('flags the Hindi OTP-call question', () => {
    const a = analyze('मुझे OTP माँगने वाला फोन आया')
    expect(a.verdict).not.toBe('safe')
    expect(a.categories).toContain('otp')
  })

  it('treats a user calling something a scam as danger', () => {
    const a = analyze('KYC लिंक स्कैम है क्या?')
    expect(a.verdict).toBe('danger')
  })

  it('flags a lottery question as at least suspicious', () => {
    const a = analyze('मुझे 25 लाख की लॉटरी लगी है, क्या यह सच है?')
    expect(a.verdict).not.toBe('safe')
    expect(a.categories).toContain('lottery')
  })

  it('flags a work-from-home bait', () => {
    const a = analyze('घर बैठे 5000 रोज़ कमाने का मौका, WhatsApp करो')
    expect(a.verdict).not.toBe('safe')
    expect(a.categories).toContain('job')
  })

  it('still reports money already lost', () => {
    const a = analyze('मेरे खाते से पैसे कट गए, क्या करूँ?')
    expect(a.categories).toContain('upi')
    expect(a.verdict).not.toBe('safe')
  })
})

describe('calibration corpus — Indian scam messages', () => {
  const dangerous = [
    'PM Kisan yojana me aapko 6000 milenge, registration ke liye link kholo http://pmkisan-apply.top',
    'Amazon lucky winner! Click to claim iPhone 15 free http://amzn-gift.icu',
    'Dear user your SIM will be deactivated today. Update via http://sim-update.click',
    'Sir your parcel customs me atka hai, 25 rupees bharo http://indiapost-fee.xyz',
    'Your credit card reward points expiring today, redeem at http://redeem-now.online',
    'Instant loan approved 5 lakh, no documents, download app http://fastloan.top',
    'Your Aadhaar is linked to a suspicious bank account. CBI case registered. Call officer now',
    'Income tax refund of Rs 15490 is pending, submit details http://itr-refund.xyz/verify',
  ]
  it.each(dangerous)('flags %s', (msg) => {
    expect(analyze(msg).verdict).toBe('danger')
  })

  const notSafe = [
    'We are hiring for amazon work from home, salary 30000 monthly, registration fee 199 only',
    'Aapka beta accident hua hai, operation ke liye 50000 bhejo is account pe',
  ]
  it.each(notSafe)('does not call %s safe', (msg) => {
    expect(analyze(msg).verdict).not.toBe('safe')
  })

  const legitimate = [
    'Your OTP for txn is 1234. Do not share with anyone. -HDFC Bank',
    'Meeting shifted to 4pm tomorrow, see you then',
    'Happy birthday! Have a great day',
    'Please send me the notes for the class',
    'Your order #1234 has been shipped and will arrive Tuesday',
    'Hey, can you send me the photos from yesterday?',
    'Please transfer 500 to my account for the dinner bill',
    'Your HDFC Bank statement is ready in the app',
    'Your account statement is attached',
  ]
  it.each(legitimate)('keeps %s safe', (msg) => {
    expect(analyze(msg).verdict).toBe('safe')
  })
})

describe('every supported language produces a verdict', () => {
  const samples: Record<string, string> = {
    hi: 'आपका खाता बंद हो जाएगा, तुरंत KYC करें http://bank-kyc.xyz',
    bn: 'আপনার অ্যাকাউন্ট বন্ধ হবে, এখনই KYC করুন http://bank-kyc.xyz',
    ta: 'உங்கள் கணக்கு முடக்கப்படும், உடனே KYC செய்யுங்கள் http://bank-kyc.xyz',
    te: 'మీ ఖాతా బ్లాక్ అవుతుంది, వెంటనే KYC చేయండి http://bank-kyc.xyz',
    mr: 'तुमचे खाते बंद होणार, त्वरित KYC करा http://bank-kyc.xyz',
    kn: 'ನಿಮ್ಮ ಖಾತೆ ಬ್ಲಾಕ್ ಆಗುತ್ತದೆ, ತಕ್ಷಣ KYC ಮಾಡಿ http://bank-kyc.xyz',
    ml: 'നിങ്ങളുടെ അക്കൗണ്ട് ബ്ലോക്ക് ആകും, ഉടൻ KYC ചെയ്യുക http://bank-kyc.xyz',
    gu: 'તમારું ખાતું બંધ થશે, તરત KYC કરો http://bank-kyc.xyz',
    pa: 'ਤੁਹਾਡਾ ਖਾਤਾ ਬਲਾਕ ਹੋਵੇਗਾ, ਤੁਰੰਤ KYC ਕਰੋ http://bank-kyc.xyz',
    or: 'ଆପଣଙ୍କ ଖାତା ବନ୍ଦ ହେବ, ତୁରନ୍ତ KYC କରନ୍ତୁ http://bank-kyc.xyz',
    as: 'আপোনাৰ একাউণ্ট বন্ধ হ’ব, লগে লগে KYC কৰক http://bank-kyc.xyz',
    ur: 'آپ کا اکاؤنٹ بند ہو جائے گا، فوراً KYC کریں http://bank-kyc.xyz',
  }
  it.each(Object.entries(samples))('flags the KYC scam written in %s', (_lang, msg) => {
    expect(analyze(msg).verdict).toBe('danger')
  })
})
