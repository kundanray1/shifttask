import { FC, useCallback } from "react"
import { ActivityIndicator, FlatList, Pressable, TextStyle, View, ViewStyle } from "react-native"

import { DoctorCard } from "@/components/doctor/DoctorCard"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useDoctors } from "@/hooks/useDoctors"
import { useListAnimation } from "@/hooks/useListAnimation"
import type { DoctorsStackScreenProps } from "@/navigators/navigationTypes"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Doctor } from "@/types"

export const DoctorsListScreen: FC<DoctorsStackScreenProps<"DoctorsList">> =
  function DoctorsListScreen({ navigation }) {
    const { themed, theme } = useAppTheme()
    const { data: doctors, isLoading, isError, refetch } = useDoctors()
    const { getItemStyle } = useListAnimation({ itemCount: doctors?.length ?? 0 })

    const handleDoctorPress = useCallback(
      (doctor: Doctor) => {
        navigation.navigate("DoctorDetail", { doctorId: doctor.id })
      },
      [navigation],
    )

    const renderDoctor = useCallback(
      ({ item, index }: { item: Doctor; index: number }) => (
        <DoctorCard doctor={item} onPress={handleDoctorPress} animatedStyle={getItemStyle(index)} />
      ),
      [handleDoctorPress, getItemStyle],
    )

    if (isLoading) {
      return (
        <Screen preset="fixed" contentContainerStyle={themed($screenContainer)}>
          <View style={themed($centered)} testID="loading-container">
            <ActivityIndicator
              testID="loading-indicator"
              size="large"
              color={theme.colors.tint}
              accessibilityLabel="Loading doctors"
            />
          </View>
        </Screen>
      )
    }

    if (isError) {
      return (
        <Screen preset="fixed" contentContainerStyle={themed($screenContainer)}>
          <View style={themed($centered)} testID="error-container">
            <View style={themed($stateCard)}>
              <Text
                testID="error-title"
                tx="doctorsListScreen:errorTitle"
                preset="subheading"
                style={themed($stateTitle)}
              />
              <Text
                testID="error-body"
                tx="doctorsListScreen:errorBody"
                style={themed($stateBody)}
              />
              <Pressable
                testID="retry-button"
                style={({ pressed }) => [
                  themed($primaryButton),
                  pressed && themed($primaryButtonPressed),
                ]}
                onPress={() => refetch()}
                accessibilityRole="button"
                accessibilityLabel="Retry loading doctors"
              >
                <Text tx="doctorsListScreen:retry" style={themed($primaryButtonText)} />
              </Pressable>
            </View>
          </View>
        </Screen>
      )
    }

    if (!doctors?.length) {
      return (
        <Screen preset="fixed" contentContainerStyle={themed($screenContainer)}>
          <View style={themed($centered)} testID="empty-container">
            <View style={themed($stateCard)}>
              <Text
                testID="empty-heading"
                tx="doctorsListScreen:emptyHeading"
                preset="subheading"
                style={themed($stateTitle)}
              />
              <Text
                testID="empty-content"
                tx="doctorsListScreen:emptyContent"
                style={themed($stateBody)}
              />
            </View>
          </View>
        </Screen>
      )
    }

    return (
      <Screen preset="fixed" contentContainerStyle={themed($screenContainer)}>
        <FlatList<Doctor>
          testID="doctors-list"
          data={doctors}
          keyExtractor={(item) => item.id}
          renderItem={renderDoctor}
          contentContainerStyle={themed($listContent)}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={isLoading}
          accessibilityRole="list"
          accessibilityLabel="Doctors list"
        />
      </Screen>
    )
  }

const $screenContainer: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $centered: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
})

const $listContent: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.lg,
  paddingTop: spacing.md,
  paddingBottom: spacing.xxl,
  gap: spacing.sm,
})

const $stateCard: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  alignItems: "center",
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.sm,
  padding: spacing.xl,
  marginHorizontal: spacing.lg,
  borderWidth: 0.5,
  borderColor: colors.separator,
})

const $stateTitle: ThemedStyle<TextStyle> = ({ spacing }) => ({
  marginBottom: spacing.xs,
  textAlign: "center",
})

const $stateBody: ThemedStyle<TextStyle> = ({ colors, spacing }) => ({
  color: colors.textDim,
  textAlign: "center",
  marginBottom: spacing.md,
})

const $primaryButton: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.tint,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.xl,
  borderRadius: spacing.xs,
})

const $primaryButtonPressed: ThemedStyle<ViewStyle> = ({ colors }) => ({
  opacity: 0.85,
  backgroundColor: colors.tint,
})

const $primaryButtonText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral100,
  fontWeight: "600",
})
