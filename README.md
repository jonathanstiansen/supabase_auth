# Android Supabase Test

## Quick Start

```zsh
git clone <repo-url>
cd android-supabase-test
npm install
cp .env.example .env  # Add your Supabase credentials
npx eas login
```

## Development

```zsh
npm start              # Start Metro bundler
npm run android        # Run on emulator (in another terminal)
```

## EAS Builds

All builds use EAS cloud with managed credentials.

| Command | Output |
|---------|--------|
| `npm run eas:build:dev` | Development APK |
| `npm run eas:build:preview` | Preview APK |
| `npm run eas:build:production` | Production AAB |

**First build:** Run interactively and select "Yes" to generate keystore.

**Local builds:** Add `:local` suffix (e.g., `npm run eas:build:dev:local`). Requires Android SDK.

## Google OAuth Setup

1. Get SHA1 fingerprint:
   ```zsh
   npm run eas:credentials
   ```

2. After Play Store upload, get App Signing Key SHA1:
   Play Console → Release → Setup → App Integrity

3. Add both SHA1s to Google Cloud Console:
   APIs & Services → Credentials → Android OAuth client
   Package name: `hockey.levelup.app`

## Install APK on Emulator

```zsh
adb install build-*.apk
adb shell am start -n hockey.levelup.app/.MainActivity
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Emulator not detected | Run `adb devices` to verify connection |
| Metro not connecting | Try `exp://10.0.2.2:8081` instead of localhost |
| Package warnings | Run `npx expo install --fix` |
