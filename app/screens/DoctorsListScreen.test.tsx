import { NavigationContainer } from "@react-navigation/native"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, waitFor } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { ShiftCareService } from "@/services/api/ShiftCare"
import { ThemeProvider } from "@/theme/context"

import { DoctorsListScreen } from "./DoctorsListScreen"

jest.mock("@/services/api/ShiftCare", () => ({
  ShiftCareService: {
    getDoctors: jest.fn(),
  },
}))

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

  it("shows error state with retry button on fetch failure", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockRejectedValue(new Error("network"))
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("error-container")).toBeTruthy()
    })
    expect(getByTestId("retry-button")).toBeTruthy()
    expect(getByTestId("retry-button").props.accessibilityRole).toBe("button")
  })

  it("shows empty state when API returns no doctors", async () => {
    ;(ShiftCareService.getDoctors as jest.Mock).mockResolvedValue([])
    const { getByTestId } = render(
      <DoctorsListScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("empty-container")).toBeTruthy()
    })
    expect(getByTestId("empty-heading")).toBeTruthy()
  })
})
