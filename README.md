# ShiftCare Technical Challenge (Mobile)

A React Native (Expo) app for scheduling appointments. Users can browse doctors, view 30‑minute availability slots, and book appointments with persistence.

## API Dataset

The default availability/doctors API URL is:

```text
https://raw.githubusercontent.com/suyogshiftcare/jsontest/main/available.json
```

To override it, copy `.env.example` to `.env` and set:

- `EXPO_PUBLIC_AVAILABILITY_API_URL`, or  
- `AVAILABILITY_API_URL`

Restart the dev server after changing `.env`.

## Features / Requirements Coverage

- Doctors List (Home)
- Doctor Detail / Availability with weekly schedule + 30‑minute slots
- Booking Confirmation
- My Bookings (list + cancel)
- React Navigation setup
- Bookings persisted locally (AsyncStorage)
- Loading/error states for all network interactions
- Double‑booking prevention for the same doctor/time
- Time zone documented (device local time)
- Automated tests covering edge + negative cases

## Setup & Usage

```bash
pnpm install
pnpm run start
```

To run on a local simulator or device, run an EAS build first:

```bash
 brew install fastlane   #For Mac: Local build for eas needs fastlane so make sure is installed in your system
pnpm run build:ios:sim    # build for iOS simulator
pnpm run build:ios:device # build for iOS device
pnpm run build:ios:prod   # production iOS build
```

### `./assets`

Assets are organized under `assets/icons` and `assets/images`. Use them in your app with `require` or your preferred image component.

## Scripts

- `pnpm run start` – Start Expo dev server
- `pnpm run android` / `pnpm run ios` – Run on device/simulator
- `pnpm run lint` – Lint and fix
- `pnpm run test` – Run tests
- `pnpm run test:maestro` – Run Maestro e2e tests (set `MAESTRO_APP_ID` to your app id)

The app id can be found in `app.json` under `android.package` and `ios.bundleIdentifier`.



Node version requirement: `>=20`.

## App Structure

This project mirrors the older codebase layout for clarity:

- `app/components` — shared UI components
- `app/screens` — screen implementations
- `app/services` — API + storage adapters
- `app/hooks` — custom hooks (TanStack Query)
- `app/navigators` — navigation setup
- `app/utils` — helpers, date/slot utilities
- `app/context` — light app context (if needed)
- `app/theme` — colors, typography, spacing

## Data & Booking Rules

- Each doctor has weekly schedule windows (`day`, `start`, `end`).
- Windows are converted into **30‑minute slots**.
- A slot is valid only if `slotStart + 30min <= windowEnd`.
- Booked slots are unavailable and must not be double‑booked.

**Time zone assumption:** use device local time for all slot generation and display.

## State & Data Fetching

- **TanStack Query** with custom hooks is the single source of truth for fetching, mutation, and invalidation.
- Bookings and offline queue state are persisted locally (AsyncStorage). Redux Toolkit can be used for local state if needed.

## Offline Behavior

- Bookings can be created while offline and are marked **pending**.
- When the device reconnects, pending bookings are synced and resolved.

## TypeScript Practices

- Discriminated unions for booking status
- Utility types (`Record`, `Extract`, `Exclude`)
- Template literal types for slot keys
- `useRef` for UI control and sync locks

## Testing

Automated tests cover:

- Edge cases (short windows, boundary times)
- Negative cases (double‑booking attempts, invalid times)
- Booking/queue reconciliation

Run tests:

```bash
pnpm run test
```

## Assumptions & Design Decisions

- Non‑authenticated experience for simplicity.
- Offline sync is simulated locally (no backend writes).
- Calendar UI uses a library component for stability and time savings.
- Device local time is used for slot computation and display.

## Known Limitations & Future Enhancements

- No real server‑side booking or conflict resolution.
- Improved calendar UX and multi‑time‑zone support.
- Better offline conflict resolution with user prompts.
- Performance optimizations for large datasets.

## Git Workflow

Clean history with short‑lived feature branches and Conventional Commits.

Examples:

- `feat: add doctors list screen`
- `feat: generate 30-min slots`
- `fix: prevent double-booking`
- `test: add slot edge-case coverage`
- `docs: update README`

## AI Usage Notice

The challenge explicitly discourages AI‑generated full implementations. AI may be used for learning or small snippets, but core logic, components, and tests should be written by the developer.
