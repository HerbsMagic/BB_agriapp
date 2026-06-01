# Crop Advisor Frontend — Full Implementation Plan

Build all 5 Crop Advisor screens from the PPT (Slides 12–16) as hardcoded, interactive, farmer-friendly Next.js pages matching the existing project patterns.

## PPT Reference Summary (Section 2: Crop Advisor Screens)

| Screen | PPT Slide | Route | Purpose |
|--------|-----------|-------|---------|
| A1 — Farmer List | Slide 12 | `/advisor/farmers` | View assigned farmers, search, filter ALL/AT RISK |
| A2 — Crop Status | Slide 13 | `/advisor/farmers/[id]` | Per-farmer crop health report, per-plot comparison |
| A3 — Pending Queries | Slide 14 | `/advisor/queries` | Unanswered/Actions/Overdue summary + query cards |
| A4 — Give Advice | Slide 15 | `/advisor/queries/[id]` | Reply to farmer query (voice, text, template, media) |
| A5 — Visit Schedule | Slide 16 | `/advisor/visits` | Upcoming/Past visits, fixed + requested |

## Design Approach

- **Mobile-first** layout (max-w-md centered) matching the farmer screens pattern
- **Same color system**: `#1e4632` (dark green header), semantic color-coded cards
- **Hardcoded data** — all farmer names, health scores, queries, visit data from the PPT
- **Interactive elements**: tab switching, search/filter, expandable cards, tap animations
- **Bottom navigation**: 5 tabs matching the PPT flow (Farmers, Status, Queries, Advice, Visits)
- **Farmer-friendly**: large tap targets, clear icons, color-coded status, minimal text overload

---

## Proposed Changes

### Advisor Layout & Navigation

#### [NEW] [advisor-nav.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/components/layout/advisor-nav.tsx)
- Bottom navigation bar with 4 tabs: **Farmers**, **Queries**, **Visits**, **Dashboard**  
- Matches `farmer-nav.tsx` pattern with `lucide-react` icons
- Active state highlighting with `#1e4632` green

#### [NEW] [layout.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/layout.tsx)
- Advisor layout wrapper (same pattern as farmer layout)
- Mobile-first centered container with bottom padding for nav

---

### A1 — Farmer List (Slide 12)

#### [NEW] [page.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/farmers/page.tsx)
- Server component that renders `FarmerListClient`

#### [NEW] [FarmerListClient.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/farmers/FarmerListClient.tsx)

Hardcoded data from PPT:
- **Ramesh Kumar** — Raichur [PAID] — Health: 87%, 2 plots, No pending
- **Sunita Devi** — Bidar [FREE] — Health: 61%, 1 plot, 2 queries  
- **Krishnappa** — Bagalkot [PAID] — Health: 91%, 2 plots, Visit req.
- Plus 3–4 more farmers to feel realistic

Features:
- Search bar (by name, village, plot)
- **ALL (24)** / **AT RISK (3)** filter tabs
- Farmer cards with health %, plot count, pending queries, PAID/FREE badge
- Color-coded health indicators (green/amber/red)
- Tap card → navigates to `/advisor/farmers/[id]`
- "Load More Farmers" button at bottom

---

### A2 — Crop Status Report (Slide 13)

#### [NEW] [page.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/farmers/[id]/page.tsx)
- Dynamic route, renders `CropStatusClient`

#### [NEW] [CropStatusClient.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/farmers/[id]/CropStatusClient.tsx)

Hardcoded data for Ramesh Kumar (default view):
- **Plot 1**: 87% health, 8/10 self-rated, Planting crop, Mill: Raichur Co-op
- **Plot 2**: 74% health, 6/10 self-rated, Ratoon crop, Yellowing noted 2d ago
- **128 days** to harvest
- Last farmer update: Voice note — 2 days ago
- Last visit: 5 Jan 2025 — Fixed visit completed

Features:
- Large circular health score display (87% / 74% per plot)
- Per-plot health comparison cards
- Last farmer update (with play button for voice note)
- Last visit info card
- "Add Observation / Update Report" button

---

### A3 — Pending Actions & Queries (Slide 14)

#### [NEW] [page.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/queries/page.tsx)
- Server component that renders `QueriesClient`

#### [NEW] [QueriesClient.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/queries/QueriesClient.tsx)

Hardcoded data from PPT:
- **5 Unanswered**, **3 Actions**, **2 Overdue** (top summary tiles)
- QUERY — Sunita Devi [2 days pending] — Voice: "Yellow leaves on Plot 1 — help!"
- ACTION — Krishnappa [Visit requested] — Visit for Plot 2 waterlogging
- QUERY — Ramesh Kumar [1 day pending] — Photo: Pest damage on lower stem

Features:
- 3-number summary tiles at top (Unanswered/Actions/Overdue) with color coding
- Priority-sorted query cards (red = critical, amber = moderate)
- Media type indicators (voice/photo icons)
- Overdue flag for queries >24 hrs
- "Reply to Sunita — Most Urgent" primary action button
- "View All Pending Items" link
- Tap query → navigates to `/advisor/queries/[id]`

---

### A4 — Give Advice / Reply (Slide 15)

#### [NEW] [page.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/queries/[id]/page.tsx)
- Dynamic route, renders `ReplyClient`

#### [NEW] [ReplyClient.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/queries/[id]/ReplyClient.tsx)

Hardcoded context:
- Farmer: Sunita Devi — 2 days ago
- Voice (1:24): "Yellow leaves all over Plot 1. Rain 3 days. Help."

Features:
- Original query context shown at top (with play button)
- Record voice reply button (with mic animation)
- Text input for typing advice in local language
- **Template selector**: "Yellow Leaf — Iron deficiency" (pre-built)
- Add Photo / Diagram button
- "Send Reply to Sunita →" primary action
- "Farmer notified via in-app notification" footer text
- Success state with animation

---

### A5 — Visit Schedule (Slide 16)

#### [NEW] [page.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/visits/page.tsx)
- Server component that renders `VisitsClient`

#### [NEW] [VisitsClient.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/visits/VisitsClient.tsx)

Hardcoded data from PPT:
- **FIXED VISIT** — 20 Jan 2025, 10 AM — Ramesh Kumar, Raichur, Plot 1 & 2
- **REQUESTED VISIT** — 22 Jan 2025, 2 PM — Krishnappa, Bagalkot, Plot 2 (waterlogging)
- **FIXED VISIT** — 25 Jan 2025, 9 AM — Sunita Devi, Bidar, Plot 1

Features:
- **UPCOMING** / **PAST** tab switcher
- Fixed visits (green-coded cards)
- Requested visits (amber-coded cards)
- Per-visit context: farmer name, village, reason
- "Confirm Krishnappa Visit" primary action button
- "Reschedule / Decline" secondary action
- Past visits with completion notes

---

### Advisor Dashboard (Entry Point)

#### [NEW] [page.tsx](file:///c:/Users/HP/OneDrive/Desktop/Bio_Brahma/src/app/advisor/dashboard/page.tsx)
- Quick overview dashboard with summary cards linking to each section
- Total farmers (24), At Risk (3), Pending Queries (5), Upcoming Visits (3)
- Quick access cards to navigate to each advisor screen

---

## Verification Plan

### Automated Tests
- Run `npm run build` to verify all pages compile without errors
- Run `npm run dev` and navigate through all advisor routes in the browser

### Manual Verification
- Browse all 5 advisor screens + dashboard via browser subagent
- Verify hardcoded data matches PPT content
- Test tab switching, search filtering, card interactions
- Confirm responsive mobile layout
- Check bottom navigation works correctly across all pages
