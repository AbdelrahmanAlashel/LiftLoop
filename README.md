# LiftLoop

LiftLoop is a cross-platform gym performance tracking app for Android and iOS. Log workouts, track sets, reps, weights, personal records, body metrics, goals, and progress charts in a clean offline-first mobile experience.

**Tagline:** Lift. Log. Loop. Progress.

## Features

- Onboarding with name, goal, experience level, and preferred weight unit
- Offline workout logging with exercises, sets, reps, weight, RPE, rest time, notes, and completion state
- Workout history, workout detail, delete, repeat, and save-as-template actions
- Automatic personal record detection for max weight, reps at weight, estimated 1RM, and exercise volume
- Exercise library seeded with 39 gym and cardio exercises, form tips, mistakes, safety notes, filters, and custom exercises
- Built-in and custom workout templates
- Progress charts for exercise best weight, volume, estimated 1RM, reps, weekly workouts, weekly volume, and muscle frequency
- Gym tools: rest timer, plate calculator, warm-up calculator, estimated 1RM calculator, and body metrics tracker
- Goals for exercises, body weight, weekly workouts, volume, and custom targets
- Local JSON export/import, clear data, and reset onboarding

## Tech Stack

- React Native
- Expo
- TypeScript
- Expo Router
- Expo SQLite
- react-native-chart-kit and react-native-svg
- lucide-react-native
- Expo FileSystem, DocumentPicker, Sharing, and Clipboard for local data portability

## Install

```bash
npm install
```

## Run

Start the Expo development server:

```bash
npm start
```

Run on Android:

```bash
npm run android
```

Run on iOS:

```bash
npm run ios
```

You need macOS with Xcode for the iOS simulator. On other platforms, open the project with Expo Go on an iPhone.

Run TypeScript checks:

```bash
npm run typecheck
```

## Folder Structure

```text
app/                 Expo Router screens and navigation
components/          Reusable cards, buttons, charts, timer, search, and logging controls
constants/           Theme, exercise seed data, and template seed data
context/             App initialization and profile context
db/                  SQLite schema, initialization, seed, import, and export
services/            Profile, workout, exercise, analytics, template, goal, and body metric services
types/               Shared TypeScript domain models
utils/               Calculations, dates, and unit helpers
assets/              Expo icons, splash image, and font assets
```

## Local SQLite Storage

LiftLoop is offline-first and stores first-version data locally in `liftloop.db` using Expo SQLite. There is no backend and no authentication. Export/import creates one JSON payload containing all app tables so users can back up or move local data manually.

## Future Improvements

- Cloud sync and optional account backup
- Wearable timer notifications
- More advanced periodization and workout planning
- Exercise media and technique videos
- CSV export
- Plate inventory customization

## Suggested GitHub Topics

`react-native`, `expo`, `typescript`, `sqlite`, `fitness-app`, `gym-tracker`, `workout-tracker`, `ios`, `android`, `mobile-app`, `progress-tracking`
