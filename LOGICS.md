# Bio Brahma Sugarcane App - Logic Documentation

This document outlines the core business logic and algorithms implemented within the Bio Brahma Sugarcane Application for both the **Farmer** and **Project Manager (PM)** roles.

---

## 1. Automated Reminders Engine
The system automatically schedules a series of critical farming tasks once a plot is registered.

### A. Irrigation Schedule
- **Frequency:** Every 12 days.
- **Duration:** 8 cycles are pre-scheduled from the date of plantation.
- **Logic:** Ensures consistent water supply during the formative stages.

### B. Fertilizer Milestones
- **Day 30:** Apply 12 kg Urea & 50 kg SSP.
- **Day 60:** Apply 25 kg Urea & 25 kg MOP.
- **Logic:** Aligned with sugarcane nutrient uptake phases (Early Shoot vs. Tillering).

### C. Tiller Count (Health Checks)
The frequency depends on the **Yield Target** set during setup:
- **Target 100+ MT/Acre:** Days 40, 70, and 100 (High-precision monitoring).
- **Standard Target:** Days 45 and 90.

### D. Advisor Visits
- **Target 100+ MT/Acre:** Field visits on Days 15, 45, and 75.
- **Standard Target:** Field visits on Days 30 and 60.

---

## 2. Crop Health & Insights

### A. Crop Health Score (Proxy Logic)
In the current phase, Crop Health is calculated as a **Data Completeness Score**. This measures the accuracy and detail of the "Digital Twin" of the farm.
- **Parameters Checked:** `Location Name`, `Plot Size`, `Crop Variety`, `Plantation Date`.
- **Formula:** `(Filled Parameters / 4) * 100`.
- **PM View:** PMs see the average completeness across all their assigned farmers to identify who needs setup assistance.

### B. Smart Agri Warnings (Weather-Based)
Live weather data triggers operational alerts for farmers:
- **Rain Alert:** Triggered if rainfall is expected within 24 hours.
- **Spray Warning:** If rain is expected in < 12 hours, farmers are advised to delay spraying/fertilizing to avoid wash-off.
- **Heat Stress:** Triggered if Temp > 38°C. Suggests increasing irrigation frequency and avoiding midday field work.
- **Drift Risk:** Triggered if Wind > 15 km/h. Advises against liquid spraying.
- **Fungal Risk (Red Rot):** Triggered if Humidity > 75%. High risk of fungal infections; prompts inspection of lower leaves.
- **Transpiration Alert:** Triggered if Humidity < 30%. Advises checking soil moisture due to high evaporation.

---

## 3. Harvest Date Calculation
- **Logic:** Fixed at **12 Months (365 days)** from the `Plantation Date`.
- **Display:** The dashboard shows a countdown (e.g., "120d") until the harvest window opens. If the date has passed, it displays "Ready".

---

## 4. Project Manager (PM) Logic

### A. Query SLA & Monitoring
- **Overdue Threshold:** 48 Hours.
- **Logic:** Any farmer query (issue) that remains in `pending` status for more than 48 hours is flagged as "Overdue" on the PM Dashboard.

### B. Portfolio Overview
- **Avg Health:** Aggregated completeness score of all plots in the PM's jurisdiction.
- **Recent Alerts:** Dynamic text alerts (e.g., "5 queries overdue >48 hrs") to prioritize PM intervention.

---

## 5. Farmer Input & Communication
The "WhatsApp-style" interface uses specific logic to handle field updates:
- **Multi-Media Support:** Supports Voice Notes (mp3), Photos, and Videos (up to 30MB).
- **Review & Confirm:** To prevent accidental data usage or wrong uploads, media must be reviewed in a "Preview Modal" before being committed to the database.
- **Real-time Sync:** The chat polls every 5 seconds to ensure farmers see advisor responses without refreshing.

---

## 6. Target & Payout Logic (Badge)
- **Yield Target:** Default is set to 100+ MT/Acre for "Paid" users.
- **Held Amount:** Visual indicator of the farmer's stake/deposit (e.g., "Rs 100 held") to encourage adherence to the advisor's schedule.
