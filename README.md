# ShipperApp

A React Native application for shipping and logistics management.

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (>= 18)
- npm or yarn
- React Native development environment set up
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. Clone the repository:
```sh
git clone <repository-url>
cd ShipperAppUpdated
```

2. Install dependencies:
```sh
npm install
# OR
yarn install
```

3. Install iOS pods (iOS only):
```sh
cd ios && pod install && cd ..
```

4. Link assets:
```sh
npx react-native-asset
```

## Running the Application

### Step 1: Start Metro Bundler

Start the Metro bundler, which is the JavaScript build tool for React Native:

```sh
npm start
# OR
yarn start
```

### Step 2: Run on Platform

#### For Android:
```sh
npm run android
# OR
yarn android
```

#### For iOS:
```sh
npm run ios
# OR
yarn ios
```

## Available Scripts

- `npm start` - Start Metro bundler
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run clean` - Clean Android build

## Project Structure

```
ShipperAppUpdated/
├── android/          # Android native code
├── ios/              # iOS native code
├── src/
│   ├── assets/       # Images, fonts, and other assets
│   ├── components/   # Reusable components
│   ├── context/      # React context providers
│   ├── helper/       # Helper functions
│   ├── model/        # Data models
│   ├── navigation/   # Navigation configuration
│   ├── screens/      # Screen components
│   ├── store/        # Redux store configuration
│   └── utils/        # Utility functions
├── App.js            # Main application component
└── package.json      # Dependencies and scripts
```

## Additional Notes

- This project uses `patch-package` for patching dependencies. Patches are automatically applied after installation.
- Make sure to configure Firebase and other services with appropriate credentials.
- For production builds, ensure proper signing configuration for both Android and iOS.

## Troubleshooting

If you encounter issues:

1. Clear Metro bundler cache:
```sh
npm start -- --reset-cache
```

2. Clean and rebuild:
```sh
npm run clean
npm install
```

3. For iOS, clean pods:
```sh
cd ios && pod deintegrate && pod install && cd ..
```
