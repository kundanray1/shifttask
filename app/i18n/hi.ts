import { Translations } from "./en"

const hi: Translations = {
  common: {
    ok: "ठीक है",
    cancel: "रद्द करें",
    back: "वापस",
    logOut: "लॉग आउट",
  },
  welcomeScreen: {
    postscript: "ShiftCare में आपका स्वागत है — आपका ऑन-डिमांड डॉक्टर बुकिंग ऐप।",
    readyForLaunch: "ShiftCare तैयार है!",
    exciting: "कुछ ही सेकंड में अपॉइंटमेंट बुक करें।",
    letsGo: "शुरू करें",
  },
  errorScreen: {
    title: "कुछ गलत हो गया!",
    friendlySubtitle:
      "एक अप्रत्याशित त्रुटि हुई। कृपया ऐप पुनः आरंभ करें या समस्या बनी रहने पर सहायता से संपर्क करें।",
    reset: "ऐप पुनः आरंभ करें",
    traceTitle: "%{name} स्टैक से त्रुटि",
  },
  emptyStateComponent: {
    generic: {
      heading: "यहाँ अभी कुछ नहीं है",
      content: "कोई डेटा नहीं मिला। रीफ्रेश करने के लिए नीचे खींचें या बाद में पुनः प्रयास करें।",
      button: "पुनः प्रयास करें",
    },
  },
  errors: {
    invalidEmail: "अमान्य ईमेल पता।",
  },
  loginScreen: {
    logIn: "लॉग इन करें",
    enterDetails: "ShiftCare में लॉग इन करने के लिए अपना विवरण दर्ज करें।",
    emailFieldLabel: "ईमेल",
    passwordFieldLabel: "पासवर्ड",
    emailFieldPlaceholder: "अपना ईमेल पता दर्ज करें",
    passwordFieldPlaceholder: "अपना पासवर्ड दर्ज करें",
    tapToLogIn: "लॉग इन करें",
    hint: "अपने ShiftCare खाते का उपयोग करें।",
  },
  doctorsListScreen: {
    title: "डॉक्टर",
    subtitle: "डॉक्टर खोजें और अपॉइंटमेंट बुक करें",
    emptyHeading: "कोई डॉक्टर नहीं मिला",
    emptyContent: "अभी कोई डॉक्टर उपलब्ध नहीं है। रीफ्रेश करने के लिए नीचे खींचें।",
    errorTitle: "कुछ गलत हो गया",
    errorBody: "डॉक्टरों की सूची लोड नहीं हो सकी। कृपया पुनः प्रयास करें।",
    retry: "पुनः प्रयास करें",
    doctorCard: "उपलब्धता देखें",
  },
}

export default hi
