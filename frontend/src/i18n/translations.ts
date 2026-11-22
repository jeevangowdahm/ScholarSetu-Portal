import { useState, useEffect } from 'react';

export type SupportedLanguage = 'en' | 'kn' | 'hi' | 'ta' | 'te' | 'ml' | 'mr' | 'bn' | 'gu';

export interface Translations {
  [key: string]: {
    [lang in SupportedLanguage]?: string;
  };
}

export const DICTIONARY: Translations = {
  discover: {
    en: 'Discover',
    kn: 'ಅನ್ವೇಷಿಸಿ',
    hi: 'खोजें',
    ta: 'கண்டறியுங்கள்',
    te: 'కనుగొనండి',
    ml: 'കണ്ടെത്തുക',
    mr: 'शोधा',
    bn: 'অনুসন্ধান',
    gu: 'શોધો',
  },
  eligibilityEngine: {
    en: 'Eligibility Engine',
    kn: 'ಅರ್ಹತಾ ಇಂಜಿನ್',
    hi: 'पात्रता इंजन',
    ta: 'தகுதி இயந்திரம்',
    te: 'అర్హత ఇంజిన్',
    ml: 'യോഗ്യതാ എഞ്ചിൻ',
    mr: 'पात्रता इंजिन',
    bn: 'যোগ্যতা ইঞ্জিন',
    gu: 'પાત્રતા એન્જિન',
  },
  compare: {
    en: 'Compare',
    kn: 'ಹೋಲಿಕೆ',
    hi: 'तुलना करें',
    ta: 'ஒப்பிடுக',
    te: 'పోల్చండి',
    ml: 'താരതമ്യം ചെയ്യുക',
    mr: 'तुलना करा',
    bn: 'তুলনা করুন',
    gu: 'સરખામણી કરો',
  },
  dashboard: {
    en: 'Dashboard',
    kn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    hi: 'डैशबोर्ड',
    ta: 'முகப்பலகை',
    te: 'డాష్‌బోర్డ్',
    ml: 'ഡാഷ്‌ബോർഡ്',
    mr: 'डॅशबोर्ड',
    bn: 'ড্যাশবোর্ড',
    gu: 'ડેશબોર્ડ',
  },
  vault: {
    en: 'Document Vault',
    kn: 'ದಾಖಲೆಗಳ ವಾಲ್ಟ್',
    hi: 'दस्तावेज़ वॉल्ट',
    ta: 'ஆவண பெட்டகம்',
    te: 'డాక్యుమెంట్ వాల్ట్',
    ml: 'ഡോക്യുമെന്റ് വോൾട്ട്',
    mr: 'कागदपत्र तिजोरी',
    bn: 'ডকুমেন্ট ভল্ট',
    gu: 'દસ્તાવેજ વૉલ્ટ',
  },
  saved: {
    en: 'Saved Shortlist',
    kn: 'ಉಳಿಸಿದ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು',
    hi: 'सहेजे गए छात्रवृत्ति',
    ta: 'சேமிக்கப்பட்டவை',
    te: 'సేవ్ చేసినవి',
    ml: 'സംരക്ഷിച്ചവ',
    mr: 'जतन केलेले',
    bn: 'সংরক্ষিত তালিকা',
    gu: 'સાચવેલ યાદી',
  },
  support: {
    en: 'Support & FAQs',
    kn: 'ಬೆಂಬಲ ಮತ್ತು ಪ್ರಶ್ನೋತ್ತರಗಳು',
    hi: 'सहायता एवं सवाल',
    ta: 'ஆதரவு',
    te: 'మద్దతు',
    ml: 'സഹായം',
    mr: 'मदत व विचारणा',
    bn: 'সহায়তা',
    gu: 'સહાયતા',
  },
  signIn: {
    en: 'Sign In',
    kn: 'ಸೈನ್ ಇನ್',
    hi: 'साइन इन',
    ta: 'உள்நுழையவும்',
    te: 'సైన్ ఇన్',
    ml: 'പ്രവേശിക്കുക',
    mr: 'साइन इन करा',
    bn: 'সাইন ইন',
    gu: 'સાઇન ઇન',
  },
  signOut: {
    en: 'Sign Out',
    kn: 'ಸೈನ್ ಔಟ್',
    hi: 'साइन आउट',
    ta: 'வெளியேறு',
    te: 'సైన్ అవుట్',
    ml: 'പുറത്തുകടക്കുക',
    mr: 'साइन आउट',
    bn: 'সাইন আউট',
    gu: 'સાઇન આઉટ',
  },
  heroTitle: {
    en: 'One Smart Destination for Indian & Global Scholarships',
    kn: 'ಭಾರತೀಯ ಮತ್ತು ಜಾಗತಿಕ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳಿಗೆ ಒಂದೇ ತಾಣ',
    hi: 'भारतीय और वैश्विक छात्रवृत्तियों के लिए एक स्मार्ट मंच',
    ta: 'இந்திய மற்றும் சர்வதேச உதவித்தொகைகளுக்கான ஒரே தளம்',
    te: 'భారతీయ మరియు అంతర్జాతీయ స్కాలర్‌షిప్‌ల కోసం ఏకైక వేదిక',
    ml: 'ഇന്ത്യൻ, അന്താരാഷ്ട്ര സ്കോളർഷിപ്പുകൾക്കായുള്ള സ്മാർട്ട് പ്ലാറ്റ്ഫോം',
    mr: 'भारतीय व जागतिक शिष्यवृत्तींसाठी एक स्मार्ट व्यासपीठ',
    bn: 'ভারতীয় ও আন্তর্জাতিক বৃত্তির একক স্মার্ট প্ল্যাটফর্ম',
    gu: 'ભારતીય અને વૈશ્વિક શિષ્યવૃત્તિ માટે એક સ્માર્ટ મંચ',
  },
  checkEligibility: {
    en: 'Evaluate Eligibility',
    kn: 'ನಿಖರ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
    hi: 'सटीक पात्रता जांचें',
    ta: 'தகுதியை சரிபார்க்கவும்',
    te: 'అర్హతను తనిఖీ చేయండి',
    ml: 'യോഗ്യത പരിശോധിക്കുക',
    mr: 'पात्रता तपासा',
    bn: 'যোগ্যতা যাচাই করুন',
    gu: 'પાત્રતા ચકાસો',
  },
};

export const useTranslation = () => {
  const [lang, setLang] = useState<SupportedLanguage>(() => {
    return (localStorage.getItem('scholarsetu_lang') as SupportedLanguage) || 'en';
  });

  useEffect(() => {
    const handleLangChange = (e: any) => {
      if (e.detail && e.detail.lang) {
        setLang(e.detail.lang as SupportedLanguage);
      }
    };
    window.addEventListener('language-change', handleLangChange);
    return () => window.removeEventListener('language-change', handleLangChange);
  }, []);

  const t = (key: string, fallback?: string): string => {
    if (DICTIONARY[key] && DICTIONARY[key][lang]) {
      return DICTIONARY[key][lang]!;
    }
    if (DICTIONARY[key] && DICTIONARY[key]['en']) {
      return DICTIONARY[key]['en']!;
    }
    return fallback || key;
  };

  return { t, currentLang: lang };
};
