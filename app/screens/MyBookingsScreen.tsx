import { FC, useCallback, useMemo } from "react"
import { Alert, FlatList, Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { EmptyState } from "@/components/layout/EmptyState"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { translate } from "@/i18n/translate"
import type { BookingsStackScreenProps } from "@/navigators/navigationTypes"
import { useAppDispatch, useAppSelector } from "@/store"
import { cancelBooking, selectAllBookings } from "@/store/bookingsSlice"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Booking, SlotKey } from "@/types"
import { getDeviceTimezoneLabel, utcToLocalDate, utcToLocalDisplay } from "@/utils/timezone"

const STATUS_CONFIG = {
  confirmed: {
    icon: "checkmark-circle" as const,
    colorKey: "tint" as const,
    tx: "myBookingsScreen:confirmed",
  },
  pending: { icon: "time" as const, colorKey: "tint" as const, tx: "myBookingsScreen:pending" },
  canceled: {
    icon: "close-circle" as const,
    colorKey: "textDim" as const,
    tx: "myBookingsScreen:canceled",
  },
  failed: {
    icon: "alert-circle" as const,
    colorKey: "error" as const,
    tx: "myBookingsScreen:failed",
  },
} as const

function formatCreatedAt(isoString: string): string {
  const d = new Date(isoString)
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ]
  const h = d.getHours()
  const m = String(d.getMinutes()).padStart(2, "0")
  const ampm = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 || 12
  return `${months[d.getMonth()]} ${d.getDate()}, ${h12}:${m} ${ampm}`
}

function BookingCard({
  booking,
  tzLabel,
  onCancel,
}: {
  booking: Booking
  tzLabel: string
  onCancel: (key: SlotKey) => void
}) {
  const { themed, theme } = useAppTheme()
  const config = STATUS_CONFIG[booking.status]
  const statusColor = theme.colors[config.colorKey]
  const canCancel = booking.status === "confirmed" || booking.status === "pending"

  const formattedDate = useMemo(
    () => utcToLocalDate(booking.date, booking.start),
    [booking.date, booking.start],
  )

  const formattedTime = useMemo(
    () => `${utcToLocalDisplay(booking.date, booking.start)} \u00b7 ${tzLabel}`,
    [booking.date, booking.start, tzLabel],
  )

  return (
    <View style={themed($card)} testID={`booking-card-${booking.slotKey}`}>
      <View style={themed($cardTop)}>
        <View style={themed($cardInfo)}>
          <Text text={booking.doctorId} preset="bold" style={themed($doctorName)} />
          <Text text={formattedDate} style={themed($dateText)} />
          <Text text={formattedTime} style={themed($timeText)} />
          {booking.createdAt && (
            <Text
              text={translate("myBookingsScreen:bookedAt", {
                date: formatCreatedAt(booking.createdAt),
              })}
              style={themed($createdAtText)}
              testID={`booking-created-at-${booking.slotKey}`}
            />
          )}
        </View>
        <View style={themed($statusBadge)}>
          <Ionicons name={config.icon} size={16} color={statusColor} />
          <Text tx={config.tx as any} style={[themed($statusText), { color: statusColor }]} />
        </View>
      </View>

      {canCancel && (
        <Pressable
          testID={`cancel-btn-${booking.slotKey}`}
          onPress={() => onCancel(booking.slotKey)}
          style={({ pressed }) => [themed($cancelButton), pressed && themed($cancelPressed)]}
          accessibilityRole="button"
          accessibilityLabel={`Cancel booking with ${booking.doctorId}`}
        >
          <Ionicons name="close-outline" size={16} color={theme.colors.error} />
          <Text tx="myBookingsScreen:cancelBooking" style={themed($cancelText)} />
        </Pressable>
      )}
    </View>
  )
}

export const MyBookingsScreen: FC<BookingsStackScreenProps<"MyBookings">> =
  function MyBookingsScreen() {
    const { themed } = useAppTheme()
    const dispatch = useAppDispatch()
    const bookings = useAppSelector(selectAllBookings)
    const tzLabel = useMemo(() => getDeviceTimezoneLabel(), [])

    const sortedBookings = useMemo(
      () =>
        [...bookings].sort((a, b) => {
          const dateCompare = b.date.localeCompare(a.date)
          if (dateCompare !== 0) return dateCompare
          return b.start.localeCompare(a.start)
        }),
      [bookings],
    )

    const handleCancel = useCallback(
      (key: SlotKey) => {
        Alert.alert(
          translate("myBookingsScreen:cancelConfirmTitle"),
          translate("myBookingsScreen:cancelConfirmBody"),
          [
            { text: translate("common:keep"), style: "cancel" },
            {
              text: translate("myBookingsScreen:cancelConfirmTitle"),
              style: "destructive",
              onPress: () => dispatch(cancelBooking(key)),
            },
          ],
        )
      },
      [dispatch],
    )

    const renderItem = useCallback(
      ({ item }: { item: Booking }) => (
        <BookingCard booking={item} tzLabel={tzLabel} onCancel={handleCancel} />
      ),
      [handleCancel, tzLabel],
    )

    const keyExtractor = useCallback((item: Booking) => item.slotKey, [])

    const ListEmpty = useMemo(
      () => (
        <EmptyState
          testID="no-bookings"
          headingTx="myBookingsScreen:emptyHeading"
          contentTx="myBookingsScreen:emptyContent"
          icon="calendar-outline"
        />
      ),
      [],
    )

    return (
      <Screen preset="fixed" contentContainerStyle={themed($screen)}>
        <FlatList
          testID="bookings-list"
          data={sortedBookings}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={themed($list)}
          ListEmptyComponent={ListEmpty}
          showsVerticalScrollIndicator={false}
        />
      </Screen>
    )
  }

const $screen: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $list: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.md,
  paddingTop: spacing.md,
  paddingBottom: spacing.xxl,
  flexGrow: 1,
})

const $card: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.sm,
  padding: spacing.md,
  marginBottom: spacing.sm,
  borderWidth: 0.5,
  borderColor: colors.separator,
})

const $cardTop: ThemedStyle<ViewStyle> = () => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "flex-start",
})

const $cardInfo: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flex: 1,
  gap: spacing.xxs,
})

const $doctorName: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 16,
})

const $dateText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  fontSize: 14,
})

const $timeText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 14,
  fontWeight: "500",
})

const $createdAtText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  fontSize: 12,
  fontStyle: "italic",
})

const $statusBadge: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xxs,
})

const $statusText: ThemedStyle<TextStyle> = () => ({
  fontSize: 13,
  fontWeight: "500",
})

const $cancelButton: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xxs,
  marginTop: spacing.sm,
  paddingTop: spacing.sm,
  width: "100%",
  borderColor: colors.separator,
  borderTopWidth: 0.5,
  alignSelf: "flex-start",
})

const $cancelPressed: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.6,
})

const $cancelText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.error,
  fontSize: 14,
  fontWeight: "500",
})
