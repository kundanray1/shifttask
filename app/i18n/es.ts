import { Translations } from "./en"

const es: Translations = {
  common: {
    ok: "OK",
    cancel: "Cancelar",
    back: "Volver",
    keep: "Mantener",
  },
  tabs: {
    doctors: "Doctores",
    bookings: "Reservas",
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
  doctorDetailScreen: {
    availability: "Disponibilidad",
    availableSlots: "Turnos Disponibles",
    selectSlot: "Selecciona un turno",
    selectDay: "Selecciona un día",
    morning: "Mañana",
    morningRange: "8 AM – 12 PM",
    afternoon: "Tarde",
    afternoonRange: "12 PM – 5 PM",
    evening: "Noche",
    eveningRange: "5 PM – 9 PM",
    noSlots: "Sin Turnos Disponibles",
    noSlotsContent: "Este doctor no tiene turnos disponibles para el día seleccionado.",
    noDays: "Sin Disponibilidad",
    noDaysContent: "Este doctor no tiene disponibilidad programada esta semana.",
    errorTitle: "Algo salió mal",
    errorBody: "No pudimos cargar el horario. Por favor, inténtalo de nuevo.",
    retry: "Reintentar",
    offlineNotice: "Estás sin conexión. Mostrando disponibilidad en caché.",
    bookSlot: "Reservar",
    slotTime: "{{start}} – {{end}}",
  },
  bookingConfirmationScreen: {
    title: "Confirmar Reserva",
    doctor: "Doctor",
    date: "Fecha",
    time: "Hora",
    confirm: "Confirmar Reserva",
    confirmOffline: "Reservar Sin Conexión",
    offlineNotice: "Estás sin conexión. Esta reserva se sincronizará al reconectarte.",
    alreadyBooked: "Este turno ya está reservado",
    alreadyBookedTitle: "Ya Reservado",
    successTitle: "Reserva Confirmada",
    successBody: "Tu cita ha sido reservada exitosamente.",
  },
  myBookingsScreen: {
    title: "Mis Reservas",
    emptyHeading: "Sin Reservas",
    emptyContent: "Aún no has hecho ninguna reserva. Busca un doctor y reserva una cita.",
    cancelBooking: "Cancelar",
    confirmed: "Confirmada",
    pending: "Pendiente",
    canceled: "Cancelada",
    failed: "Fallida",
    cancelConfirmTitle: "Cancelar Reserva",
    cancelConfirmBody: "¿Estás seguro de que deseas cancelar esta reserva?",
    bookedAt: "Reservado {{date}}",
    offlineNotice: "Estás sin conexión. Las reservas pendientes se sincronizarán al reconectarte.",
    pendingSyncNotice: "{{count}} reserva(s) esperando sincronización.",
  },
}

export default es
