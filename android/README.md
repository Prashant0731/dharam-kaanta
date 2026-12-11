# Dharam Kaanta - Android App

Android application for Weighbridge Management System ("Dharam Kaanta") built with Kotlin, Jetpack Compose, Room Database, Retrofit, and Hilt.

## Features

- **Dashboard** - Overview of weighbridge entries with statistics
- **New Entry** - Create weighbridge entries with vehicle, gross/tare weights, photos
- **Reports** - View and export reports (Excel, PDF, Word)
- **Search** - Search entries by vehicle, party, invoice, material
- **Settings** - Manage operators, materials, parties, vehicles, users
- **Backup** - Local backup/restore and cloud sync
- **PIN Lock** - Secure app with 4-digit PIN
- **Camera Integration** - Capture vehicle, gross weight, tare weight photos
- **Offline Support** - Room database for offline data storage
- **Cloud Sync** - Sync with backend API and Google Sheets

## Tech Stack

- **Language**: Kotlin
- **UI**: Jetpack Compose with Material3
- **Architecture**: MVVM with Repository pattern
- **Database**: Room (SQLite)
- **Networking**: Retrofit + OkHttp + Gson
- **Dependency Injection**: Hilt
- **Image Loading**: Coil
- **Async**: Coroutines + Flow
- **Camera**: CameraX
- **Export**: Apache POI (Excel), iText7 (PDF)
- **Preferences**: DataStore
- **Biometric**: AndroidX Biometric

## Project Structure

`
app/
├── src/main/
│   ├── java/com/dharamkaanta/weighbridge/
│   │   ├── data/
│   │   │   ├── api/           # Retrofit API service & models
│   │   │   ├── database/      # Room database, DAOs, entities
│   │   │   ├── model/         # Data models (Entry, Settings, User)
│   │   │   └── repository/    # Repository implementations
│   │   ├── di/                # Hilt modules
│   │   ├── ui/
│   │   │   ├── component/     # Reusable Compose components
│   │   │   ├── navigation/    # Navigation setup
│   │   │   ├── screen/        # Screen composables
│   │   │   │   ├── backup/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── pinlock/
│   │   │   │   ├── reports/
│   │   │   │   ├── search/
│   │   │   │   ├── settings/
│   │   │   │   └── working/
│   │   │   └── theme/         # Material3 theme
│   │   ├── util/              # Utility classes
│   │   ├── MainActivity.kt
│   │   ├── MainViewModel.kt
│   │   └── DharamKaantaApplication.kt
│   ├── res/
│   │   ├── values/            # Strings, colors, themes
│   │   ├── values-night/      # Dark theme
│   │   ├── xml/               # FileProvider, backup rules
│   │   └── drawable/          # Icons (add your own)
│   └── AndroidManifest.xml
└── build.gradle.kts
`

## Requirements

- Android Studio Koala (2024.1.1) or later
- JDK 17 or later
- Android SDK 34
- Minimum SDK: 24 (Android 7.0)
- Target SDK: 34 (Android 14)

## Building the Project

### 1. Clone and Open

`ash
git clone <your-repo-url>
cd android
`

Open in Android Studio.

### 2. Configure Backend URL

Edit ApiService.kt to change the backend URL:
`kotlin
const val BASE_URL = "https://your-backend-url.com/api/v1/"
`

### 3. Build Debug APK

`ash
./gradlew assembleDebug
`

The APK will be at: pp/build/outputs/apk/debug/app-debug.apk

### 4. Build Release APK/AAB

`ash
# Generate signed APK
./gradlew assembleRelease

# Generate signed AAB (for Play Store)
./gradlew bundleRelease
`

### 5. Run Tests

`ash
./gradlew test
./gradlew connectedAndroidTest
`

## Free Deployment Options

### 1. GitHub Releases (APK Distribution)

1. Push code to GitHub
2. Create a GitHub Action workflow to build on push/tag
3. Upload APK/AAB as release artifacts

Example .github/workflows/build.yml:
`yaml
name: Build Android App

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - name: Build Debug APK
        run: ./gradlew assembleDebug
      - name: Build Release APK
        run: ./gradlew assembleRelease
      - name: Upload Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: apks
          path: app/build/outputs/apk/**/*.apk
`

### 2. Firebase App Distribution (Free Tier)

1. Create Firebase project
2. Add Android app with package com.dharamkaanta.weighbridge
3. Download google-services.json to pp/
4. Use GitHub Actions to upload to Firebase

### 3. GitHub Pages (Host Web Version)

If you also want to host the web version, you can use the existing web code in the rontend/ directory and deploy to GitHub Pages.

### 4. F-Droid (Open Source Distribution)

If you open-source the app, you can submit it to F-Droid for free distribution.

## Configuration Files

### gradle.properties
`properties
android.enableJetifier=true
android.useAndroidX=true
org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
kotlin.code.style=official
`

### local.properties (DO NOT COMMIT)
`
sdk.dir=/path/to/Android/Sdk
`

## Signing Configuration

For release builds, create keystore.properties (DO NOT COMMIT):
`properties
storeFile=../keystore.jks
storePassword=your_store_password
keyAlias=your_key_alias
keyPassword=your_key_password
`

Then reference in pp/build.gradle.kts:
`kotlin
android {
    signingConfigs {
        create("release") {
            val props = Properties().apply { load(FileInputStream(rootProject.file("keystore.properties"))) }
            storeFile = File(props["storeFile"] as String)
            storePassword = props["storePassword"] as String
            keyAlias = props["keyAlias"] as String
            keyPassword = props["keyPassword"] as String
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
`

## Permissions Required

- INTERNET - API calls
- CAMERA - Photo capture
- READ_EXTERNAL_STORAGE / WRITE_EXTERNAL_STORAGE - File access
- ACCESS_NETWORK_STATE - Check connectivity
- FOREGROUND_SERVICE - Background sync
- POST_NOTIFICATIONS - Notifications (Android 13+)
- USE_BIOMETRIC / USE_FINGERPRINT - Biometric auth

## License

This project is licensed under the MIT License.

## Support

For issues and feature requests, please create an issue on GitHub.