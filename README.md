# Geo Attendance System

React Native technical assignment implementation for:
- real-time location tracking
- map-based geofence visualization
- 100m office geofence attendance check-in
- local attendance persistence
- attendance history listing
- edge-case handling (permission denied, GPS unavailable, offline mode)

## Project Structure

```text
src/
  components/
    AppCard.tsx
    PrimaryButton.tsx
  constants/
    geofence.ts
  hooks/
    useLocationTracking.ts
  navigation/
    RootNavigator.tsx
    types.ts
  screens/
    TrackingScreen.tsx
    HistoryScreen.tsx
  services/
    attendanceFactory.ts
    attendanceStorage.ts
    locationPermissions.ts
  theme/
    colors.ts
  types/
    attendance.ts
  utils/
    geo.ts
```

## Setup

Install dependencies:

```sh
npm install
```

For iOS, install CocoaPods:

```sh
bundle install
bundle exec pod install
```

## Run

```sh
npm start
npm run android
```

or

```sh
npm run ios
```

## Notes

- Office location is configured in `src/constants/geofence.ts`.
- Geofence validation uses the Haversine distance formula in `src/utils/geo.ts`.
- Attendance records are saved locally in app storage handled by `src/services/attendanceStorage.ts`.
- Screen flow is handled by typed native-stack navigation.
- Android maps key uses Gradle placeholder `${GOOGLE_MAPS_API_KEY}` with a task-safe fallback (`DUMMY_TASK_MAPS_KEY`).
- To use a real key later, add `GOOGLE_MAPS_API_KEY=...` in `android/gradle.properties`.
- Android map screen uses an OpenStreetMap WebView map, so task demo works without Google Maps API authorization errors.
