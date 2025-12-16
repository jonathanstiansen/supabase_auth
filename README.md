# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

To start the app, in your terminal run:

```bash
npm run start
```

In the output, you'll find options to open the app in:

- [a development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [an Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [an iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Android Emulator Setup (Mac)

If `npm run android` fails with an error like `monkey -p host.exp.exponent ... exited with non-zero code`, follow these steps:

### Prerequisites

1. Install Android Studio and create an emulator (Pixel with API 34+ recommended for Mac Silicon)
2. Ensure Expo Go is installed on the emulator

### Verify Setup

```zsh
# Check emulator is running
adb devices -l

# Check Expo Go is installed
adb shell pm list packages | grep expo
# Should show: package:host.exp.exponent

# Check Expo Go version
adb shell dumpsys package host.exp.exponent | grep versionName
# Should match SDK version (e.g., 54.x for SDK 54)
```

### Running the App

If automatic launch fails, use this manual approach:

```zsh
# 1. Start Metro server
npx expo start

# 2. In another terminal, open in Expo Go
adb shell am start -a android.intent.action.VIEW -d "exp://localhost:8081" host.exp.exponent
```

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Expo Go not installed | Download from Play Store in emulator, or run `npx expo start` and scan QR code |
| Version mismatch | Update Expo Go in Play Store to match SDK version |
| Emulator not detected | Ensure emulator is fully booted before running commands |
| Network issues | Try `exp://10.0.2.2:8081` instead of `localhost` (Android emulator's host alias) |
| Stale emulator state | Wipe emulator data: Android Studio > Device Manager > three dots > Wipe Data |

### Mac Silicon Full Setup

If you don't have Android SDK installed, run this script to install everything from scratch:

```zsh
set -euo pipefail

brew update
brew install watchman
brew install --cask zulu@17

export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export ANDROID_SDK_ROOT="$HOME/Library/Android/sdk"
mkdir -p "$ANDROID_SDK_ROOT"

cd "$HOME/Downloads"
curl -L -o cmdline-tools.zip "https://dl.google.com/android/repository/commandlinetools-mac-13114758_latest.zip"
mkdir -p "$ANDROID_SDK_ROOT/cmdline-tools"
unzip -q cmdline-tools.zip -d "$ANDROID_SDK_ROOT/cmdline-tools"
rm -f cmdline-tools.zip
mv "$ANDROID_SDK_ROOT/cmdline-tools/cmdline-tools" "$ANDROID_SDK_ROOT/cmdline-tools/latest"

export PATH="$ANDROID_SDK_ROOT/cmdline-tools/latest/bin:$ANDROID_SDK_ROOT/platform-tools:$ANDROID_SDK_ROOT/emulator:$PATH"

yes | sdkmanager --licenses

API_LEVEL=34
TAG=google_apis
ABI=x86_64
if [ "$(uname -m)" = "arm64" ]; then ABI=arm64-v8a; fi

sdkmanager --install \
  "platform-tools" \
  "emulator" \
  "platforms;android-$API_LEVEL" \
  "build-tools;$API_LEVEL.0.0" \
  "system-images;android-$API_LEVEL;$TAG;$ABI"

echo "no" | avdmanager create avd --force --name "Pixel_API${API_LEVEL}" \
  --package "system-images;android-$API_LEVEL;$TAG;$ABI" \
  --device "pixel_6"

emulator -accel-check || true
emulator -list-avds
emulator -avd "Pixel_API${API_LEVEL}"
```

Then add to your `~/.zshrc` (or `~/.bashrc`):

```zsh
# Android SDK
export ANDROID_SDK_ROOT="$HOME/Library/Android/sdk"
export ANDROID_HOME="$ANDROID_SDK_ROOT"

# Command-line tools
export PATH="$ANDROID_SDK_ROOT/cmdline-tools/latest/bin:$PATH"

# Platform tools
export PATH="$ANDROID_SDK_ROOT/platform-tools:$PATH"

# Emulator
export PATH="$ANDROID_SDK_ROOT/emulator:$PATH"
```

Reload your shell config:

```zsh
source ~/.zshrc
```

### Mac Silicon Notes

- Uses ARM64 system images automatically for native performance
- API 34+ works well with Expo SDK 54
- The script installs Azul Zulu JDK 17 (recommended for React Native)

### Fix Package Warnings

```zsh
npx expo install --fix
```

## Workflows

This project is configured to use [EAS Workflows](https://docs.expo.dev/eas/workflows/get-started/) to automate some development and release processes. These commands are set up in [`package.json`](./package.json) and can be run using NPM scripts in your terminal.

### Previews

Run `npm run draft` to [publish a preview update](https://docs.expo.dev/eas/workflows/examples/publish-preview-update/) of your project, which can be viewed in Expo Go or in a development build.

### Development Builds

Run `npm run development-builds` to [create a development build](https://docs.expo.dev/eas/workflows/examples/create-development-builds/). Note - you'll need to follow the [Prerequisites](https://docs.expo.dev/eas/workflows/examples/create-development-builds/#prerequisites) to ensure you have the correct emulator setup on your machine.

### Production Deployments

Run `npm run deploy` to [deploy to production](https://docs.expo.dev/eas/workflows/examples/deploy-to-production/). Note - you'll need to follow the [Prerequisites](https://docs.expo.dev/eas/workflows/examples/deploy-to-production/#prerequisites) to ensure you're set up to submit to the Apple and Google stores.

## Hosting

Expo offers hosting for websites and API functions via EAS Hosting. See the [Getting Started](https://docs.expo.dev/eas/hosting/get-started/) guide to learn more.


## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
