const en = {
  common: {
    ok: "OK",
    cancel: "Cancel",
    back: "Back",
    logOut: "Log Out",
  },
  welcomeScreen: {
    postscript: "Welcome to ShiftCare — your on-demand doctor booking app.",
    readyForLaunch: "ShiftCare is ready!",
    exciting: "Book appointments in seconds.",
    letsGo: "Get Started",
  },
  errorScreen: {
    title: "Something went wrong!",
    friendlySubtitle:
      "An unexpected error occurred. Please restart the app or contact support if the issue persists.",
    reset: "RESTART APP",
    traceTitle: "Error from %{name} stack",
  },
  emptyStateComponent: {
    generic: {
      heading: "Nothing here yet",
      content: "No data found. Pull down to refresh or try again later.",
      button: "Try Again",
    },
  },
  errors: {
    invalidEmail: "Invalid email address.",
  },
  loginScreen: {
    logIn: "Log In",
    enterDetails: "Enter your credentials to access ShiftCare.",
    emailFieldLabel: "Email",
    passwordFieldLabel: "Password",
    emailFieldPlaceholder: "Enter your email address",
    passwordFieldPlaceholder: "Enter your password",
    tapToLogIn: "Log In",
    hint: "Use your ShiftCare account credentials.",
  },
  doctorsListScreen: {
    title: "Doctors",
    subtitle: "Book an appointment",
    emptyHeading: "No Doctors Found",
    emptyContent: "We couldn't find any doctors right now. Pull down to refresh.",
    errorTitle: "Something went wrong",
    errorBody: "We couldn't load the doctors list. Please try again.",
    retry: "Try Again",
    doctorCard: "View availability",
  },
}

export default en
export type Translations = typeof en
