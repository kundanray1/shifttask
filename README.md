# ShiftCare Technical Challenge (Mobile)

A React Native (Expo) app for scheduling doctor appointments. Users browse doctors, view 30-minute availability slots, and book appointments with local persistence.

## Environment Variables

Copy `.env.example` to `.env` before running the app:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| -------- | -------- | ----------- |
| `EXPO_PUBLIC_AVAILABILITY_API_URL` | Yes | Doctors availability API endpoint |

The app reads this variable at build time via Expo's `EXPO_PUBLIC_` convention. There is no hardcoded fallback — the app will error if the variable is missing.

## Setup & Usage
##I have have chosen ignite cli to scaffold the app, as it would be time consuming to start with community-cli. Prebuilding the app creates android and ios directory which can be manipulated for further custom native side injection. However looking at the scope of task chose expo prebuild.


```bash
pmpm prebuild:clean   #this will regenrate all assets as fresh (Suggested if requires fresh branding, skip it if internal feature assessment is of more concern)
```


```bash
cp .env.example .env   # configure env vars
pnpm install
pnpm run start
```

### Local Builds

Fastlane is required on the system before building locally:

#### iOS

```bash
brew install fastlane
pnpm run build:ios:sim        # Simulator build
pnpm run build:ios:device     # Physical device build
pnpm run build:ios:preview    # Preview build
pnpm run build:ios:prod       # Production build
```

#### Android

```bash
pnpm run build:android:sim    # Emulator build
pnpm run build:android:device # Physical device build
pnpm run build:android:preview # Preview build
pnpm run build:android:prod   # Production build
```

### Running on Device / Emulator

```bash
pnpm run ios                  # Run on iOS simulator
pnpm run android              # Run on Android emulator
```

#### Android ADB Port Forwarding

If the Android emulator cannot reach the dev server or API, reverse the required ports:

```bash
pnpm run adb
```

### Prebuild

```bash
pnpm run prebuild:clean       # Regenerate native projects from scratch
```

Node version requirement: `>=20`.

## Screens

| Screen                 | Purpose                                     |
| ---------------------- | ------------------------------------------- |
| Doctors List (Home)    | Browse doctors with loading/error/empty UI  |
| Doctor Detail          | Weekly schedule + 30-minute slot selection   |
| Booking Confirmation   | Summary + confirm (prevents double-booking) |
| My Bookings            | List bookings with status + cancel flow     |

## Data & Booking Rules

- Each doctor has weekly schedule windows (day, start, end).
- Windows are converted into 30-minute slots.
- A slot is valid only if `slotStart + 30min <= windowEnd`.
- Booked slots are unavailable and must not be double-booked.
- Cancel restores slot availability.

## Time Zone Handling

- API responses include each doctor's IANA timezone (e.g. `Australia/Sydney`).
- Doctor-local availability times are converted to **UTC** at slot-generation time using `date-fns-tz`.
- All internal storage (slots, bookings, SlotKeys) uses UTC dates and times.
- The UI converts UTC to the **device's local timezone** for display, ensuring consistent behavior worldwide.
- Conversion utilities live in `app/utils/timezone.ts` (`toUtc`, `utcToLocalDisplay`, `utcToLocalDate`, `utcToLocalMinutes`).

## State & Data Fetching

- **TanStack Query** with custom hooks (`useDoctors`, `useDoctorSchedule`) as the single source of truth for fetch/mutation/invalidation.
- **Redux Toolkit** for bookings and selection state.
- **redux-persist + AsyncStorage** for booking persistence across app restarts.

## Offline Behavior

- Bookings can be created while offline and marked `pending`.
- When the device reconnects, pending bookings are synced and resolved.

## Architecture

```
app/
├── components/       Shared UI (Screen, Text, Icon, Button, doctor/, layout/, navigation/)
├── screens/          Screen implementations
├── services/api/     API adapter + ShiftCare service
├── hooks/            Custom hooks (TanStack Query wrappers)
├── navigators/       React Navigation (root stack + bottom tabs)
├── store/            Redux slices (bookings, selection)
├── types/            TypeScript types (Doctor, Slot, Booking, Pagination)
├── utils/            Helpers (slot generation, timezone conversion, date formatting, storage)
├── i18n/             Internationalization (en, es, hi)
├── theme/            Colors, typography, spacing tokens
└── config/           Environment & app config
```

## Testing

Tests focus on negative and edge cases:

- **Slot generation**: exact 30-min boundary, windows < 30 min, unaligned end times, invalid inputs, UTC date-shift across timezones
- **Timezone conversion**: doctor-local to UTC, UTC to local display, same slot across different device timezones, UTC-based double-booking prevention
- **Booking logic**: double-booking prevention (confirmed/pending), re-booking canceled/failed, cancel non-existent
- **Selectors**: canceled slots excluded from active, incomplete selection invalid
- **API errors**: all HTTP error codes, network failures, timeouts
- **UI edge states**: empty lists, error with retry, disabled interactions, unavailable calendar days

```bash
pnpm run test
pnpm run lint:check
pnpm run compile
```

## Assumptions & Limitations

- Non-authenticated experience (no login required).
- No real backend write — bookings are local-only.
- Schedule times are normalized to UTC internally; display uses device local time.
- Timezone conversion depends on `date-fns-tz` and the `Intl` API for IANA timezone data.

## Future Guardrails

Additional checks we would add with more time:

- [ ] **Snapshot / visual regression tests** for screen layouts to catch unintended UI drift.
- [ ] **E2E tests** (Maestro or Detox) covering the full booking flow end-to-end.
- [ ] **Offline queue reconciliation tests** verifying pending → confirmed/failed transitions on reconnect.
- [ ] **Performance benchmarks** for FlatList rendering with large doctor/slot datasets.
- [ ] **API contract tests** (e.g., Pact) to validate the doctor/schedule response schema.
- [ ] **Bundle size monitoring** to prevent regression from large dependency additions.
- [ ] **Deep link integration tests** verifying navigation state restoration from URLs.
- [ ] **Concurrency guard tests** for offline sync mutex preventing parallel sync runs.
- [ ] **DST transition tests** verifying correct slot generation around daylight-saving boundaries.
- [ ] **Multi-timezone integration tests** simulating bookings from devices in different timezones.

## Git Workflow

Clean history with short-lived feature branches and Conventional Commits.
