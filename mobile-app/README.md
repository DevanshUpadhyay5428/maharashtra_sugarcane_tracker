# MahaCane Tracker — Android App (PWA + Trusted Web Activity)

This Android project connects directly to the **MahaCane Tracker** Spring Boot web application using **Trusted Web Activity (TWA)**, giving mobile users the **exact same UI/UX, portals, Google Sign-In, SQLite data, and live SSE updates** in a native fullscreen Android app.

---

## Architecture Overview

- **Website PWA Layer** (inside `src/main/resources/static/` & `templates/fragments/common.html`):
  - `manifest.webmanifest` — Defines app name, theme colors (`#123f2e`), standalone mode, shortcuts, and launcher icons.
  - `sw.js` + `js/pwa-register.js` — Caches static assets safely (never caches authenticated HTML/CSRF/API routes) and renders `offline.html` when offline.
  - `/.well-known/assetlinks.json` (`AssetLinksController.java`) — Dynamically serves Digital Asset Links verification using `TWA_PACKAGE_NAME` and `TWA_SHA256_FINGERPRINTS`.
- **Android TWA App** (`mobile-app/`):
  - `MahaCaneLauncherActivity.java` — Launches the connected website in fullscreen Chrome Custom Tabs.
  - `gradle.properties` — Single place to set `APP_HOST`, `APP_SCHEME`, and `APP_BASE_URL`.
  - `res/` — Adaptive launcher icons (`MC`), splash screen (`#123f2e`), deep link intent filter, and app shortcuts.

---

## Step-by-Step Build & Connect Guide

### 1. Deploy Your Website on HTTPS
Host the Spring Boot app (e.g., Render / Railway with Docker + persistent `/data` disk) so it has a public HTTPS URL (for example `https://mahacane-tracker.onrender.com`).

Update `mobile-app/gradle.properties`, `mobile-app/twa-manifest.json`, and `mobile-app/app/src/main/res/xml/shortcuts.xml` with your live domain.

### 2. Generate Your Android Signing Key & Link Domain
Run from PowerShell inside `mobile-app/`:
```powershell
.\generate-keystore.ps1
```
This creates `mahacane-release.keystore` and prints your **SHA-256 fingerprint**.

Set these environment variables on your live web server and redeploy/restart:
```env
TWA_PACKAGE_NAME=com.mahacane.tracker
TWA_SHA256_FINGERPRINTS=AA:BB:CC:...
```
Verify in browser: `https://<your-domain>/.well-known/assetlinks.json` returns your package name and fingerprint.

Create `mobile-app/keystore.properties` (never commit this file):
```properties
storeFile=mahacane-release.keystore
storePassword=YOUR_STORE_PASSWORD
keyAlias=mahacane
keyPassword=YOUR_KEY_PASSWORD
```

### 3. Build the APK
- **Option A — Android Studio (Recommended):**
  1. Install **Android Studio** (includes Android SDK & Build Tools).
  2. Open `mobile-app/` as an existing Gradle project.
  3. Let Gradle sync, then run **Build > Generate Signed Bundle / APK** (or **Run** on an Android device/emulator).
- **Option B — Bubblewrap CLI (Node.js):**
  ```powershell
  npm install -g @bubblewrap/cli
  cd mobile-app
  bubblewrap update
  bubblewrap build
  ```

### 4. Local Emulator Testing (Before Cloud Deploy)
To test on an Android Emulator against `http://localhost:8080` running on your PC:
1. In `mobile-app/gradle.properties`, uncomment the `10.0.2.2:8080` lines (`network_security_config.xml` already permits cleartext for `10.0.2.2`).
2. Run the debug build in Android Studio Emulator (`app-debug.apk`). Note that Chrome shows the Custom Tab URL bar on HTTP; once deployed on HTTPS with `assetlinks.json` verified, the URL bar disappears completely.
