import { ComponentProps } from "react"
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs"
import type { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native"
import { NavigationContainer } from "@react-navigation/native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"

import type { DoctorId, Slot } from "@/types"

export type DoctorsStackParamList = {
  DoctorsList: undefined
  DoctorDetail: { doctorId: DoctorId }
  BookingConfirmation: { slot: Slot }
}

export type BookingsStackParamList = {
  MyBookings: undefined
}

export type TabParamList = {
  DoctorsTab: NavigatorScreenParams<DoctorsStackParamList>
  BookingsTab: NavigatorScreenParams<BookingsStackParamList>
}

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<TabParamList>
}

export type AppStackScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>

export type TabScreenProps<T extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, T>,
  NativeStackScreenProps<AppStackParamList>
>

export type DoctorsStackScreenProps<T extends keyof DoctorsStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<DoctorsStackParamList, T>,
  CompositeScreenProps<
    BottomTabScreenProps<TabParamList>,
    NativeStackScreenProps<AppStackParamList>
  >
>

export type BookingsStackScreenProps<T extends keyof BookingsStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<BookingsStackParamList, T>,
  CompositeScreenProps<
    BottomTabScreenProps<TabParamList>,
    NativeStackScreenProps<AppStackParamList>
  >
>

export interface NavigationProps extends Partial<
  ComponentProps<typeof NavigationContainer<AppStackParamList>>
> {}
