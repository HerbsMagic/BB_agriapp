# 🚀 Bio Brahma — Play Store Deployment Guide

Your app is a **Next.js PWA** with a valid `manifest.json`, service worker (via `@ducanh2912/next-pwa`), and app icons already configured. This means you can wrap it as a **Trusted Web Activity (TWA)** and publish it to the Play Store **without changing a single line of your codebase**.

---

## Strategy: Why TWA?

| Approach | Codebase Changes | Effort | Recommended |
|---|---|---|---|
| **TWA (Trusted Web Activity)** | ❌ None | Low | ✅ **Yes** |
| Capacitor / Cordova | ⚠️ Minor config | Medium | Backup option |
| React Native rewrite | 🔴 Full rewrite | Very High | ❌ No |

A TWA renders your live hosted PWA inside Chrome (without the browser URL bar), making it look and feel like a native Android app. Google officially supports and encourages this approach for quality PWAs.

---

## Your Current PWA Status

| Requirement | Status | Location |
|---|---|---|
| `manifest.json` with `name`, `icons`, `start_url`, `display: standalone` | ✅ Ready | [manifest.json](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/public/manifest.json) |
| Icon 192×192 PNG | ✅ Ready | `public/icons/icon-192x192.png` |
| Icon 512×512 PNG | ✅ Ready | `public/icons/icon-512x512.png` |
| Service Worker (via next-pwa) | ✅ Ready | [next.config.ts](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/next.config.ts) |
| Manifest linked in HTML | ✅ Ready | [layout.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/layout.tsx) (line 18) |
| HTTPS hosting | ⏳ Needed | See Phase 1 |

---

## Phase 1: Host Your App on a Public HTTPS URL

Your Next.js app **must be live on a public HTTPS URL** before you can create the TWA. The TWA essentially points to this URL.

### Option A: Deploy to Vercel (Recommended — Easiest)

```bash
# 1. Install Vercel CLI globally
npm install -g vercel

# 2. From your project root, deploy
vercel
```

- Follow the interactive prompts (link to your GitHub or just deploy directly)
- Vercel will assign a URL like `https://bio-brahma.vercel.app`
- You can optionally connect a custom domain (e.g., `app.biobrahma.com`) from the Vercel dashboard

### Option B: Deploy to Netlify

1. Run `npm run build` locally
2. Go to [app.netlify.com](https://app.netlify.com) → "Add new site" → "Import from Git"
3. Connect your GitHub repo and deploy

### Option C: Self-Hosted (VPS / Cloud VM)

```bash
npm run build
npm run start    # Starts on port 3000
# Use Nginx or Caddy as a reverse proxy with an SSL certificate (Let's Encrypt)
```

> [!IMPORTANT]
> **HTTPS is mandatory.** TWA will not work with plain HTTP. Vercel and Netlify provide HTTPS automatically.

**After this phase, note your production URL** (e.g., `https://bio-brahma.vercel.app`). You'll need it in Phase 3.

---

## Phase 2: Validate Your PWA with Lighthouse

After your app is live, run a Lighthouse audit to confirm it qualifies as an installable PWA:

1. Open your **live production URL** in Google Chrome
2. Press `F12` to open DevTools → go to the **Lighthouse** tab
3. Check the **Progressive Web App** category
4. Click **Analyze page load**
5. Ensure the app passes all **PWA installability** checks

> [!TIP]
> You want to see **"Page is installable"** in the Lighthouse results. If any check fails, Lighthouse will tell you exactly what's missing.

---

## Phase 3: Generate the Android App Using Bubblewrap

[Bubblewrap](https://github.com/niculas/niculas) is Google Chrome Labs' official CLI tool that generates an Android project (APK/AAB) from any PWA.

### Step 3.1 — Install Prerequisites

| Tool | Purpose | Install |
|---|---|---|
| **JDK 17+** | Java compiler | [Download from Adoptium](https://adoptium.net/) |
| **Android SDK** | Android build tools | Install via [Android Studio](https://developer.android.com/studio) |
| **Bubblewrap CLI** | Generates the TWA project | `npm install -g @bubblewrap/cli` |

```bash
# Install Bubblewrap globally
npm install -g @bubblewrap/cli
```

> [!NOTE]
> When you run Bubblewrap for the first time, it will ask if you want it to automatically download and configure the JDK and Android SDK. You can say **Yes** to let it handle everything, or point it to your existing installations.

### Step 3.2 — Initialize the TWA Project

Create a new folder for the Android wrapper project (outside your Bio_Brahma codebase):

```bash
mkdir C:\Users\HP\OneDrive\Desktop\BioBrahma-Android
cd C:\Users\HP\OneDrive\Desktop\BioBrahma-Android

bubblewrap init --manifest https://bio-brahma.vercel.app/manifest.json
```

Replace `https://bio-brahma.vercel.app` with your actual production URL.

Bubblewrap will **read your manifest.json** and ask you to confirm/customize these settings:

| Setting | Value (from your manifest) | Notes |
|---|---|---|
| **App name** | `Bio Brahma Sugarcane App` | Full name on Play Store |
| **Short name** | `Bio Brahma` | Shown under the icon on the home screen |
| **Package ID** | You choose, e.g., `com.biobrahma.app` | Must be unique on Play Store |
| **Start URL** | `/` | Already set in your manifest |
| **Display mode** | `standalone` | Already set — hides the browser UI |
| **Theme color** | `#16a34a` | Your green theme |
| **Background color** | `#ffffff` | Splash screen background |
| **Icon** | Auto-fetched from manifest | 192×192 and 512×512 |
| **Signing key** | Will be created during init | **Save this keystore file securely!** |

> [!CAUTION]
> **The signing key is critical.** Bubblewrap will generate a `.keystore` file. You **must never lose this file** and its passwords. You'll need it for every future update of the app on the Play Store. Back it up in a safe location!

### Step 3.3 — Build the Android App Bundle (AAB)

```bash
bubblewrap build
```

This generates two files in the project folder:

| File | Purpose |
|---|---|
| `app-release-bundle.aab` | **Upload this to Play Store** (required format) |
| `app-release-signed.apk` | For direct testing on an Android device |

### Step 3.4 — Test the APK on a Device

Before uploading to the Play Store, test the APK:

```bash
# Connect an Android device via USB (enable USB debugging first)
adb install app-release-signed.apk
```

Or simply transfer the `.apk` file to your phone and install it manually.

> [!TIP]
> When testing, verify that:
> - The app opens in full-screen mode (no browser URL bar visible)
> - The splash screen shows your app icon and theme color
> - Navigation within the app works correctly
> - The back button behaves as expected

---

## Phase 4: Set Up Digital Asset Links (DAL)

This is the step that **proves you own the website** that the TWA is pointing to. Without this, Chrome will show the URL bar inside your app.

### Step 4.1 — Get Your App's Signing Key Fingerprint

```bash
# Get the SHA-256 fingerprint of your signing key
keytool -list -v -keystore <your-keystore-file>.keystore
```

Copy the **SHA-256 fingerprint** (a string like `AB:CD:EF:12:34:...`).

### Step 4.2 — Create the `assetlinks.json` File

Create a file at this exact path in your Next.js project:

```
public/.well-known/assetlinks.json
```

With this content:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.biobrahma.app",
      "sha256_cert_fingerprints": [
        "YOUR_SHA256_FINGERPRINT_HERE"
      ]
    }
  }
]
```

Replace:
- `com.biobrahma.app` → your actual package ID from Step 3.2
- `YOUR_SHA256_FINGERPRINT_HERE` → your actual SHA-256 fingerprint from Step 4.1

### Step 4.3 — Deploy and Verify

1. **Redeploy** your web app (so the `assetlinks.json` is live)
2. Verify it's accessible at: `https://your-domain/.well-known/assetlinks.json`
3. Use [Google's Asset Links Tool](https://developers.google.com/digital-asset-links/tools/generator) to validate

> [!WARNING]
> This file **must** be served with `Content-Type: application/json`. Vercel and Netlify handle this automatically for `.json` files. If self-hosting, configure your server accordingly.

---

## Phase 5: Create Your Play Store Listing

### Step 5.1 — Register for a Google Play Developer Account

1. Go to [Google Play Console](https://play.google.com/console/signup)
2. Pay the one-time registration fee (**₹2,100 / $25**)
3. Complete identity verification (may take 24–48 hours)

### Step 5.2 — Create a New App in Play Console

1. Click **"Create app"** in the Play Console
2. Fill in:
   - **App name**: `Bio Brahma`
   - **Default language**: English (or your preference)
   - **App or Game**: App
   - **Free or Paid**: Free (or Paid if applicable)
3. Accept the declarations and create

### Step 5.3 — Prepare Store Listing Assets

You'll need to prepare these assets for the listing:

| Asset | Specification | Required |
|---|---|---|
| **App Icon** | 512×512 PNG, 32-bit, no transparency | ✅ Yes |
| **Feature Graphic** | 1024×500 PNG or JPG | ✅ Yes |
| **Phone Screenshots** | Min 2, 16:9 or 9:16, min 320px, max 3840px | ✅ Yes |
| **Tablet Screenshots** | 7" and 10" (optional but recommended) | ⚠️ Recommended |
| **Short Description** | Max 80 characters | ✅ Yes |
| **Full Description** | Max 4000 characters | ✅ Yes |
| **Privacy Policy URL** | Link to your privacy policy page | ✅ Yes |
| **Category** | e.g., "Productivity" or "Agriculture" | ✅ Yes |

> [!TIP]
> **For screenshots**: Open your deployed app on Chrome DevTools → toggle device toolbar (`Ctrl+Shift+M`) → select a phone resolution like Pixel 7 (412×915) → take screenshots of each screen. Take at least 4–6 screenshots showing key features.

### Step 5.4 — Complete All Required Sections

In the Play Console dashboard, complete these mandatory sections (left sidebar):

1. **App content**:
   - Privacy policy
   - Ads declaration (does your app show ads?)
   - Content rating questionnaire
   - Target audience
   - Data safety form (what data your app collects)

2. **Store settings**:
   - Category and contact details
   - Store listing (title, descriptions, graphics)

---

## Phase 6: Upload and Publish

### Step 6.1 — Upload the AAB

1. In Play Console → **Release** → **Production** → **Create new release**
2. Upload `app-release-bundle.aab` from Phase 3
3. Add release notes (e.g., "Initial release of Bio Brahma — Smart Sugarcane Advisory App")

### Step 6.2 — Google's 14-Day Testing Requirement (New Accounts)

> [!CAUTION]
> **For new developer accounts**, Google requires you to:
> 1. First release to **Closed Testing** (not Production)
> 2. Add at least **20 testers** (via email)
> 3. Those testers must **opt in** and **test for 14 consecutive days**
> 4. Only after this can you promote to **Production**
>
> This is Google's policy to prevent spam apps. Plan accordingly!

### Step 6.3 — Review and Publish

1. After the testing period (or if your account is established), promote the release to **Production**
2. Google will review your app (typically **1–3 days** for new apps, but can take up to 7 days)
3. Once approved, your app will be live on the Play Store! 🎉

---

## Quick Reference: Complete Workflow Summary

```mermaid
flowchart TD
    A["1. Host Bio Brahma\n(Vercel / Netlify)"] --> B["2. Validate PWA\n(Lighthouse Audit)"]
    B --> C["3. Install Bubblewrap\n(npm i -g @bubblewrap/cli)"]
    C --> D["4. Init TWA Project\n(bubblewrap init --manifest URL)"]
    D --> E["5. Build AAB + APK\n(bubblewrap build)"]
    E --> F["6. Test APK on Device"]
    F --> G["7. Create assetlinks.json\n(Digital Asset Links)"]
    G --> H["8. Redeploy Web App"]
    H --> I["9. Create Play Store Listing"]
    I --> J["10. Upload AAB to Play Console"]
    J --> K{"New Developer\nAccount?"}
    K -- Yes --> L["11. Closed Testing\n(20 testers × 14 days)"]
    L --> M["12. Promote to Production"]
    K -- No --> M
    M --> N["🎉 App Live on Play Store!"]
```

---

## Estimated Timeline

| Phase | Time Needed |
|---|---|
| Phase 1: Hosting | 10–15 minutes (Vercel) |
| Phase 2: Lighthouse validation | 5 minutes |
| Phase 3: Bubblewrap build | 20–30 minutes |
| Phase 4: Digital Asset Links | 10 minutes |
| Phase 5: Store listing preparation | 1–2 hours |
| Phase 6: Testing period (new accounts) | **14 days** |
| Phase 6: Google review | 1–7 days |
| **Total (existing account)** | **~2–3 hours + review time** |
| **Total (new account)** | **~2–3 hours + 14 days + review time** |

---

## Alternative: PWABuilder (GUI-Based — No CLI)

If you prefer a visual tool over the command line:

1. Go to [PWABuilder.com](https://www.pwabuilder.com)
2. Enter your live production URL
3. Click **"Package for Stores"** → select **Android**
4. Download the generated `.aab` file
5. Follow Phases 4–6 above for Digital Asset Links and Play Store submission

PWABuilder uses Bubblewrap under the hood, but provides a web interface instead of CLI.

---

## Important Notes

> [!WARNING]
> **Keep your signing keystore safe!** If you lose the keystore file or its passwords, you will **never be able to update** your app on the Play Store. You would have to publish it as a completely new app with a new package name.

> [!NOTE]
> **App updates are free.** Whenever you update your website (deploy a new version to Vercel), the TWA app will automatically load the latest version — no need to rebuild or re-upload the AAB unless you change the TWA configuration itself (icons, splash screen, etc.).

> [!TIP]
> **This approach doesn't touch your codebase at all.** The only file you add is `public/.well-known/assetlinks.json`, which is a static verification file — not a code change. Your Next.js source code, components, and logic remain completely untouched.
