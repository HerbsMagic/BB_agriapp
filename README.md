# 🌿 Bio Brahma — Smart Sugarcane Advisory Platform

A Next.js progressive web app (PWA) for sugarcane farmers, field advisors, and program managers.

## 📁 Project Structure

```
Bio_Bramha_Sugarcane_App/
├── .github/workflows/      # CI/CD pipelines
├── bio_brahma/              # Next.js application
│   ├── public/              # Static assets, PWA manifest & icons
│   ├── src/
│   │   ├── app/             # App Router pages & API routes
│   │   │   ├── api/         # REST API endpoints
│   │   │   ├── farmer/      # Farmer portal pages
│   │   │   ├── advisor/     # Advisor portal pages
│   │   │   └── pm/          # Program Manager portal pages
│   │   ├── components/      # Reusable UI components
│   │   ├── hooks/           # Custom React hooks
│   │   └── lib/             # Utilities, Supabase client, i18n
│   ├── supabase/
│   │   └── migrations/      # SQL schema & migration files
│   ├── scripts/             # Dev utility scripts
│   └── worker/              # Background worker
├── docs/                    # Documentation, presentations & plans
└── README.md
```

## 🚀 Getting Started

```bash
cd bio_brahma
npm install
cp .env.example .env.local   # Fill in your Supabase & API keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 🛠 Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Framework   | Next.js 16 (App Router)             |
| UI          | React 19, Tailwind CSS 4, Lucide    |
| Backend     | Supabase (Postgres, Auth, Storage)  |
| PWA         | next-pwa, Service Worker            |
| Language    | TypeScript                          |
| Auth        | Phone OTP via Supabase + JWT        |

## 🧪 CI

GitHub Actions runs on every push and PR to `main`:
- **Lint** — `eslint`
- **Type-check** — `tsc --noEmit`
- **Build** — `next build`

## 📄 License

Proprietary — © Bio Brahma / Herbs Magic
