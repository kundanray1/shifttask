import { FC, useCallback, useMemo } from "react"
import { Alert, Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useNetworkStatus } from "@/hooks/useNetworkStatus"
import { translate } from "@/i18n/translate"
import type { DoctorsStackScreenProps } from "@/navigators/navigationTypes"
import { useAppDispatch, useAppSelector } from "@/store"
import { addBooking } from "@/store/bookingsSlice"
import { clearSelection } from "@/store/selectionSlice"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { slotKey } from "@/types"
import { getDeviceTimezoneLabel, utcToLocalDate, utcToLocalDisplay } from "@/utils/timezone"

export const BookingConfirmationScreen: FC<DoctorsStackScreenProps<"BookingConfirmation">> =
  function BookingConfirmationScreen({ route, navigation }) {
    const { slot } = route.params
    const { themed, theme } = useAppTheme()
    const dispatch = useAppDispatch()
    const { isConnected } = useNetworkStatus()

    const key = useMemo(
      () => slotKey(slot.doctorId, slot.date, slot.start),
      [slot.doctorId, slot.date, slot.start],
    )

    const existingBooking = useAppSelector((state) => state.bookings.bySlotKey[key])
    const isAlreadyBooked =
      !!existingBooking &&
      (existingBooking.status === "confirmed" || existingBooking.status === "pending")

    const handleConfirm = useCallback(() => {
      if (isAlreadyBooked) {
        Alert.alert(
          translate("bookingConfirmationScreen:alreadyBookedTitle"),
          translate("bookingConfirmationScreen:alreadyBooked"),
        )
        return
      }

      dispatch(
        addBooking({
          id: key,
          slotKey: key,
          doctorId: slot.doctorId,
          date: slot.date,
          start: slot.start,
          status: isConnected ? "confirmed" : "pending",
          createdAt: new Date().toISOString(),
        }),
      )
      dispatch(clearSelection())
      navigation.navigate("BookingsTab" as any, { screen: "MyBookings" })
    }, [isAlreadyBooked, isConnected, dispatch, key, slot, navigation])

    const tzLabel = useMemo(() => getDeviceTimezoneLabel(), [])

    const formattedDate = useMemo(
      () => utcToLocalDate(slot.date, slot.start),
      [slot.date, slot.start],
    )

    const formattedTime = useMemo(
      () =>
        `${utcToLocalDisplay(slot.date, slot.start)} – ${utcToLocalDisplay(slot.date, slot.end)} \u00b7 ${tzLabel}`,
      [slot.date, slot.start, slot.end, tzLabel],
    )

    return (
      <Screen preset="fixed" contentContainerStyle={themed($screen)}>
        <View style={themed($content)}>
          <View style={themed($iconContainer)}>
            <Ionicons
              name="calendar-outline"
              size={48}
              color={theme.colors.tint}
              testID="confirmation-icon"
            />
          </View>

          <Text
            tx="bookingConfirmationScreen:title"
            preset="heading"
            style={themed($heading)}
            testID="confirmation-title"
          />

          {!isConnected && (
            <View style={themed($offlineBanner)} testID="offline-banner">
              <Ionicons
                name="cloud-offline-outline"
                size={16}
                color={theme.colors.palette.accent500}
              />
              <Text tx="bookingConfirmationScreen:offlineNotice" style={themed($offlineText)} />
            </View>
          )}

          <View style={themed($card)} testID="booking-summary">
            <View style={themed($row)}>
              <Text tx="bookingConfirmationScreen:doctor" preset="bold" style={themed($label)} />
              <Text text={slot.doctorId} style={themed($value)} testID="summary-doctor" />
            </View>

            <View style={themed($divider)} />

            <View style={themed($row)}>
              <Text tx="bookingConfirmationScreen:date" preset="bold" style={themed($label)} />
              <Text text={formattedDate} style={themed($value)} testID="summary-date" />
            </View>

            <View style={themed($divider)} />

            <View style={themed($row)}>
              <Text tx="bookingConfirmationScreen:time" preset="bold" style={themed($label)} />
              <Text text={formattedTime} style={themed($value)} testID="summary-time" />
            </View>
          </View>

          {isAlreadyBooked && (
            <View style={themed($warningContainer)} testID="already-booked-warning">
              <Ionicons name="warning-outline" size={18} color={theme.colors.error} />
              <Text tx="bookingConfirmationScreen:alreadyBooked" style={themed($warningText)} />
            </View>
          )}
        </View>

        <View style={themed($footer)}>
          <Pressable
            testID="confirm-booking-btn"
            onPress={handleConfirm}
            disabled={isAlreadyBooked}
            style={({ pressed }) => [
              themed($confirmButton),
              isAlreadyBooked && themed($confirmButtonDisabled),
              pressed && !isAlreadyBooked && themed($confirmButtonPressed),
            ]}
            accessibilityRole="button"
            accessibilityLabel={isConnected ? "Confirm booking" : "Save booking for later sync"}
            accessibilityState={{ disabled: isAlreadyBooked }}
          >
            <Ionicons
              name={isConnected ? "checkmark-circle-outline" : "cloud-offline-outline"}
              size={20}
              color={
                isAlreadyBooked ? theme.colors.palette.neutral500 : theme.colors.palette.neutral100
              }
            />
            <Text
              tx={
                isConnected
                  ? "bookingConfirmationScreen:confirm"
                  : "bookingConfirmationScreen:confirmOffline"
              }
              style={[themed($confirmText), isAlreadyBooked && themed($confirmTextDisabled)]}
            />
          </Pressable>
        </View>
      </Screen>
    )
  }

const $screen: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  justifyContent: "space-between",
})

const $content: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flex: 1,
  paddingHorizontal: spacing.lg,
  paddingTop: spacing.xl,
})

const $iconContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  alignItems: "center",
  marginBottom: spacing.md,
})

const $heading: ThemedStyle<TextStyle> = ({ colors, spacing }) => ({
  textAlign: "center",
  color: colors.text,
  marginBottom: spacing.xl,
})

const $offlineBanner: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  backgroundColor: colors.palette.accent100,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  borderRadius: spacing.xs,
  marginBottom: spacing.md,
})

const $offlineText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.accent500,
  fontSize: 13,
  fontWeight: "500",
  flex: 1,
})

const $card: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.sm,
  padding: spacing.lg,
  borderWidth: 0.5,
  borderColor: colors.separator,
})

const $row: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  paddingVertical: spacing.xs,
})

const $divider: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  height: 0.5,
  backgroundColor: colors.separator,
  marginVertical: spacing.xs,
})

const $label: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  fontSize: 15,
})

const $value: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 15,
  fontWeight: "500",
})

const $warningContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  marginTop: spacing.md,
  justifyContent: "center",
})

const $warningText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.error,
  fontSize: 14,
})

const $footer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.lg,
  paddingBottom: spacing.xl,
})

const $confirmButton: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.tint,
  paddingVertical: spacing.md,
  borderRadius: spacing.sm,
  alignItems: "center",
  flexDirection: "row",
  justifyContent: "center",
  gap: spacing.xs,
})

const $confirmButtonDisabled: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral300,
})

const $confirmButtonPressed: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.85,
})

const $confirmText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral100,
  fontSize: 16,
  fontWeight: "600",
})

const $confirmTextDisabled: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral500,
})
