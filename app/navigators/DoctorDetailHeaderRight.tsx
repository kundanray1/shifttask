import { useCallback } from "react"
import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"

import { HeaderTickAction } from "@/components/layout/HeaderTickAction"
import { useAppSelector } from "@/store"
import { selectHasValidSelection, selectSlot } from "@/store/selectionSlice"

import type { DoctorsStackParamList } from "./navigationTypes"

export function DoctorDetailHeaderRight() {
  const navigation = useNavigation<NativeStackNavigationProp<DoctorsStackParamList>>()
  const hasValidSelection = useAppSelector(selectHasValidSelection)
  const slot = useAppSelector(selectSlot)

  const handleConfirm = useCallback(() => {
    if (slot) {
      navigation.navigate("BookingConfirmation", { slot })
    }
  }, [slot, navigation])

  return (
    <HeaderTickAction
      enabled={hasValidSelection}
      onPress={handleConfirm}
      testID="header-tick-btn"
    />
  )
}
