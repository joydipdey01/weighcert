'use client'
import { L } from '@/lib/labels'
import { createContext, useContext, useEffect, useState } from 'react'
export type Lang = 'en' | 'hi' | 'bn'
const D: Record<string, [string, string, string]> = {
  reports: ['Reports', 'रिपोर्ट', 'রিপোর্ট'], newReport: ['New report', 'नई रिपोर्ट', 'নতুন রিপোর্ট'], review: ['Review', 'समीक्षा', 'পর্যালোচনা'],
  login: ['Log in', 'लॉग इन', 'লগ ইন'], signup: ['Create account', 'खाता बनाएँ', 'অ্যাকাউন্ট খুলুন'], logout: ['Log out', 'लॉग आउट', 'লগ আউট'],
  cta: ['Create free account', 'मुफ़्त खाता बनाएँ', 'বিনামূল্যে অ্যাকাউন্ট খুলুন'],
  h1: ['Test reports for weighing instruments, checked as you type.', 'तौल उपकरणों की टेस्ट रिपोर्ट, लिखते ही जाँची जाती है।', 'ওজন যন্ত্রের টেস্ট রিপোর্ট, লেখার সঙ্গে সঙ্গেই যাচাই।'],
  sub: ['Enter each reading once. WeighCert applies the OIML R 76-1 permissible error for your instrument class, flags any point out of tolerance, and keeps every report in your account.', 'हर रीडिंग एक बार दर्ज करें। WeighCert आपके उपकरण की श्रेणी के लिए OIML R 76-1 की अनुमत त्रुटि लागू करता है, सीमा से बाहर बिंदु बताता है और हर रिपोर्ट आपके खाते में रखता है।', 'প্রতিটি রিডিং একবার লিখুন। WeighCert আপনার যন্ত্রের শ্রেণি অনুযায়ী OIML R 76-1 এর অনুমোদিত ত্রুটি প্রয়োগ করে, সীমার বাইরের পয়েন্ট চিহ্নিত করে এবং প্রতিটি রিপোর্ট আপনার অ্যাকাউন্টে রাখে।'],
  f1t: ['No manual MPE lookups', 'MPE हाथ से देखने की ज़रूरत नहीं', 'হাতে MPE খুঁজতে হবে না'], f1d: ['Limits are worked out from class, e and load.', 'सीमाएँ श्रेणी, e और लोड से अपने आप निकलती हैं।', 'শ্রেণি, e ও লোড থেকে সীমা নিজে থেকেই হিসাব হয়।'],
  f2t: ['Every report kept', 'हर रिपोर्ट सुरक्षित', 'প্রতিটি রিপোর্ট সংরক্ষিত'], f2d: ['Search, review and print them any time. Only you can read your own.', 'कभी भी खोजें, जाँचें और प्रिंट करें। आपकी रिपोर्ट सिर्फ़ आप देख सकते हैं।', 'যখন খুশি খুঁজুন, যাচাই করুন, প্রিন্ট করুন। আপনার রিপোর্ট শুধু আপনিই দেখতে পারবেন।'],
  f3t: ['Help when you are stuck', 'अटकने पर मदद', 'আটকে গেলে সাহায্য'], f3d: ['Ask the assistant by typing or voice, in your language.', 'अपनी भाषा में टाइप करके या बोलकर सहायक से पूछें।', 'নিজের ভাষায় লিখে বা বলে সহকারীকে জিজ্ঞেস করুন।'],
  email: ['Email', 'ईमेल', 'ইমেল'], password: ['Password', 'पासवर्ड', 'পাসওয়ার্ড'], code: ['6-digit code', '6 अंकों का कोड', '৬ সংখ্যার কোড'],
  verify: ['Verify and continue', 'सत्यापित करें', 'যাচাই করে এগোন'], forgot: ['Forgot password?', 'पासवर्ड भूल गए?', 'পাসওয়ার্ড ভুলে গেছেন?'],
  sent: ['We sent a 6-digit code to your email.', 'हमने आपके ईमेल पर 6 अंकों का कोड भेजा है।', 'আপনার ইমেলে ৬ সংখ্যার কোড পাঠানো হয়েছে।'],
  newpass: ['Set new password', 'नया पासवर्ड सेट करें', 'নতুন পাসওয়ার্ড দিন'], sendcode: ['Send code', 'कोड भेजें', 'কোড পাঠান'],
  search: ['Search reports', 'रिपोर्ट खोजें', 'রিপোর্ট খুঁজুন'], none: ['No reports found.', 'कोई रिपोर्ट नहीं मिली।', 'কোনো রিপোর্ট পাওয়া যায়নি।'],
  save: ['Save report', 'रिपोर्ट सहेजें', 'রিপোর্ট সংরক্ষণ করুন'], print: ['Print or save as PDF', 'प्रिंट करें या PDF सहेजें', 'প্রিন্ট করুন বা PDF সংরক্ষণ করুন'],
  aiTick: ['Also receive AI guide suggestions with this report', 'इस रिपोर्ट के साथ AI सुझाव भी पाएँ', 'এই রিপোর্টের সঙ্গে AI পরামর্শও পান'],
  chatHi: ['Ask me about class, e, MPE or any test. I reply in your language.', 'श्रेणी, e, MPE या किसी भी टेस्ट के बारे में पूछें। मैं आपकी भाषा में जवाब देता हूँ।', 'শ্রেণি, e, MPE বা যেকোনো টেস্ট সম্পর্কে জিজ্ঞেস করুন। আমি আপনার ভাষায় উত্তর দিই।'],
  guest: ['Create a free account to run and save reports.', 'रिपोर्ट बनाने और सहेजने के लिए मुफ़्त खाता बनाएँ।', 'রিপোর্ট তৈরি ও সংরক্ষণ করতে বিনামূল্যে অ্যাকাউন্ট খুলুন।'],
  typeq: ['Type your question', 'अपना सवाल लिखें', 'আপনার প্রশ্ন লিখুন'], send: ['Send', 'भेजें', 'পাঠান'], assistant: ['WeighCert Assistant', 'WeighCert सहायक', 'WeighCert সহকারী'],
  ask: ['Ask the assistant', 'सहायक से पूछें', 'সহকারীকে জিজ্ঞেস করুন'], q1: ['What is e?', 'e क्या है?', 'e কী?'], q2: ['How is MPE worked out?', 'MPE कैसे निकलता है?', 'MPE কীভাবে হিসাব হয়?'],
  thinking: ['Assistant is typing', 'सहायक लिख रहा है', 'সহকারী লিখছে'],
  busyLogin: ['Signing in', 'साइन इन हो रहा है', 'সাইন ইন হচ্ছে'], busySignup: ['Creating your account', 'खाता बनाया जा रहा है', 'অ্যাকাউন্ট তৈরি হচ্ছে'],
  busyCode: ['Sending code', 'कोड भेजा जा रहा है', 'কোড পাঠানো হচ্ছে'], busyVerify: ['Verifying', 'सत्यापित हो रहा है', 'যাচাই করা হচ্ছে'],
  busyPass: ['Updating password', 'पासवर्ड बदला जा रहा है', 'পাসওয়ার্ড বদলানো হচ্ছে'], busySave: ['Saving report', 'रिपोर्ट सहेजी जा रही है', 'রিপোর্ট সংরক্ষণ হচ্ছে'],
  guestLimit: ['You have used your 2 free messages. Create a free account or log in to keep chatting.', 'आपके 2 मुफ़्त संदेश पूरे हो गए। चैट जारी रखने के लिए मुफ़्त खाता बनाएँ या लॉग इन करें।', 'আপনার ২টি বিনামূল্যের বার্তা শেষ। চ্যাট চালিয়ে যেতে বিনামূল্যে অ্যাকাউন্ট খুলুন বা লগ ইন করুন।'],
  loading: ['Loading', 'लोड हो रहा है', 'লোড হচ্ছে'],
  listening: ['Listening…', 'सुन रहा हूँ…', 'শুনছি…'], contact: ['Email us', 'हमें ईमेल करें', 'আমাদের ইমেল করুন'], rights: ['All rights reserved.', 'सर्वाधिकार सुरक्षित।', 'সর্বস্বত্ব সংরক্ষিত।'],
  privacy: ['Privacy policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি'], cookies: ['Cookie policy', 'कुकी नीति', 'কুকি নীতি'], terms: ['Terms and conditions', 'नियम और शर्तें', 'শর্তাবলি'],
  dark: ['Dark', 'डार्क', 'ডার্ক'], light: ['Light', 'लाइट', 'লাইট'], logoutq: ['Log out', 'लॉग आउट', 'লগ আউট'],
}
type Ctx = { t: (k: string) => string; lang: Lang; setLang: (l: Lang) => void; theme: string; setTheme: (t: string) => void }
const C = createContext<Ctx>(null as unknown as Ctx)
export const useT = () => useContext(C)
export default function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setL] = useState<Lang>('en'), [theme, setT] = useState('light')
  useEffect(() => {
    try { const l = localStorage.getItem('lang') as Lang | null; if (l) setL(l); setT(localStorage.getItem('theme') === 'dark' ? 'dark' : 'light') } catch {}
  }, [])
  useEffect(() => { document.documentElement.dataset.theme = theme; document.documentElement.lang = lang }, [theme, lang])
  const setLang = (l: Lang) => { setL(l); try { localStorage.setItem('lang', l) } catch {} }
  const setTheme = (v: string) => { setT(v); try { localStorage.setItem('theme', v) } catch {} }
  const t = (k: string) => { const v = D[k] ?? L[k]; return v ? v[{ en: 0, hi: 1, bn: 2 }[lang]] || v[0] : k }
  return <C.Provider value={{ t, lang, setLang, theme, setTheme }}>{children}</C.Provider>
}
export function Controls() {
  const { lang, setLang, theme, setTheme, t } = useT()
  return (<div className="ctl"><select aria-label="Language" value={lang} onChange={e => setLang(e.target.value as Lang)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="bn">বাংলা</option></select>
    <button type="button" className="themebtn" aria-label={theme === 'dark' ? t('light') : t('dark')} title={theme === 'dark' ? t('light') : t('dark')} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {theme === 'dark' ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></> : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}</svg></button></div>)
}
