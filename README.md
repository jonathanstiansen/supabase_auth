# Android Supabase Test

## Quick Start for New Team Members

```zsh
# 1. Clone and install
git clone <repo-url>
cd android-supabase-test
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# 3. Login to Expo (required for EAS builds)
npx eas login

# 4. Run locally
npm run start
npm run android  # In another terminal
```

### Build Commands

#### Cloud Builds (Recommended)
Use for first-time setup, CI/CD, or when you don't have local build tools.

| Command | Description |
|---------|-------------|
| `npm run eas:build:dev` | Development APK (cloud) |
| `npm run eas:build:preview` | Preview APK (cloud) |
| `npm run eas:build:production` | Production AAB (cloud) |

#### Local Builds
Use for faster iteration after credentials are set up. Requires Android SDK.

| Command | Description |
|---------|-------------|
| `npm run eas:build:dev:local` | Development APK (local) |
| `npm run eas:build:preview:local` | Preview APK (local) |
| `npm run eas:build:production:local` | Production AAB (local) |

All builds use EAS-managed credentials. Team members need EAS account access.

#### First-Time Setup
On first build, EAS prompts to generate a keystore. Run interactively:
```zsh
npm run eas:build:production
# Select "Yes" when prompted to generate keystore
```

---

## EAS Build Profiles & Google OAuth Setup

### Build Profiles

| Profile | Command | Distribution | Use Case |
|---------|---------|--------------|----------|
| `development` | `npm run eas:build:dev` | Internal (APK) | Dev client with hot reload |
| `preview` | `npm run eas:build:preview` | Internal (APK) | Testing before production |
| `production` | `npm run eas:build:production` | Store (AAB) | Play Store release |

### Signing Keys (SHA1 Fingerprints)

Get SHA1 fingerprints for Google OAuth setup:

```zsh
# From an AAB or APK file
npm run eas:credentials:sha1 -- build-latest.aab

# Manage EAS credentials (interactive)
npm run eas:credentials
```

**For production:** After uploading to Play Store, get the **App Signing Key SHA1** from:
Play Console → Release → Setup → App Integrity

### Google Cloud Console Setup

1. Go to **APIs & Services > Credentials**
2. Create/edit **Android OAuth client**
3. Add SHA1 fingerprints with package name: `hockey.levelup.app`
   - Add **EAS build SHA1** (from `npm run eas:credentials`)
   - Add **Google App Signing SHA1** (from Play Console after first upload)

---

## Building Android APK

### Prerequisites

1. Install EAS CLI globally (or use npx):
   ```zsh
   npm install -g eas-cli
   ```

2. Login to Expo:
   ```zsh
   eas login
   ```

### Set Environment Variables

Set your Supabase credentials as EAS secrets:

```zsh
eas secret:create --name EXPO_PUBLIC_SUPABASE_URL --value "your-supabase-url"
eas secret:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "your-anon-key"
```

Or create a local `.env` file for local builds:

```
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Build APK Locally

```zsh
npx eas build --platform android --profile preview --local
```

This creates an APK file in the project root (e.g., `build-*.apk`).

### Build APK on EAS (Cloud)

```zsh
npx eas build --platform android --profile preview
```

### Install on Emulator/Device

```zsh
adb install -r build-*.apk
```

### Launch App

```zsh
adb shell am start -n hockey.levelup.app/.MainActivity
```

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
