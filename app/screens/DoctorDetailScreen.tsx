import { FC, useCallback, useEffect, useMemo, useState } from "react"
import { Animated, Pressable, ScrollView, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { AvailabilityCalendar } from "@/components/doctor/AvailabilityCalendar"
import { DoctorDetailHeader } from "@/components/doctor/DoctorDetailHeader"
import { SlotGrid } from "@/components/doctor/SlotGrid"
import { EmptyState } from "@/components/layout/EmptyState"
import { LoadingState } from "@/components/layout/LoadingState"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useDoctorSlots } from "@/hooks/useDoctorSchedule"
import { useListAnimation } from "@/hooks/useListAnimation"
import { useNetworkStatus } from "@/hooks/useNetworkStatus"
import type { DoctorsStackScreenProps } from "@/navigators/navigationTypes"
import { useAppDispatch, useAppSelector } from "@/store"
import { selectBookedSlotKeys } from "@/store/bookingsSlice"
import {
  setSelectedDoctor,
  setSelectedDate,
  setSelectedSlot,
  clearSelection,
} from "@/store/selectionSlice"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Slot } from "@/types"
import { getDeviceTimezoneLabel } from "@/utils/timezone"

function todayString(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export const DoctorDetailScreen: FC<DoctorsStackScreenProps<"DoctorDetail">> =
  function DoctorDetailScreen({ route }) {
    const { doctorId } = route.params
    const { themed, theme } = useAppTheme()
    const dispatch = useAppDispatch()
    const { isConnected } = useNetworkStatus()
    const { availableDaysOfWeek, getSlotsForDate, isLoading, isError, hasData, refetch } =
      useDoctorSlots(doctorId)
    const bookedSlotKeys = useAppSelector(selectBookedSlotKeys)

    const today = useMemo(() => todayString(), [])
    const [selectedDate, setDate] = useState<string>(today)
    const [selectedSlot, setSlot] = useState<Slot | null>(null)

    const tzLabel = useMemo(() => `Time zone: ${getDeviceTimezoneLabel()}`, [])

    useEffect(() => {
      dispatch(setSelectedDoctor(doctorId))
      return () => {
        dispatch(clearSelection())
      }
    }, [doctorId, dispatch])

    useEffect(() => {
      dispatch(setSelectedDate(selectedDate))
    }, [selectedDate, dispatch])

    const handleDayPress = useCallback((dateString: string) => {
      setDate(dateString)
      setSlot(null)
    }, [])

    const slots = useMemo(() => getSlotsForDate(selectedDate), [selectedDate, getSlotsForDate])

    const { headerStyle } = useListAnimation({ itemCount: slots.length })

    const handleSlotPress = useCallback(
      (slot: Slot) => {
        setSlot(slot)
        dispatch(setSelectedSlot(slot))
      },
      [dispatch],
    )

    if (isLoading && !hasData) {
      return (
        <Screen preset="fixed" contentContainerStyle={themed($screen)}>
          <DoctorDetailHeader name={doctorId} />
          <LoadingState testID="schedule-loading" />
        </Screen>
      )
    }

    if (isError && !hasData) {
      return (
        <Screen preset="fixed" contentContainerStyle={themed($screen)}>
          <DoctorDetailHeader name={doctorId} />
          <View style={themed($errorContainer)} testID="schedule-error">
            <Text
              tx="doctorDetailScreen:errorTitle"
              preset="subheading"
              style={themed($errorTitle)}
              testID="schedule-error-title"
            />
            <Text
              tx="doctorDetailScreen:errorBody"
              style={themed($errorBody)}
              testID="schedule-error-body"
            />
            <Pressable
              testID="schedule-retry"
              onPress={() => refetch()}
              style={({ pressed }) => [themed($retryButton), pressed && themed($retryPressed)]}
              accessibilityRole="button"
              accessibilityLabel="Retry loading schedule"
            >
              <Text tx="doctorDetailScreen:retry" style={themed($retryText)} />
            </Pressable>
          </View>
        </Screen>
      )
    }

    if (!availableDaysOfWeek.size) {
      return (
        <Screen preset="fixed" contentContainerStyle={themed($screen)}>
          <DoctorDetailHeader name={doctorId} timezoneLabel={tzLabel} headerStyle={headerStyle} />
          <EmptyState
            testID="no-availability"
            headingTx="doctorDetailScreen:noDays"
            contentTx="doctorDetailScreen:noDaysContent"
            icon="calendar-clear-outline"
          />
        </Screen>
      )
    }

    return (
      <Screen preset="fixed" contentContainerStyle={themed($screen)}>
        <DoctorDetailHeader name={doctorId} timezoneLabel={tzLabel} />

        <ScrollView
          testID="detail-scroll"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={themed($scrollContent)}
        >
          <Animated.View style={headerStyle}>
            {!isConnected && (
              <View style={themed($offlineBanner)} testID="detail-offline-banner">
                <Ionicons
                  name="cloud-offline-outline"
                  size={16}
                  color={theme.colors.palette.accent500}
                />
                <Text tx="doctorDetailScreen:offlineNotice" style={themed($offlineBannerText)} />
              </View>
            )}

            <AvailabilityCalendar
              selectedDate={selectedDate}
              availableDaysOfWeek={availableDaysOfWeek}
              onDayPress={handleDayPress}
            />

            <View style={themed($slotsSection)}>
              <View style={themed($slotsSectionHeader)} testID="available-slots-header">
                <Ionicons name="time-outline" size={18} color={theme.colors.tint} />
                <Text
                  tx="doctorDetailScreen:availableSlots"
                  preset="bold"
                  style={themed($slotsSectionTitle)}
                />
              </View>

              {slots.length > 0 ? (
                <SlotGrid
                  slots={slots}
                  selectedSlot={selectedSlot}
                  bookedSlotKeys={bookedSlotKeys}
                  onSlotPress={handleSlotPress}
                />
              ) : (
                <EmptyState
                  testID="slots-empty"
                  headingTx="doctorDetailScreen:noSlots"
                  contentTx="doctorDetailScreen:noSlotsContent"
                  icon="calendar-outline"
                />
              )}
            </View>
          </Animated.View>
        </ScrollView>
      </Screen>
    )
  }

const $screen: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $scrollContent: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingBottom: spacing.xxl,
})

const $offlineBanner: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  backgroundColor: colors.palette.accent100,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  borderRadius: spacing.xs,
  marginHorizontal: spacing.md,
  marginBottom: spacing.sm,
})

const $offlineBannerText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.accent500,
  fontSize: 13,
  fontWeight: "500",
  flex: 1,
})

const $slotsSection: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.md,
  marginTop: spacing.md,
})

const $slotsSectionHeader: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  marginBottom: spacing.md,
})

const $slotsSectionTitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 17,
})

const $errorContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  paddingHorizontal: spacing.lg,
})

const $errorTitle: ThemedStyle<TextStyle> = ({ spacing }) => ({
  textAlign: "center",
  marginBottom: spacing.xs,
})

const $errorBody: ThemedStyle<TextStyle> = ({ colors, spacing }) => ({
  textAlign: "center",
  color: colors.textDim,
  marginBottom: spacing.md,
})

const $retryButton: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.tint,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.xl,
  borderRadius: spacing.xs,
})

const $retryPressed: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.85,
})

const $retryText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral100,
  fontWeight: "600",
})
