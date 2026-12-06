import type { TranslationDictionary } from "../i18n.types";

/**
 * Hindi translations.
 *
 * Typed as `TranslationDictionary`, so a missing or misspelled key is a
 * compile error. Placeholder names (`{{limit}}`, `{{amount}}`, …) must match
 * the English file exactly — the locale-parity test checks this too.
 */
export const hi: TranslationDictionary = {
  app: {
    name: "लोन EMI कैलकुलेटर",
    tagline: "अपनी EMI की योजना बनाएं, पूरा विवरण देखें और हर अनुमान का इतिहास रखें।",
    footer: "वास्तविक गणना नियमों और शर्तों के अनुसार भिन्न हो सकती है।",
    skipToContent: "मुख्य सामग्री पर जाएं",
  },
  nav: {
    label: "मुख्य नेविगेशन",
    calculator: "कैलकुलेटर",
    history: "इतिहास",
  },
  theme: {
    toLight: "लाइट थीम पर जाएं",
    toDark: "डार्क थीम पर जाएं",
  },
  language: {
    label: "भाषा",
  },
  form: {
    title: "लोन विवरण",
    presetsLabel: "त्वरित शुरुआत",
    amount: {
      label: "लोन राशि",
      placeholder: "जैसे 25,00,000",
      hint: "{{min}} से {{max}} के बीच",
      slider: "लोन राशि समायोजित करें",
    },
    rate: {
      label: "वार्षिक ब्याज दर",
      placeholder: "जैसे 8.5",
      hint: "{{min}}% से {{max}}% के बीच",
      slider: "ब्याज दर समायोजित करें",
    },
    tenure: {
      label: "अवधि",
      placeholderYears: "जैसे 20",
      placeholderMonths: "जैसे 240",
      hint: "अधिकतम {{years}} वर्ष ({{months}} माह)",
      unitLabel: "अवधि की इकाई",
      years: "वर्ष",
      months: "माह",
      slider: "अवधि समायोजित करें",
    },
    method: {
      label: "गणना पद्धति",
      reducing: "घटती शेष राशि",
      flat: "फ्लैट दर",
      reducingHint: "ब्याज केवल बकाया राशि पर लगता है — होम, कार और पर्सनल लोन का मानक तरीका।",
      flatHint: "पूरी अवधि में मूल राशि पर ही ब्याज लगता है — सरल, लेकिन महंगा।",
    },
    calculate: "EMI की गणना करें",
    reset: "रीसेट करें",
  },
  presets: {
    home: "होम लोन",
    car: "कार लोन",
    personal: "पर्सनल लोन",
    education: "एजुकेशन लोन",
  },
  validation: {
    principal: {
      required: "कृपया मान्य लोन राशि दर्ज करें।",
      notInteger: "लोन राशि पूर्ण संख्या होनी चाहिए।",
      tooLow: "लोन राशि कम से कम {{limit}} होनी चाहिए।",
      tooHigh: "लोन राशि {{limit}} से अधिक नहीं हो सकती।",
    },
    annualInterestRate: {
      required: "कृपया मान्य ब्याज दर दर्ज करें।",
      notInteger: "ब्याज दर पूर्ण संख्या होनी चाहिए।",
      tooLow: "ब्याज दर कम से कम {{limit}}% होनी चाहिए।",
      tooHigh: "ब्याज दर {{limit}}% से अधिक नहीं हो सकती।",
    },
    tenureMonths: {
      required: "कृपया मान्य अवधि दर्ज करें।",
      notInteger: "अवधि पूरे महीनों में होनी चाहिए।",
      tooLow: "अवधि कम से कम {{limit}} माह होनी चाहिए।",
      tooHigh: "अवधि {{limit}} माह से अधिक नहीं हो सकती।",
    },
  },
  results: {
    title: "आपकी EMI का विवरण",
    stale: "इनपुट बदले गए — फिर से गणना करें",
    emptyTitle: "अभी कोई गणना नहीं",
    emptyBody: "लोन विवरण भरें और “EMI की गणना करें” दबाएं — मासिक किस्त, कुल ब्याज और भुगतान अनुसूची यहां दिखेगी।",
    monthlyEmi: "मासिक EMI",
    totalInterest: "कुल ब्याज",
    totalPayment: "कुल भुगतान",
    principal: "मूलधन",
    methodUsed: "पद्धति: {{method}}",
  },
  chart: {
    label: "कुल भुगतान में मूलधन {{principal}}% और ब्याज {{interest}}% है",
    principal: "मूलधन",
    interest: "ब्याज",
    ofTotal: "कुल का",
  },
  schedule: {
    title: "भुगतान अनुसूची",
    viewLabel: "अनुसूची दृश्य",
    yearly: "वार्षिक",
    monthly: "मासिक",
    year: "वर्ष",
    month: "माह",
    yearValue: "वर्ष {{year}}",
    principalPaid: "चुकाया मूलधन",
    interestPaid: "चुकाया ब्याज",
    closingBalance: "शेष राशि",
    split: "अनुपात",
    principal: "मूलधन",
    interest: "ब्याज",
    balance: "शेष",
  },
  history: {
    title: "इतिहास",
    viewAll: "सभी देखें ({{count}})",
    empty: "आपकी गणनाएं यहां दिखेंगी ताकि आप उन्हें दोबारा देख या उपयोग कर सकें।",
    emptyFiltered: "आपकी खोज से कोई गणना मेल नहीं खाती।",
    reuse: "दोबारा उपयोग करें",
    delete: "हटाएं",
    reuseLabel: "{{amount}} की गणना कैलकुलेटर में लोड करें",
    deleteLabel: "{{amount}} की गणना हटाएं",
    perMonth: "{{amount}}/माह",
    plusInterest: "+{{amount}} ब्याज",
    clearAll: "सभी हटाएं",
    searchLabel: "इतिहास खोजें",
    searchPlaceholder: "राशि, दर या EMI से खोजें…",
    filterLabel: "पद्धति के अनुसार फ़िल्टर करें",
    filterAll: "सभी",
    count: "{{count}} सहेजी गईं",
  },
  tenure: {
    years: "{{count}} वर्ष",
    months: "{{count}} माह",
    yearsMonths: "{{years}} वर्ष {{months}} माह",
  },
  dialog: {
    clearTitle: "पूरा इतिहास हटाएं?",
    clearMessage: "इससे {{count}} सहेजी गई गणनाएं हमेशा के लिए हट जाएंगी। इसे पूर्ववत नहीं किया जा सकता।",
    confirmClear: "हां, सभी हटाएं",
    cancel: "रद्द करें",
  },
  toast: {
    region: "सूचनाएं",
    saved: "गणना इतिहास में सहेजी गई",
    deleted: "गणना हटाई गई",
    restored: "गणना वापस लाई गई",
    cleared: "इतिहास साफ़ किया गया",
    loaded: "कैलकुलेटर में लोड किया गया",
    presetApplied: "{{preset}} प्रीसेट लागू किया गया",
    undo: "पूर्ववत करें",
    dismiss: "सूचना बंद करें",
  },
  notFound: {
    title: "पेज नहीं मिला",
    body: "आप जो पेज ढूंढ रहे हैं वह मौजूद नहीं है।",
    back: "कैलकुलेटर पर वापस जाएं",
  },
};
