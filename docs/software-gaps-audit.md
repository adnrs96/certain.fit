# Certain Health — End-to-End Software Gap Audit & Remediation Runbook

**Last updated:** December 8, 2026  
**Scope:** Native iOS App (`../CertainApp/Certain.xcodeproj`), Web & Serverless API (`certain.fit` on Vercel at `https://www.certain.fit`), and Python Coach CRM (`../app.py` & `../certain/`).

---

## 0. Current System Architecture & Key Invariants (Read Before Editing)

1. **Repository & Directory Layout (Case-Insensitive APFS Warning):**
   - `/Users/mayankvarma/Downloads/certain-crm/CertainApp` — Native SwiftUI iOS app (`Certain.xcodeproj`, generated from `project.yml` via `xcodegen generate --spec project.yml`).
   - `/Users/mayankvarma/Downloads/certain-crm/certain.fit` — Marketing website, embedded `/app` React client (`Nutrition` & `Programme`), and Vercel serverless routes (`/api/account/delete.js`, `/api/account/profile.js`, `/api/mobile/index.js`, `/auth/callback`, `/privacy`, `/terms`).
     - **Canonical GitHub Repository:** `https://github.com/akshatpriyansh/certain.fit.git`
     - **Production Vercel Project:** `certain-health/certain-fit` (`prj_QqdkgMJiSFodBWgpoWv7QIFbnivU`, `certain.fit` `308` → `www.certain.fit`).
     - **Namecheap DNS Note (Important):** Namecheap XML API access is unavailable on this account (requires 20+ domains or $50+ 2-year spend). All DNS changes for `certain.fit` (`dns1/dns2.registrar-servers.com`) **must be applied manually** in Namecheap → Domain List → `certain.fit` → **Advanced DNS** (`@` `A` → `216.198.79.1`, `www` `CNAME` → `b21de1c1686ee329.vercel-dns-017.com.`, while always preserving Google Workspace `MX 1 smtp.google.com.` and `TXT v=spf1 include:_spf.google.com ~all`).
   - `/Users/mayankvarma/Downloads/certain-crm/certain` & `../app.py` — Local Python 3 Coach CRM (`SQLite` at `../data/certain.db`, `http://127.0.0.1:5050`).
   - **Invariant:** Never rename `../CertainApp` to `../Certain`; on macOS case-insensitive APFS it collides with `../certain`.

2. **Apple Developer & TestFlight Signing:**
   - **Team ID:** `G68HGYM4MD`
   - **Bundle Identifiers:** `fit.certain.app` (main app), `fit.certain.app.LiveActivity` (Dynamic Island / Lock Screen widget), `fit.certain.tests`, `fit.certain.uitests`.
   - **Universal Links:** `Certain/Certain.entitlements` (`applinks:www.certain.fit`, `applinks:certain.fit`) paired with `https://www.certain.fit/.well-known/apple-app-site-association`.
   - **Public TestFlight Link:** `https://testflight.apple.com/join/AgQ79ShH` (External Group: `Early Access` — remember External Groups require manually clicking `Builds → +` in App Store Connect for each new build).

3. **WorkOS Authentication & Tier Sync (`free` vs. `paid`):**
   - **Redirect URI:** `https://www.certain.fit/auth/callback` (forwards sanitized PKCE `code` & `state` to `certainfitness://auth/callback`).
   - **JWT Template Requirement:** Public PKCE `/user_management/authenticate` responses omit `user.metadata` from the JSON `user` object unless a WorkOS JWT Template is active on the environment:
     ```json
     {
       "metadata": {{ user.metadata }},
       "urn:certain:tier": {{ user.metadata.tier || 'free' }}
     }
     ```
     *(Already configured on Staging via `PUT https://api.workos.com/user_management/jwt_template`; must also be set on Production when switching to Production keys.)*
   - **Cold-Open Sync:** `CertainLogoSplashView` (`../CertainApp/Certain/Views/WorkOSLoginView.swift`) awaits `workOSAuth.refreshOnColdOpen(timeoutSeconds: 2.5)` before dismissing the logo splash so closing and reopening the app reflects the latest WorkOS `metadata` on Frame 1.

---

## 1. 🔴 P0 — Critical End-to-End & Revenue Gaps (Broken Loops)

### Gap 1: In-App "Request 1-on-1 Consultation" Drops Leads Without Sending Anywhere
- **Locations:**
  - `../CertainApp/Certain/Views/CertainClientScreens.swift` (`CoachingConsultationRequestSheet`, ~lines 660–735)
- **Current Problem:**
  - When a `Free Member` opens the **Coaching** tab, taps **Request 1-on-1 Consultation**, fills in Full Name, Email, Phone/WhatsApp, Primary Goal, and Notes, and taps **Submit Consultation Request**, the button only sets `@State private var submitted = true` in local view state.
  - No HTTP request, database insert, or coach notification is sent — inbound ₹15,000/mo coaching leads from iOS users are silently lost.
- **Exact Remediation Steps:**
  1. Create a Vercel serverless endpoint `certain.fit/api/leads/consultation.js` (`POST /api/leads/consultation`, wired in `certain.fit/vercel.json`) that validates the user's WorkOS Bearer JWT (reusing the RS256 JWKS verifier in `api/account/profile.js`), sanitizes `{ name, email, phone, goal, notes }`, stores the lead in your cloud database, and triggers an immediate email/webhook notification (e.g., Resend / Postmark / Slack / WhatsApp webhook) to the coach.
  2. Update `CoachingConsultationRequestSheet` in `CertainClientScreens.swift` to `POST` the form payload to `https://www.certain.fit/api/leads/consultation` with a loading spinner and real error handling before setting `submitted = true`.
  3. Keep zero pricing or checkout URLs in the sheet to preserve 0% Apple commission compliance under Guideline `3.1.3(d)`.

---

### Gap 2: Coach CRM (`app.py`) Runs Only on `127.0.0.1:5050` — TestFlight Client Onboarding & Lab PDFs Stay Trapped on User Phones
- **Locations:**
  - `../CertainApp/Certain/Services/ClientOnboardingService.swift` (`effectiveCRMBaseURL`, lines 142–163)
  - `../app.py` (`HOST = "127.0.0.1", PORT = 5050`) & `../certain/mobile_api.py`
- **Current Problem:**
  - On iOS Simulator (`#if DEBUG && targetEnvironment(simulator)`), `ClientOnboardingService` syncs with `http://127.0.0.1:5050/api/mobile/*`.
  - On physical TestFlight / App Store devices (`Release` builds), `CERTAIN_CRM_API_URL` is unset (`nil`) because `app.py` and `data/certain.db` only run locally on the coach's MacBook.
  - Consequently, when a remote TestFlight client saves **Step 1 (Baseline Check-In)** or uploads **Step 2 (Blood Report PDF)**, the data is saved only inside their iPhone's local encrypted container — the coach cannot view the PDF or confirm results from the CRM.
- **Exact Remediation Steps:**
  1. **Deploy Cloud Storage & Hosted CRM / API:**
     - Option A (Fastest preserving `app.py` as-is): Host `app.py` on a private Mumbai VPS (e.g., AWS Lightsail / Hetzner / Railway / Fly.io `bom` region) behind HTTPS (`https://crm.certain.fit`) with WorkOS admin login protecting all HTML coach routes (`/`, `/clients/*`) while keeping `/api/mobile/*` authenticated via WorkOS RS256 Bearer JWTs, backed by persistent encrypted disk + daily S3/R2 backups.
     - Option B (Serverless Cloud Native): Provision **Supabase (`ap-south-1` Mumbai)** or **Neon Postgres + Cloudflare R2 / AWS S3 (`ap-south-1`)** with Row-Level Security and 60-second pre-signed PDF upload/view URLs.
  2. Set `CERTAIN_CRM_API_URL: "https://crm.certain.fit"` in `../CertainApp/project.yml` → regenerate `Certain.xcodeproj`.
  3. Verify end-to-end: upload a sample PDF on a physical iPhone → confirm it appears in `/clients/<id>/reports` → click **Confirm report results** & **Start coaching** → reopen iPhone app and verify Step 3 (`Coach review & Week 1 plan`) flips to `Complete ✓`.

### Gap 1 & Gap 2 Update (✅ LIVE IN PRODUCTION — Supabase Mumbai `ap-south-1` + TestFlight Build 5):
- **Status:** **100% Live** (`₹0/month` for first 50–100 users).
- **Live Cloud Resources:**
  - **Supabase Organization:** `Certain Health` (`ypzxopuldppujypdtqup`)
  - **Supabase Project:** `certain-health` (`xviqcnmvxxddnibnajko`, **South Asia — Mumbai `ap-south-1`**, `https://xviqcnmvxxddnibnajko.supabase.co`)
  - **Schema & Bucket Applied:** `app_clients`, `app_blood_reports`, `app_consultation_leads`, `app_weekly_checkins` (RLS enabled) + private `blood-reports` bucket (`25 MB`, PDF/PNG/JPEG).
  - **Vercel Env & Cron Live:** `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` configured on `certain-health/certain-fit`; `GET https://www.certain.fit/api/mobile/keepalive` verified returning `{"ok":true,"supabase":"awake"}` with daily `0 6 * * *` cron.
  - **Local Coach CRM Wired:** `/Users/mayankvarma/Downloads/certain-crm/.env` (`0600`, gitignored) auto-loaded on `python3 app.py` startup; click **Sync Cloud App** on `http://127.0.0.1:5050` to pull new client baselines, lab PDFs, and leads and push confirmed reports/plans back to Mumbai.
  - **TestFlight:** **`Certain 1.0 (Build 5)`** uploaded to App Store Connect with `CERTAIN_CRM_API_URL: "https://www.certain.fit"`. *(Remember to add Build 5 under **App Store Connect → TestFlight → External Groups → Early Access → Builds → `+`** once processing finishes.)*
- **Architectural Notes & Limits Discovered:**
  1. **Vercel Hobby Plan Limits:** Vercel Hobby allows max **12 Serverless Functions** per deployment and caps serverless request bodies at **`4.5 MB`**. Therefore, all mobile endpoints are consolidated into a single router (`certain.fit/api/mobile/index.js`, keeping total functions at 3: `api/account/delete.js`, `api/account/profile.js`, `api/mobile/index.js`).
  2. **25 MB Lab PDF Direct Signed Upload:** To bypass Vercel's `4.5 MB` payload cap without exposing credentials, `POST /api/mobile/reports/upload-url` verifies the user's WorkOS RS256 JWT and mints a 60-second pre-signed `PUT` URL from Supabase Storage (`POST /storage/v1/object/upload/sign/blood-reports/<path>`). `ClientOnboardingService.swift` streams the PDF directly to Supabase Mumbai (`ap-south-1`), then calls `POST /api/mobile/reports/complete`.
  3. **Supabase Free 7-Day Pause Prevention:** `certain.fit/vercel.json` configures a daily Vercel Cron (`0 6 * * *` → `/api/mobile/keepalive`) so the free Supabase Mumbai Postgres instance never auto-pauses during quiet weeks.
  4. **Local Coach CRM Two-Way Sync:** `../certain/cloud_sync.py` adds a **`Sync Cloud App`** button (`POST /cloud/sync`) to `../app.py` (`http://127.0.0.1:5050`) that pulls new client baselines, consultation leads, weekly check-ins, and lab PDFs into local `data/certain.db` + `data/reports/` and pushes coach-confirmed lab reviews, directives, and macro targets back to Supabase.

---

### Gap 3: Coach-Prescribed Calorie & Protein Targets Do Not Push Down Into the Embedded Nutrition WebView
- **Locations:**
  - `../CertainApp/Certain/Views/ClientFoodWebView.swift` (`FoodWebSurface.startURL` & `themeScript`, lines 135–175)
  - `certain.fit/src/client-app/app-host.ts` (`publishNativeTargets`, line 11)
  - `certain.fit/src/client-app/nutrition/use-diary.ts` (`storageKey = "certain:nutrition:v1"`, lines 3–40)
- **Current Problem:**
  - The WebKit bridge is currently **one-way (`Web → Native`)**: editing targets inside the WebView posts `{ action: "targets", calories, protein }` to Swift, updating `@AppStorage("certain-diary-calories")` and `@AppStorage("certain-diary-protein")`.
  - However, when targets change on the **Native** side — e.g., synced from WorkOS `metadata` (`{"calories": "1850", "protein": "160"}`), synced from the CRM, or edited offline in `OfflineNutritionFallbackView` — **they are never pushed into `certain:nutrition:v1` inside `WKWebView` `localStorage`**.
  - Result: **Home** displays `1,850 kcal · 160g protein`, while the **Nutrition** tab still shows `2,100 kcal · 130g protein`!
- **Exact Remediation Steps:**
  1. Pass `calorieTarget: Int`, `proteinTarget: Int`, and `isPaid: Bool` into `ClientFoodWebView` / `FoodWebSurface`.
  2. Append `&calories=\(calorieTarget)&protein=\(proteinTarget)` (or inject a `WKUserScript` / `evaluateJavaScript` event `window.dispatchEvent(new CustomEvent("certain:native-targets", { detail: { calories, protein } }))`) whenever `calorieTarget` or `proteinTarget` changes in Swift.
  3. In `certain.fit/src/client-app/nutrition/use-diary.ts` (and `ClientApp.tsx`), listen for initial query params / `certain:native-targets` and update `diary.targets` in `localStorage` without touching logged daily meals.

---

### Gap 4: Zero Cloud Sync for Workouts, Body Measurements & Nutrition Diary (Coach Blindness + Device-Loss Wipe)
- **Locations:**
  - `../CertainApp/Certain/Services/WorkoutStore.swift` (`certain_workouts_v6_<hash>.json`, lines 170–230, 1870–1895)
  - `certain.fit/src/client-app/nutrition/use-diary.ts` (`localStorage`)
  - `../CertainApp/Certain/Views/CertainClientScreens.swift` (`PaidWeeklyCheckInSheet`, lines 735–795)
- **Current Problem:**
  1. **Coach Blindness:** Even when a `Premium Member` logs every workout, morning weight, and meal, none of those logs sync to the server. The coach cannot review their client's weekly protein hit-rate, 7-day moving-average weight, or lifting volume remotely, and `PaidWeeklyCheckInSheet` relies on manual `ShareLink` copy-pasting instead of posting directly to the CRM's `daily_logs` / `weekly_reviews`.
  2. **Reinstall / Upgrade Data Loss:** Because local files have `isExcludedFromBackup = true` (for unencrypted backup security) and live only in the app sandbox / `WKWebView` `localStorage`, deleting the app or switching iPhones permanently erases all workouts, PRs, custom routines, measurements, and food logs.
- **Exact Remediation Steps:**
  1. Add authenticated sync endpoints (`/api/mobile/sync/workouts`, `/api/mobile/sync/measurements`, `/api/mobile/sync/diary`, and `POST /api/mobile/checkins`) keyed by `workos_user_id` with `updated_at` last-write-wins / idempotent UUID upserts.
  2. Queue offline mutations locally in `WorkoutStore` and flush automatically on workout completion, measurement save, check-in submit, and app foreground.
  3. Update `PaidWeeklyCheckInSheet` so tapping **Submit Check-In** posts directly to `/api/mobile/checkins` (populating `daily_logs` / `weekly_reviews` in the Coach CRM) while keeping `ShareLink` as an optional WhatsApp copy button.

---

## 2. 🟠 P1 — Core Product Logic & UX Gaps Inside `Certain.app`

### Gap 5: Daily Habits Never Reset at Midnight & Workout Streaks Inflate Multiple Times Per Day
- **Locations:**
  - `../CertainApp/Certain/Models/CertainWellnessModels.swift` (`DailyRitual.isCompletedToday: Bool`)
  - `../CertainApp/Certain/Services/WorkoutStore.swift` (`finishActiveWorkout`, ~line 938: `settings.activeStreakDays += 1`)
- **Current Problem:**
  1. `DailyRitual` stores `isCompletedToday: Bool` with **no calendar date key (`YYYY-MM-DD`)**. Once a user checks off a habit on Monday, it stays checked off on Tuesday, Wednesday, and forever until manually unchecked.
  2. `finishActiveWorkout` increments `settings.activeStreakDays += 1` unconditionally on every finished workout — finishing 3 short sessions in a single day adds `+3 days`, and skipping 30 days never resets `activeStreakDays` to `0`.
- **Exact Remediation Steps:**
  1. Add `completedDayKey: String?` (`"YYYY-MM-DD"` in the user's local `Calendar`) and `lastCompletedDayKey: String?` to `DailyRitual`; compute `isCompleted(on date: Date, calendar: Calendar)` dynamically and roll `streakDays` forward only on consecutive calendar days (resetting to `0` if yesterday was missed).
  2. Replace manual `settings.activeStreakDays += 1` with a deterministic function computing consecutive active days (or consecutive weeks hitting `targetWorkoutsPerWeek`) from `workouts` + `dailyRituals` timestamps, refreshed on `scenePhase == .active` and midnight rollover.
  3. Add unit tests in `CertainTests.swift` advancing an injected `currentDate` clock across midnight and across a missed 48-hour gap.

---

### Gap 6: No Apple Health (`HealthKit`) Sync for Live Daily Steps or Smart-Scale Weight
- **Locations:**
  - `../CertainApp/Certain/Views/CertainClientScreens.swift` (`ClientHomeView.targetTiles`, lines 290–316)
  - `../CertainApp/project.yml` (missing `com.apple.developer.healthkit` entitlement & `NSHealthShareUsageDescription`)
- **Current Problem:**
  - The **Home** screen Steps tile only shows the static target (`7,500` or `8,500`), never `actualStepsToday / stepsTarget`, and users with Withings / Garmin / Apple Watch must re-type morning scale weight manually.
- **Exact Remediation Steps:**
  1. Add `com.apple.developer.healthkit: true` to `Certain/Certain.entitlements` and `NSHealthShareUsageDescription` / `NSHealthUpdateUsageDescription` to `project.yml` + `PrivacyInfo.xcprivacy`.
  2. Create `HealthKitSyncService.swift` querying `HKQuantityType(.stepCount)` (`HKStatisticsQuery` `.cumulativeSum` for start-of-day → now) and latest `HKQuantityType(.bodyMass)` sample, plus optionally writing finished `Workout` sessions (`HKWorkout`) to close Apple Watch Move/Exercise rings.
  3. Render `6,420 / 8,500 steps` with a subtle progress bar on Home (gracefully falling back to target-only if the user declines HealthKit permission).

---

### Gap 7: Coach Weekly Programme Uses Manual `.json` Import & Exposes Coach Edit Controls in Client WebView
- **Locations:**
  - `certain.fit/src/client-app/nutrition/ProgrammePlan.tsx` (lines 25–145)
- **Current Problem:**
  - When `Programme` loads `/app/programme?native=1`, if no `.json` file was manually imported, `showExamples` defaults to `true` (showing example Push/Pull/Legs days) and allows the client themselves to open `SessionEditor` and edit `"Coach directive"` inside the WebView.
- **Exact Remediation Steps:**
  1. Pass `&mode=client&tier=\(workOSAuth.accountTier.rawValue)` to `/app/programme` from `ClientFoodWebView`.
  2. When `mode=client`, hide coach-authoring controls (`SessionEditor` / manual `.json` export) and auto-hydrate the week's workouts, meals, and daily directives directly from `/api/mobile/onboarding` (`customer_plans`).

---

### Gap 8: Everyday Workout & Body-Tracker UX Polish Gaps
- **8a. No "Edit Routine" Flow:**
  - **Location:** `../CertainApp/Certain/Views/StartWorkoutTabView.swift` (`RoutineCardView`, lines 425–445).
  - **Fix:** Add an **Edit Routine** action to `RoutineCardView`'s `⋯` menu opening `NewRoutineSheetView` in edit mode (updating routine title, folder, notes, exercise order, and target set counts).
- **8b. No Search Bar in Exercise Library / Picker:**
  - **Location:** `../CertainApp/Certain/Views/ExercisesTabView.swift` (`BodyPartGrid` & `ExerciseList`, lines 28–105).
  - **Fix:** Add `.searchable(text: $searchQuery, prompt: "Search 104 exercises")` across `ExercisesTabView` and the active-workout **Add / Replace Exercise** picker so lifters can type `"RDL"` or `"Lateral"` directly without drilling into body-part folders.
- **8c. Cannot Delete or Edit Mistyped Body Measurement Entries:**
  - **Location:** `../CertainApp/Certain/Views/MeasureTabView.swift` (`History` section, lines 75–90) & `WorkoutStore.swift`.
  - **Fix:** Add `deleteMeasurement(_ id: UUID)` on `WorkoutStore` and `.onDelete` swipe-to-delete on measurement history rows so a typo (e.g. `1780 lbs` instead of `178.0 lbs`) doesn't permanently flatten the Swift Charts scale.
- **8d. History Tab Routine-Cap Bypass & Background Mismatch:**
  - **Location:** `../CertainApp/Certain/Views/HistoryTabView.swift` (lines 44 & 58).
  - **Fix:** Pass `isPaid: workOSAuth.isPaid` to `store.saveWorkoutAsRoutine(workout, isPaid: workOSAuth.isPaid)` (showing the 3-routine limit alert when false) and replace `Color(.systemGroupedBackground)` on line 58 with `CertainScreenBackground()` + `.certainPanel(...)` cards so History matches the rest of the app's dark landscape aesthetic.

---

## 3. 🟡 P2 — Pre-Public App Store Launch & Retention Readiness

### Gap 9: Cut Over WorkOS from Staging to Production + Configure Vercel Secrets
- **Locations:** `../CertainApp/project.yml` (`WORKOS_CLIENT_ID`, line 31), WorkOS Dashboard, and Vercel Project Settings (`certain.fit`).
- **Checklist Before Public v1.0 App Store Release:**
  1. In WorkOS Dashboard, switch top-left environment from **Staging → Production**.
  2. Set Branding Display Name to **`Certain Health`** (`#FF6A12` accent, `#0A0A0A` dark canvas).
  3. Add Redirect URI **`https://www.certain.fit/auth/callback`** (set as Default).
  4. Configure **JWT Template** in Production:
     ```json
     {
       "metadata": {{ user.metadata }},
       "urn:certain:tier": {{ user.metadata.tier || 'free' }}
     }
     ```
  5. Connect your production **Apple Services ID** (under Team `G68HGYM4MD`) and **Google OAuth Client ID/Secret** in WorkOS Production Authentication so users see *"Sign in to Certain Health"* instead of staging credentials.
  6. Add `WORKOS_API_KEY` (`sk_live_...`, Sensitive) and `WORKOS_CLIENT_ID` (`client_01...`) in **Vercel → `certain.fit` → Settings → Environment Variables** and redeploy so `/api/account/delete` permanently deletes cloud WorkOS users too.
  7. Replace `WORKOS_CLIENT_ID` in `../CertainApp/project.yml`, bump `CURRENT_PROJECT_VERSION`, run `xcodegen generate`, and archive/upload to App Store Connect.

### Gap 10: Remote Push Notifications (`APNs`) for Coach Plan Updates & Evening Nudges
- **What's Missing:** Only local rest-timer notifications (`WorkoutRestNotificationManager`) exist today.
- **Fix:** Enable Push Notifications capability under `G68HGYM4MD`, register `deviceToken` against the user's CRM record, and send silent/alert APNs pushes when a coach confirms bloodwork, updates a Weekly Directive, or sends a Sunday check-in reminder.

### Gap 11: 2-Tap "Quick Add Calories & Protein" + Indian Household Portion Shortcuts in Nutrition
- **Location:** `certain.fit/src/client-app/Nutrition.tsx` & `FoodPicker.tsx`.
- **Fix:** Add a **Quick Add Macros** sheet (`Meal Slot + Calories + Protein + Optional Label`, e.g. *"Wedding dinner estimate — 850 kcal, 45g protein"*) alongside full food search/barcode scanning so dining out, travel, and home-cooked Indian meals never break logging streaks.

---

## 4. Verification Commands Reference (For Humans & AI Agents)

- **Regenerate Xcode Project after `project.yml` or file additions/deletions:**
  ```bash
  cd /Users/mayankvarma/Downloads/certain-crm/CertainApp && xcodegen generate --spec project.yml
  ```
- **Run all iOS Unit Tests (`71` tests across `CertainTests`, `AdaptiveThemeTests`, `TrainingProgrammeTests`):**
  ```bash
  cd /Users/mayankvarma/Downloads/certain-crm/CertainApp && \
    xcodebuild test -project Certain.xcodeproj -scheme Certain \
    -destination 'id=DDDBA0BD-F454-44C1-B5BE-C6A498D8F71D' -only-testing:CertainTests
  ```
- **Run Python Coach CRM + Mobile API Tests (`51` tests):**
  ```bash
  cd /Users/mayankvarma/Downloads/certain-crm && python3 -m unittest discover -s . -p "test_*.py"
  ```
- **Archive & Upload a New TestFlight Build (bump `CURRENT_PROJECT_VERSION` in `project.yml` first):**
  ```bash
  cd /Users/mayankvarma/Downloads/certain-crm/CertainApp && \
    xcodegen generate --spec project.yml && \
    xcodebuild archive -project Certain.xcodeproj -scheme Certain -configuration Release \
      -destination 'generic/platform=iOS' \
      -archivePath "$HOME/Library/Developer/Xcode/Archives/$(date +%Y-%m-%d)/Certain.xcarchive" \
      -allowProvisioningUpdates
  ```
