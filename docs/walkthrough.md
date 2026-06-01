# Crop Advisor Frontend Walkthrough

The Crop Advisor section of Bio Brahma has been fully implemented based on the provided presentation. The design is mobile-first, interactive, and follows the premium green theme (`#1e4632`) to ensure it is farmer-friendly and easy to use.

## Key Screens Implemented

### 1. Advisor Dashboard
The command center for Crop Advisors, providing a quick summary of their workload.
- **4 Summary Tiles**: Total Farmers, At Risk, Pending Queries, and Upcoming Visits.
- **Recent Alerts**: Surfacing urgent issues like Sunita Devi's yellow leaves.
- **Quick Actions**: One-tap access to reply to queries or view visits.

![Advisor Dashboard](file:///C:/Users/HP/.gemini/antigravity/brain/d552e07b-706b-4d71-bbc5-8a2eb6976587/advisor_dashboard_1777319513106.png)

---

### 2. Farmer List (A1)
Manage and monitor all assigned farmers at a glance.
- **Search & Filter**: Find farmers by name or village; one-tap "AT RISK" filter.
- **Status Cards**: Visual health percentages, plot counts, and PAID/FREE badges.
- **Interactive**: Tap any card to view detailed crop status.

![Farmer List](file:///C:/Users/HP/.gemini/antigravity/brain/d552e07b-706b-4d71-bbc5-8a2eb6976587/advisor_farmers_list_1777319527298.png)

---

### 3. Pending Actions & Queries (A3)
Triage and respond to farmer questions efficiently.
- **Priority Sorted**: Overdue and critical queries appear at the top.
- **Media Support**: Visual icons for voice notes, photos, and text messages.
- **Overdue Tracking**: Clear badges for queries pending more than 24 hours.

![Queries List](file:///C:/Users/HP/.gemini/antigravity/brain/d552e07b-706b-4d71-bbc5-8a2eb6976587/advisor_queries_list_1777319540128.png)

---

### 4. Visit Schedule (A5)
Organize field visits and keep track of historical notes.
- **Fixed vs Requested**: Color-coded cards (Green for Fixed, Amber for Requested).
- **Actions**: Confirm or reschedule farmer-requested visits directly.
- **History**: Past tab stores field notes from previous visits.

![Visit Schedule](file:///C:/Users/HP/.gemini/antigravity/brain/d552e07b-706b-4d71-bbc5-8a2eb6976587/advisor_visits_list_1777319562486.png)

---

### 5. Crop Status & Give Advice (A2, A4)
- **Detailed Health Report**: Per-plot comparison with self-rated scores and harvest countdowns.
- **Reply Interface**: Multi-modal advice (Voice, Text) with pre-built templates for common issues like "Yellow Leaf" or "Red Rot."

## Technical Implementation Details
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS with custom `#1e4632` primary palette.
- **Icons**: Lucide React for consistent, high-quality visual cues.
- **Navigation**: Persistent bottom nav for seamless transitions between advisor tasks.
- **Mobile-First**: Optimized for Android Chrome, which is most common among field staff.

## Next Steps
- **Supabase Integration**: Connect these hardcoded screens to the live database.
- **Voice API**: Wire the recording button to the backend audio storage.
- **Real-time Notifications**: Implement push alerts for new farmer queries.
