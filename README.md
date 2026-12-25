# Project 2027 — Offline Personal Life Planner

A faithful, offline-first personal productivity sanctuary recreated directly from the reference video. It runs with **zero external servers, zero CDNs, zero Google Fonts, zero cloud databases, and zero internet dependency**.

## What Is Included

1. **Main Dashboard**
   - `PROJECT 2027 · VISION` editable serif quote card (with pink highlighted phrase)
   - `2027 IN NUMBERS` live stat tiles (auto-computed Tasks done, Days tracked, Habits logged, Weeks left + editable Projects, Saved `$`, Books read, Focus hrs)
   - `TASKS THIS WEEK` rounded vertical bar chart + category completion percentages
   - `HABITS THIS WEEK` smooth gradient area sparkline + average line
   - `GOALS OF THE YEAR` mini progress grid across Life Balance areas
   - `ENERGY` 10-day rising bar chart + average & best day
   - `2027 Life Balance` centerpiece glossy pastel radial/polar wheel (`Health`, `Mind`, `Travel`, `Money`, `Life`) computed dynamically from real habits, tasks, and goals
   - `ALL HABITS · TODAY` right rail grouped by category with 7-day consistency dots & live checkboxes

2. **Today Daily Planner & Today's Habits**
   - Split view with `Today` date switcher (`‹ date ›`), completion counter, and overdue carry-over badge
   - `MORNING` (with dynamic `NOW` badge), `AFTERNOON`, and `EVENING` sections
   - Full task CRUD: add, edit, delete, complete, toggle priority flag, and **drag-and-drop** tasks between time categories
   - `TODAY'S HABITS` featuring the **Water** multi-pill glass counter (`4 / 8` → `8 / 8`), `Gym`, `Stretch`, `Read 10 pages`, `English`, `Film a reel`, and all custom habits

3. **Habits Overview Grid**
   - `Today` | `Week` | `Year` segmented toggle pill
   - 2×2 category grid: `Health`, `Mind`, `Money`, `Vitamins & supplements`
   - Interactive rounded pill bars to toggle historical daily completions live

4. **Energy Map & Annual Results**
   - Full-year pastel blush → lilac → dusty plum → berry **Energy Map heatmap matrix**
   - Click any day square to log energy (`1–5` / `20%–100%`) and add a reflection note
   - Smooth translucent multi-layer **Annual results** spline wave area chart (`Energy`, `Habits`, `Tasks`, `Balance`) with hover crosshair tooltip & toggleable series

5. **Unfinished Tasks Carry-Over Popup**
   - Accessible from the sidebar inbox badge, Dashboard pending badge, or Today view
   - Shows pending tasks from earlier days with quick pills: `Morning`, `Afternoon`, `Evening`, `Another day` (date picker), and `Let go` (with Undo)
   - Footer actions: `Move all to today` and `Later`

6. **Expanded Life Balance, Calendar & Vision/Goals Views**
   - Dedicated views for every sidebar icon, including a full monthly calendar with task pills and energy indicators

7. **Backup & Restoration**
   - Export all IndexedDB records to a timestamped `project-2027-backup-YYYY-MM-DD.json` file
   - Import previously exported JSON with **full schema validation** and preview summary before overwriting
   - Restore Demo Data or Clear All Data safely

---

## Architecture & Offline Guarantee

- **Stack**: Zero-dependency HTML5 + Modern CSS3 + ES Modules + Custom High-DPI SVG Charts
- **Storage**: **IndexedDB** (`project2027_offline_db`) with automatic `localStorage` fallback
- **Offline Caching**: Web App Manifest (`manifest.webmanifest`) + Service Worker (`sw.js`) pre-caching every local asset
- **Network Requests**: **Zero**. No CDN, no Google Fonts, no analytics, no Firebase/Supabase, no remote images.

### Important Note: Local Storage vs. Cross-Device Sync
This application is **100% local-first** and does **not** automatically sync data between your laptop and phone (because it intentionally avoids any cloud server or internet dependency). To move your data between devices, open **Data & Offline Settings → Export JSON Backup** on one device, copy the file over, and **Import & restore** on the other device.

---

## How to Run & Install on Every Device

### Windows (Instant Standalone App — No Node.js Needed)
1. Double-click `launchers\Start-App-Windows.bat`.
2. It starts a tiny local Python loopback server (`127.0.0.1`) and opens **Project 2027** in a clean standalone Edge/Chrome app window with zero internet required.
3. All data persists across restarts inside IndexedDB.

*(Or double-click `index.html` directly if Python is not installed — it runs offline via fallback storage too.)*

### macOS
1. Open Terminal in this folder and run `chmod +x launchers/Start-App-macOS.command`.
2. Double-click `launchers/Start-App-macOS.command`.

### Linux
1. Run `chmod +x launchers/start-app-linux.sh`.
2. Run `./launchers/start-app-linux.sh`.

### Native Desktop Installers (`.exe`, `.dmg`, `.AppImage`, `.deb`)
*When Node.js is installed on your machine:*
```bash
cd desktop
npm install
npm run dist:win     # Windows installer & portable .exe
npm run dist:mac     # macOS .dmg & .zip
npm run dist:linux   # Linux .AppImage & .deb
```
The Electron wrapper (`desktop/main.js`) actively blocks all external network requests at the session level.

### Android Phone & Tablet
- **PWA (Fastest)**: Serve the folder once over LAN/HTTPS (or host on your own local network), open in Chrome, tap **⋮ → Install app / Add to Home screen**. After install it works completely offline.
- **Native APK**: With Node.js & Android Studio installed, run Capacitor using the included `mobile/capacitor.config.json`:
  ```bash
  mkdir app-android && cd app-android
  npm init -y && npm install @capacitor/core @capacitor/cli @capacitor/android
  cp ../mobile/capacitor.config.json .
  npx cap add android && npx cap sync android && npx cap open android
  ```
  Then in Android Studio choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

### iPhone & iPad (iOS)
1. Open the hosted or local HTTPS URL of the app in **Safari**.
2. Tap the **Share** button (square with upward arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**. Launch **Project 2027** directly from your home screen — it caches all assets for full offline access.

---

## Project Structure

```
project-2027-planner/
├── index.html                  # App shell
├── manifest.webmanifest        # PWA manifest
├── sw.js                       # Complete offline service worker
├── css/
│   ├── tokens.css              # Exact pastel-pink palette, fonts, shadows
│   ├── layout.css              # Sidebar rail, bento grids, responsive layout
│   └── components.css          # Cards, water pills, heatmap, modals, calendar
├── js/
│   ├── app.js                  # Bootstrap, router, shortcuts, SW registration
│   ├── db.js                   # IndexedDB storage + fallback
│   ├── seed.js                 # Initial data matching reference video
│   ├── state.js                # Reactive store & dynamic analytics engine
│   ├── dates.js                # Local date utilities
│   ├── backup.js               # JSON export, validation & restore
│   ├── icons.js                # Locally bundled stroke SVG icons
│   ├── charts.js               # Custom SVG charts (Wheel, Bars, Sparkline, Wave)
│   └── views/
│       ├── dashboard.js        # Main dashboard view
│       ├── today.js            # Today planner + Today's Habits split view
│       ├── habits.js           # Habits 2x2 category grid (Today/Week/Year)
│       ├── energy.js           # Energy Map heatmap + Annual Results chart
│       ├── balance.js          # Expanded 2027 Life Balance view
│       ├── calendar.js         # Full monthly calendar view
│       ├── goals.js            # Vision & Annual Goals view
│       └── modals.js           # Carry-over popup, task/habit/goal/backup modals
├── icons/                      # Locally generated PNG & SVG app icons
├── launchers/                  # Zero-dependency Windows/macOS/Linux launchers
├── desktop/                    # Electron native desktop packaging config
└── mobile/                     # Capacitor Android/iOS config
```
