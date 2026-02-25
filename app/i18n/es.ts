import { Translations } from "./en"

const es: Translations = {
  common: {
    ok: "OK",
    cancel: "Cancelar",
    back: "Volver",
    logOut: "Cerrar sesión",
  },
  welcomeScreen: {
    postscript: "Bienvenido a ShiftCare — tu app de reservas médicas a demanda.",
    readyForLaunch: "¡ShiftCare está listo!",
    exciting: "Reserva citas en segundos.",
    letsGo: "Comenzar",
  },
  errorScreen: {
    title: "¡Algo salió mal!",
    friendlySubtitle:
      "Ocurrió un error inesperado. Reinicia la app o contacta soporte si el problema persiste.",
    reset: "REINICIAR APP",
    traceTitle: "Error de la pila %{name}",
  },
  emptyStateComponent: {
    generic: {
      heading: "Nada aquí todavía",
      content:
        "No se encontraron datos. Desliza hacia abajo para actualizar o inténtalo más tarde.",
      button: "Reintentar",
    },
  },
  errors: {
    invalidEmail: "Correo electrónico inválido.",
  },
  loginScreen: {
    logIn: "Iniciar sesión",
    enterDetails: "Ingresa tus credenciales para acceder a ShiftCare.",
    emailFieldLabel: "Correo electrónico",
    passwordFieldLabel: "Contraseña",
    emailFieldPlaceholder: "Ingresa tu correo electrónico",
    passwordFieldPlaceholder: "Ingresa tu contraseña",
    tapToLogIn: "Iniciar sesión",
    hint: "Usa tus credenciales de ShiftCare.",
  },
  doctorsListScreen: {
    title: "Doctores",
    subtitle: "Busca un doctor y reserva una cita",
    emptyHeading: "No se encontraron doctores",
    emptyContent:
      "No pudimos encontrar doctores en este momento. Desliza hacia abajo para actualizar.",
    errorTitle: "Algo salió mal",
    errorBody: "No pudimos cargar la lista de doctores. Por favor, inténtalo de nuevo.",
    retry: "Reintentar",
    doctorCard: "Ver disponibilidad",
  },
}

export default es
