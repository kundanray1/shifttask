import type { DoctorId } from "@/types"

export const queryKeys = {
  doctors: ["doctors"] as const,
  doctorSchedule: (doctorId: DoctorId) => ["doctorSchedule", doctorId] as const,
  doctorSlots: (doctorId: DoctorId, weekStart: string) =>
    ["doctorSlots", doctorId, weekStart] as const,
  bookings: ["bookings"] as const,
} as const
