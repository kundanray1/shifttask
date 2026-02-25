import { FC, useCallback, useMemo } from "react"
import { Alert, FlatList, Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { EmptyState } from "@/components/layout/EmptyState"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useNetworkStatus } from "@/hooks/useNetworkStatus"
import { translate } from "@/i18n/translate"
import type { BookingsStackScreenProps } from "@/navigators/navigationTypes"
import { useAppDispatch, useAppSelector } from "@/store"
import { cancelBooking, selectAllBookings, selectPendingBookings } from "@/store/bookingsSlice"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Booking, SlotKey } from "@/types"
import { getDeviceTimezoneLabel, utcToLocalDate, utcToLocalDisplay } from "@/utils/timezone"

const STATUS_CONFIG = {
  confirmed: {
    icon: "checkmark-circle" as const,
    tx: "myBookingsScreen:confirmed",
    a11y: "Confirmed booking",
  },
  pending: {
    icon: "hourglass-outline" as const,
    tx: "myBookingsScreen:pending",
    a11y: "Pending booking, waiting to sync",
  },
  canceled: {
    icon: "close-circle" as const,
    tx: "myBookingsScreen:canceled",
    a11y: "Canceled booking",
  },
  failed: {
    icon: "alert-circle" as const,
    tx: "myBookingsScreen:failed",
    a11y: "Failed booking",
  },
} as const

function statusColor(status: Booking["status"], colors: any): string {
  switch (status) {
    case "confirmed":
      return colors.tint
    case "pending":
      return colors.palette.accent500
    case "canceled":
      return colors.textDim
    case "failed":
      return colors.error
  }
}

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
  const color = statusColor(booking.status, theme.colors)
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
          {booking.status === "failed" && "error" in booking && booking.error && (
            <View style={themed($failedReason)} testID={`booking-error-${booking.slotKey}`}>
              <Ionicons name="information-circle-outline" size={14} color={theme.colors.error} />
              <Text text={booking.error} style={themed($failedReasonText)} />
            </View>
          )}
        </View>
        <View style={themed($statusBadge)} accessibilityLabel={config.a11y}>
          <Ionicons name={config.icon} size={16} color={color} />
          <Text tx={config.tx as any} style={[themed($statusText), { color }]} />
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

function OfflineBanner() {
  const { themed, theme } = useAppTheme()
  return (
    <View style={themed($offlineBanner)} testID="offline-banner">
      <Ionicons name="cloud-offline-outline" size={16} color={theme.colors.palette.accent500} />
      <Text tx="myBookingsScreen:offlineNotice" style={themed($offlineBannerText)} />
    </View>
  )
}

function PendingSyncBanner({ count }: { count: number }) {
  const { themed, theme } = useAppTheme()
  return (
    <View style={themed($pendingBanner)} testID="pending-sync-banner">
      <Ionicons name="time-outline" size={16} color={theme.colors.tint} />
      <Text
        text={translate("myBookingsScreen:pendingSyncNotice", { count })}
        style={themed($pendingBannerText)}
      />
    </View>
  )
}

export const MyBookingsScreen: FC<BookingsStackScreenProps<"MyBookings">> =
  function MyBookingsScreen() {
    const { themed } = useAppTheme()
    const dispatch = useAppDispatch()
    const bookings = useAppSelector(selectAllBookings)
    const pendingBookings = useAppSelector(selectPendingBookings)
    const { isConnected } = useNetworkStatus()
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

    const ListHeader = useMemo(() => {
      if (!isConnected) return <OfflineBanner />
      if (pendingBookings.length > 0) return <PendingSyncBanner count={pendingBookings.length} />
      return null
    }, [isConnected, pendingBookings.length])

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
          ListHeaderComponent={ListHeader}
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

const $failedReason: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xxs,
  marginTop: spacing.xxs,
})

const $failedReasonText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.error,
  fontSize: 12,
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

const $offlineBanner: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  backgroundColor: colors.palette.accent100,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  borderRadius: spacing.xs,
  marginBottom: spacing.sm,
})

const $offlineBannerText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.accent500,
  fontSize: 13,
  fontWeight: "500",
  flex: 1,
})

const $pendingBanner: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  backgroundColor: colors.palette.primary100,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  borderRadius: spacing.xs,
  marginBottom: spacing.sm,
})

const $pendingBannerText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.primary600,
  fontSize: 13,
  fontWeight: "500",
  flex: 1,
})
