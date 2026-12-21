# Math Whiz 🚀 — Android Edition

**Math Whiz** is an interactive, AI-powered learning platform that makes math practice fun for K-12. This is the **Android-native** version built with **Next.js 15 + Capacitor 8**, wrapping the web app into a true Android APK that works fully offline.

> **App ID:** `com.sumonrh.mathwhiz` — **App Name:** Math Whiz — **Version:** 1.0 (versionCode 1)

This repo was converted from the web version at https://github.com/sumonrh/MathWhiz — see that repo for the pure web deployment.

## ✨ Features (same as web + offline)

- **Adaptive Math Problems**: 13 difficulty levels (K-12). Number problems generated locally; **Word problems now offline-templated** so they work without a server/AI key in the Android WebView.
- **AI Tutors (optional)**: In the web version Genkit/Gemini provides word problems. In Android, templated word problems are used offline; breakdowns are still step-by-step.
- **Game Arcade**: Solve 10 problems to earn Arcade Time:
  - Catch the Ball, Scratch to Win, Memory Match, Tic-Tac-Toe, Hangman (400+ words, `hangman-data.json` fallback, no AI required)
- **Parental Controls**: Session timers
- **Scratchpad**: Drawing canvas
- **Fun Facts**: Sun icon

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router) with `output: 'export'` (static) — `out/` → `android/app/src/main/assets/public`
- **Native Wrapper**: [Capacitor 8](https://capacitorjs.com) — `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`
- **Styling**: Tailwind CSS + Shadcn UI
- **Math Logic**: Math.js
- **Icons**: Lucide React
- **AI (web only)**: Firebase Genkit + Google Gemini (not required for Android offline build)

## 📱 Android Structure

```
out/                          # Next.js static export (webDir)
capacitor.config.ts           # appId=com.sumonrh.mathwhiz, webDir=out
android/                      # Capacitor Android project (Gradle)
  app/src/main/
    AndroidManifest.xml       # INTERNET permission, MainActivity
    res/values/colors.xml     # #1a1b26 background, #7aa2f7 primary, #bb9af7 accent
    assets/public/            # copied from out/ on `npx cap sync`
  build.gradle / variables.gradle  # compileSdk 36, minSdk 24, targetSdk 36
  gradle/ gradlew.bat         # Gradle 8.14.3 (works with Java 17/21/23)
```

**Key changes vs web:**
- `next.config.ts`: `output:'export'`, `images.unoptimized:true`, `trailingSlash:true`, `distDir:'out'`
- `src/app/actions.ts`: removed `'use server'` and Genkit imports; added `generateOfflineWordProblem()` so word problems work offline; `generateHangmanWordAction` now only uses `hangmanData.json`
- `package.json`: added Capacitor deps + scripts `cap:*` and `android:build`
- `capacitor.config.ts`: SplashScreen (2s, #1a1b26) + StatusBar DARK
- `android/app/src/main/res/values/colors.xml`: Tokyo Night theme

## 🚀 Getting Started — Web Dev

```bash
git clone https://github.com/sumonrh/MathWhiz-Android.git
cd MathWhiz-Android
npm install
npm run dev      # http://localhost:3000
```

For AI word problems on web, add `GOOGLE_GENAI_API_KEY` to `.env` (not needed for Android offline).

## 🤖 Getting Started — Android Build

### Prerequisites

- Node.js 20+ (tested 24.12), npm 11+
- Java 17/21/23 (tested Oracle JDK 23.0.1) — `java -version`
- Android SDK at `C:\Users\%USER%\AppData\Local\Android\Sdk` with build-tools 35/36/37 and platforms 36 — set `ANDROID_HOME` and `ANDROID_SDK_ROOT` to that path
- Gradle wrapper included (`android/gradlew.bat`, Gradle 8.14.3)

### One-time setup (already done in this repo)

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build           # generates out/
npx cap add android     # created android/ folder
```

### Build & Sync

```bash
# Rebuild web + copy to native
npm run android:build   # = npm run build && npx cap sync android

# Open in Android Studio (if installed)
npm run cap:open:android
# or
npx cap open android
```

### Generate APK (no Android Studio needed)

```powershell
$env:ANDROID_HOME="C:\Users\sumon\AppData\Local\Android\Sdk"
$env:ANDROID_SDK_ROOT="C:\Users\sumon\AppData\Local\Android\Sdk"
cd android
.\gradlew.bat assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk  (~4.8 MB)
```

For release (signed):

```powershell
.\gradlew.bat assembleRelease  # → app/build/outputs/apk/release/
# or bundle: .\gradlew.bat bundleRelease → .aab for Play Store
```

### Run on device/emulator

```bash
npx cap run android          # builds, syncs, installs on connected device
# or manually: adb install android/app/build/outputs/apk/debug/app-debug.apk
```

Need an emulator? `sdkmanager --install "system-images;android-36;google_apis;x86_64"` then `avdmanager create avd ...`.

## 🔧 Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Next.js dev (Turbopack) |
| `npm run build` | Static export → `out/` |
| `npm run android:build` | Build + `cap sync android` |
| `npm run cap:sync` | `npx cap sync` |
| `npm run cap:open:android` | Open Android Studio |
| `npm run lint` / `typecheck` | QA |

## 📤 Pushing to GitHub (this repo)

This repo is **MathWhiz-Android** (new). To push updates:

```bash
git remote -v  # should be https://github.com/sumonrh/MathWhiz-Android.git
git add .
git commit -m "feat: ..."
git push origin main
```

Original web repo remains at https://github.com/sumonrh/MathWhiz

## 🔐 Permissions

`AndroidManifest.xml` requests only `INTERNET` (kept for future online AI; app works fully offline without it). No other permissions.

## 👨‍👩‍👧 Credits

Inspired by Arya, a brilliant 3rd-grader. Built with Firebase Studio, Next.js, Capacitor.

---

Built for Android — `com.sumonrh.mathwhiz` — offline-ready, no API key required.
