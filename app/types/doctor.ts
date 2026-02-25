/**
 * Doctor entity. Id is a stable string (from API).
 */
export type DoctorId = string

export interface Doctor {
  id: DoctorId
  name: string
}
