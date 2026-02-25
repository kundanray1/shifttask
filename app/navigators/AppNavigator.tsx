import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"

import { HomeHeader } from "@/components/layout/HomeHeader"
import { ScreenHeader } from "@/components/layout/ScreenHeader"
import { BottomTabBar } from "@/components/navigation/BottomTabBar"
import Config from "@/config"
import { useOfflineSync } from "@/hooks/useOfflineSync"
import { DoctorDetailHeaderRight } from "@/navigators/DoctorDetailHeaderRight"
import { BookingConfirmationScreen } from "@/screens/BookingConfirmationScreen"
import { DoctorDetailScreen } from "@/screens/DoctorDetailScreen"
import { DoctorsListScreen } from "@/screens/DoctorsListScreen"
import { ErrorBoundary } from "@/screens/ErrorScreen/ErrorBoundary"
import { MyBookingsScreen } from "@/screens/MyBookingsScreen"
import { useAppTheme } from "@/theme/context"

import type {
  AppStackParamList,
  BookingsStackParamList,
  DoctorsStackParamList,
  NavigationProps,
  TabParamList,
} from "./navigationTypes"
import { navigationRef, useBackButtonHandler } from "./navigationUtilities"

const exitRoutes = Config.exitRoutes

const RootStack = createNativeStackNavigator<AppStackParamList>()
const DoctorsStack = createNativeStackNavigator<DoctorsStackParamList>()
const BookingsStack = createNativeStackNavigator<BookingsStackParamList>()
const Tab = createBottomTabNavigator<TabParamList>()

function DoctorsStackScreen() {
  const {
    theme: { colors },
  } = useAppTheme()
  return (
    <DoctorsStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <DoctorsStack.Screen
        name="DoctorsList"
        component={DoctorsListScreen}
        options={{
          headerShown: true,
          header: () => <HomeHeader />,
        }}
      />
      <DoctorsStack.Screen
        name="DoctorDetail"
        component={DoctorDetailScreen}
        options={() => ({
          headerShown: true,
          header: () => (
            <ScreenHeader
              titleTx="doctorDetailScreen:availability"
              showBack
              rightContent={<DoctorDetailHeaderRight />}
            />
          ),
        })}
      />
      <DoctorsStack.Screen
        name="BookingConfirmation"
        component={BookingConfirmationScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader titleTx="bookingConfirmationScreen:title" showBack />,
        }}
      />
    </DoctorsStack.Navigator>
  )
}

function BookingsStackScreen() {
  const {
    theme: { colors },
  } = useAppTheme()
  return (
    <BookingsStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <BookingsStack.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          headerShown: true,
          header: () => <ScreenHeader titleTx="myBookingsScreen:title" />,
        }}
      />
    </BookingsStack.Navigator>
  )
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="DoctorsTab" component={DoctorsStackScreen} />
      <Tab.Screen name="BookingsTab" component={BookingsStackScreen} />
    </Tab.Navigator>
  )
}

const AppStackNavigator = () => {
  const {
    theme: { colors },
  } = useAppTheme()

  const { isConnected } = useOfflineSync()
  console.log("isConnected", isConnected)

  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        navigationBarColor: colors.background,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <RootStack.Screen name="MainTabs" component={MainTabs} />
    </RootStack.Navigator>
  )
}

export const AppNavigator = (props: NavigationProps) => {
  const { navigationTheme } = useAppTheme()

  useBackButtonHandler((routeName) => exitRoutes.includes(routeName))

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme} {...props}>
      <ErrorBoundary catchErrors={Config.catchErrors}>
        <AppStackNavigator />
      </ErrorBoundary>
    </NavigationContainer>
  )
}
