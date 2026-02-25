import { NavigationContainer } from "@react-navigation/native"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, waitFor } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { ShiftCareService } from "@/services/api/ShiftCare"
import { ThemeProvider } from "@/theme/context"
import type { Doctor } from "@/types"

import { DoctorsListScreen } from "./DoctorsListScreen"

jest.mock("@/services/api/ShiftCare", () => ({
  ShiftCareService: {
    getDoctors: jest.fn(),
  },
}))

const mockDoctors: Doctor[] = [
  { id: "Dr. Alice", name: "Dr. Alice" },
  { id: "Dr. Bob", name: "Dr. Bob" },
  { id: "Dr. Carol", name: "Dr. Carol" },
]

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const insets = {
    frame: { x: 0, y: 0, width: 0, height: 0 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  }
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider initialMetrics={insets}>
          <ThemeProvider>
            <NavigationContainer>{children}</NavigationContainer>
          </ThemeProvider>
        </SafeAreaProvider>
      </QueryClientProvider>
    )
  }
}

const mockNavigation = { navigate: jest.fn() } as any
const mockRoute = { key: "DoctorsList", name: "DoctorsList" as const, params: undefined }

describe("DoctorsListScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("shows loading indicator while fetching", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockReturnValue(new Promise(() => {}))
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    expect(getByTestId("loading-indicator")).toBeTruthy()
    expect(getByTestId("loading-container")).toBeTruthy()
  })

  it("shows doctor cards on success", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockResolvedValue(mockDoctors)
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("doctors-list")).toBeTruthy()
    })
    expect(getByTestId("doctor-card-Dr. Alice")).toBeTruthy()
    expect(getByTestId("doctor-card-Dr. Bob")).toBeTruthy()
    expect(getByTestId("doctor-card-Dr. Carol")).toBeTruthy()
  })

  it("shows error state with retry button and accessibility label", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockRejectedValue(new Error("server"))
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("error-container")).toBeTruthy()
    })
    expect(getByTestId("error-title")).toBeTruthy()
    expect(getByTestId("error-body")).toBeTruthy()
    const retryButton = getByTestId("retry-button")
    expect(retryButton).toBeTruthy()
    expect(retryButton.props.accessibilityRole).toBe("button")
    expect(retryButton.props.accessibilityLabel).toBe("Retry loading doctors")
  })

  it("shows empty state when no doctors returned", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockResolvedValue([])
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("empty-container")).toBeTruthy()
    })
    expect(getByTestId("empty-heading")).toBeTruthy()
    expect(getByTestId("empty-content")).toBeTruthy()
  })

  it("doctor card has correct accessibility props", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockResolvedValue(mockDoctors)
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("doctor-card-Dr. Alice")).toBeTruthy()
    })
    const card = getByTestId("doctor-card-Dr. Alice")
    expect(card.props.accessibilityRole).toBe("button")
    expect(card.props.accessibilityLabel).toBe("View availability for Dr. Alice")
  })
})
