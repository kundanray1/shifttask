import { ComponentProps } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"

import type { DoctorId, Slot } from "@/types"

export type AppStackParamList = {
  Welcome: undefined
  Login: undefined
  DoctorsList: undefined
  DoctorDetail: { doctorId: DoctorId }
  BookingConfirmation: { slot: Slot }
  MyBookings: undefined
}

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>

export interface NavigationProps extends Partial<
  ComponentProps<typeof NavigationContainer<AppStackParamList>>
> {}
