# Bio Brahma V1 - Comprehensive Implementation Plan

This document outlines the end-to-end architecture, technical strategy, and product roadmap for building a scalable, mobile-first web application for the Bio Brahma Sugarcane project. The application serves three distinct roles: Farmers, Advisors, and Project Managers.

## User Review Required

> [!IMPORTANT]
> **Authentication Strategy & Cost:** Sending SMS OTPs for authentication can become expensive at scale. To keep costs minimal, please confirm if we can use **WhatsApp-based OTPs** (cheaper in some regions) or **PIN/Password-based login** after an initial admin onboarding.
> 
> **PWA App Store Deployment:** While PWAs are installable directly from the browser, getting them into the Google Play Store (via Trusted Web Activities - TWA) requires extra steps. Let me know if you want the app in the actual Play Store or if browser-based installation is sufficient for V1.

## Proposed Architecture & Tech Stack

> [!NOTE]
> The presentation suggested React + Supabase + Vercel. We will elevate this by using **Next.js (App Router)** which provides built-in SSR/SSG, seamless API creation, and superior SEO and mobile performance out-of-the-box.

### 1. Architecture Design
* **Hybrid Approach (SSR + CSR):** We will use Next.js. Server-Side Rendering (SSR) will be used for PM dashboards to ensure real-time data accuracy, while Client-Side Rendering (CSR) with caching will be used for Farmer/Advisor apps to provide a snappy, native-like experience even on poor networks.
* **Mobile-First PWA:** The app will be built as a Progressive Web App (PWA) using `next-pwa`. It will include a `manifest.json` and a Service Worker to enable "Add to Home Screen", offline fallback pages, and caching of core assets.

### 2. Technology Stack (Free / Low-Cost Tiers)
* **Frontend:** Next.js (React), Tailwind CSS (for responsive utility-first styling), Framer Motion (for native-like micro-animations like swiping and bottom sheets).
* **Backend:** Next.js API Routes (Serverless functions) – eliminates the need for a separate Node.js server.
* **Database & Auth:** Supabase (PostgreSQL). Provides a generous free tier for Auth, Database, and Real-time subscriptions.
* **File Storage:** Supabase Storage (Alternative to Cloudinary, keeps all backend services under one roof).
* **Hosting:** Vercel (Free tier, seamless Next.js deployment, edge caching).
* **Notifications:** OneSignal (Free tier) or Firebase Cloud Messaging (FCM) for Web Push Notifications.

### 3. Cross-Platform & Responsive Strategy
* **CSS Strategy:** Base styles will target mobile screens. Tailwind's `md:` and `lg:` prefixes will be used to progressively enhance the UI for tablets and desktops.
* **Navigation:** 
  * *Mobile:* Bottom Tab Navigation for easy thumb access.
  * *Desktop:* Left-hand Sidebar Navigation.
* **Touch & Gestures:** Integrate `react-use-gesture` to support swipe-to-dismiss, pull-to-refresh, and smooth carousel scrolling.

### 4. UI/UX Plan
* **Aesthetics:** Clean, high-contrast, modern UI. Use large touch targets (min 44x44px) and legible fonts (e.g., Inter or Roboto).
* **Offline-Friendly UX:** Use `SWR` or `React Query` to cache data locally. If a farmer loses connection, they can still view their previously loaded tasks and plots, with a subtle "You are offline" indicator.
* **Voice-First Input:** Prominent microphone buttons using the Web Speech API and MediaRecorder API for farmers who prefer speaking over typing.

---

## Database Design (PostgreSQL / Supabase)

### Core Schema

```sql
-- Users Table
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users,
  role TEXT CHECK (role IN ('farmer', 'advisor', 'pm')),
  full_name TEXT,
  phone_number TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Plots Table
CREATE TABLE plots (
  id UUID PRIMARY KEY,
  farmer_id UUID REFERENCES users(id),
  location_name TEXT,
  size_acres DECIMAL,
  crop_variety TEXT,
  health_score INTEGER
);

-- Queries (Farmer to Advisor)
CREATE TABLE queries (
  id UUID PRIMARY KEY,
  farmer_id UUID REFERENCES users(id),
  advisor_id UUID REFERENCES users(id),
  status TEXT CHECK (status IN ('pending', 'resolved')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Query Messages (Thread)
CREATE TABLE query_messages (
  id UUID PRIMARY KEY,
  query_id UUID REFERENCES queries(id),
  sender_id UUID REFERENCES users(id),
  message_text TEXT,
  audio_url TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Visits
CREATE TABLE visits (
  id UUID PRIMARY KEY,
  advisor_id UUID REFERENCES users(id),
  farmer_id UUID REFERENCES users(id),
  scheduled_time TIMESTAMP,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'missed')),
  notes TEXT
);
```

---

## API & Integration Plan

1. **Weather Data:** OpenWeatherMap API (Free tier: 1000 calls/day). We will cache this on the Next.js server for 3-6 hours to minimize API calls.
2. **Media Storage:** Supabase Storage buckets. Images will be optimized on the client-side before upload to save bandwidth (using `browser-image-compression`).
3. **Real-time Updates:** Supabase Realtime will be used to instantly notify Advisors when a new Query arrives without requiring a page refresh.

---

## Development Plan & Timeline (Estimated: 4-6 Weeks)

### Phase 1: Foundation & Setup (Week 1)
* Initialize Next.js project with Tailwind CSS and TypeScript.
* Configure Supabase project (Auth, Database schema, Storage buckets).
* Setup PWA configuration (`next-pwa`).
* Setup CI/CD pipeline with Vercel.

### Phase 2: Core UI & Authentication (Week 2)
* Implement Login flows.
* **[NEW] Implement Self-Serve Sign Up Flow (Custom Simple SMTP):**
  * Build `/signup` UI capturing Full Name, Phone Number, Email, and Password.
  * Create a Next.js API Route (`/api/auth/send-otp`) that generates a 6-digit code, stores it temporarily in the database, and uses **Nodemailer (Simple SMTP)** to send the email directly from our server.
* **[NEW] Build OTP Verification UI:**
  * Build `/verify` page where users enter the 6-digit OTP sent to their email.
  * Create a Next.js API Route (`/api/auth/verify-otp`) to validate the code. If valid, we securely create the user in Supabase and auto-provision their profile in `public.users`.
* Build layout shells (Bottom Nav for mobile, Sidebar for desktop).
* Develop base UI components (Buttons, Cards, Inputs, Modals).

> [!WARNING]
> **Custom Simple SMTP Credentials**
> Since we are building a custom mailer in Next.js, you will need to provide your Simple SMTP credentials (Host, Port, User, Password) in the `.env.local` file instead of entering them into the Supabase Dashboard.

### Phase 3: Farmer App Features (Week 3)
* Dashboard (Weather widget, tasks, plot health).
* Query System (Capture image, record voice, submit to DB).
* Push notification permission handling.

### Phase 4: Advisor & PM Features (Week 4)
* **Advisor:** Query Inbox, Reply thread (voice/text/image), Visit Scheduler.
* **PM:** Analytics Dashboard, Overview Trackers, Issue Logs.

### Phase 5: Polish, Optimization & Testing (Week 5-6)
* Implement image optimization and lazy loading.
* Lighthouse auditing for performance and accessibility.
* Cross-device testing (Android Chrome, iOS Safari, Desktop).

---

## Mobile Optimization Strategy
* **Lazy Loading:** Next.js dynamic imports for heavy components (e.g., charts on the PM dashboard).
* **Image Optimization:** Use Next.js `<Image />` component which automatically serves WebP/AVIF formats and resizes based on device width.
* **Network Resilience:** Compress audio and images on the client *before* uploading to Supabase to save the farmer's mobile data.

## Testing Strategy
* **Unit Testing:** `Vitest` for utility functions and complex logic.
* **E2E Testing:** `Playwright` to simulate user flows (e.g., Farmer logs in -> creates query -> Advisor receives query -> Advisor replies). Playwright has excellent mobile emulation.
* **Manual QA:** Test on actual low-end Android devices to ensure animations are smooth and battery consumption is low.

## Deployment & Scaling Plan
* **CI/CD:** Automated deployments to Vercel on GitHub push.
* **Environment Variables:** Securely managed in Vercel (Supabase keys, Weather API keys).
* **Scaling (100 to 100K users):**
  * Next.js static caching reduces database load.
  * Supabase (PostgreSQL) can easily handle 100k users with proper indexing on foreign keys (`farmer_id`, `advisor_id`).
  * If storage exceeds free tier, Supabase Pro is $25/mo, which is highly cost-efficient.

---

## [NEW] Phase: Project Manager (PM) Frontend Demo Development

### Goal
Create a fully responsive React.js + Tailwind CSS frontend for the Project Manager role, exactly matching the V1.2 Presentation. All data will be statically mocked.

### Proposed Changes

#### Layout & Navigation
* **`src/components/layout/pm-nav.tsx` [NEW]**: A bottom navigation component specifically for the PM role with 5 tabs (Dashboard, Farmers, Advisors, Issues, Users).
* **`src/app/pm/layout.tsx` [NEW]**: A layout wrapper applying the PM Nav and consistent mobile-first max-width styling.

#### Screens
* **`src/app/pm/dashboard/page.tsx` [NEW]**: PM Dashboard displaying summary cards (Total Farmers, Active Advisors, etc.), alerts, and "PM Backup Mode" functionality.
* **`src/app/pm/farmers/page.tsx` [NEW]**: Farmer Status Tracker showing a list of farmers with health metrics, risk status (color-coded), and export mock functionality.
* **`src/app/pm/advisors/page.tsx` [NEW]**: Advisor Activity Tracker listing advisors, their stats (pending/overdue queries, visits), and a mock "Send Reminder" button.
* **`src/app/pm/issues/page.tsx` [NEW]**: Issue Log & Weekly Report featuring Open Issues (overdue, missed visits) and a Weekly Summary section.
* **`src/app/pm/users/page.tsx` [NEW]**: User Access Management for adding and managing users and their roles (Farmer, Advisor, PM) with mock dropdowns.

### Verification Plan
* Use `npm run dev` to serve the app locally.
* Navigate to `/pm/dashboard` and verify mobile responsiveness and styling.
* Verify all 5 navigation links work and switch screens properly.
* Verify visual parity with the provided PDF design requirements.
