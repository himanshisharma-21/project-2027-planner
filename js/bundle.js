/* =========================================================
   PROJECT 2027 — CLASSIC STANDALONE BUNDLE (Generated)
   Works on BOTH file:/// (double-click!) and http(s):// PWA
   100% offline — zero external requests, zero build needed
   ========================================================= */
(function () {
'use strict';

/* ===== js/dates.js ===== */
/* =========================================================
   PROJECT 2027 — LOCAL DATE UTILITIES (Zero Dependencies)
   ========================================================= */

function pad2(n) {
  return String(n).padStart(2, '0');
}

function toISO(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function fromISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function todayISO() {
  return toISO(new Date());
}

function defaultStartISO() {
  return todayISO();
}

function addDays(iso, delta) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + delta);
  return toISO(d);
}

function startOfWeek(iso, weekStartsOn = 1) {
  const d = fromISO(iso);
  const day = d.getDay(); // 0 Sun..6 Sat
  const diff = (day - weekStartsOn + 7) % 7;
  d.setDate(d.getDate() - diff);
  return toISO(d);
}

function getWeekDates(iso, weekStartsOn = 1) {
  const start = startOfWeek(iso, weekStartsOn);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function formatShortDate(iso) {
  const d = fromISO(iso);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

function formatLongDate(iso) {
  const d = fromISO(iso);
  return `${WEEKDAYS_LONG[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

function relativeDayLabel(iso) {
  const t = todayISO();
  if (iso === t) return 'Today';
  if (iso === addDays(t, -1)) return 'Yesterday';
  if (iso === addDays(t, 1)) return 'Tomorrow';
  const d = fromISO(iso);
  const diffDays = Math.round((fromISO(t) - d) / 86400000);
  if (diffDays > 1 && diffDays < 7) return WEEKDAYS_LONG[d.getDay()];
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

function currentSlot() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function getYearDays(year) {
  const days = [];
  const d = new Date(year, 0, 1, 12, 0, 0);
  while (d.getFullYear() === year) {
    days.push(toISO(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function getMonthGrid(year, monthIndex, weekStartsOn = 1) {
  const first = new Date(year, monthIndex, 1, 12, 0, 0);
  const firstDow = first.getDay();
  const offset = (firstDow - weekStartsOn + 7) % 7;
  const cells = [];
  const startDate = new Date(year, monthIndex, 1 - offset, 12, 0, 0);
  for (let i = 0; i < 42; i++) {
    const cur = new Date(startDate);
    cur.setDate(startDate.getDate() + i);
    cells.push({
      iso: toISO(cur),
      day: cur.getDate(),
      inMonth: cur.getMonth() === monthIndex,
    });
  }
  // Drop trailing week if completely next month
  if (cells.slice(35).every(c => !c.inMonth)) {
    return cells.slice(0, 35);
  }
  return cells;
}

function getDayOfYear(iso) {
  const d = fromISO(iso);
  const start = new Date(d.getFullYear(), 0, 1, 12, 0, 0);
  return Math.floor((d - start) / 86400000) + 1;
}

function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}


/* ===== js/icons.js ===== */
/* =========================================================
   PROJECT 2027 — LOCALLY BUNDLED SVG ICON LIBRARY
   100% offline — zero external icon fonts or CDNs
   ========================================================= */

const PATHS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  checkSquare: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8.5 12.5l2.5 2.5 4.8-5.2"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  sparkles: '<path d="M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.5l-1.9-5.4L5 10.2l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
  pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  activity: '<path d="M22 12h-4l-3 7.5L9 4.5 6 12H2"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 9.5h18"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6.5c0 1.66 3.58 3 8 3s8-1.34 8-3V5.5M4 12v6.5c0 1.66 3.58 3 8 3s8-1.34 8-3V12"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 .92-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6L6 18M6 6l12 12"/>',
  chevronLeft: '<path d="M15 18l-6-6 6-6"/>',
  chevronRight: '<path d="M9 18l6-6-6-6"/>',
  flag: '<path d="M5 21V4m0 0h11l-2.2 4.5L16 13H5"/>',
  edit: '<path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
  droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="M22 8l-6 4 6 4V8z"/>',
  wallet: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M16 14.5h2"/>',
  piggy: '<path d="M12 3v18M17 7.5c0-1.66-2.24-3-5-3s-5 1.34-5 3 2.24 2.5 5 3 5 1.34 5 3-2.24 3-5 3-5-1.34-5-3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  pill: '<path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l10-10a4.95 4.95 0 0 1 7 7l-10 10z"/><path d="M8.5 8.5l7 7"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  wifiOff: '<path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0 1 19 12.55M5 12.55a10.94 10.94 0 0 1 5.17-2.39M10.71 5.05A16 16 0 0 1 22.58 9M1.42 9a15.91 15.91 0 0 1 4.7-2.88M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/>',
  refresh: '<path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"/>',
  repeat: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  palette: '<circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".8" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
};

function evilEyeSVG(size = 24) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="#1b4fc2"/>
    <circle cx="32" cy="32" r="20" fill="#fbfdff"/>
    <circle cx="32" cy="32" r="12.4" fill="#42b8f0"/>
    <circle cx="32" cy="32" r="6.6" fill="#0f142d"/>
    <circle cx="28" cy="27.5" r="2.7" fill="#ffffff"/>
    <circle cx="43" cy="20" r="3.6" fill="#ffffff" opacity="0.34"/>
  </svg>`;
}

function icon(name, cls = '') {
  const body = PATHS[name] || PATHS.sparkles;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${body}</svg>`;
}


/* ===== js/doodles.js ===== */
/* =========================================================
   LUMA — HAND-DRAWN THEME DOODLES & STICKER ACCENTS
   100% inline vector SVGs · Zero external files · Offline
   ========================================================= */

const DOODLE_SETS = {
  blush: {
    cornerTL: `
      <svg viewBox="0 0 120 80" fill="none" class="doodle-svg">
        <path d="M22 46c-8 0-14-6-14-13 0-6 4-11 10-12 2-7 8-12 16-12 8 0 14 5 16 12 6 1 10 6 10 12 0 7-6 13-14 13H22z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M28 32c1 1.5 3 1.5 4 0M38 32c1 1.5 3 1.5 4 0" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M78 16l2.2 5.2 5.2 2.2-5.2 2.2-2.2 5.2-2.2-5.2-5.2-2.2 5.2-2.2z" fill="currentColor" fill-opacity=".35"/>
        <path d="M96 34c-2-3.2-6-2.5-6 1.2 0 3.2 6 6.8 6 6.8s6-3.6 6-6.8c0-3.7-4-4.4-6-1.2z" fill="currentColor" fill-opacity=".28"/>
        <circle cx="64" cy="40" r="2.2" fill="currentColor" fill-opacity=".32"/>
      </svg>`,
    cornerBR: `
      <svg viewBox="0 0 130 90" fill="none" class="doodle-svg">
        <path d="M84 18a20 20 0 1 0 18 28 15 15 0 1 1-18-28z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M76 34c1 1.4 2.5 1.4 3.5 0" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M36 68c-8 0-14-5-14-12 0-5 4-10 9-11 2-7 8-11 15-11 7 0 13 4 15 11 5 1 9 6 9 11 0 7-6 12-14 12H36z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.5"/>
        <path d="M52 24l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" fill="currentColor" fill-opacity=".36"/>
        <circle cx="110" cy="64" r="2.6" fill="currentColor" fill-opacity=".28"/>
      </svg>`,
    cardAccent: `
      <svg viewBox="0 0 64 40" fill="none" class="doodle-mini">
        <path d="M18 30c-5 0-9-3.6-9-8s4-8 8.5-8c1.6-4.5 5.6-7.5 10.5-7.5 5.2 0 9.4 3.6 10.6 8.3 4.2.5 7.4 3.8 7.4 7.7 0 4.2-3.7 7.5-8.4 7.5H18z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.4"/>
        <path d="M52 7l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3z" fill="currentColor" fill-opacity=".5"/>
        <path d="M47 20c-1.4-2.2-4-1.8-4 .8 0 2.1 4 4.5 4 4.5s4-2.4 4-4.5c0-2.6-2.6-3-4-.8z" fill="currentColor" fill-opacity=".38"/>
      </svg>`,
  },
  matcha: {
    cornerTL: `
      <svg viewBox="0 0 120 80" fill="none" class="doodle-svg">
        <path d="M18 58c8-18 22-30 42-34-4 18-16 32-34 38" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M22 56c10-12 20-20 34-26" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="80" cy="24" r="3.4" fill="currentColor" fill-opacity=".28"/>
        <circle cx="92" cy="18" r="3.4" fill="currentColor" fill-opacity=".28"/>
        <circle cx="98" cy="30" r="3.4" fill="currentColor" fill-opacity=".28"/>
        <ellipse cx="87" cy="32" rx="6.5" ry="5" fill="currentColor" fill-opacity=".22"/>
      </svg>`,
    cornerBR: `
      <svg viewBox="0 0 130 90" fill="none" class="doodle-svg">
        <path d="M42 66c0-16 14-26 30-26s30 10 30 26H42z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.6"/>
        <path d="M48 44l-4-13 13 6M96 44l4-13-13 6" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M60 55c1.5 1.8 3.5 1.8 5 0M78 55c1.5 1.8 3.5 1.8 5 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M20 30h18v12a9 9 0 0 1-18 0V30z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.4"/>
        <path d="M38 33h3a4 4 0 0 1 0 8h-3M25 24c0-3 2-3 2-6M32 24c0-3 2-3 2-6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      </svg>`,
    cardAccent: `
      <svg viewBox="0 0 64 40" fill="none" class="doodle-mini">
        <circle cx="22" cy="14" r="2.6" fill="currentColor" fill-opacity=".42"/>
        <circle cx="30" cy="10" r="2.6" fill="currentColor" fill-opacity=".42"/>
        <circle cx="38" cy="14" r="2.6" fill="currentColor" fill-opacity=".42"/>
        <ellipse cx="30" cy="24" rx="7" ry="5.5" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="1.3"/>
        <path d="M48 26c4-9 10-14 13-16-2 9-6 15-13 16z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.2"/>
      </svg>`,
  },
  lavender: {
    cornerTL: `
      <svg viewBox="0 0 120 80" fill="none" class="doodle-svg">
        <line x1="28" y1="0" x2="28" y2="28" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3"/>
        <path d="M28 24l3 7.5 8 .8-6.2 5.4 1.9 7.8-6.7-4.2-6.7 4.2 1.9-7.8-6.2-5.4 8-.8z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/>
        <line x1="72" y1="0" x2="72" y2="18" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2 3"/>
        <path d="M72 16l2 5 5.4.5-4 3.6 1.2 5.2-4.6-2.8-4.6 2.8 1.2-5.2-4-3.6 5.4-.5z" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="1.2"/>
        <circle cx="96" cy="26" r="2.2" fill="currentColor" fill-opacity=".4"/>
      </svg>`,
    cornerBR: `
      <svg viewBox="0 0 130 90" fill="none" class="doodle-svg">
        <path d="M44 68c-9 0-16-6-16-14 0-6 4-11 10-12 3-8 10-13 18-13 9 0 16 5 18 13 6 1 10 6 10 12 0 8-7 14-16 14H44z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.6"/>
        <path d="M50 52c1.2 1.6 3.2 1.6 4.4 0M62 52c1.2 1.6 3.2 1.6 4.4 0M56 57c1.4 1 3.4 1 4.8 0" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M98 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" fill-opacity=".38"/>
        <circle cx="24" cy="30" r="2.2" fill="currentColor" fill-opacity=".35"/>
      </svg>`,
    cardAccent: `
      <svg viewBox="0 0 64 40" fill="none" class="doodle-mini">
        <path d="M22 8l2.2 5.4 5.8.6-4.4 3.8 1.4 5.6-5-3-5 3 1.4-5.6-4.4-3.8 5.8-.6z" fill="currentColor" fill-opacity=".28" stroke="currentColor" stroke-width="1.2"/>
        <path d="M46 28c-4 0-7-2.8-7-6.2s3-6 6.6-6c1.2-3.4 4.2-5.6 7.8-5.6 4 0 7.2 2.8 8 6.4 3.2.4 5.6 2.9 5.6 5.8 0 3.2-2.8 5.6-6.2 5.6H46z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="1.2"/>
      </svg>`,
  },
  peach: {
    cornerTL: `
      <svg viewBox="0 0 120 80" fill="none" class="doodle-svg">
        <path d="M32 24c-10 0-16 8-13 18 3 10 10 18 15 18s12-8 15-18c3-10-3-18-17-18z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.5"/>
        <path d="M26 24c2-6 6-8 8-8 2 0 6 2 8 8M22 25c3-2 7-2 10 0 3-2 7-2 10 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="29" cy="36" r="1.2" fill="currentColor"/><circle cx="38" cy="36" r="1.2" fill="currentColor"/><circle cx="33.5" cy="45" r="1.2" fill="currentColor"/>
        <g transform="translate(76,28)">
          <circle cx="0" cy="-8" r="4" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="8" cy="0" r="4" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="0" cy="8" r="4" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="-8" cy="0" r="4" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="3.6" fill="currentColor" fill-opacity=".4"/>
        </g>
      </svg>`,
    cornerBR: `
      <svg viewBox="0 0 130 90" fill="none" class="doodle-svg">
        <g transform="translate(88,52)">
          <circle cx="0" cy="-11" r="6" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.3"/>
          <circle cx="11" cy="-2" r="6" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.3"/>
          <circle cx="6" cy="10" r="6" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.3"/>
          <circle cx="-6" cy="10" r="6" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.3"/>
          <circle cx="-11" cy="-2" r="6" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.3"/>
          <circle cx="0" cy="1" r="5" fill="currentColor" fill-opacity=".38"/>
        </g>
        <path d="M36 28l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" fill-opacity=".35"/>
      </svg>`,
    cardAccent: `
      <svg viewBox="0 0 64 40" fill="none" class="doodle-mini">
        <path d="M22 14c-6 0-10 5-8 11 2 6 6 10 9 10s7-4 9-10c2-6-2-11-10-11z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.3"/>
        <path d="M18 14c2-4 5-5 7-3M24 14c1-4 4-5 6-3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="20" cy="21" r="1" fill="currentColor"/><circle cx="26" cy="21" r="1" fill="currentColor"/><circle cx="23" cy="27" r="1" fill="currentColor"/>
        <g transform="translate(48,22)">
          <circle cx="0" cy="-6" r="3" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="6" cy="0" r="3" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="0" cy="6" r="3" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="-6" cy="0" r="3" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.1"/>
          <circle cx="0" cy="0" r="2.8" fill="currentColor" fill-opacity=".46"/>
        </g>
      </svg>`,
  },
  midnight: {
    cornerTL: `
      <svg viewBox="0 0 120 80" fill="none" class="doodle-svg">
        <path d="M36 14a18 18 0 1 0 16 25 13 13 0 1 1-16-25z" fill="currentColor" fill-opacity=".26" stroke="currentColor" stroke-width="1.5"/>
        <path d="M74 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" fill-opacity=".5"/>
        <circle cx="96" cy="36" r="2.2" fill="currentColor" fill-opacity=".46"/>
        <circle cx="60" cy="48" r="1.6" fill="currentColor" fill-opacity=".4"/>
      </svg>`,
    cornerBR: `
      <svg viewBox="0 0 130 90" fill="none" class="doodle-svg">
        <path d="M40 66c0-15 13-24 28-24s28 9 28 24H40z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6"/>
        <path d="M46 46l-4-12 12 6M90 46l4-12-12 6" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M57 56c1.5 1.5 3.5 1.5 5 0M74 56c1.5 1.5 3.5 1.5 5 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M104 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="currentColor" fill-opacity=".52"/>
        <circle cx="24" cy="32" r="2" fill="currentColor" fill-opacity=".42"/>
      </svg>`,
    cardAccent: `
      <svg viewBox="0 0 64 40" fill="none" class="doodle-mini">
        <path d="M22 9a10 10 0 1 0 10 13 8 8 0 1 1-10-13z" fill="currentColor" fill-opacity=".34" stroke="currentColor" stroke-width="1.3"/>
        <path d="M44 10l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z" fill="currentColor" fill-opacity=".6"/>
        <circle cx="54" cy="26" r="1.8" fill="currentColor" fill-opacity=".5"/>
      </svg>`,
  },
  minimal: {
    cornerTL: '',
    cornerBR: '',
    cardAccent: '',
  },
};

function getDoodleSet(themeId) {
  return DOODLE_SETS[themeId] || DOODLE_SETS.blush;
}

function renderThemeDoodleLayer(themeId) {
  const layer = document.getElementById('doodle-layer');
  if (!layer) return;
  const set = getDoodleSet(themeId);
  if (!set.cornerTL && !set.cornerBR) {
    layer.innerHTML = '';
    return;
  }
  layer.innerHTML = `
    <div class="doodle-corner doodle-tl">${set.cornerTL}</div>
    <div class="doodle-corner doodle-br">${set.cornerBR}</div>
  `;
}

function cardDoodleHTML(themeId) {
  const set = getDoodleSet(themeId);
  return set.cardAccent ? `<span class="card-doodle" aria-hidden="true">${set.cardAccent}</span>` : '';
}


/* ===== js/db.js ===== */
/* =========================================================
   PROJECT 2027 — INDEXEDDB LOCAL DATABASE LAYER
   Primary durable storage with automatic localStorage fallback
   100% offline, zero external backend or cloud dependencies
   ========================================================= */

const DB_NAME = 'luma_2027_offline_db';
const DB_VERSION = 1;
const STORE_KV = 'kv';
const STORE_TASKS = 'tasks';
const STORE_HABITS = 'habits';
const STORE_HABIT_LOGS = 'habitLogs';
const STORE_ENERGY_LOGS = 'energyLogs';
const STORE_GOALS = 'goals';

const ALL_STORES = [
  STORE_KV,
  STORE_TASKS,
  STORE_HABITS,
  STORE_HABIT_LOGS,
  STORE_ENERGY_LOGS,
  STORE_GOALS,
];

let dbPromise = null;
let fallbackMode = false;
const LS_PREFIX = 'luma2027_fb_';

function openDB() {
  if (fallbackMode) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    if (!('indexedDB' in window)) {
      fallbackMode = true;
      resolve(null);
      return;
    }
    try {
      let settled = false;
      const done = (val, isFallback = false) => {
        if (settled) return;
        settled = true;
        if (isFallback) fallbackMode = true;
        resolve(val);
      };
      const timer = setTimeout(() => done(null, true), 900);
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_KV)) db.createObjectStore(STORE_KV, { keyPath: 'key' });
        if (!db.objectStoreNames.contains(STORE_TASKS)) db.createObjectStore(STORE_TASKS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORE_HABITS)) db.createObjectStore(STORE_HABITS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORE_HABIT_LOGS)) db.createObjectStore(STORE_HABIT_LOGS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STORE_ENERGY_LOGS)) db.createObjectStore(STORE_ENERGY_LOGS, { keyPath: 'date' });
        if (!db.objectStoreNames.contains(STORE_GOALS)) db.createObjectStore(STORE_GOALS, { keyPath: 'id' });
      };
      req.onsuccess = () => { clearTimeout(timer); done(req.result, false); };
      req.onerror = () => { clearTimeout(timer); done(null, true); };
      req.onblocked = () => { clearTimeout(timer); done(null, true); };
    } catch {
      fallbackMode = true;
      resolve(null);
    }
  });
  return dbPromise;
}

function lsRead(store, defaultVal = []) {
  try {
    const raw = localStorage.getItem(LS_PREFIX + store);
    return raw ? JSON.parse(raw) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function lsWrite(store, val) {
  try {
    localStorage.setItem(LS_PREFIX + store, JSON.stringify(val));
  } catch {
    /* ignore storage quota errors gracefully */
  }
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

const db = {
  isFallback() {
    return fallbackMode;
  },

  async init() {
    await openDB();
    return this;
  },

  async getAll(storeName) {
    const conn = await openDB();
    if (!conn) return lsRead(storeName, []);
    return new Promise((resolve, reject) => {
      const tx = conn.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  },

  async put(storeName, record) {
    const conn = await openDB();
    if (!conn) {
      const keyName = storeName === STORE_KV ? 'key' : storeName === STORE_ENERGY_LOGS ? 'date' : 'id';
      const list = lsRead(storeName, []);
      const idx = list.findIndex(item => item[keyName] === record[keyName]);
      if (idx >= 0) list[idx] = record;
      else list.push(record);
      lsWrite(storeName, list);
      return record;
    }
    const tx = conn.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(record);
    await txDone(tx);
    return record;
  },

  async remove(storeName, key) {
    const conn = await openDB();
    if (!conn) {
      const keyName = storeName === STORE_KV ? 'key' : storeName === STORE_ENERGY_LOGS ? 'date' : 'id';
      const list = lsRead(storeName, []).filter(item => item[keyName] !== key);
      lsWrite(storeName, list);
      return;
    }
    const tx = conn.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    await txDone(tx);
  },

  async replaceStore(storeName, records) {
    const conn = await openDB();
    if (!conn) {
      lsWrite(storeName, records);
      return;
    }
    const tx = conn.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    for (const rec of records) {
      store.put(rec);
    }
    await txDone(tx);
  },

  async getKV(key, fallback = null) {
    const all = await this.getAll(STORE_KV);
    const hit = all.find(x => x.key === key);
    return hit ? hit.value : fallback;
  },

  async setKV(key, value) {
    return this.put(STORE_KV, { key, value });
  },

  async exportAll() {
    const snapshot = {};
    for (const s of ALL_STORES) {
      snapshot[s] = await this.getAll(s);
    }
    return snapshot;
  },

  async importAll(snapshot) {
    for (const s of ALL_STORES) {
      if (Array.isArray(snapshot[s])) {
        await this.replaceStore(s, snapshot[s]);
      }
    }
  },

  async clearAll() {
    for (const s of ALL_STORES) {
      await this.replaceStore(s, []);
    }
  },

  STORES: {
    KV: STORE_KV,
    TASKS: STORE_TASKS,
    HABITS: STORE_HABITS,
    HABIT_LOGS: STORE_HABIT_LOGS,
    ENERGY_LOGS: STORE_ENERGY_LOGS,
    GOALS: STORE_GOALS,
  },
};


/* ===== js/seed.js ===== */
/* =========================================================
   LUMA — FRESH 2027 BLANK START (Default for all new users)
   Optional sample preview available ONLY inside Settings
   ========================================================= */

const STARTER_HABIT_TEMPLATES = [
  { name: 'Water', category: 'Health', area: 'health', target: 8, unit: 'glasses', icon: 'droplet' },
  { name: 'Gym', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'dumbbell' },
  { name: 'Stretch', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'sparkles' },
  { name: 'Read 10 pages', category: 'Mind', area: 'mind', target: 1, unit: 'done', icon: 'book' },
  { name: 'English', category: 'Mind', area: 'mind', target: 1, unit: 'practice', icon: 'message' },
  { name: 'Film a reel', category: 'Mind', area: 'life', target: 1, unit: 'reel', icon: 'video' },
];

function createBlankData() {
  const curYear = new Date().getFullYear();
  return {
    kv: [
      {
        key: 'vision',
        value: {
          label: `LUMA · ${curYear}`,
          subtitle: 'Click to edit your vision',
          prefix: 'My energy is precious, and ',
          highlight: 'I choose where it goes.',
          suffix: '',
        },
      },
      {
        key: 'settings',
        value: {
          year: curYear,
          weekStartsOn: 1,
          theme: 'blush',
          mode: 'light',
          wallpaper: 'blush-clouds',
          wallpaperOpacity: 96,
          autoOpenCarryOver: false,
          showCompletedTasks: true,
        },
      },
      {
        key: 'metrics',
        value: {
          savedAmount: 0,
          savedGoal: 0,
          booksRead: 0,
          booksGoal: 0,
          projectsCount: 0,
          focusHours: 0,
        },
      },
      { key: 'schemaVersion', value: 3 },
    ],
    tasks: [],
    habits: [],
    habitLogs: [],
    energyLogs: [],
    goals: [],
  };
}

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Optional preview dataset — ONLY loaded if the user explicitly clicks "Load sample preview"
function createDemoData() {
  const start = defaultStartISO();
  const weekDates = getWeekDates(start, 1);

  const habits = [
    { id: 'hab_water', name: 'Water', category: 'Health', area: 'health', target: 8, unit: 'glasses', icon: 'droplet', order: 1, createdAt: '2027-01-01' },
    { id: 'hab_gym', name: 'Gym', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'dumbbell', order: 2, createdAt: '2027-01-01' },
    { id: 'hab_stretch', name: 'Stretch', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'sparkles', order: 3, createdAt: '2027-01-01' },
    { id: 'hab_read', name: 'Read 10 pages', category: 'Mind', area: 'mind', target: 1, unit: 'done', icon: 'book', order: 4, createdAt: '2027-01-01' },
    { id: 'hab_english', name: 'English', category: 'Mind', area: 'mind', target: 1, unit: 'practice', icon: 'message', order: 5, createdAt: '2027-01-01' },
    { id: 'hab_reel', name: 'Film a reel', category: 'Mind', area: 'life', target: 1, unit: 'reel', icon: 'video', order: 6, createdAt: '2027-01-01' },
    { id: 'hab_spend', name: 'Track daily spending', category: 'Money', area: 'money', target: 1, unit: 'logged', icon: 'wallet', order: 7, createdAt: '2027-01-01' },
    { id: 'hab_nospend', name: 'No-spend day', category: 'Money', area: 'money', target: 1, unit: 'day', icon: 'piggy', order: 8, createdAt: '2027-01-01' },
    { id: 'hab_vitd', name: 'Vitamin D', category: 'Vitamins & supplements', area: 'health', target: 1, unit: 'dose', icon: 'sun', order: 9, createdAt: '2027-01-01' },
    { id: 'hab_mag', name: 'Magnesium', category: 'Vitamins & supplements', area: 'health', target: 1, unit: 'dose', icon: 'moon', order: 10, createdAt: '2027-01-01' },
  ];

  const tasks = [
    { id: 'tsk_d1', title: 'Film one reel', date: start, slot: 'morning', timeLabel: '10 AM', category: 'CONTENT', area: 'life', priority: 'high', completed: false, createdAt: start },
    { id: 'tsk_d2', title: 'Answer the two enquiries', date: start, slot: 'afternoon', timeLabel: '3 PM', category: 'WORK', area: 'money', priority: 'normal', completed: false, createdAt: start },
    { id: 'tsk_d3', title: 'Yoga, 20 minutes', date: start, slot: 'evening', timeLabel: '7:30 PM', category: 'HEALTH', area: 'health', priority: 'normal', completed: false, createdAt: start },
    { id: 'tsk_d4', title: 'Plan tomorrow', date: start, slot: 'evening', timeLabel: '9:30 PM', category: 'LIFE', area: 'mind', priority: 'normal', completed: false, createdAt: start },
    { id: 'tsk_d5', title: 'Morning hydration & vitamins', date: start, slot: 'morning', timeLabel: '8 AM', category: 'HEALTH', area: 'health', priority: 'normal', completed: true, completedAt: start, createdAt: start },
  ];

  const goals = [
    { id: 'g_health', label: 'Health', title: 'Consistent movement & hydration', area: 'health', current: 7, target: 10, unit: 'pts', notes: 'Gentle consistency all year.' },
    { id: 'g_mind', label: 'Mind', title: 'Read 24 books in 2027', area: 'mind', current: 4, target: 24, unit: 'books', notes: '10 quiet pages before bed.' },
    { id: 'g_travel', label: 'Travel', title: 'Two calm weekend escapes', area: 'travel', current: 1, target: 2, unit: 'trips', notes: 'Unplug and explore.' },
    { id: 'g_money', label: 'Money', title: 'Build emergency savings', area: 'money', current: 3200, target: 10000, unit: '$', notes: 'Monthly calm savings habit.' },
    { id: 'g_life', label: 'Life', title: 'Weekly creative moments', area: 'life', current: 8, target: 52, unit: 'reels', notes: 'Create gently every week.' },
  ];

  const habitLogs = [
    { id: `hab_water__${start}`, habitId: 'hab_water', date: start, value: 4 },
    { id: `hab_vitd__${start}`, habitId: 'hab_vitd', date: start, value: 1 },
  ];

  const energyLogs = [];
  for (let i = 0; i < 6; i++) {
    const iso = addDays(weekDates[i], 0);
    const lvl = Math.max(2, Math.min(5, Math.round(2.5 + seeded(i + 5) * 2.5)));
    energyLogs.push({ date: iso, level: lvl, note: 'Sample check-in' });
  }

  return {
    kv: [
      {
        key: 'vision',
        value: {
          label: 'LUMA · 2027',
          subtitle: 'Sample preview mode',
          prefix: 'My energy is precious, and ',
          highlight: 'I choose where it goes.',
          suffix: '',
        },
      },
      {
        key: 'settings',
        value: {
          year: 2027,
          weekStartsOn: 1,
          theme: 'blush',
          mode: 'light',
          wallpaper: 'blush-clouds',
          wallpaperOpacity: 88,
          autoOpenCarryOver: false,
          showCompletedTasks: true,
        },
      },
      {
        key: 'metrics',
        value: {
          savedAmount: 3200,
          savedGoal: 10000,
          booksRead: 4,
          booksGoal: 24,
          projectsCount: 3,
          focusHours: 42,
        },
      },
      { key: 'schemaVersion', value: 3 },
    ],
    tasks,
    habits,
    habitLogs,
    energyLogs,
    goals,
  };
}


/* ===== js/state.js ===== */
/* =========================================================
   LUMA — REACTIVE STATE, THEMES & DYNAMIC 2027 ANALYTICS
   Fresh blank start · Zero hardcoded display statistics
   ========================================================= */




const LIFE_AREAS = [
  { id: 'health', name: 'Health', colorA: '#f3b5cc', colorB: '#d95285', color: '#d95285' },
  { id: 'mind', name: 'Mind', colorA: '#fbf0b5', colorB: '#e5c352', color: '#d6ae2e' },
  { id: 'travel', name: 'Travel', colorA: '#a4d1f5', colorB: '#3e8cde', color: '#3e8cde' },
  { id: 'money', name: 'Money', colorA: '#98e0e2', colorB: '#2fa6b7', color: '#2fa6b7' },
  { id: 'life', name: 'Life', colorA: '#d2ecb4', colorB: '#68ba83', color: '#55a973' },
];

const HABIT_CATEGORIES = ['Health', 'Mind', 'Money', 'Vitamins & supplements'];

const THEMES = [
  { id: 'blush', name: 'Blush Clouds', wallpaper: 'blush-clouds.jpg', swatch: '#d4316f', desc: 'Sleepy moon & pink clouds', recommendedMode: 'light' },
  { id: 'matcha', name: 'Matcha Cat', wallpaper: 'matcha-cat.jpg', swatch: '#4c8c64', desc: 'Cozy cat, tea & sage', recommendedMode: 'light' },
  { id: 'lavender', name: 'Lavender Sky', wallpaper: 'lavender-sky.jpg', swatch: '#7a5bc7', desc: 'Sleepy cloud & gold stars', recommendedMode: 'light' },
  { id: 'peach', name: 'Peach Picnic', wallpaper: 'peach-picnic.jpg', swatch: '#d86744', desc: 'Strawberries & warm cream', recommendedMode: 'light' },
  { id: 'midnight', name: 'Midnight Kitty', wallpaper: 'midnight-kitty.jpg', swatch: '#eb78aa', desc: 'Starry dark night cat', recommendedMode: 'dark' },
  { id: 'minimal', name: 'Pure Minimal', wallpaper: '', swatch: '#6a6274', desc: 'Clean solid canvas', recommendedMode: 'light' },
];

class Store {
  constructor() {
    const now = new Date();
    this.route = 'dashboard';
    this.selectedDate = todayISO();
    this.habitsRange = 'week';
    this.energyYear = now.getFullYear();
    this.calendarYear = now.getFullYear();
    this.calendarMonth = now.getMonth();
    this.waveSeries = { energy: true, habits: true, tasks: true, balance: true };

    this.vision = {
      label: `LUMA · ${now.getFullYear()}`,
      subtitle: 'Click to edit your vision',
      prefix: 'My energy is precious, and ',
      highlight: 'I choose where it goes.',
      suffix: '',
    };
    this.settings = {
      year: now.getFullYear(),
      weekStartsOn: 1,
      theme: 'blush',
      mode: 'light',
      wallpaper: 'blush-clouds',
      wallpaperOpacity: 96,
      autoOpenCarryOver: false,
      showCompletedTasks: true,
    };
    this.metrics = {
      savedAmount: 0,
      savedGoal: 0,
      booksRead: 0,
      booksGoal: 0,
      projectsCount: 0,
      focusHours: 0,
    };

    this.tasks = [];
    this.habits = [];
    this.habitLogs = [];
    this.energyLogs = [];
    this.goals = [];

    this._habitLogMap = new Map();
    this._energyMap = new Map();
    this._listeners = new Set();
    this._ready = false;
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  emit(reason = 'update') {
    this._rebuildIndexes();
    for (const fn of this._listeners) fn(reason);
  }

  _rebuildIndexes() {
    this._habitLogMap.clear();
    for (const log of this.habitLogs) {
      this._habitLogMap.set(`${log.habitId}__${log.date}`, log);
    }
    this._energyMap.clear();
    for (const log of this.energyLogs) {
      this._energyMap.set(log.date, log);
    }
  }

  async init() {
    await db.init();
    const version = await db.getKV('schemaVersion', 0);
    if (version < 3) {
      await db.importAll(createBlankData());
    }
    await this.reloadFromDB();
    this._ready = true;
    this.applyTheme();
    this.emit('init');
  }

  async reloadFromDB() {
    const [vision, settings, metrics, tasks, habits, habitLogs, energyLogs, goals] = await Promise.all([
      db.getKV('vision', this.vision),
      db.getKV('settings', this.settings),
      db.getKV('metrics', this.metrics),
      db.getAll(db.STORES.TASKS),
      db.getAll(db.STORES.HABITS),
      db.getAll(db.STORES.HABIT_LOGS),
      db.getAll(db.STORES.ENERGY_LOGS),
      db.getAll(db.STORES.GOALS),
    ]);
    this.vision = vision || this.vision;
    this.settings = { ...this.settings, ...(settings || {}) };
    this.metrics = { ...this.metrics, ...(metrics || {}) };
    this.tasks = tasks || [];
    this.habits = (habits || []).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    this.habitLogs = habitLogs || [];
    this.energyLogs = energyLogs || [];
    this.goals = goals || [];
    this.energyYear = this.settings.year || 2027;
    this._rebuildIndexes();
    this.applyTheme();
  }

  applyTheme() {
    const root = document.documentElement;
    const themeId = this.settings.theme || 'blush';
    const mode = this.settings.mode || 'light';
    root.dataset.theme = themeId;
    root.dataset.mode = mode;

    const themeDef = THEMES.find(t => t.id === themeId) || THEMES[0];
    const wpFile = this.settings.wallpaper === 'none'
      ? ''
      : this.settings.wallpaper
        ? `${this.settings.wallpaper}.jpg`
        : themeDef.wallpaper;

    const op = Math.max(0, Math.min(100, Number(this.settings.wallpaperOpacity ?? 96))) / 100;
    const wpLayer = document.getElementById('wallpaper-layer');
    if (!wpFile || themeId === 'minimal') {
      root.style.setProperty('--wallpaper-opacity', '0');
      if (wpLayer) wpLayer.style.backgroundImage = 'none';
    } else {
      root.style.setProperty('--wallpaper-opacity', String(op));
      if (wpLayer) wpLayer.style.backgroundImage = `url('./wallpapers/${wpFile}')`;
    }

    renderThemeDoodleLayer(themeId);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', mode === 'dark' ? '#191625' : '#f7e6ee');
    }
  }

  async toggleMode() {
    const nextMode = this.settings.mode === 'dark' ? 'light' : 'dark';
    const patch = { mode: nextMode };
    // Smoothly pair dark mode with Midnight Kitty if coming from a bright light wallpaper
    if (nextMode === 'dark' && this.settings.theme === 'blush' && this.settings.wallpaper === 'blush-clouds') {
      patch.theme = 'midnight';
      patch.wallpaper = 'midnight-kitty';
    } else if (nextMode === 'light' && this.settings.theme === 'midnight') {
      patch.theme = 'blush';
      patch.wallpaper = 'blush-clouds';
    }
    await this.updateSettings(patch);
  }

  async selectTheme(themeId) {
    const found = THEMES.find(t => t.id === themeId);
    if (!found) return;
    await this.updateSettings({
      theme: found.id,
      wallpaper: found.wallpaper ? found.wallpaper.replace(/\.jpg$/, '') : 'none',
      mode: found.id === 'midnight' ? 'dark' : this.settings.mode === 'dark' && found.id === 'minimal' ? 'dark' : found.recommendedMode,
    });
  }

  // -------- Navigation --------
  setRoute(route) {
    this.route = route;
    this.emit('route');
  }

  setSelectedDate(iso) {
    this.selectedDate = iso;
    this.emit('date');
  }

  // -------- Vision, Settings & Metrics --------
  async updateVision(patch) {
    this.vision = { ...this.vision, ...patch };
    await db.setKV('vision', this.vision);
    this.emit('vision');
  }

  async updateSettings(patch) {
    this.settings = { ...this.settings, ...patch };
    await db.setKV('settings', this.settings);
    this.applyTheme();
    this.emit('settings');
  }

  async updateMetrics(patch) {
    this.metrics = { ...this.metrics, ...patch };
    await db.setKV('metrics', this.metrics);
    this.emit('metrics');
  }

  // -------- Tasks CRUD --------
  async addTask(data) {
    const task = {
      id: uid('tsk'),
      title: (data.title || 'New task').trim(),
      date: data.date || this.selectedDate || defaultStartISO(),
      slot: data.slot || 'morning',
      timeLabel: (data.timeLabel || '').trim(),
      category: (data.category || 'LIFE').trim().toUpperCase(),
      area: data.area || 'life',
      priority: data.priority || 'normal',
      completed: Boolean(data.completed),
      completedAt: data.completed ? todayISO() : undefined,
      createdAt: todayISO(),
      notes: data.notes || '',
    };
    this.tasks.push(task);
    await db.put(db.STORES.TASKS, task);
    this.emit('tasks');
    return task;
  }

  async updateTask(id, patch) {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx < 0) return null;
    const prev = this.tasks[idx];
    const next = { ...prev, ...patch };
    if (patch.completed !== undefined) {
      next.completedAt = patch.completed ? todayISO() : undefined;
    }
    this.tasks[idx] = next;
    await db.put(db.STORES.TASKS, next);
    this.emit('tasks');
    return next;
  }

  async toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return null;
    return this.updateTask(id, { completed: !task.completed });
  }

  async deleteTask(id) {
    const removed = this.tasks.find(t => t.id === id);
    this.tasks = this.tasks.filter(t => t.id !== id);
    await db.remove(db.STORES.TASKS, id);
    this.emit('tasks');
    return removed;
  }

  async restoreTask(task) {
    if (!task) return;
    this.tasks.push(task);
    await db.put(db.STORES.TASKS, task);
    this.emit('tasks');
  }

  async moveTask(id, targetDate, targetSlot) {
    return this.updateTask(id, { date: targetDate, slot: targetSlot });
  }

  async moveAllOverdueToToday() {
    const t = defaultStartISO();
    const overdue = this.getOverdueTasks();
    for (const task of overdue) {
      const idx = this.tasks.findIndex(x => x.id === task.id);
      if (idx >= 0) {
        this.tasks[idx] = { ...this.tasks[idx], date: t };
        await db.put(db.STORES.TASKS, this.tasks[idx]);
      }
    }
    this.emit('tasks');
    return overdue.length;
  }

  // -------- Habits CRUD & Logs --------
  async addHabit(data) {
    const habit = {
      id: uid('hab'),
      name: (data.name || 'New habit').trim(),
      category: data.category || 'Health',
      area: data.area || 'health',
      target: Math.max(1, Number(data.target) || 1),
      unit: (data.unit || 'done').trim(),
      icon: data.icon || 'sparkles',
      order: this.habits.length + 1,
      createdAt: todayISO(),
    };
    this.habits.push(habit);
    await db.put(db.STORES.HABITS, habit);
    this.emit('habits');
    return habit;
  }

  async updateHabit(id, patch) {
    const idx = this.habits.findIndex(h => h.id === id);
    if (idx < 0) return null;
    this.habits[idx] = { ...this.habits[idx], ...patch };
    if (patch.target !== undefined) this.habits[idx].target = Math.max(1, Number(patch.target) || 1);
    await db.put(db.STORES.HABITS, this.habits[idx]);
    this.emit('habits');
    return this.habits[idx];
  }

  async deleteHabit(id) {
    this.habits = this.habits.filter(h => h.id !== id);
    this.habitLogs = this.habitLogs.filter(l => l.habitId !== id);
    await db.remove(db.STORES.HABITS, id);
    await db.replaceStore(db.STORES.HABIT_LOGS, this.habitLogs);
    this.emit('habits');
  }

  getHabitValue(habitId, date) {
    const log = this._habitLogMap.get(`${habitId}__${date}`);
    return log ? log.value : 0;
  }

  isHabitDone(habit, date) {
    return this.getHabitValue(habit.id, date) >= (habit.target || 1);
  }

  async setHabitValue(habitId, date, value) {
    const id = `${habitId}__${date}`;
    const v = Math.max(0, Number(value) || 0);
    if (v === 0) {
      this.habitLogs = this.habitLogs.filter(l => l.id !== id);
      await db.remove(db.STORES.HABIT_LOGS, id);
    } else {
      const rec = { id, habitId, date, value: v };
      const idx = this.habitLogs.findIndex(l => l.id === id);
      if (idx >= 0) this.habitLogs[idx] = rec;
      else this.habitLogs.push(rec);
      await db.put(db.STORES.HABIT_LOGS, rec);
    }
    this.emit('habitLogs');
  }

  async toggleHabit(habitId, date) {
    const habit = this.habits.find(h => h.id === habitId);
    if (!habit) return;
    const cur = this.getHabitValue(habitId, date);
    const target = habit.target || 1;
    await this.setHabitValue(habitId, date, cur >= target ? 0 : target);
  }

  // -------- Energy Logs --------
  getEnergy(date) {
    return this._energyMap.get(date) || null;
  }

  async setEnergy(date, level, note = '') {
    if (!level || level <= 0) {
      this.energyLogs = this.energyLogs.filter(l => l.date !== date);
      await db.remove(db.STORES.ENERGY_LOGS, date);
    } else {
      const rec = { date, level: Math.max(1, Math.min(5, Number(level))), note: String(note || '').trim() };
      const idx = this.energyLogs.findIndex(l => l.date === date);
      if (idx >= 0) this.energyLogs[idx] = rec;
      else this.energyLogs.push(rec);
      await db.put(db.STORES.ENERGY_LOGS, rec);
    }
    this.emit('energy');
  }

  // -------- Goals CRUD --------
  async addGoal(data) {
    const goal = {
      id: uid('goal'),
      title: (data.title || 'New goal').trim(),
      label: (data.label || 'Life').trim(),
      area: data.area || 'life',
      target: Math.max(1, Number(data.target) || 100),
      current: Math.max(0, Number(data.current) || 0),
      unit: (data.unit || '%').trim(),
      notes: (data.notes || '').trim(),
    };
    this.goals.push(goal);
    await db.put(db.STORES.GOALS, goal);
    this.emit('goals');
    return goal;
  }

  async updateGoal(id, patch) {
    const idx = this.goals.findIndex(g => g.id === id);
    if (idx < 0) return null;
    this.goals[idx] = { ...this.goals[idx], ...patch };
    await db.put(db.STORES.GOALS, this.goals[idx]);
    this.emit('goals');
    return this.goals[idx];
  }

  async deleteGoal(id) {
    this.goals = this.goals.filter(g => g.id !== id);
    await db.remove(db.STORES.GOALS, id);
    this.emit('goals');
  }

  // -------- Reset / Optional Preview --------
  async resetToEmpty() {
    const keptTheme = {
      theme: this.settings.theme,
      mode: this.settings.mode,
      wallpaper: this.settings.wallpaper,
      wallpaperOpacity: this.settings.wallpaperOpacity,
    };
    await db.importAll(createBlankData());
    await this.reloadFromDB();
    await this.updateSettings(keptTheme);
    this.selectedDate = defaultStartISO();
    this.energyYear = 2027;
    this.calendarYear = 2027;
    this.calendarMonth = 0;
    this.emit('reset');
  }

  async restoreDemoData() {
    const keptTheme = {
      theme: this.settings.theme,
      mode: this.settings.mode,
      wallpaper: this.settings.wallpaper,
      wallpaperOpacity: this.settings.wallpaperOpacity,
    };
    await db.importAll(createDemoData());
    await this.reloadFromDB();
    await this.updateSettings(keptTheme);
    this.emit('reset');
  }

  // =========================================================
  // LIVE ANALYTICS (100% computed from actual records)
  // =========================================================

  getTasksForDate(iso) {
    return this.tasks.filter(t => t.date === iso);
  }

  getOverdueTasks() {
    const ref = defaultStartISO();
    return this.tasks
      .filter(task => !task.completed && !task.archived && task.date < ref)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  getTasksThisWeek(refISO = defaultStartISO()) {
    const dates = getWeekDates(refISO, this.settings.weekStartsOn);
    const inWeek = this.tasks.filter(t => dates.includes(t.date));
    const done = inWeek.filter(t => t.completed).length;
    const total = inWeek.length;

    const byDay = dates.map(iso => {
      const list = inWeek.filter(t => t.date === iso);
      const dDone = list.filter(t => t.completed).length;
      const dow = WEEKDAYS_SHORT[fromISO(iso).getDay()];
      return { iso, label: dow.slice(0, 1), fullLabel: dow, done: dDone, total: list.length, pct: list.length ? Math.round((dDone / list.length) * 100) : 0 };
    });

    const catMap = {};
    for (const t of inWeek) {
      const c = t.category || 'LIFE';
      if (!catMap[c]) catMap[c] = { done: 0, total: 0 };
      catMap[c].total++;
      if (t.completed) catMap[c].done++;
    }
    const categories = Object.entries(catMap)
      .map(([name, v]) => ({ name, done: v.done, total: v.total, pct: v.total ? Math.round((v.done / v.total) * 100) : 0 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 3);

    return { done, total, pct: total ? Math.round((done / total) * 100) : 0, byDay, categories };
  }

  getHabitsThisWeek(refISO = defaultStartISO()) {
    const dates = getWeekDates(refISO, this.settings.weekStartsOn);
    const totalHabits = Math.max(1, this.habits.length);
    const byDay = dates.map(iso => {
      let score = 0;
      for (const h of this.habits) {
        score += Math.min(1, this.getHabitValue(h.id, iso) / (h.target || 1));
      }
      const dow = WEEKDAYS_SHORT[fromISO(iso).getDay()];
      return { iso, label: dow.slice(0, 1), fullLabel: dow, pct: this.habits.length ? Math.round((score / totalHabits) * 100) : 0 };
    });
    const avg = this.habits.length
      ? Math.round(byDay.reduce((s, d) => s + d.pct, 0) / byDay.length)
      : 0;
    return { avg, byDay };
  }

  getHabitStreak(habitId) {
    const habit = this.habits.find(h => h.id === habitId);
    if (!habit) return 0;
    let streak = 0;
    let cursor = this.selectedDate || defaultStartISO();
    if (!this.isHabitDone(habit, cursor)) cursor = addDays(cursor, -1);
    for (let i = 0; i < 400; i++) {
      if (this.isHabitDone(habit, cursor)) {
        streak++;
        cursor = addDays(cursor, -1);
      } else break;
    }
    return streak;
  }

  getHabitRateInDates(habit, dates) {
    if (!dates.length) return 0;
    let sum = 0;
    for (const iso of dates) {
      sum += Math.min(1, this.getHabitValue(habit.id, iso) / (habit.target || 1));
    }
    return Math.round((sum / dates.length) * 100);
  }

  getEnergyStats(refISO = defaultStartISO()) {
    const recent = [];
    for (let i = 6; i >= 0; i--) {
      const iso = addDays(refISO, -i);
      const entry = this.getEnergy(iso);
      const dow = WEEKDAYS_SHORT[fromISO(iso).getDay()];
      recent.push({ iso, label: dow.slice(0, 1), fullLabel: dow, level: entry ? entry.level : 0, pct: entry ? entry.level * 20 : 0, note: entry?.note || '' });
    }
    const loggedRecent = recent.filter(d => d.level > 0);
    const avg = loggedRecent.length ? Math.round(loggedRecent.reduce((s, d) => s + d.pct, 0) / loggedRecent.length) : 0;
    let best = null;
    for (const d of loggedRecent) {
      if (!best || d.pct > best.pct) best = d;
    }
    return { avg, recent, bestDay: best ? best.fullLabel : '—', totalLogged: this.energyLogs.length };
  }

  getEnergyYearSummary(year) {
    const prefix = `${year}-`;
    const logs = this.energyLogs.filter(l => l.date.startsWith(prefix));
    const avgLevel = logs.length ? (logs.reduce((s, l) => s + l.level, 0) / logs.length) : 0;
    const avgPct = Math.round(avgLevel * 20);
    const monthTotals = Array.from({ length: 12 }, () => ({ sum: 0, count: 0 }));
    for (const l of logs) {
      const m = Number(l.date.slice(5, 7)) - 1;
      monthTotals[m].sum += l.level;
      monthTotals[m].count++;
    }
    let peakIdx = -1;
    let peakAvg = 0;
    monthTotals.forEach((mt, i) => {
      if (mt.count > 0 && mt.sum / mt.count > peakAvg) {
        peakAvg = mt.sum / mt.count;
        peakIdx = i;
      }
    });
    return {
      loggedDays: logs.length,
      avgLevel: Number(avgLevel.toFixed(1)),
      avgPct,
      peakMonth: peakIdx >= 0 ? MONTHS_SHORT[peakIdx] : '—',
      peakAvg: peakIdx >= 0 ? Number(peakAvg.toFixed(1)) : 0,
    };
  }

  getLifeBalance() {
    const ref = this.selectedDate || defaultStartISO();
    const last30 = Array.from({ length: 30 }, (_, i) => addDays(ref, -i));
    const areas = LIFE_AREAS.map(area => {
      const areaHabits = this.habits.filter(h => h.area === area.id);
      let habitPct = null;
      if (areaHabits.length) {
        let hSum = 0;
        for (const h of areaHabits) hSum += this.getHabitRateInDates(h, last30);
        habitPct = hSum / areaHabits.length;
      }

      const areaTasks = this.tasks.filter(tk => tk.area === area.id);
      const taskPct = areaTasks.length ? (areaTasks.filter(tk => tk.completed).length / areaTasks.length) * 100 : null;

      const areaGoals = this.goals.filter(g => g.area === area.id);
      const goalPct = areaGoals.length
        ? areaGoals.reduce((s, g) => s + Math.min(100, (g.current / Math.max(1, g.target)) * 100), 0) / areaGoals.length
        : null;

      const parts = [];
      if (habitPct !== null) parts.push([habitPct, 0.45]);
      if (taskPct !== null) parts.push([taskPct, 0.3]);
      if (goalPct !== null) parts.push([goalPct, 0.25]);

      const score = parts.length
        ? Math.round(parts.reduce((s, [v, w]) => s + v * w, 0) / parts.reduce((s, [, w]) => s + w, 0))
        : 0;

      return {
        ...area,
        score: Math.max(0, Math.min(100, score)),
        habitsCount: areaHabits.length,
        tasksDone: areaTasks.filter(tk => tk.completed).length,
        tasksTotal: areaTasks.length,
        goalsCount: areaGoals.length,
      };
    });
    const avg = areas.length ? Math.round(areas.reduce((s, a) => s + a.score, 0) / areas.length) : 0;
    return { areas, avg };
  }

  getAnnualSeries(year) {
    const prefix = `${year}-`;
    const series = [];
    for (let m = 0; m < 12; m++) {
      const mStr = `${prefix}${String(m + 1).padStart(2, '0')}-`;
      const mEnergy = this.energyLogs.filter(e => e.date.startsWith(mStr));
      const energyVal = mEnergy.length ? Math.round((mEnergy.reduce((s, e) => s + e.level, 0) / mEnergy.length) * 20) : 0;

      const mTasks = this.tasks.filter(t => t.date.startsWith(mStr));
      const tasksVal = mTasks.length ? Math.round((mTasks.filter(t => t.completed).length / mTasks.length) * 100) : 0;

      const mHabits = this.habitLogs.filter(l => l.date.startsWith(mStr));
      const distinctDays = new Set(mHabits.map(l => l.date)).size;
      let habitsVal = 0;
      if (distinctDays > 0 && this.habits.length > 0) {
        let sum = 0;
        for (const l of mHabits) {
          const h = this.habits.find(x => x.id === l.habitId);
          if (h) sum += Math.min(1, l.value / (h.target || 1));
        }
        habitsVal = Math.min(100, Math.round((sum / (distinctDays * this.habits.length)) * 100));
      }

      const activeParts = [energyVal, tasksVal, habitsVal].filter(v => v > 0);
      const balanceVal = activeParts.length ? Math.round(activeParts.reduce((a, b) => a + b, 0) / activeParts.length) : 0;

      series.push({ month: MONTHS_SHORT[m], energy: energyVal, habits: habitsVal, tasks: tasksVal, balance: balanceVal });
    }
    return series;
  }

  getYearNumbers() {
    const tasksDone = this.tasks.filter(t => t.completed).length;
    const habitsLogged = this.habitLogs.length;
    const trackedDays = new Set([
      ...this.energyLogs.map(e => e.date),
      ...this.habitLogs.map(h => h.date),
      ...this.tasks.filter(t => t.completed).map(t => t.date),
    ]).size;

    const targetYear = this.settings.year || 2027;
    const now = new Date();
    const ref = now.getFullYear() === targetYear ? now : new Date(targetYear, 0, 1);
    const endOfYear = new Date(targetYear, 11, 31, 23, 59, 59);
    const weeksLeft = Math.max(0, Math.min(52, Math.ceil((endOfYear - ref) / (86400000 * 7))));

    return {
      tasksDone,
      projectsCount: this.metrics.projectsCount,
      trackedDays,
      habitsLogged,
      savedAmount: this.metrics.savedAmount,
      booksRead: this.metrics.booksRead,
      weeksLeft,
      focusHours: this.metrics.focusHours,
    };
  }
}

const store = new Store();


/* ===== js/notifications.js ===== */
/* =========================================================
   LUMA — HOURLY OS / PHONE NOTIFICATIONS MODULE
   Uses native Web Notifications API + Service Worker
   showNotification (appears OUTSIDE the app on phone/desktop).
   Also provides 1-click offline .ics calendar alarm export
   for guaranteed phone alerts even when browser is closed.
   ========================================================= */



const DEFAULT_NOTIF = {
  enabled: false,
  intervalMinutes: 60, // every 1 hour
  quietStart: 22,      // 10 PM
  quietEnd: 8,         // 8 AM
  message: 'Check in with your tasks, water & energy ✨',
  lastSentAt: 0,
};

let timerId = null;

function getNotifConfig() {
  return { ...DEFAULT_NOTIF, ...(store.settings.notifications || {}) };
}

async function saveNotifConfig(patch) {
  const next = { ...getNotifConfig(), ...patch };
  await store.updateSettings({ notifications: next });
  startReminderLoop();
  return next;
}

function isQuietHour(hour, quietStart, quietEnd) {
  if (quietStart === quietEnd) return false;
  if (quietStart > quietEnd) return hour >= quietStart || hour < quietEnd;
  return hour >= quietStart && hour < quietEnd;
}

function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

async function showNativeNotification(title, body) {
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;
  const options = {
    body: body || 'Time for a gentle check-in with luma.',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: 'luma-hourly-checkin',
    renotify: true,
    vibrate: [120, 60, 120],
    data: { url: './index.html#/today' },
  };
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    }
    // Direct fallback (works on desktop browsers too)
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

async function checkAndSendScheduledReminder() {
  const cfg = getNotifConfig();
  if (!cfg.enabled) return false;
  if (!notificationsSupported() || Notification.permission !== 'granted') return false;

  const now = Date.now();
  const h = new Date(now).getHours();
  if (isQuietHour(h, Number(cfg.quietStart), Number(cfg.quietEnd))) return false;

  const intervalMs = Math.max(15, Number(cfg.intervalMinutes) || 60) * 60 * 1000;
  if (now - Number(cfg.lastSentAt || 0) < intervalMs) return false;

  const t = todayISO();
  const pending = store.tasks.filter(x => x.date === t && !x.completed).length;
  const dynamicBody = pending > 0
    ? `${pending} task${pending === 1 ? '' : 's'} left today · ${cfg.message}`
    : cfg.message;

  const sent = await showNativeNotification('luma 🧿', dynamicBody);
  if (sent) {
    await store.updateSettings({ notifications: { ...cfg, lastSentAt: now } });
  }
  return sent;
}

function startReminderLoop() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
  const cfg = getNotifConfig();
  if (!cfg.enabled) return;

  // Check every 60s (so even after phone wakes from sleep, overdue reminder fires!)
  timerId = setInterval(() => {
    checkAndSendScheduledReminder();
  }, 60 * 1000);
}

// Re-check immediately whenever user unlocks phone or switches back to browser
function bindReminderLifecycle() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkAndSendScheduledReminder();
  });
  window.addEventListener('focus', () => checkAndSendScheduledReminder());
  startReminderLoop();
}

// Request durable persistent storage so phone/browser never auto-clears IndexedDB
async function requestPersistentStorage() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch {
    /* ignore gracefully */
  }
}

// 1-click offline .ics Calendar Alarm export (guaranteed phone alerts even when browser is closed!)
function downloadHourlyCalendarICS() {
  const cfg = getNotifConfig();
  const startH = Number(cfg.quietEnd) || 8;
  const endH = Number(cfg.quietStart) || 22;
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const stepHours = Math.max(1, Math.round((Number(cfg.intervalMinutes) || 60) / 60));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//luma//Offline Hourly Reminders//EN',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:luma Hourly Check-ins',
  ];

  const safeMsg = String(cfg.message || 'Check in with luma').replace(/[,;\n]/g, ' ');
  for (let h = startH; h < endH; h += stepHours) {
    const hh = String(h).padStart(2, '0');
    const hhEnd = String(Math.min(23, h)).padStart(2, '0');
    lines.push(
      'BEGIN:VEVENT',
      `UID:luma-hourly-${hh}@offline`,
      `DTSTART:${y}${m}${d}T${hh}0000`,
      `DTEND:${y}${m}${d}T${hhEnd}0500`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:luma check-in (${hh}:00)`,
      `DESCRIPTION:${safeMsg}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${safeMsg}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'luma-hourly-reminders.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


/* ===== js/backup.js ===== */
/* =========================================================
   PROJECT 2027 — DATA BACKUP, VALIDATION & RESTORATION
   Full JSON export & safe validated import with preview
   ========================================================= */



const BACKUP_FORMAT = 'luma-backup';
const BACKUP_VERSION = 2;

async function buildBackupPayload() {
  const data = await db.exportAll();
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    app: 'luma — 2027 Offline Planner',
    counts: {
      tasks: data.tasks.length,
      habits: data.habits.length,
      habitLogs: data.habitLogs.length,
      energyLogs: data.energyLogs.length,
      goals: data.goals.length,
    },
    data,
  };
}

async function downloadBackupJSON() {
  const payload = await buildBackupPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `luma-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return payload.counts;
}

function validateBackupJSON(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'This file is not valid JSON. Please choose a Project 2027 backup file.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Invalid backup structure.' };
  }
  const data = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  const missing = ALL_STORES.filter(s => !Array.isArray(data[s]));
  if (missing.length === ALL_STORES.length) {
    return { valid: false, error: 'No recognizable planner records (tasks, habits, logs, goals) were found in this file.' };
  }

  // Sanitize & validate record keys
  const normalized = {};
  for (const s of ALL_STORES) {
    normalized[s] = Array.isArray(data[s]) ? data[s].filter(item => item && typeof item === 'object') : [];
  }

  // Check mandatory key properties
  const badTask = normalized.tasks.some(t => typeof t.id !== 'string' || typeof t.title !== 'string');
  const badHabit = normalized.habits.some(h => typeof h.id !== 'string' || typeof h.name !== 'string');
  const badEnergy = normalized.energyLogs.some(e => typeof e.date !== 'string');
  if (badTask || badHabit || badEnergy) {
    return { valid: false, error: 'Some records in the backup are missing required fields (id, title/name, or date).' };
  }

  return {
    valid: true,
    exportedAt: parsed.exportedAt || null,
    version: parsed.version || 1,
    counts: {
      tasks: normalized.tasks.length,
      habits: normalized.habits.length,
      habitLogs: normalized.habitLogs.length,
      energyLogs: normalized.energyLogs.length,
      goals: normalized.goals.length,
    },
    data: normalized,
  };
}

async function restoreFromValidatedBackup(validatedData) {
  // Ensure seeded flag stays true after import
  const kv = Array.isArray(validatedData.kv) ? [...validatedData.kv] : [];
  if (!kv.some(x => x.key === 'seeded')) kv.push({ key: 'seeded', value: true });
  await db.importAll({ ...validatedData, kv });
  await store.reloadFromDB();
  store.emit('restore');
}


/* ===== js/charts.js ===== */
/* =========================================================
   PROJECT 2027 — CUSTOM HIGH-DPI SVG CHART ENGINE
   Zero external charting libraries — 100% offline & crisp
   ========================================================= */

// ---- Tooltip Controller ----
const tooltipEl = () => document.getElementById('chart-tooltip');

function showTooltip(x, y, html) {
  const el = tooltipEl();
  if (!el) return;
  el.innerHTML = html;
  el.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, x))}px`;
  el.style.top = `${Math.max(46, y)}px`;
  el.classList.add('visible');
  el.setAttribute('aria-hidden', 'false');
}

function hideTooltip() {
  const el = tooltipEl();
  if (!el) return;
  el.classList.remove('visible');
  el.setAttribute('aria-hidden', 'true');
}

// Helper for SVG polar math
function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function sectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/* ---------------------------------------------------------
   1. 2027 LIFE BALANCE GLOSSY PASTEL RADIAL WHEEL
   Exact match to the centerpiece wheel in Frames 00:00–00:01 & 00:13
   --------------------------------------------------------- */
function renderLifeBalanceWheel(areas, size = 300) {
  const cx = 150;
  const cy = 150;
  const maxR = 118;
  const innerR = 26;
  const count = Math.max(1, areas.length);
  const step = 360 / count;
  const gap = 2.6;

  // Arrange so Health (pink) sits top-left, Mind (gold) top-right, Travel (blue) right, Money (teal) bottom-right, Life (mint) bottom-left
  const startOffset = -72;

  const defs = areas.map((a, i) => {
    const mid = startOffset + i * step + step / 2;
    const [gx, gy] = polar(0, 0, 1, mid);
    return `
      <radialGradient id="wheelGrad_${a.id}" cx="50%" cy="50%" r="65%" fx="${(50 - gx * 12).toFixed(0)}%" fy="${(50 - gy * 12).toFixed(0)}%">
        <stop offset="0%" stop-color="${a.colorA}" stop-opacity="0.96"/>
        <stop offset="68%" stop-color="${a.colorB}" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="${a.colorB}" stop-opacity="0.98"/>
      </radialGradient>`;
  }).join('');

  const guides = [0.34, 0.56, 0.78, 1.0].map(f =>
    `<circle cx="${cx}" cy="${cy}" r="${(innerR + (maxR - innerR) * f).toFixed(1)}" fill="none" stroke="rgba(210,164,186,0.28)" stroke-width="0.9" stroke-dasharray="2.5 3.5"/>`
  ).join('');

  const wedges = areas.map((a, i) => {
    const a0 = startOffset + i * step + gap / 2;
    const a1 = startOffset + (i + 1) * step - gap / 2;
    const mid = (a0 + a1) / 2;
    const rScale = 0.34 + (Math.max(8, a.score) / 100) * 0.66;
    const rOut = innerR + (maxR - innerR) * rScale;

    // Soft full-potential petal halo behind each active score wedge
    const bgPath = sectorPath(cx, cy, innerR, maxR, a0, a1);
    const valPath = sectorPath(cx, cy, innerR, rOut, a0, a1);

    // Label sits comfortably inside/near outer rim
    const lblR = Math.max(innerR + 34, Math.min(maxR - 20, innerR + (rOut - innerR) * 0.62));
    const [lx, ly] = polar(cx, cy, lblR, mid);

    const tipHTML = `<strong>${escapeHTML(a.name)}</strong><br/>Balance: <strong>${a.score}%</strong><br/>Tasks: ${a.tasksDone}/${a.tasksTotal} · Habits: ${a.habitsCount}`;

    return `
      <g class="wheel-wedge" data-area="${a.id}" data-tip="${escapeHTML(tipHTML)}">
        <path d="${bgPath}" fill="${a.colorA}" fill-opacity="0.22" stroke="var(--surface-strong)" stroke-width="1.2"/>
        <path d="${valPath}" fill="url(#wheelGrad_${a.id})" stroke="var(--surface-strong)" stroke-width="1.6"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle"
              font-size="13.5" font-weight="700" fill="var(--ink)"
              style="paint-order:stroke;stroke:var(--wheel-label-stroke);stroke-width:3.5px;stroke-linejoin:round;font-variant-numeric:tabular-nums;">
          ${a.score}%
        </text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 300 300" width="${size}" height="${size}" role="img" aria-label="2027 Life Balance Wheel">
      <defs>
        ${defs}
        <radialGradient id="wheelHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fffafd" stop-opacity="0.95"/>
          <stop offset="72%" stop-color="#fbeaf2" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#f7dce8" stop-opacity="0"/>
        </radialGradient>
        <filter id="wheelGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#c97ea0" flood-opacity="0.16"/>
        </filter>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="140" fill="url(#wheelHalo)"/>
      <g filter="url(#wheelGlow)">
        ${guides}
        ${wedges}
      </g>
      <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="var(--wheel-center)" stroke="var(--border)" stroke-width="1.4"/>
      <circle cx="${cx}" cy="${cy}" r="5" fill="var(--accent)" opacity="0.32"/>
    </svg>`;
}

/* ---------------------------------------------------------
   2. TASKS THIS WEEK — VERTICAL PILL BAR CHART
   --------------------------------------------------------- */
function renderWeeklyTasksChart(byDay) {
  const w = 210;
  const h = 76;
  const padX = 10;
  const colW = (w - padX * 2) / Math.max(1, byDay.length);
  const barW = Math.min(13, colW * 0.48);
  const maxBarH = 48;
  const baseY = 58;

  const bars = byDay.map((d, i) => {
    const cx = padX + colW * i + colW / 2;
    const x = cx - barW / 2;
    const pct = d.total ? Math.round((d.done / d.total) * 100) : 0;
    const bh = d.total ? Math.max(6, (pct / 100) * maxBarH) : 4;
    const fill = pct >= 80 ? 'var(--accent)' : pct >= 40 ? 'var(--accent-mid)' : d.total ? 'var(--accent-soft)' : 'var(--energy-0)';
    const tip = `<strong>${d.fullLabel}</strong><br/>${d.done} of ${d.total} tasks (${pct}%)`;
    return `
      <g class="chart-hover" data-tip="${escapeHTML(tip)}">
        <rect x="${x.toFixed(1)}" y="${(baseY - maxBarH).toFixed(1)}" width="${barW.toFixed(1)}" height="${maxBarH}" rx="${(barW / 2).toFixed(1)}" fill="var(--surface-muted)"/>
        <rect x="${x.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(barW / 2).toFixed(1)}" fill="${fill}"/>
        <text x="${cx.toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--ink-subtle)">${d.label}</text>
      </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Tasks completed this week">${bars}</svg>`;
}

/* ---------------------------------------------------------
   3. HABITS THIS WEEK — SMOOTH GRADIENT AREA SPARKLINE
   --------------------------------------------------------- */
function renderHabitsSparkline(byDay, avg) {
  const w = 210;
  const h = 88;
  const padX = 12;
  const padTop = 10;
  const padBot = 18;
  const innerW = w - padX * 2;
  const innerH = h - padTop - padBot;

  const pts = byDay.map((d, i) => {
    const x = padX + (byDay.length > 1 ? (i / (byDay.length - 1)) * innerW : innerW / 2);
    const y = padTop + innerH * (1 - d.pct / 100);
    return { ...d, x, y };
  });

  // Smooth cubic bezier path
  let line = '';
  pts.forEach((p, i) => {
    if (i === 0) line = `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    else {
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      line += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }
  });
  const baseY = padTop + innerH;
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
  const avgY = padTop + innerH * (1 - Math.min(100, Math.max(0, avg)) / 100);

  const dots = pts.map(p => {
    const tip = `<strong>${p.fullLabel}</strong><br/>Habits: <strong>${p.pct}%</strong>`;
    return `
      <g class="chart-hover" data-tip="${escapeHTML(tip)}">
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7" fill="transparent"/>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.1" fill="var(--wheel-center)" stroke="var(--accent)" stroke-width="1.8"/>
        <text x="${p.x.toFixed(1)}" y="${h - 3}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--ink-subtle)">${p.label}</text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Habits consistency sparkline">
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${avgY.toFixed(1)}" x2="${w - padX}" y2="${avgY.toFixed(1)}" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="3 3"/>
      <path d="${area}" fill="url(#sparkFill)"/>
      <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
      ${dots}
    </svg>`;
}

/* ---------------------------------------------------------
   4. ENERGY MINI RISING BAR CHART (Dashboard Bottom-Right)
   --------------------------------------------------------- */
function renderEnergyMiniBars(recent) {
  const w = 210;
  const h = 76;
  const padX = 6;
  const colW = (w - padX * 2) / Math.max(1, recent.length);
  const barW = Math.min(11, colW * 0.56);
  const maxBarH = 54;
  const baseY = 60;

  const bars = recent.map((d, i) => {
    const cx = padX + colW * i + colW / 2;
    const x = cx - barW / 2;
    const bh = d.level ? Math.max(7, (d.level / 5) * maxBarH) : 4;
    const fill = d.level >= 5 ? 'var(--energy-5)'
      : d.level === 4 ? 'var(--energy-4)'
      : d.level === 3 ? 'var(--energy-3)'
      : d.level === 2 ? 'var(--energy-2)'
      : d.level === 1 ? 'var(--energy-1)'
      : 'var(--energy-0)';
    const tip = `<strong>${d.fullLabel} · ${d.iso.slice(5)}</strong><br/>Energy: ${d.level ? `${d.pct}% (${d.level}/5)` : 'Not logged'}${d.note ? `<br/><em>${escapeHTML(d.note)}</em>` : ''}`;
    return `
      <g class="chart-hover" data-tip="${escapeHTML(tip)}">
        <rect x="${x.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}"/>
        <text x="${cx.toFixed(1)}" y="${h - 2}" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--ink-subtle)">${d.label}</text>
      </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Daily energy bars">${bars}</svg>`;
}

/* ---------------------------------------------------------
   5. ANNUAL RESULTS SMOOTH MULTI-LAYER WAVE AREA CHART
   Exact match to the silky translucent wave graph in Frame 00:08
   --------------------------------------------------------- */
function smoothPath(points, minY = 0, maxY = 999) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  const clampY = (y) => Math.max(minY, Math.min(maxY, y));
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function renderAnnualWaveChart(series, visibleKeys) {
  const w = 880;
  const h = 240;
  const padL = 38;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const baseY = padT + innerH;

  const palette = [
    { key: 'balance', label: 'Balance', color: '#7eb4e5', topOp: 0.42 },
    { key: 'tasks', label: 'Tasks', color: '#72c4b9', topOp: 0.44 },
    { key: 'habits', label: 'Habits', color: '#ecd276', topOp: 0.44 },
    { key: 'energy', label: 'Energy', color: '#e47da6', topOp: 0.50 },
  ];

  const yTicks = [0, 25, 50, 75, 100];
  const grid = yTicks.map(val => {
    const y = padT + innerH * (1 - val / 100);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="rgba(216,178,198,0.34)" stroke-width="1" stroke-dasharray="3 4"/>
      <text x="${padL - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#aa8798">${val}</text>`;
  }).join('');

  const xOf = (i) => padL + (series.length > 1 ? (i / (series.length - 1)) * innerW : innerW / 2);
  const yOf = (val) => padT + innerH * (1 - Math.max(0, Math.min(100, val)) / 100);

  const defs = palette.map(p => `
    <linearGradient id="waveGrad_${p.key}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.color}" stop-opacity="${p.topOp}"/>
      <stop offset="100%" stop-color="${p.color}" stop-opacity="0.04"/>
    </linearGradient>`).join('');

  const layers = palette.filter(p => visibleKeys[p.key]).map(p => {
    const pts = series.map((row, i) => ({ x: xOf(i), y: yOf(row[p.key] || 0) }));
    const line = smoothPath(pts, padT, baseY);
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
    return `
      <path d="${area}" fill="url(#waveGrad_${p.key})"/>
      <path d="${line}" fill="none" stroke="${p.color}" stroke-width="2.2" stroke-linecap="round"/>`;
  }).join('');

  const labels = series.map((row, i) => {
    const x = xOf(i);
    const tipLines = [`<strong>${row.month}</strong>`];
    if (visibleKeys.energy) tipLines.push(`<span style="color:#d4316f">●</span> Energy: <strong>${row.energy}%</strong>`);
    if (visibleKeys.habits) tipLines.push(`<span style="color:#c4a124">●</span> Habits: <strong>${row.habits}%</strong>`);
    if (visibleKeys.tasks) tipLines.push(`<span style="color:#3e9e92">●</span> Tasks: <strong>${row.tasks}%</strong>`);
    if (visibleKeys.balance) tipLines.push(`<span style="color:#4588c9">●</span> Balance: <strong>${row.balance}%</strong>`);

    const colW = innerW / Math.max(1, series.length);
    return `
      <g class="wave-col" data-tip="${escapeHTML(tipLines.join('<br/>'))}">
        <rect x="${(x - colW / 2).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${innerH + 4}" fill="transparent"/>
        <line class="wave-guide" x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${baseY}" stroke="rgba(212,49,111,0.38)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>
        <text x="${x.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#9a7587">${row.month}</text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="auto" role="img" aria-label="Annual results wave chart">
      <defs>${defs}</defs>
      ${grid}
      ${layers}
      ${labels}
    </svg>`;
}

// Attach global delegated tooltip listeners once
function bindChartTooltips() {
  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) return;
    if (target.classList.contains('wave-col')) {
      const guide = target.querySelector('.wave-guide');
      if (guide) guide.setAttribute('opacity', '1');
    }
    const rect = target.getBoundingClientRect();
    showTooltip(rect.left + rect.width / 2, rect.top, target.dataset.tip);
  });
  document.addEventListener('pointermove', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) {
      hideTooltip();
      return;
    }
    showTooltip(e.clientX, e.clientY - 12, target.dataset.tip);
  });
  document.addEventListener('pointerout', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) return;
    if (target.classList.contains('wave-col')) {
      const guide = target.querySelector('.wave-guide');
      if (guide) guide.setAttribute('opacity', '0');
    }
    hideTooltip();
  });
}


/* ===== js/views/modals.js ===== */
/* =========================================================
   PROJECT 2027 — MODALS, CARRY-OVER POPUP, BACKUP & TOASTS
   Exact visual match to the Task Management Popup in
   reference frames 00:09, 00:10, 00:11
   ========================================================= */






const modalRoot = () => document.getElementById('modal-root');
const toastRoot = () => document.getElementById('toast-root');

let activeCloseHandler = null;

function closeModal() {
  const root = modalRoot();
  if (root) root.innerHTML = '';
  activeCloseHandler = null;
}

function openModalShell(html, { wide = false, onClose = null } = {}) {
  const root = modalRoot();
  if (!root) return null;
  activeCloseHandler = onClose;
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-card ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
        ${html}
      </div>
    </div>`;
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal());
  });
  return backdrop;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalRoot()?.innerHTML) closeModal();
});

function showToast(message, actionLabel = null, onAction = null) {
  const root = toastRoot();
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${escapeHTML(message)}</span>${actionLabel ? `<button class="toast-action" type="button">${escapeHTML(actionLabel)}</button>` : ''}`;
  if (actionLabel && onAction) {
    el.querySelector('.toast-action').addEventListener('click', () => {
      onAction();
      el.remove();
    });
  }
  root.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 200ms ease, transform 200ms ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 220);
  }, actionLabel ? 5200 : 2800);
}

/* ---------------------------------------------------------
   1. EXACT UNFINISHED TASKS CARRY-OVER POPUP (Frames 00:09–00:11)
   --------------------------------------------------------- */
function openCarryOverPopup() {
  const t = defaultStartISO();
  let datePickerTaskId = null;

  function render() {
    const overdue = store.getOverdueTasks();
    const rowsHTML = overdue.length ? overdue.map(task => {
      const dayLbl = relativeDayLabel(task.date);
      const slotLbl = task.slot || 'afternoon';
      return `
        <div class="carry-row" data-task-id="${task.id}">
          <div class="carry-top">
            <button class="check-circle" data-action="complete" data-id="${task.id}" title="Mark completed" aria-label="Complete ${escapeHTML(task.title)}">${icon('check')}</button>
            <div class="carry-info">
              <div class="carry-title" data-action="edit" data-id="${task.id}">${escapeHTML(task.title)}</div>
              <div class="carry-meta">${escapeHTML(dayLbl)} · ${escapeHTML(slotLbl)}</div>
            </div>
          </div>
          <div class="carry-pills">
            <button type="button" class="slot-pill ${slotLbl === 'morning' ? 'selected' : ''}" data-action="move" data-id="${task.id}" data-slot="morning">Morning</button>
            <button type="button" class="slot-pill ${slotLbl === 'afternoon' ? 'selected' : ''}" data-action="move" data-id="${task.id}" data-slot="afternoon">Afternoon</button>
            <button type="button" class="slot-pill ${slotLbl === 'evening' ? 'selected' : ''}" data-action="move" data-id="${task.id}" data-slot="evening">Evening</button>
            <button type="button" class="slot-pill" data-action="pick-date" data-id="${task.id}">Another day</button>
            <button type="button" class="slot-pill ghost" data-action="let-go" data-id="${task.id}">Let go</button>
          </div>
          ${datePickerTaskId === task.id ? `
            <div class="inline-date-row">
              <input type="date" class="input" style="max-width:170px;padding:5px 9px;font-size:12px;" value="${addDays(t, 1)}" data-date-input="${task.id}" />
              <button type="button" class="btn btn-primary btn-sm" data-action="confirm-date" data-id="${task.id}">Move</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="cancel-date">Cancel</button>
            </div>
          ` : ''}
        </div>`;
    }).join('') : `
      <div class="empty-state">
        <strong>All caught up ✨</strong>
        You have no unfinished tasks from earlier days.
      </div>`;

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Unfinished tasks</h2>
          <span class="pill-badge">${overdue.length} pending</span>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close popup">${icon('x')}</button>
      </div>
      <div class="modal-body">${rowsHTML}</div>
      <div class="modal-foot">
        ${overdue.length ? `<button type="button" class="btn btn-primary" id="btn-move-all">Move all to today</button>` : ''}
        <button type="button" class="btn btn-secondary" data-close-modal>Later</button>
      </div>
    `);

    const moveAllBtn = backdrop.querySelector('#btn-move-all');
    if (moveAllBtn) {
      moveAllBtn.addEventListener('click', async () => {
        const count = await store.moveAllOverdueToToday();
        closeModal();
        showToast(`Moved ${count} task${count === 1 ? '' : 's'} to today`);
      });
    }

    backdrop.querySelectorAll('[data-action]').forEach(el => {
      el.addEventListener('click', async () => {
        const action = el.dataset.action;
        const id = el.dataset.id;
        if (action === 'complete') {
          await store.updateTask(id, { completed: true });
          showToast('Task completed ✨', 'Undo', () => store.updateTask(id, { completed: false }));
          render();
        } else if (action === 'move') {
          await store.moveTask(id, t, el.dataset.slot);
          showToast(`Moved to Today · ${el.dataset.slot}`);
          render();
        } else if (action === 'pick-date') {
          datePickerTaskId = datePickerTaskId === id ? null : id;
          render();
        } else if (action === 'cancel-date') {
          datePickerTaskId = null;
          render();
        } else if (action === 'confirm-date') {
          const inp = backdrop.querySelector(`[data-date-input="${id}"]`);
          if (inp && inp.value) {
            await store.updateTask(id, { date: inp.value });
            datePickerTaskId = null;
            showToast(`Scheduled for ${relativeDayLabel(inp.value)}`);
            render();
          }
        } else if (action === 'let-go') {
          const removed = await store.deleteTask(id);
          showToast(`Let go of "${removed?.title || 'task'}"`, 'Undo', () => store.restoreTask(removed));
          render();
        } else if (action === 'edit') {
          const task = store.tasks.find(x => x.id === id);
          if (task) openTaskModal(task, () => openCarryOverPopup());
        }
      });
    });
  }

  render();
}

/* ---------------------------------------------------------
   2. ADD / EDIT TASK MODAL
   --------------------------------------------------------- */
function openTaskModal(existing = null, defaults = null) {
  const isEdit = Boolean(existing && existing.id);
  const d = isEdit ? existing : {
    title: '',
    date: defaults?.date || store.selectedDate || defaultStartISO(),
    slot: defaults?.slot || 'morning',
    timeLabel: '',
    category: 'LIFE',
    area: 'life',
    priority: 'normal',
    notes: '',
  };

  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">${isEdit ? 'Edit task' : 'New task'}</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="task-form">
      <div class="modal-body">
        <div class="field">
          <label for="tf-title">Task name</label>
          <input id="tf-title" class="input" type="text" required placeholder="e.g. Film one reel" value="${escapeHTML(d.title)}" autofocus />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="tf-date">Date</label>
            <input id="tf-date" class="input" type="date" required value="${escapeHTML(d.date)}" />
          </div>
          <div class="field">
            <label for="tf-time">Time indicator (optional)</label>
            <input id="tf-time" class="input" type="text" placeholder="e.g. 10 AM or 7:30 PM" value="${escapeHTML(d.timeLabel || '')}" />
          </div>
        </div>
        <div class="field">
          <label>Time of day</label>
          <div style="display:flex;gap:7px;flex-wrap:wrap;" id="tf-slot-group">
            ${['morning', 'afternoon', 'evening'].map(s => `
              <button type="button" class="slot-pill ${d.slot === s ? 'selected' : ''}" data-slot="${s}" style="text-transform:capitalize;">${s}</button>
            `).join('')}
          </div>
          <input type="hidden" id="tf-slot" value="${d.slot}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="tf-cat">Label tag</label>
            <input id="tf-cat" class="input" type="text" placeholder="WORK, LIFE, CONTENT…" value="${escapeHTML(d.category || 'LIFE')}" />
          </div>
          <div class="field">
            <label for="tf-area">Life balance area</label>
            <select id="tf-area" class="select">
              ${LIFE_AREAS.map(a => `<option value="${a.id}" ${d.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label>Priority</label>
          <div style="display:flex;gap:8px;">
            <button type="button" class="slot-pill ${d.priority !== 'high' ? 'selected' : ''}" data-prio="normal">Normal</button>
            <button type="button" class="slot-pill ${d.priority === 'high' ? 'selected' : ''}" data-prio="high">${icon('flag')} High priority</button>
          </div>
          <input type="hidden" id="tf-prio" value="${d.priority || 'normal'}" />
        </div>
        <div class="field">
          <label for="tf-notes">Notes (optional)</label>
          <textarea id="tf-notes" class="textarea" placeholder="Quiet details or links…">${escapeHTML(d.notes || '')}</textarea>
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="tf-delete">${icon('trash')} Delete</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add task'}</button>
        </div>
      </div>
    </form>
  `);

  backdrop.querySelectorAll('[data-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      backdrop.querySelectorAll('[data-slot]').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      backdrop.querySelector('#tf-slot').value = btn.dataset.slot;
    });
  });
  backdrop.querySelectorAll('[data-prio]').forEach(btn => {
    btn.addEventListener('click', () => {
      backdrop.querySelectorAll('[data-prio]').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      backdrop.querySelector('#tf-prio').value = btn.dataset.prio;
    });
  });
  const delBtn = backdrop.querySelector('#tf-delete');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      const removed = await store.deleteTask(existing.id);
      closeModal();
      showToast('Task deleted', 'Undo', () => store.restoreTask(removed));
    });
  }
  backdrop.querySelector('#task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: backdrop.querySelector('#tf-title').value.trim(),
      date: backdrop.querySelector('#tf-date').value,
      timeLabel: backdrop.querySelector('#tf-time').value.trim(),
      slot: backdrop.querySelector('#tf-slot').value,
      category: backdrop.querySelector('#tf-cat').value.trim().toUpperCase() || 'LIFE',
      area: backdrop.querySelector('#tf-area').value,
      priority: backdrop.querySelector('#tf-prio').value,
      notes: backdrop.querySelector('#tf-notes').value.trim(),
    };
    if (!payload.title) return;
    if (isEdit) {
      await store.updateTask(existing.id, payload);
      showToast('Task updated');
    } else {
      await store.addTask(payload);
      showToast('Task added');
    }
    closeModal();
    if (typeof defaults === 'function') defaults();
  });
}

/* ---------------------------------------------------------
   3. ADD / EDIT HABIT MODAL
   --------------------------------------------------------- */
function openHabitModal(existing = null) {
  const isEdit = Boolean(existing);
  const h = existing || { name: '', category: 'Health', area: 'health', target: 1, unit: 'done', icon: 'sparkles' };
  const iconChoices = ['droplet', 'dumbbell', 'sparkles', 'book', 'message', 'video', 'wallet', 'piggy', 'sun', 'pill', 'moon', 'heart'];

  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">${isEdit ? 'Edit habit' : 'New habit'}</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="habit-form">
      <div class="modal-body">
        <div class="field">
          <label for="hf-name">Habit name</label>
          <input id="hf-name" class="input" type="text" required placeholder="e.g. Water, Stretch, Read 10 pages" value="${escapeHTML(h.name)}" autofocus />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="hf-cat">Category group</label>
            <select id="hf-cat" class="select">
              ${HABIT_CATEGORIES.map(c => `<option value="${c}" ${h.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="hf-area">Life balance area</label>
            <select id="hf-area" class="select">
              ${LIFE_AREAS.map(a => `<option value="${a.id}" ${h.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="hf-target">Daily target count</label>
            <input id="hf-target" class="input" type="number" min="1" max="20" value="${h.target}" />
          </div>
          <div class="field">
            <label for="hf-unit">Unit (e.g. glasses, pages)</label>
            <input id="hf-unit" class="input" type="text" value="${escapeHTML(h.unit || 'done')}" />
          </div>
        </div>
        <div class="field">
          <label>Icon</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="hf-icons">
            ${iconChoices.filter(ic => ic !== 'heart').map(ic => `
              <button type="button" class="btn-icon ${h.icon === ic ? 'active' : ''}" data-ic="${ic}" style="width:36px;height:36px;border:1px solid ${h.icon === ic ? 'var(--accent)' : 'var(--border-subtle)'};background:${h.icon === ic ? 'var(--accent-softer)' : '#fffafd'};color:${h.icon === ic ? 'var(--accent)' : 'var(--ink-muted)'};">${icon(ic)}</button>
            `).join('')}
          </div>
          <input type="hidden" id="hf-icon" value="${h.icon}" />
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="hf-delete">${icon('trash')} Delete</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save habit' : 'Create habit'}</button>
        </div>
      </div>
    </form>
  `);

  backdrop.querySelectorAll('[data-ic]').forEach(btn => {
    btn.addEventListener('click', () => {
      backdrop.querySelectorAll('[data-ic]').forEach(b => {
        b.style.borderColor = 'var(--border-subtle)';
        b.style.background = '#fffafd';
        b.style.color = 'var(--ink-muted)';
      });
      btn.style.borderColor = 'var(--accent)';
      btn.style.background = 'var(--accent-softer)';
      btn.style.color = 'var(--accent)';
      backdrop.querySelector('#hf-icon').value = btn.dataset.ic;
    });
  });

  const delBtn = backdrop.querySelector('#hf-delete');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      await store.deleteHabit(existing.id);
      closeModal();
      showToast('Habit deleted');
    });
  }

  backdrop.querySelector('#habit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: backdrop.querySelector('#hf-name').value.trim(),
      category: backdrop.querySelector('#hf-cat').value,
      area: backdrop.querySelector('#hf-area').value,
      target: Number(backdrop.querySelector('#hf-target').value) || 1,
      unit: backdrop.querySelector('#hf-unit').value.trim() || 'done',
      icon: backdrop.querySelector('#hf-icon').value,
    };
    if (!payload.name) return;
    if (isEdit) {
      await store.updateHabit(existing.id, payload);
      showToast('Habit updated');
    } else {
      await store.addHabit(payload);
      showToast('Habit added');
    }
    closeModal();
  });
}

/* ---------------------------------------------------------
   4. VISION EDIT MODAL
   --------------------------------------------------------- */
function openVisionModal() {
  const v = store.vision;
  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">Edit Personal Vision</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="vision-form">
      <div class="modal-body">
        <div class="field">
          <label for="vf-label">Header label</label>
          <input id="vf-label" class="input" value="${escapeHTML(v.label)}" />
        </div>
        <div class="field">
          <label for="vf-sub">Subtitle</label>
          <input id="vf-sub" class="input" value="${escapeHTML(v.subtitle)}" />
        </div>
        <div class="field">
          <label for="vf-prefix">Opening phrase</label>
          <input id="vf-prefix" class="input" value="${escapeHTML(v.prefix)}" />
        </div>
        <div class="field">
          <label for="vf-high">Highlighted pink phrase</label>
          <input id="vf-high" class="input" value="${escapeHTML(v.highlight)}" />
        </div>
        <div class="field">
          <label for="vf-suf">Closing phrase (optional)</label>
          <input id="vf-suf" class="input" value="${escapeHTML(v.suffix || '')}" />
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" class="btn btn-primary">Save vision</button>
      </div>
    </form>
  `);
  backdrop.querySelector('#vision-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.updateVision({
      label: backdrop.querySelector('#vf-label').value.trim() || 'PROJECT 2027 · VISION',
      subtitle: backdrop.querySelector('#vf-sub').value.trim(),
      prefix: backdrop.querySelector('#vf-prefix').value,
      highlight: backdrop.querySelector('#vf-high').value,
      suffix: backdrop.querySelector('#vf-suf').value,
    });
    closeModal();
    showToast('Vision saved offline');
  });
}

/* ---------------------------------------------------------
   5. ENERGY LOG POPOVER MODAL
   --------------------------------------------------------- */
function openEnergyModal(iso) {
  const existing = store.getEnergy(iso);
  let level = existing?.level || 3;
  const labels = ['', 'Low', 'Gentle', 'Steady', 'Bright', 'Peak'];
  const colors = ['var(--energy-1)', 'var(--energy-1)', 'var(--energy-2)', 'var(--energy-3)', 'var(--energy-4)', 'var(--energy-5)'];

  const backdrop = openModalShell(`
    <div class="modal-head">
      <div>
        <h2 class="modal-title">Energy check-in</h2>
        <div class="card-caption">${escapeHTML(formatLongDate(iso))}</div>
      </div>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="energy-form">
      <div class="modal-body">
        <div class="field">
          <label>How was your energy?</label>
          <div class="energy-picker" id="ep-grid">
            ${[1, 2, 3, 4, 5].map(n => `
              <button type="button" class="energy-pick-btn ${level === n ? 'active' : ''}" data-lvl="${n}" style="background:${colors[n]};color:${n >= 4 ? '#fffafd' : 'var(--ink)'};">
                <strong style="font-size:15px;">${n * 20}%</strong>
                <span>${labels[n]}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <label for="ef-note">Short reflection (optional)</label>
          <input id="ef-note" class="input" type="text" placeholder="e.g. Calm & focused morning walk" value="${escapeHTML(existing?.note || '')}" />
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="ef-clear">Clear day</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save energy</button>
        </div>
      </div>
    </form>
  `);

  backdrop.querySelectorAll('[data-lvl]').forEach(btn => {
    btn.addEventListener('click', () => {
      level = Number(btn.dataset.lvl);
      backdrop.querySelectorAll('[data-lvl]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const clr = backdrop.querySelector('#ef-clear');
  if (clr) {
    clr.addEventListener('click', async () => {
      await store.setEnergy(iso, 0);
      closeModal();
      showToast('Energy entry cleared');
    });
  }

  backdrop.querySelector('#energy-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.setEnergy(iso, level, backdrop.querySelector('#ef-note').value);
    closeModal();
    showToast(`Saved ${level * 20}% energy`);
  });
}

/* ---------------------------------------------------------
   6. GOAL ADD / EDIT MODAL
   --------------------------------------------------------- */
function openGoalModal(existing = null) {
  const isEdit = Boolean(existing);
  const g = existing || { label: 'Health', title: '', area: 'health', current: 0, target: 100, unit: '%', notes: '' };
  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">${isEdit ? 'Edit goal' : 'New annual goal'}</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="goal-form">
      <div class="modal-body">
        <div class="field-row">
          <div class="field">
            <label for="gf-label">Short label</label>
            <input id="gf-label" class="input" required value="${escapeHTML(g.label)}" placeholder="Health, Money…" />
          </div>
          <div class="field">
            <label for="gf-area">Balance area</label>
            <select id="gf-area" class="select">
              ${LIFE_AREAS.map(a => `<option value="${a.id}" ${g.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="gf-title">Goal description</label>
          <input id="gf-title" class="input" required value="${escapeHTML(g.title)}" placeholder="e.g. Build calm emergency cushion" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="gf-cur">Current progress</label>
            <input id="gf-cur" class="input" type="number" min="0" step="any" value="${g.current}" />
          </div>
          <div class="field">
            <label for="gf-tgt">Target</label>
            <input id="gf-tgt" class="input" type="number" min="1" step="any" value="${g.target}" />
          </div>
        </div>
        <div class="field">
          <label for="gf-unit">Unit (%, $, books, trips, reels)</label>
          <input id="gf-unit" class="input" value="${escapeHTML(g.unit)}" />
        </div>
        <div class="field">
          <label for="gf-notes">Notes</label>
          <textarea id="gf-notes" class="textarea">${escapeHTML(g.notes || '')}</textarea>
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="gf-delete">${icon('trash')} Delete</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save goal' : 'Add goal'}</button>
        </div>
      </div>
    </form>
  `);
  const del = backdrop.querySelector('#gf-delete');
  if (del) {
    del.addEventListener('click', async () => {
      await store.deleteGoal(existing.id);
      closeModal();
      showToast('Goal deleted');
    });
  }
  backdrop.querySelector('#goal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      label: backdrop.querySelector('#gf-label').value.trim(),
      area: backdrop.querySelector('#gf-area').value,
      title: backdrop.querySelector('#gf-title').value.trim(),
      current: Number(backdrop.querySelector('#gf-cur').value) || 0,
      target: Math.max(1, Number(backdrop.querySelector('#gf-tgt').value) || 1),
      unit: backdrop.querySelector('#gf-unit').value.trim() || '%',
      notes: backdrop.querySelector('#gf-notes').value.trim(),
    };
    if (isEdit) {
      await store.updateGoal(existing.id, payload);
      showToast('Goal updated');
    } else {
      await store.addGoal(payload);
      showToast('Goal added');
    }
    closeModal();
  });
}

/* ---------------------------------------------------------
   7. ANNUAL METRICS QUICK-EDIT MODAL (2027 in Numbers)
   --------------------------------------------------------- */
function openMetricsModal() {
  const m = store.metrics;
  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">Edit annual trackers</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="metrics-form">
      <div class="modal-body">
        <p class="card-caption" style="margin-top:0;">Tasks done, days tracked, habits logged, and weeks left are calculated automatically from your IndexedDB records. Update manual counters below:</p>
        <div class="field-row">
          <div class="field">
            <label for="mf-saved">Saved amount ($)</label>
            <input id="mf-saved" class="input" type="number" min="0" value="${m.savedAmount}" />
          </div>
          <div class="field">
            <label for="mf-books">Books read</label>
            <input id="mf-books" class="input" type="number" min="0" value="${m.booksRead}" />
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="mf-proj">Active projects</label>
            <input id="mf-proj" class="input" type="number" min="0" value="${m.projectsCount}" />
          </div>
          <div class="field">
            <label for="mf-focus">Focus hours</label>
            <input id="mf-focus" class="input" type="number" min="0" value="${m.focusHours}" />
          </div>
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" class="btn btn-primary">Save trackers</button>
      </div>
    </form>
  `);
  backdrop.querySelector('#metrics-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.updateMetrics({
      savedAmount: Math.max(0, Number(backdrop.querySelector('#mf-saved').value) || 0),
      booksRead: Math.max(0, Number(backdrop.querySelector('#mf-books').value) || 0),
      projectsCount: Math.max(0, Number(backdrop.querySelector('#mf-proj').value) || 0),
      focusHours: Math.max(0, Number(backdrop.querySelector('#mf-focus').value) || 0),
    });
    closeModal();
    showToast('Annual trackers updated');
  });
}

/* ---------------------------------------------------------
   8. BACKUP, RESTORE & OFFLINE SETTINGS MODAL
   --------------------------------------------------------- */
function openBackupSettingsModal(tab = 'backup') {
  let pendingImport = null;

  function render() {
    const counts = {
      tasks: store.tasks.length,
      habits: store.habits.length,
      habitLogs: store.habitLogs.length,
      energyLogs: store.energyLogs.length,
      goals: store.goals.length,
    };
    const isOffline = !navigator.onLine;
    const storageMode = db.isFallback() ? 'LocalStorage fallback' : 'IndexedDB (durable)';

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Data &amp; Offline Settings</h2>
          <span class="pill-badge ${isOffline ? 'solid' : ''}">${isOffline ? 'Offline' : 'Local-first'}</span>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div style="margin-bottom:14px;">
          <div class="segmented">
            <button type="button" class="seg-btn ${tab === 'backup' ? 'active' : ''}" data-tab="backup">Backup &amp; Restore</button>
            <button type="button" class="seg-btn ${tab === 'settings' ? 'active' : ''}" data-tab="settings">Preferences</button>
            <button type="button" class="seg-btn ${tab === 'install' ? 'active' : ''}" data-tab="install">Install Guide</button>
          </div>
        </div>

        ${tab === 'backup' ? `
          <div class="info-banner" style="margin-bottom:14px;">
            <strong>100% Local &amp; Private.</strong> Storage engine: <strong>${storageMode}</strong>.
            Your data stays strictly on this device and works with zero internet. Data does <em>not</em> automatically sync across devices — use JSON Export/Import below whenever you want to move or back up your records.
          </div>

          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:14px;text-align:center;">
            ${Object.entries(counts).map(([k, v]) => `
              <div style="background:var(--surface-soft);border:1px solid var(--border-subtle);border-radius:10px;padding:8px 4px;">
                <div style="font-size:16px;font-weight:700;" class="tabular">${v}</div>
                <div style="font-size:9px;color:var(--ink-subtle);text-transform:uppercase;letter-spacing:0.05em;">${k.replace('Logs', ' logs')}</div>
              </div>`).join('')}
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" class="btn btn-primary" id="btn-export-json">${icon('download')} Export JSON Backup</button>
          </div>

          <label class="backup-dropzone" id="import-dropzone" style="display:block;">
            <input type="file" id="import-file-input" accept=".json,application/json" style="display:none;" />
            <div style="color:var(--accent);margin-bottom:6px;">${icon('upload')}</div>
            <strong style="font-size:13px;display:block;margin-bottom:3px;">Import &amp; restore from JSON backup</strong>
            <span class="card-caption">Click to choose a previously exported <code>project-2027-backup-*.json</code> file. It will be validated before overwriting anything.</span>
          </label>

          <div id="import-preview" style="margin-top:12px;"></div>

          <div class="divider"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
            <span class="card-caption">Reset workspace</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-restore-demo">${icon('refresh')} Load Sample Preview</button>
              <button type="button" class="btn btn-danger btn-sm" id="btn-clear-all">${icon('trash')} Clear All Data</button>
            </div>
          </div>
        ` : tab === 'settings' ? `
          <div class="field-row">
            <div class="field">
              <label for="st-year">Planning year</label>
              <input id="st-year" class="input" type="number" min="2024" max="2035" value="${store.settings.year}" />
            </div>
            <div class="field">
              <label for="st-week">Week starts on</label>
              <select id="st-week" class="select">
                <option value="1" ${store.settings.weekStartsOn === 1 ? 'selected' : ''}>Monday</option>
                <option value="0" ${store.settings.weekStartsOn === 0 ? 'selected' : ''}>Sunday</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="st-tint">Theme shortcut</label>
            <button type="button" class="btn btn-soft btn-sm" id="st-open-themes">${icon('palette')} Open Themes &amp; Wallpapers</button>
          </div>
          <label style="display:flex;align-items:center;gap:9px;font-size:12.5px;margin-top:8px;cursor:pointer;">
            <input type="checkbox" id="st-carry" ${store.settings.autoOpenCarryOver ? 'checked' : ''} />
            <span>Automatically open unfinished tasks popup on launch</span>
          </label>
          <div style="margin-top:16px;">
            <button type="button" class="btn btn-primary" id="btn-save-settings">Save preferences</button>
          </div>
        ` : `
          <div class="info-banner" style="margin-bottom:10px;">
            <strong>Windows / macOS / Linux (Desktop):</strong> Run the included launcher in <code>launchers/</code> for an instant standalone offline window with zero internet required — or use the <code>desktop/</code> Electron package to build native installers (<code>.exe</code>, <code>.dmg</code>, <code>.AppImage</code>).
          </div>
          <div class="info-banner" style="margin-bottom:10px;">
            <strong>Android Phone &amp; Tablet:</strong> Open the app URL in Chrome and tap <em>Add to Home screen / Install app</em> for full offline PWA support. A ready-to-build Capacitor config is also included in <code>mobile/</code> for generating a native APK.
          </div>
          <div class="info-banner">
            <strong>iPhone &amp; iPad (iOS):</strong> Open in Safari → tap the <strong>Share</strong> icon → select <strong>Add to Home Screen</strong>. Launch offline anytime from your home screen.
          </div>
        `}
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Done</button>
      </div>
    `, { wide: true });

    backdrop.querySelectorAll('[data-tab]').forEach(b => {
      b.addEventListener('click', () => {
        tab = b.dataset.tab;
        render();
      });
    });

    if (tab === 'backup') {
      backdrop.querySelector('#btn-export-json').addEventListener('click', async () => {
        const c = await downloadBackupJSON();
        showToast(`Exported backup (${c.tasks} tasks, ${c.habits} habits)`);
      });

      const fileInput = backdrop.querySelector('#import-file-input');
      const preview = backdrop.querySelector('#import-preview');
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        const text = await file.text();
        const res = validateBackupJSON(text);
        if (!res.valid) {
          pendingImport = null;
          preview.innerHTML = `<div class="info-banner" style="background:#fdeef3;border-color:#e5a5ba;color:#9d1e48;"><strong>Validation failed:</strong> ${escapeHTML(res.error)}</div>`;
          return;
        }
        pendingImport = res.data;
        preview.innerHTML = `
          <div class="info-banner">
            <strong>Backup validated ✓</strong> Found ${res.counts.tasks} tasks, ${res.counts.habits} habits, ${res.counts.habitLogs} habit logs, ${res.counts.energyLogs} energy logs, ${res.counts.goals} goals.
            ${res.exportedAt ? `<br/><span class="card-caption">Exported ${new Date(res.exportedAt).toLocaleString()}</span>` : ''}
            <div style="margin-top:10px;display:flex;gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-import">Replace current data &amp; restore</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-cancel-import">Cancel</button>
            </div>
          </div>`;
        preview.querySelector('#btn-cancel-import').addEventListener('click', () => {
          pendingImport = null;
          preview.innerHTML = '';
        });
        preview.querySelector('#btn-confirm-import').addEventListener('click', async () => {
          if (!pendingImport) return;
          await restoreFromValidatedBackup(pendingImport);
          closeModal();
          showToast('Backup restored successfully ✨');
        });
      });

      backdrop.querySelector('#btn-restore-demo').addEventListener('click', async () => {
        if (!confirm('Replace your current data with the initial Project 2027 demo dataset? Consider exporting a backup first.')) return;
        await store.restoreDemoData();
        closeModal();
        showToast('Demo data restored');
      });

      backdrop.querySelector('#btn-clear-all').addEventListener('click', async () => {
        if (!confirm('Permanently clear ALL tasks, habits, logs, and goals on this device?')) return;
        await store.resetToEmpty();
        closeModal();
        showToast('All local data cleared');
      });
    } else if (tab === 'settings') {
      backdrop.querySelector('#st-open-themes')?.addEventListener('click', () => openThemeModal());
      backdrop.querySelector('#btn-save-settings').addEventListener('click', async () => {
        await store.updateSettings({
          year: Number(backdrop.querySelector('#st-year').value) || 2027,
          weekStartsOn: Number(backdrop.querySelector('#st-week').value),
          autoOpenCarryOver: backdrop.querySelector('#st-carry').checked,
        });
        closeModal();
        showToast('Preferences saved');
      });
    }
  }

  render();
}

/* ---------------------------------------------------------
   9. THEMES & CARTOON WALLPAPERS PICKER MODAL
   --------------------------------------------------------- */
function openThemeModal() {
  function render() {
    const mode = store.settings.mode || 'light';
    const activeTheme = store.settings.theme || 'blush';
    const opacity = Number(store.settings.wallpaperOpacity ?? 72);

    const tiles = THEMES.map(t => {
      const bgStyle = t.wallpaper
        ? `background-image:url('./wallpapers/${t.wallpaper}')`
        : `background:linear-gradient(135deg, ${mode === 'dark' ? '#252131, #191622' : '#f7f5f9, #e6e2ec'})`;
      return `
        <button type="button" class="theme-tile ${activeTheme === t.id ? 'active' : ''}" data-pick-theme="${t.id}">
          <div class="theme-thumb" style="${bgStyle}">
            <span class="theme-swatch-dot" style="background:${t.swatch}"></span>
          </div>
          <div class="theme-tile-meta">
            <div class="theme-tile-name">${escapeHTML(t.name)}</div>
            <div class="theme-tile-desc">${escapeHTML(t.desc)}</div>
          </div>
        </button>`;
    }).join('');

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Themes &amp; Wallpapers</h2>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
          <span class="micro-label">APPEARANCE</span>
          <div class="segmented" role="tablist" aria-label="Light or Dark mode">
            <button type="button" class="seg-btn ${mode === 'light' ? 'active' : ''}" data-pick-mode="light">${icon('sun')} Light</button>
            <button type="button" class="seg-btn ${mode === 'dark' ? 'active' : ''}" data-pick-mode="dark">${icon('moon')} Dark</button>
          </div>
        </div>

        <div class="micro-label" style="margin-bottom:10px;">CARTOON WALLPAPER THEMES (OFFLINE)</div>
        <div class="theme-grid">${tiles}</div>

        <div style="margin-top:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="micro-label">WALLPAPER SOFTNESS</span>
            <span class="card-caption tabular">${opacity}%</span>
          </div>
          <input type="range" id="wp-opacity" min="0" max="100" value="${opacity}" style="width:100%;accent-color:var(--accent);" />
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-primary" data-close-modal>Done</button>
      </div>
    `, { wide: true });

    backdrop.querySelectorAll('[data-pick-mode]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await store.updateSettings({ mode: btn.dataset.pickMode });
        render();
      });
    });

    backdrop.querySelectorAll('[data-pick-theme]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await store.selectTheme(btn.dataset.pickTheme);
        render();
      });
    });

    const slider = backdrop.querySelector('#wp-opacity');
    slider?.addEventListener('input', () => {
      const val = Number(slider.value);
      document.documentElement.style.setProperty('--wallpaper-opacity', String(val / 100));
    });
    slider?.addEventListener('change', async () => {
      await store.updateSettings({ wallpaperOpacity: Number(slider.value) });
      render();
    });
  }

  render();
}

/* ---------------------------------------------------------
   10. HOURLY OS / PHONE REMINDERS MODAL
   --------------------------------------------------------- */
function openRemindersModal() {
  function render() {
    const cfg = getNotifConfig();
    const supported = notificationsSupported();
    const perm = supported ? Notification.permission : 'unsupported';

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Hourly Reminders</h2>
          <span class="pill-badge ${cfg.enabled && perm === 'granted' ? 'solid' : 'muted'}">
            ${cfg.enabled && perm === 'granted' ? 'Active' : perm === 'denied' ? 'Blocked' : 'Off'}
          </span>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="info-banner" style="margin-bottom:14px;">
          <strong>Outside-the-app notifications:</strong> Shows real system banners on your laptop or phone.
          <br/>
          <span class="card-caption">Honest limit: Because luma is 100% offline with zero server, live background notifications run whenever your browser/PWA is open or waking. For <strong>guaranteed every-hour alarms on iPhone/Android even when closed</strong>, use the 1-click Calendar Alarms button below!</span>
        </div>

        <label style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--surface-soft);border:1px solid var(--border-subtle);border-radius:12px;margin-bottom:14px;cursor:pointer;">
          <div>
            <strong style="font-size:13.5px;display:block;">Enable automatic reminders</strong>
            <span class="card-caption">Sends a gentle OS banner every ${cfg.intervalMinutes} min</span>
          </div>
          <input type="checkbox" id="rem-enabled" ${cfg.enabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent);" />
        </label>

        <div class="field-row">
          <div class="field">
            <label for="rem-interval">Repeat every</label>
            <select id="rem-interval" class="select">
              <option value="30" ${Number(cfg.intervalMinutes) === 30 ? 'selected' : ''}>30 minutes</option>
              <option value="60" ${Number(cfg.intervalMinutes) === 60 ? 'selected' : ''}>1 hour</option>
              <option value="120" ${Number(cfg.intervalMinutes) === 120 ? 'selected' : ''}>2 hours</option>
            </select>
          </div>
          <div class="field">
            <label>Active hours</label>
            <div style="display:flex;align-items:center;gap:6px;">
              <input id="rem-start" class="input" type="number" min="0" max="23" value="${cfg.quietEnd}" title="Start hour (0-23)" />
              <span class="card-caption">to</span>
              <input id="rem-end" class="input" type="number" min="0" max="23" value="${cfg.quietStart}" title="End hour (0-23)" />
            </div>
          </div>
        </div>

        <div class="field">
          <label for="rem-msg">Notification message</label>
          <input id="rem-msg" class="input" type="text" value="${escapeHTML(cfg.message)}" />
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-soft btn-sm" id="rem-test">${icon('bell')} Send Test Notification</button>
          <button type="button" class="btn btn-secondary btn-sm" id="rem-ics">${icon('calendar')} Phone Alarms (.ics)</button>
        </div>

        ${perm === 'denied' ? `<p class="card-caption" style="color:var(--danger-ink);margin-top:10px;">Notifications are blocked in your browser settings. Allow notifications for this site to receive banners.</p>` : ''}
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span class="card-caption">All progress saves automatically on this device.</span>
          <button type="button" class="add-inline-btn" id="rem-open-backup">Backup / Export JSON</button>
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Close</button>
        <button type="button" class="btn btn-primary" id="rem-save">Save reminders</button>
      </div>
    `);

    backdrop.querySelector('#rem-test')?.addEventListener('click', async () => {
      const p = await requestNotificationPermission();
      if (p !== 'granted') {
        showToast('Please allow browser notifications first');
        render();
        return;
      }
      const ok = await showNativeNotification('luma 🧿', backdrop.querySelector('#rem-msg').value || 'Hourly check-in works!');
      showToast(ok ? 'Test notification sent!' : 'Notification unavailable in this context');
      render();
    });

    backdrop.querySelector('#rem-ics')?.addEventListener('click', () => {
      downloadHourlyCalendarICS();
      showToast('Downloaded hourly phone alarms (.ics)');
    });

    backdrop.querySelector('#rem-open-backup')?.addEventListener('click', () => {
      openBackupSettingsModal('backup');
    });

    backdrop.querySelector('#rem-save')?.addEventListener('click', async () => {
      const wantOn = backdrop.querySelector('#rem-enabled').checked;
      if (wantOn) {
        const p = await requestNotificationPermission();
        if (p !== 'granted') {
          showToast('Permission needed for outside-app alerts');
        }
      }
      await saveNotifConfig({
        enabled: wantOn,
        intervalMinutes: Number(backdrop.querySelector('#rem-interval').value) || 60,
        quietEnd: Math.max(0, Math.min(23, Number(backdrop.querySelector('#rem-start').value) || 8)),
        quietStart: Math.max(0, Math.min(23, Number(backdrop.querySelector('#rem-end').value) || 22)),
        message: backdrop.querySelector('#rem-msg').value.trim() || 'Check in with luma ✨',
      });
      closeModal();
      showToast(wantOn ? 'Hourly reminders enabled 🔔' : 'Reminders paused');
    });
  }

  render();
}


/* ===== js/views/dashboard.js ===== */
/* =========================================================
   LUMA — MINIMALIST 2027 DASHBOARD
   Airy, calm, uncluttered · Frosted glass over cartoon themes
   ========================================================= */







function renderDashboard(container) {
  const ref = store.selectedDate || defaultStartISO();
  const v = store.vision;
  const nums = store.getYearNumbers();
  const weekTasks = store.getTasksThisWeek(ref);
  const weekHabits = store.getHabitsThisWeek(ref);
  const balance = store.getLifeBalance();
  const energyStats = store.getEnergyStats(ref);
  const overdueCount = store.getOverdueTasks().length;
  const dayTasks = store.getTasksForDate(ref);

  // Calm right panel: Today's habits (or clean empty state with 1-tap starter chips!)
  const habitsBodyHTML = store.habits.length ? `
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${store.habits.slice(0, 7).map(h => {
        const done = store.isHabitDone(h, ref);
        const val = store.getHabitValue(h.id, ref);
        return `
          <div class="habit-mini-row ${done ? 'done' : ''}" style="padding:8px 10px;background:var(--surface-soft);border:1px solid var(--border-subtle);border-radius:12px;">
            <div class="habit-mini-left">
              <button class="check-circle sm ${done ? 'checked' : ''}" data-toggle-habit="${h.id}" aria-label="Toggle ${escapeHTML(h.name)}">${icon('check')}</button>
              <span class="habit-mini-name">${escapeHTML(h.name)}</span>
            </div>
            <span class="card-caption tabular">${h.target > 1 ? `${val}/${h.target}` : (done ? 'done' : '')}</span>
          </div>`;
      }).join('')}
      ${store.habits.length > 7 ? `<button class="add-inline-btn" data-nav="habits" style="align-self:flex-start;margin-top:4px;">View all ${store.habits.length} habits →</button>` : ''}
    </div>` : `
    <div class="empty-state" style="padding:18px 8px;">
      <strong>Start gentle</strong>
      Add your first habit, or tap a quick starter:
      <div class="starter-chips">
        ${STARTER_HABIT_TEMPLATES.map((tpl, i) => `
          <button type="button" class="starter-chip" data-starter-idx="${i}">
            ${icon(tpl.icon)} ${escapeHTML(tpl.name)}
          </button>`).join('')}
      </div>
    </div>`;

  // Compact Today's tasks list inside same right stack (at most 4 clean rows)
  const tasksPreviewHTML = dayTasks.length ? `
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${dayTasks.slice(0, 4).map(tk => `
        <div class="habit-mini-row ${tk.completed ? 'done' : ''}" style="padding:8px 10px;background:var(--surface-soft);border:1px solid var(--border-subtle);border-radius:12px;">
          <div class="habit-mini-left">
            <button class="check-circle sm ${tk.completed ? 'checked' : ''}" data-toggle-task="${tk.id}" aria-label="Toggle ${escapeHTML(tk.title)}">${icon('check')}</button>
            <span class="habit-mini-name" style="${tk.completed ? 'text-decoration:line-through;opacity:.65;' : ''}">${escapeHTML(tk.title)}</span>
          </div>
          ${tk.timeLabel ? `<span class="card-caption">${escapeHTML(tk.timeLabel)}</span>` : ''}
        </div>`).join('')}
      ${dayTasks.length > 4 ? `<button class="add-inline-btn" data-nav="today" style="align-self:flex-start;">View all ${dayTasks.length} tasks →</button>` : ''}
    </div>` : `
    <div class="empty-state" style="padding:14px 8px;">
      No tasks for ${escapeHTML(formatShortDate(ref))} yet.
      <div style="margin-top:8px;">
        <button class="btn btn-soft btn-sm" id="dash-add-task">${icon('plus')} Add task</button>
      </div>
    </div>`;

  container.innerHTML = `
    <div class="dash-grid view-enter">
      <!-- Top Minimal Header: Vision + 4 Clean 2027 Numbers -->
      <div class="dash-top-row">
        <section class="card card-hoverable vision-card" id="vision-card" role="button" tabindex="0" title="Click to edit your vision">
          <div class="card-head" style="margin-bottom:8px;">
            <span class="micro-label">${escapeHTML(v.label)}</span>
            <span class="vision-edit-hint">${icon('edit')} Edit</span>
          </div>
          <h1 class="vision-quote">${escapeHTML(v.prefix)}<span class="highlight">${escapeHTML(v.highlight)}</span>${escapeHTML(v.suffix || '')}</h1>
          ${cardDoodleHTML(store.settings.theme)}
        </section>

        <section class="card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px 20px;">
          <div class="card-head" style="margin-bottom:10px;">
            <span class="micro-label">${store.settings.year}</span>
            <div style="display:flex;gap:6px;">
              <button class="btn-icon" id="dash-mode-btn" style="width:26px;height:26px;" title="Toggle Light / Dark mode" aria-label="Toggle Light or Dark mode">${icon(store.settings.mode === 'dark' ? 'sun' : 'moon')}</button>
              <button class="btn-icon" id="dash-theme-btn" style="width:26px;height:26px;" title="Choose theme & wallpaper" aria-label="Choose theme">${icon('palette')}</button>
            </div>
          </div>
          <div class="numbers-grid" style="grid-template-columns:repeat(4,minmax(0,1fr));">
            <button class="num-tile" data-nav="today"><span class="num-val">${nums.tasksDone}</span><span class="num-lbl">Tasks</span></button>
            <button class="num-tile" data-nav="habits"><span class="num-val">${nums.habitsLogged}</span><span class="num-lbl">Habits</span></button>
            <button class="num-tile" data-nav="energy"><span class="num-val">${nums.trackedDays}</span><span class="num-lbl">Days</span></button>
            <button class="num-tile" data-nav="calendar"><span class="num-val">${nums.weeksLeft}</span><span class="num-lbl">Weeks left</span></button>
          </div>
        </section>
      </div>

      <!-- Main Calm 2-Column Layout -->
      <div class="dash-minimal-row">
        <!-- Left: 2027 Life Balance Wheel + 3 Quiet Mini Charts -->
        <div class="dash-side-stack">
          <section class="card card-hoverable balance-card" style="padding:20px 22px 18px;">
            <div class="card-head" style="align-items:flex-start;margin-bottom:4px;">
              <div>
                <h2 class="balance-title"><span class="yr">${store.settings.year}</span> Life Balance</h2>
                <div class="balance-subtitle">${balance.avg ? `Average ${balance.avg}% across 5 areas` : 'Log tasks, habits, or goals to grow your wheel'}</div>
              </div>
              <button class="btn-icon" data-nav="balance" title="Open Life Balance">${icon('chevronRight')}</button>
            </div>
            <div class="balance-wheel-wrap" style="min-height:245px;">
              ${renderLifeBalanceWheel(balance.areas, 270)}
            </div>
            <div class="balance-legend">
              ${balance.areas.map(a => `
                <button class="legend-pill" data-nav="balance">
                  <span class="legend-dot" style="background:${a.color}"></span>
                  <span>${escapeHTML(a.name)}</span>
                  <strong class="tabular">${a.score}%</strong>
                </button>`).join('')}
            </div>
          </section>

          <div class="dash-mini-strip">
            <section class="card card-hoverable" style="padding:14px 15px;cursor:pointer;" data-nav="today">
              <div class="card-head" style="margin-bottom:6px;">
                <span class="micro-label">Tasks</span>
                ${overdueCount ? `<button class="pill-badge" id="dash-overdue-btn">${overdueCount}</button>` : `<span class="card-caption tabular">${weekTasks.done}/${weekTasks.total}</span>`}
              </div>
              ${renderWeeklyTasksChart(weekTasks.byDay)}
            </section>

            <section class="card card-hoverable" style="padding:14px 15px;cursor:pointer;" data-nav="habits">
              <div class="card-head" style="margin-bottom:6px;">
                <span class="micro-label">Habits</span>
                <span class="card-caption tabular">${weekHabits.avg}%</span>
              </div>
              ${renderHabitsSparkline(weekHabits.byDay, weekHabits.avg)}
            </section>

            <section class="card card-hoverable" style="padding:14px 15px;cursor:pointer;" id="dash-energy-card">
              <div class="card-head" style="margin-bottom:6px;">
                <span class="micro-label">Energy</span>
                <span class="card-caption tabular">${energyStats.avg}%</span>
              </div>
              ${renderEnergyMiniBars(energyStats.recent)}
            </section>
          </div>
        </div>

        <!-- Right: Quiet Focus (Tasks + Habits for active day) -->
        <div class="dash-side-stack">
          <section class="card" style="padding:20px 22px;">
            <div class="card-head" style="margin-bottom:12px;">
              <span class="micro-label">PLAN · ${escapeHTML(formatShortDate(ref).toUpperCase())}</span>
              <button class="btn-icon" style="width:26px;height:26px;" id="dash-add-task-icon" title="Add task">${icon('plus')}</button>
            </div>
            ${tasksPreviewHTML}
          </section>

          <section class="card" style="padding:20px 22px;flex:1;">
            <div class="card-head" style="margin-bottom:12px;">
              <span class="micro-label">HABITS</span>
              <button class="btn-icon" style="width:26px;height:26px;" id="dash-add-habit-icon" title="Add habit">${icon('plus')}</button>
            </div>
            ${habitsBodyHTML}
            ${cardDoodleHTML(store.settings.theme)}
          </section>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#vision-card')?.addEventListener('click', () => openVisionModal());
  container.querySelector('#dash-mode-btn')?.addEventListener('click', () => store.toggleMode());
  container.querySelector('#dash-theme-btn')?.addEventListener('click', () => openThemeModal());
  container.querySelector('#dash-add-task')?.addEventListener('click', () => openTaskModal(null, { date: ref }));
  container.querySelector('#dash-add-task-icon')?.addEventListener('click', () => openTaskModal(null, { date: ref }));
  container.querySelector('#dash-add-habit-icon')?.addEventListener('click', () => openHabitModal());
  container.querySelector('#dash-energy-card')?.addEventListener('click', () => {
    if (store.energyLogs.length) store.setRoute('energy');
    else openEnergyModal(ref);
  });
  container.querySelector('#dash-overdue-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openCarryOverPopup();
  });
  container.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('#dash-overdue-btn')) return;
      store.setRoute(el.dataset.nav);
    });
  });
  container.querySelectorAll('[data-toggle-habit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await store.toggleHabit(btn.dataset.toggleHabit, ref);
    });
  });
  container.querySelectorAll('[data-toggle-task]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await store.toggleTask(btn.dataset.toggleTask);
    });
  });
  container.querySelectorAll('[data-starter-idx]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const tpl = STARTER_HABIT_TEMPLATES[Number(btn.dataset.starterIdx)];
      if (!tpl) return;
      await store.addHabit(tpl);
      showToast(`Added "${tpl.name}"`);
    });
  });
  container.querySelectorAll('.wheel-wedge').forEach(w => {
    w.addEventListener('click', () => store.setRoute('balance'));
  });
}


/* ===== js/views/today.js ===== */
/* =========================================================
   PROJECT 2027 — TODAY DAILY PLANNER & TODAY'S HABITS
   Exact split-view match to Frames 00:03, 00:04, 00:06, 00:07
   Full drag-and-drop between Morning, Afternoon & Evening
   ========================================================= */





function renderTodayView(container) {
  const iso = store.selectedDate;
  const startRef = defaultStartISO();
  const isRealToday = iso === startRef;
  const activeSlot = isRealToday ? currentSlot() : null;
  const dayTasks = store.getTasksForDate(iso);
  const doneCount = dayTasks.filter(t => t.completed).length;
  const overdueCount = store.getOverdueTasks().length;

  const slots = [
    { id: 'morning', label: 'MORNING' },
    { id: 'afternoon', label: 'AFTERNOON' },
    { id: 'evening', label: 'EVENING' },
  ];

  const tasksSectionsHTML = slots.map(slot => {
    const items = dayTasks
      .filter(t => (t.slot || 'morning') === slot.id)
      .sort((a, b) => Number(a.completed) - Number(b.completed) || (b.priority === 'high' ? 1 : 0) - (a.priority === 'high' ? 1 : 0));

    return `
      <section class="today-section">
        <div class="today-section-head">
          <div class="today-section-label">
            <span>${slot.label}</span>
            ${activeSlot === slot.id ? `<span class="pill-badge solid">NOW</span>` : ''}
          </div>
          <button class="add-inline-btn" data-add-slot="${slot.id}">${icon('plus')} Add</button>
        </div>
        <div class="task-list" data-drop-slot="${slot.id}">
          ${items.length ? items.map(task => `
            <div class="task-row ${task.completed ? 'done' : ''}" draggable="true" data-task-id="${task.id}">
              <button class="check-circle ${task.completed ? 'checked' : ''}" data-toggle-task="${task.id}" aria-label="Toggle ${escapeHTML(task.title)}">${icon('check')}</button>
              <div class="task-body" data-edit-task="${task.id}">
                <div class="task-title">${escapeHTML(task.title)}</div>
                <div class="task-meta">
                  ${task.timeLabel ? `<span>${escapeHTML(task.timeLabel)}</span>` : ''}
                  <span>${escapeHTML(task.category || 'LIFE')}</span>
                </div>
              </div>
              <div class="task-actions">
                <button class="flag-btn ${task.priority === 'high' ? 'high' : ''}" data-toggle-prio="${task.id}" title="Toggle priority flag" aria-label="Toggle priority">${icon('flag')}</button>
              </div>
            </div>
          `).join('') : `
            <div style="padding:10px 12px;border:1px dashed var(--border-subtle);border-radius:11px;font-size:11.5px;color:var(--ink-subtle);">
              Drop a task here or click + Add
            </div>`}
        </div>
      </section>`;
  }).join('');

  // Exact Today's Habits list order from Frames 00:03 & 00:04 (Water first with pill glasses!)
  const orderedHabits = [...store.habits].sort((a, b) => {
    if (a.target > 1 && b.target <= 1) return -1;
    if (b.target > 1 && a.target <= 1) return 1;
    return (a.order ?? 99) - (b.order ?? 99);
  });

  const habitsListHTML = orderedHabits.length ? orderedHabits.map(h => {
    const val = store.getHabitValue(h.id, iso);
    const target = h.target || 1;
    const isDone = val >= target;
    const streak = store.getHabitStreak(h.id);

    if (target > 1) {
      const pills = Array.from({ length: target }, (_, i) => {
        const filled = i < val;
        return `<button class="water-pill ${filled ? 'filled' : ''}" data-set-habit="${h.id}" data-val="${i + 1}" title="Set ${escapeHTML(h.name)} to ${i + 1}/${target}" aria-label="${escapeHTML(h.name)} ${i + 1}">${icon(h.icon || 'droplet')}</button>`;
      }).join('');
      return `
        <div class="th-row counter-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div class="th-left" style="cursor:pointer;" data-edit-habit="${h.id}">
              <div class="th-icon-well">${icon(h.icon || 'droplet')}</div>
              <div>
                <div class="th-name">${escapeHTML(h.name)}</div>
                <div class="th-sub">${streak ? `${streak}-day streak` : `Daily goal: ${target} ${escapeHTML(h.unit || '')}`}</div>
              </div>
            </div>
            <span class="water-count">${val} / ${target}</span>
          </div>
          <div class="water-row">
            <div class="water-pills">${pills}</div>
          </div>
        </div>`;
    }

    return `
      <div class="th-row">
        <div class="th-left" style="cursor:pointer;" data-edit-habit="${h.id}">
          <div class="th-icon-well">${icon(h.icon || 'sparkles')}</div>
          <div>
            <div class="th-name">${escapeHTML(h.name)}</div>
            <div class="th-sub">${streak ? `${streak}-day streak` : escapeHTML(h.category)}</div>
          </div>
        </div>
        <button class="check-circle ${isDone ? 'checked' : ''}" data-toggle-habit="${h.id}" aria-label="Toggle ${escapeHTML(h.name)}">${icon('check')}</button>
      </div>`;
  }).join('') : `
    <div class="empty-state">
      <strong>No habits yet</strong>
      Add your own with <code>+</code> or tap a quick starter:
      <div class="starter-chips">
        ${STARTER_HABIT_TEMPLATES.map((tpl, i) => `
          <button type="button" class="starter-chip" data-starter-idx="${i}">
            ${icon(tpl.icon)} ${escapeHTML(tpl.name)}
          </button>`).join('')}
      </div>
    </div>`;

  container.innerHTML = `
    <div class="today-split view-enter">
      <!-- Left: Today Daily Planner -->
      <section class="card today-card">
        <div class="today-header">
          <div>
            <h1 class="today-title">${escapeHTML(relativeDayLabel(iso))}</h1>
            <div class="today-date-nav">
              <button class="btn-icon" style="width:24px;height:24px;" id="prev-day" aria-label="Previous day">${icon('chevronLeft')}</button>
              <span>${escapeHTML(formatShortDate(iso))}</span>
              <button class="btn-icon" style="width:24px;height:24px;" id="next-day" aria-label="Next day">${icon('chevronRight')}</button>
              <span style="opacity:.4;margin:0 2px;">|</span>
              <button class="btn-icon" style="width:24px;height:24px;" id="prev-year-day" aria-label="Previous year">${icon('chevronLeft')}</button>
              <span class="tabular" style="font-weight:600;color:var(--ink-secondary);">${fromISO(iso).getFullYear()}</span>
              <button class="btn-icon" style="width:24px;height:24px;" id="next-year-day" aria-label="Next year">${icon('chevronRight')}</button>
              ${!isRealToday ? `<button class="pill-badge" id="jump-today" style="margin-left:4px;">Back to today</button>` : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
            ${overdueCount ? `<button class="pill-badge" id="open-carry-btn" title="Review unfinished tasks from earlier days">${icon('inbox')} ${overdueCount} pending</button>` : ''}
            <span class="pill-badge muted tabular">${doneCount}/${dayTasks.length}</span>
            <button class="btn btn-primary btn-sm" id="add-task-top">${icon('plus')} Task</button>
          </div>
        </div>

        ${tasksSectionsHTML}
      </section>

      <!-- Right: Today's Habits -->
      <section class="card today-habits-card">
        <div class="card-head" style="margin-bottom:14px;">
          <span class="micro-label">TODAY'S HABITS</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="pill-badge">${isRealToday ? 'TODAY' : escapeHTML(formatShortDate(iso).toUpperCase())}</span>
            <button class="btn-icon" style="width:26px;height:26px;" id="add-habit-top" title="Add new habit">${icon('plus')}</button>
          </div>
        </div>
        <div class="th-list">${habitsListHTML}</div>
      </section>
    </div>
  `;

  // Date navigation
  container.querySelector('#prev-day')?.addEventListener('click', () => store.setSelectedDate(addDays(iso, -1)));
  container.querySelector('#next-day')?.addEventListener('click', () => store.setSelectedDate(addDays(iso, 1)));
  const shiftYear = (delta) => {
    const d = fromISO(iso);
    d.setFullYear(d.getFullYear() + delta);
    store.setSelectedDate(toISO(d));
  };
  container.querySelector('#prev-year-day')?.addEventListener('click', () => shiftYear(-1));
  container.querySelector('#next-year-day')?.addEventListener('click', () => shiftYear(1));
  container.querySelector('#jump-today')?.addEventListener('click', () => store.setSelectedDate(defaultStartISO()));
  container.querySelectorAll('[data-starter-idx]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const tpl = STARTER_HABIT_TEMPLATES[Number(btn.dataset.starterIdx)];
      if (!tpl) return;
      await store.addHabit(tpl);
      showToast(`Added "${tpl.name}"`);
    });
  });
  container.querySelector('#open-carry-btn')?.addEventListener('click', () => openCarryOverPopup());
  container.querySelector('#add-task-top')?.addEventListener('click', () => openTaskModal(null, { date: iso, slot: activeSlot || 'morning' }));
  container.querySelector('#add-habit-top')?.addEventListener('click', () => openHabitModal());

  container.querySelectorAll('[data-add-slot]').forEach(btn => {
    btn.addEventListener('click', () => openTaskModal(null, { date: iso, slot: btn.dataset.addSlot }));
  });

  // Task actions
  container.querySelectorAll('[data-toggle-task]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.toggleTask;
      const updated = await store.toggleTask(id);
      if (updated) {
        showToast(updated.completed ? 'Task completed ✨' : 'Marked as pending', 'Undo', () => store.toggleTask(id));
      }
    });
  });

  container.querySelectorAll('[data-edit-task]').forEach(el => {
    el.addEventListener('click', () => {
      const t = store.tasks.find(x => x.id === el.dataset.editTask);
      if (t) openTaskModal(t);
    });
  });

  container.querySelectorAll('[data-toggle-prio]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const t = store.tasks.find(x => x.id === btn.dataset.togglePrio);
      if (!t) return;
      await store.updateTask(t.id, { priority: t.priority === 'high' ? 'normal' : 'high' });
    });
  });

  // Drag-and-drop between Morning, Afternoon, Evening
  let draggedId = null;
  container.querySelectorAll('.task-row[draggable="true"]').forEach(row => {
    row.addEventListener('dragstart', (e) => {
      draggedId = row.dataset.taskId;
      row.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', draggedId);
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('dragging');
      container.querySelectorAll('.task-list').forEach(l => l.classList.remove('drag-over'));
    });
  });
  container.querySelectorAll('[data-drop-slot]').forEach(list => {
    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      list.classList.add('drag-over');
    });
    list.addEventListener('dragleave', () => list.classList.remove('drag-over'));
    list.addEventListener('drop', async (e) => {
      e.preventDefault();
      list.classList.remove('drag-over');
      const id = draggedId || e.dataTransfer.getData('text/plain');
      const slot = list.dataset.dropSlot;
      if (id && slot) {
        await store.moveTask(id, iso, slot);
        showToast(`Moved to ${slot}`);
      }
      draggedId = null;
    });
  });

  // Habit interactions (counter pills + boolean toggles)
  container.querySelectorAll('[data-set-habit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.setHabit;
      const targetVal = Number(btn.dataset.val);
      const cur = store.getHabitValue(id, iso);
      // Clicking the current filled top glass decrements by 1; otherwise sets exact count
      const next = targetVal === cur ? cur - 1 : targetVal;
      await store.setHabitValue(id, iso, next);
    });
  });
  container.querySelectorAll('[data-toggle-habit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await store.toggleHabit(btn.dataset.toggleHabit, iso);
    });
  });
  container.querySelectorAll('[data-edit-habit]').forEach(el => {
    el.addEventListener('click', () => {
      const h = store.habits.find(x => x.id === el.dataset.editHabit);
      if (h) openHabitModal(h);
    });
  });
}


/* ===== js/views/habits.js ===== */
/* =========================================================
   PROJECT 2027 — HABITS 2×2 CATEGORY OVERVIEW GRID
   Exact visual match to Frame 00:05 (Today | Week | Year)
   ========================================================= */




function renderHabitsView(container) {
  const range = store.habitsRange; // today | week | year
  const t = store.selectedDate || defaultStartISO();
  const weekDates = getWeekDates(t, store.settings.weekStartsOn);
  const year = store.settings.year || 2027;

  const cardsHTML = HABIT_CATEGORIES.map(cat => {
    const list = store.habits.filter(h => h.category === cat);
    const activeCount = list.length;

    const rowsHTML = list.length ? list.map(h => {
      const target = h.target || 1;
      if (range === 'today') {
        const val = store.getHabitValue(h.id, t);
        const pct = Math.min(100, Math.round((val / target) * 100));
        return `
          <div class="habit-row-item">
            <div class="habit-row-top">
              <span class="habit-row-name" data-edit-habit="${h.id}">
                <button class="check-circle sm ${val >= target ? 'checked' : ''}" data-toggle-habit="${h.id}" aria-label="Toggle ${escapeHTML(h.name)}">${icon('check')}</button>
                <span>${escapeHTML(h.name)}</span>
              </span>
              <span class="habit-row-pct">${val}/${target} · ${pct}%</span>
            </div>
            <div class="thin-track" style="height:8px;">
              <div class="thin-fill" style="width:${pct}%"></div>
            </div>
          </div>`;
      }

      if (range === 'year') {
        const monthly = Array.from({ length: 12 }, (_, m) => {
          const prefix = `${year}-${String(m + 1).padStart(2, '0')}-`;
          const logs = store.habitLogs.filter(l => l.habitId === h.id && l.date.startsWith(prefix));
          const sum = logs.reduce((s, l) => s + Math.min(1, l.value / target), 0);
          const pct = Math.min(100, Math.round((sum / 28) * 100));
          return { month: MONTHS_SHORT[m], pct };
        });
        const avg = Math.round(monthly.reduce((s, x) => s + x.pct, 0) / 12);
        return `
          <div class="habit-row-item">
            <div class="habit-row-top">
              <span class="habit-row-name" data-edit-habit="${h.id}">${icon(h.icon || 'sparkles')} <span>${escapeHTML(h.name)}</span></span>
              <span class="habit-row-pct">${avg}% avg</span>
            </div>
            <div class="habit-seg-bar cols-12">
              ${monthly.map(m => `<span class="habit-seg-cell ${m.pct >= 65 ? 'on' : m.pct >= 25 ? 'partial' : ''}" title="${m.month}: ${m.pct}%"></span>`).join('')}
            </div>
          </div>`;
      }

      // Default: 'week' view (exact segmented rounded bar aesthetic from Frame 00:05!)
      const pct = store.getHabitRateInDates(h, weekDates);
      const streak = store.getHabitStreak(h.id);
      return `
        <div class="habit-row-item">
          <div class="habit-row-top">
            <span class="habit-row-name" data-edit-habit="${h.id}">
              <span>${escapeHTML(h.name)}</span>
              ${streak >= 3 ? `<span class="pill-badge" style="padding:1px 6px;font-size:8.5px;">${streak}d</span>` : ''}
            </span>
            <span class="habit-row-pct">${pct}%</span>
          </div>
          <div class="habit-seg-bar cols-7">
            ${weekDates.map(iso => {
              const val = store.getHabitValue(h.id, iso);
              const cls = val >= target ? 'on' : val > 0 ? 'partial' : '';
              const dow = WEEKDAYS_SHORT[fromISO(iso).getDay()];
              return `<button class="habit-seg-cell ${cls}" data-cell-habit="${h.id}" data-cell-date="${iso}" title="${dow} (${iso}): ${val}/${target} — click to toggle" aria-label="${escapeHTML(h.name)} ${dow}"></button>`;
            }).join('')}
          </div>
          <div class="habit-seg-labels">
            ${weekDates.map(iso => `<span>${WEEKDAYS_SHORT[fromISO(iso).getDay()].slice(0, 1)}</span>`).join('')}
          </div>
        </div>`;
    }).join('') : `<div class="empty-state" style="padding:16px 8px;">No habits in this group yet.</div>`;

    return `
      <section class="card habit-cat-card">
        <div class="habit-cat-head">
          <h2 class="habit-cat-heading">${escapeHTML(cat)}</h2>
          <span class="card-caption tabular">${activeCount} habit${activeCount === 1 ? '' : 's'}</span>
        </div>
        ${rowsHTML}
      </section>`;
  }).join('');

  container.innerHTML = `
    <div class="view-enter">
      <div class="view-header">
        <div>
          <h1 class="view-title">Habits</h1>
          <p class="view-subtitle">Click any day bar to log completion, or click a habit name to edit.</p>
        </div>
        <div class="view-actions">
          <div class="segmented" aria-label="Switch year">
            <button class="seg-btn" id="hab-prev-year" style="padding:5px 9px;" aria-label="Previous year">${icon('chevronLeft')}</button>
            <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
            <button class="seg-btn" id="hab-next-year" style="padding:5px 9px;" aria-label="Next year">${icon('chevronRight')}</button>
          </div>
          <div class="segmented" role="tablist" aria-label="Habits time range">
            <button class="seg-btn ${range === 'today' ? 'active' : ''}" data-range="today">Today</button>
            <button class="seg-btn ${range === 'week' ? 'active' : ''}" data-range="week">Week</button>
            <button class="seg-btn ${range === 'year' ? 'active' : ''}" data-range="year">Year</button>
          </div>
          <button class="btn btn-primary btn-sm" id="add-habit-btn">${icon('plus')} New habit</button>
        </div>
      </div>

      <div class="habits-grid">${cardsHTML}</div>
    </div>
  `;

  container.querySelector('#hab-prev-year')?.addEventListener('click', async () => {
    await store.updateSettings({ year: (store.settings.year || new Date().getFullYear()) - 1 });
  });
  container.querySelector('#hab-next-year')?.addEventListener('click', async () => {
    await store.updateSettings({ year: (store.settings.year || new Date().getFullYear()) + 1 });
  });
  container.querySelectorAll('[data-range]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.habitsRange = btn.dataset.range;
      store.emit('habitsRange');
    });
  });

  container.querySelector('#add-habit-btn')?.addEventListener('click', () => openHabitModal());

  container.querySelectorAll('[data-edit-habit]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-toggle-habit]')) return;
      const h = store.habits.find(x => x.id === el.dataset.editHabit);
      if (h) openHabitModal(h);
    });
  });

  container.querySelectorAll('[data-toggle-habit]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await store.toggleHabit(btn.dataset.toggleHabit, t);
    });
  });

  container.querySelectorAll('[data-cell-habit]').forEach(cell => {
    cell.addEventListener('click', async () => {
      const id = cell.dataset.cellHabit;
      const date = cell.dataset.cellDate;
      await store.toggleHabit(id, date);
      const h = store.habits.find(x => x.id === id);
      if (h) showToast(`${h.name} updated for ${date.slice(5)}`);
    });
  });
}


/* ===== js/views/energy.js ===== */
/* =========================================================
   PROJECT 2027 — ENERGY MAP HEATMAP & ANNUAL RESULTS
   Exact visual match to Frame 00:08
   ========================================================= */





function renderEnergyView(container) {
  const year = store.energyYear;
  const days = getYearDays(year);
  const firstDow = (fromISO(days[0]).getDay() + 6) % 7; // Mon=0..Sun=6
  const paddedStart = Array.from({ length: firstDow }, () => `<span class="hm-cell empty"></span>`);

  const cellsHTML = paddedStart.concat(days.map(iso => {
    const entry = store.getEnergy(iso);
    const lvl = entry ? entry.level : 0;
    const tasksCount = store.tasks.filter(t => t.date === iso && t.completed).length;
    const habitsCount = store.habitLogs.filter(l => l.date === iso).length;
    const tip = `<strong>${iso}</strong><br/>Energy: ${lvl ? `${lvl * 20}% (${lvl}/5)` : 'Not logged'}<br/>Tasks done: ${tasksCount} · Habits: ${habitsCount}${entry?.note ? `<br/><em>${escapeHTML(entry.note)}</em>` : ''}<br/><span style="opacity:.7">Click to log / edit</span>`;
    return `<button type="button" class="hm-cell lvl-${lvl}" data-energy-date="${iso}" data-tip="${escapeHTML(tip)}" aria-label="${iso}: energy level ${lvl}"></button>`;
  })).join('');

  const summary = store.getEnergyYearSummary(year);
  const series = store.getAnnualSeries(year);
  const vis = store.waveSeries;

  const avgOf = (key) => {
    const active = series.filter(r => r[key] > 0);
    return active.length ? Math.round(active.reduce((s, r) => s + r[key], 0) / active.length) : 0;
  };

  container.innerHTML = `
    <div class="energy-stack view-enter">
      <!-- Top Card: Energy Map Heatmap Grid -->
      <section class="card">
        <div class="card-head" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h1 class="view-title" style="font-size:26px;">Energy Map</h1>
            <p class="view-subtitle">Click any square to log your daily energy score &amp; reflection note.</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="hm-legend">
              <span>Low</span>
              ${[0, 1, 2, 3, 4, 5].map(n => `<span class="hm-swatch" style="background:var(--energy-${n})"></span>`).join('')}
              <span>High</span>
            </div>
            <div class="segmented">
              <button class="seg-btn" id="em-prev" style="padding:4px 8px;" aria-label="Previous year">${icon('chevronLeft')}</button>
              <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
              <button class="seg-btn" id="em-next" style="padding:4px 8px;" aria-label="Next year">${icon('chevronRight')}</button>
            </div>
            <button class="btn btn-primary btn-sm" id="em-log-today">${icon('plus')} Log today</button>
          </div>
        </div>

        <div class="heatmap-wrap">
          <div class="heatmap-months">
            ${MONTHS_SHORT.map(m => `<span>${m}</span>`).join('')}
          </div>
          <div class="heatmap-body">
            <div class="heatmap-weekdays">
              <span>M</span><span></span><span>W</span><span></span><span>F</span><span></span><span>S</span>
            </div>
            <div class="heatmap-grid">${cellsHTML}</div>
          </div>
        </div>

        <div class="energy-summary-strip tabular">
          <span>Energy · <strong>${summary.loggedDays}</strong> days logged</span>
          <span>Average: <strong>${summary.avgPct}%</strong> (${summary.avgLevel}/5)</span>
          <span>Peak month: <strong>${summary.peakMonth}</strong>${summary.peakAvg ? ` (${summary.peakAvg}/5)` : ''}</span>
        </div>
      </section>

      <!-- Bottom Card: Annual Results Multi-Layer Wave Area Chart -->
      <section class="card">
        <div class="card-head" style="margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <div>
            <h2 class="habit-cat-heading" style="font-size:22px;">Annual results</h2>
            <div class="card-caption">Monthly trajectory calculated from your real energy, habit, and task history</div>
          </div>
          <span class="pill-badge muted">${year}</span>
        </div>

        <div class="wave-chart-wrap">
          ${renderAnnualWaveChart(series, vis)}
        </div>

        <div class="wave-legend">
          ${[
            { key: 'energy', label: 'Energy', color: '#e47da6' },
            { key: 'habits', label: 'Habits', color: '#d4b239' },
            { key: 'tasks', label: 'Tasks', color: '#58b4a7' },
            { key: 'balance', label: 'Balance', color: '#6ba5dc' },
          ].map(item => `
            <button type="button" class="wave-toggle ${vis[item.key] ? '' : 'off'}" data-wave="${item.key}">
              <span class="legend-dot" style="background:${item.color}"></span>
              <span>${item.label}</span>
              <strong class="tabular">${avgOf(item.key)}%</strong>
            </button>`).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelector('#em-prev')?.addEventListener('click', () => {
    store.energyYear -= 1;
    store.emit('energyYear');
  });
  container.querySelector('#em-next')?.addEventListener('click', () => {
    store.energyYear += 1;
    store.emit('energyYear');
  });
  container.querySelector('#em-log-today')?.addEventListener('click', () => openEnergyModal(defaultStartISO()));
  container.querySelectorAll('[data-energy-date]').forEach(cell => {
    cell.addEventListener('click', () => openEnergyModal(cell.dataset.energyDate));
  });
  container.querySelectorAll('[data-wave]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.wave;
      store.waveSeries[k] = !store.waveSeries[k];
      store.emit('waveSeries');
    });
  });
}


/* ===== js/views/balance.js ===== */
/* =========================================================
   PROJECT 2027 — EXPANDED LIFE BALANCE & MONTHLY OVERVIEW
   ========================================================= */





function renderBalanceView(container) {
  const balance = store.getLifeBalance();
  const now = new Date();
  const year = store.calendarYear;
  const month = store.calendarMonth;
  const grid = getMonthGrid(year, month, store.settings.weekStartsOn);
  const t = defaultStartISO();

  const areaCards = balance.areas.map(a => `
    <div class="card card-hoverable" style="padding:14px 16px;">
      <div class="card-head" style="margin-bottom:6px;">
        <span style="display:inline-flex;align-items:center;gap:7px;font-family:var(--font-serif);font-size:17px;font-weight:500;">
          <span class="legend-dot" style="background:${a.color};width:10px;height:10px;"></span>
          ${escapeHTML(a.name)}
        </span>
        <span class="metric-big tabular" style="font-size:20px;color:${a.color};">${a.score}%</span>
      </div>
      <div class="thin-track" style="height:6px;margin-bottom:10px;">
        <div class="thin-fill" style="width:${a.score}%;background:linear-gradient(90deg, ${a.colorA}, ${a.colorB});"></div>
      </div>
      <div class="card-caption">
        ${a.tasksDone}/${a.tasksTotal} tasks done · ${a.habitsCount} habits · ${a.goalsCount} goals
      </div>
    </div>`).join('');

  const miniCal = grid.map(cell => {
    const tasks = store.getTasksForDate(cell.iso);
    const done = tasks.filter(x => x.completed).length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const e = store.getEnergy(cell.iso);
    const bg = e ? `var(--energy-${e.level})` : 'var(--surface-soft)';
    return `
      <button type="button" data-jump-date="${cell.iso}" title="${cell.iso}: ${done}/${tasks.length} tasks${e ? `, energy ${e.level * 20}%` : ''}"
        style="aspect-ratio:1;border-radius:9px;border:${cell.iso === t ? '1.8px solid var(--accent)' : '1px solid var(--border-subtle)'};background:${bg};opacity:${cell.inMonth ? 1 : 0.35};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:600;color:${e && e.level >= 4 ? '#fffafd' : 'var(--ink)'};">
        <span>${cell.day}</span>
        ${tasks.length ? `<span style="width:5px;height:5px;border-radius:99px;background:${e && e.level >= 4 ? '#fffafd' : 'var(--accent)'};opacity:.9;"></span>` : ''}
      </button>`;
  }).join('');

  container.innerHTML = `
    <div class="view-enter">
      <div class="view-header">
        <div>
          <h1 class="view-title"><span class="accent">${store.settings.year}</span> Life Balance</h1>
          <p class="view-subtitle">Calculated dynamically from your 30-day habits (45%), tasks (30%), and annual goals (25%).</p>
        </div>
        <div class="view-actions">
          <div class="segmented" aria-label="Switch year">
            <button class="seg-btn" id="bal-prev-year" style="padding:5px 9px;" aria-label="Previous year">${icon('chevronLeft')}</button>
            <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
            <button class="seg-btn" id="bal-next-year" style="padding:5px 9px;" aria-label="Next year">${icon('chevronRight')}</button>
          </div>
          <button class="btn btn-primary btn-sm" id="add-goal-bal">${icon('plus')} New goal</button>
        </div>
      </div>

      <div class="balance-layout">
        <section class="card balance-card">
          <div class="card-head">
            <span class="micro-label">OVERALL HARMONY</span>
            <span class="pill-badge solid tabular">${balance.avg}% avg</span>
          </div>
          <div class="balance-wheel-wrap" style="min-height:320px;">
            ${renderLifeBalanceWheel(balance.areas, 330)}
          </div>
          <div class="balance-legend">
            ${balance.areas.map(a => `
              <span class="legend-pill">
                <span class="legend-dot" style="background:${a.color}"></span>
                <span>${escapeHTML(a.name)}</span>
                <strong class="tabular">${a.score}%</strong>
              </span>`).join('')}
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="balance-areas-grid">${areaCards}</div>

          <section class="card">
            <div class="card-head">
              <span class="micro-label">${MONTHS_LONG[month]} ${year} · RHYTHM CALENDAR</span>
              <button class="btn btn-secondary btn-sm" data-nav-cal>Open full calendar</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-bottom:5px;text-align:center;font-size:9px;color:var(--ink-subtle);font-weight:700;">
              ${(store.settings.weekStartsOn === 1 ? ['M','T','W','T','F','S','S'] : ['S','M','T','W','T','F','S']).map(d => `<span>${d}</span>`).join('')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;">
              ${miniCal}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#bal-prev-year')?.addEventListener('click', () => {
    store.calendarYear -= 1;
    store.settings.year = store.calendarYear;
    store.emit('calendar');
  });
  container.querySelector('#bal-next-year')?.addEventListener('click', () => {
    store.calendarYear += 1;
    store.settings.year = store.calendarYear;
    store.emit('calendar');
  });
  container.querySelector('#add-goal-bal')?.addEventListener('click', () => openGoalModal());
  container.querySelector('[data-nav-cal]')?.addEventListener('click', () => store.setRoute('calendar'));
  container.querySelectorAll('[data-jump-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setSelectedDate(btn.dataset.jumpDate);
      store.setRoute('today');
    });
  });
}


/* ===== js/views/calendar.js ===== */
/* =========================================================
   PROJECT 2027 — FULL MONTHLY CALENDAR VIEW
   ========================================================= */




function renderCalendarView(container) {
  const year = store.calendarYear;
  const month = store.calendarMonth;
  const grid = getMonthGrid(year, month, store.settings.weekStartsOn);
  const t = defaultStartISO();
  const weekdays = store.settings.weekStartsOn === 1
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  container.innerHTML = `
    <div class="view-enter">
      <div class="view-header">
        <div>
          <h1 class="view-title">${MONTHS_LONG[month]} <span class="accent">${year}</span></h1>
          <p class="view-subtitle">Select any day to plan tasks, check habits, or review past progress.</p>
        </div>
        <div class="view-actions">
          <div class="segmented" aria-label="Switch year">
            <button class="seg-btn" id="cal-prev-year" style="padding:5px 9px;" aria-label="Previous year">${icon('chevronLeft')}</button>
            <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
            <button class="seg-btn" id="cal-next-year" style="padding:5px 9px;" aria-label="Next year">${icon('chevronRight')}</button>
          </div>
          <div class="segmented" aria-label="Switch month">
            <button class="seg-btn" id="cal-prev" style="padding:5px 10px;" aria-label="Previous month">${icon('chevronLeft')}</button>
            <button class="seg-btn active" id="cal-today">Today</button>
            <button class="seg-btn" id="cal-next" style="padding:5px 10px;" aria-label="Next month">${icon('chevronRight')}</button>
          </div>
          <button class="btn btn-primary btn-sm" id="cal-add-task">${icon('plus')} Task</button>
        </div>
      </div>

      <section class="card" style="padding:14px 16px;">
        <div class="cal-grid" style="margin-bottom:4px;">
          ${weekdays.map(w => `<div class="cal-weekday">${w}</div>`).join('')}
        </div>
        <div class="cal-grid">
          ${grid.map(cell => {
            const tasks = store.getTasksForDate(cell.iso);
            const energy = store.getEnergy(cell.iso);
            const doneHabits = store.habits.filter(h => store.isHabitDone(h, cell.iso)).length;
            return `
              <button type="button" class="cal-day ${cell.inMonth ? '' : 'other-month'} ${cell.iso === t ? 'today' : ''}" data-open-date="${cell.iso}">
                <div class="cal-day-num">
                  <span>${cell.day}</span>
                  ${energy ? `<span class="hm-swatch" style="background:var(--energy-${energy.level});width:8px;height:8px;" title="Energy: ${energy.level * 20}%"></span>` : ''}
                </div>
                <div style="display:flex;flex-direction:column;gap:2px;width:100%;">
                  ${tasks.slice(0, 2).map(tk => `<span class="cal-task-pill ${tk.completed ? 'done' : ''}">${escapeHTML(tk.title)}</span>`).join('')}
                  ${tasks.length > 2 ? `<span class="card-caption" style="font-size:9px;">+${tasks.length - 2} more</span>` : ''}
                </div>
                ${doneHabits ? `<span class="card-caption" style="font-size:9px;">${doneHabits}/${store.habits.length} habits</span>` : ''}
              </button>`;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelector('#cal-prev-year')?.addEventListener('click', () => {
    store.calendarYear -= 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-next-year')?.addEventListener('click', () => {
    store.calendarYear += 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-prev')?.addEventListener('click', () => {
    if (store.calendarMonth === 0) { store.calendarMonth = 11; store.calendarYear -= 1; }
    else store.calendarMonth -= 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-next')?.addEventListener('click', () => {
    if (store.calendarMonth === 11) { store.calendarMonth = 0; store.calendarYear += 1; }
    else store.calendarMonth += 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-today')?.addEventListener('click', () => {
    const now = new Date();
    store.calendarYear = now.getFullYear();
    store.calendarMonth = now.getMonth();
    store.emit('calendar');
  });
  container.querySelector('#cal-add-task')?.addEventListener('click', () => openTaskModal(null, { date: t }));
  container.querySelectorAll('[data-open-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setSelectedDate(btn.dataset.openDate);
      store.setRoute('today');
    });
  });
}


/* ===== js/views/goals.js ===== */
/* =========================================================
   PROJECT 2027 — PERSONAL VISION & ANNUAL GOALS VIEW
   ========================================================= */




function renderGoalsView(container) {
  const v = store.vision;
  const nums = store.getYearNumbers();

  container.innerHTML = `
    <div class="view-enter" style="display:flex;flex-direction:column;gap:14px;">
      <div class="view-header" style="margin-bottom:0;">
        <div>
          <h1 class="view-title">Vision &amp; <span class="accent">Goals</span></h1>
          <p class="view-subtitle">Your quiet north star, annual promises, and measurable milestones.</p>
        </div>
        <div class="view-actions">
          <button class="btn btn-secondary btn-sm" id="vg-edit-metrics">${icon('edit')} Edit numbers</button>
          <button class="btn btn-primary btn-sm" id="vg-add-goal">${icon('plus')} New goal</button>
        </div>
      </div>

      <section class="card card-hoverable vision-card" id="vg-vision-card">
        <div class="card-head">
          <span class="micro-label">${escapeHTML(v.label)}</span>
          <span class="vision-edit-hint" style="opacity:1;">${icon('edit')} Edit vision</span>
        </div>
        <div class="vision-sub">${escapeHTML(v.subtitle)}</div>
        <h2 class="vision-quote">${escapeHTML(v.prefix)}<span class="highlight">${escapeHTML(v.highlight)}</span>${escapeHTML(v.suffix || '')}</h2>
      </section>

      <div class="numbers-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
        <div class="card" style="padding:12px 14px;"><div class="num-val">$${nums.savedAmount.toLocaleString()}</div><div class="num-lbl">Saved of $${store.metrics.savedGoal.toLocaleString()}</div></div>
        <div class="card" style="padding:12px 14px;"><div class="num-val">${nums.booksRead}</div><div class="num-lbl">Books of ${store.metrics.booksGoal}</div></div>
        <div class="card" style="padding:12px 14px;"><div class="num-val">${nums.projectsCount}</div><div class="num-lbl">Active projects</div></div>
        <div class="card" style="padding:12px 14px;"><div class="num-val">${nums.focusHours}</div><div class="num-lbl">Focus hours</div></div>
      </div>

      <div class="goals-grid">
        ${store.goals.length ? store.goals.map(g => {
          const area = LIFE_AREAS.find(a => a.id === g.area) || LIFE_AREAS[0];
          const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
          return `
            <section class="card card-hoverable" style="display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-edit-goal="${g.id}">
              <div>
                <div class="card-head" style="margin-bottom:8px;">
                  <span class="pill-badge" style="background:${area.colorA}38;color:${area.color};border-color:${area.color}44;">${escapeHTML(g.label)}</span>
                  <span class="metric-big tabular" style="font-size:20px;color:${area.color};">${pct}%</span>
                </div>
                <h3 style="font-family:var(--font-serif);font-size:18px;font-weight:500;margin:0 0 6px;">${escapeHTML(g.title)}</h3>
                <p class="card-caption" style="margin:0 0 12px;line-height:1.45;">${escapeHTML(g.notes || 'Click to update progress or add reflections.')}</p>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-muted);margin-bottom:5px;" class="tabular">
                  <span>Progress</span>
                  <strong>${g.unit === '$' ? '$' : ''}${g.current.toLocaleString()} / ${g.unit === '$' ? '$' : ''}${g.target.toLocaleString()}${g.unit !== '$' ? ' ' + escapeHTML(g.unit) : ''}</strong>
                </div>
                <div class="thin-track" style="height:6px;">
                  <div class="thin-fill" style="width:${pct}%;background:linear-gradient(90deg, ${area.colorA}, ${area.colorB});"></div>
                </div>
              </div>
            </section>`;
        }).join('') : `
          <div class="card empty-state" style="grid-column:1 / -1;">
            <strong>No 2027 goals yet</strong>
            Tap <em>+ New goal</em> above to add your first intention.
          </div>`}
      </div>
    </div>
  `;

  container.querySelector('#vg-vision-card')?.addEventListener('click', () => openVisionModal());
  container.querySelector('#vg-edit-metrics')?.addEventListener('click', () => openMetricsModal());
  container.querySelector('#vg-add-goal')?.addEventListener('click', () => openGoalModal());
  container.querySelectorAll('[data-edit-goal]').forEach(card => {
    card.addEventListener('click', () => {
      const g = store.goals.find(x => x.id === card.dataset.editGoal);
      if (g) openGoalModal(g);
    });
  });
}


/* ===== js/app.js ===== */
/* =========================================================
   LUMA — MAIN APP BOOTSTRAP, ROUTER & THEME SHORTCUTS
   100% offline-first · Fresh 2027 start · Light/Dark + Themes
   ========================================================= */












const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', short: 'Home', icon: 'grid' },
  { id: 'today', label: 'Today', short: 'Today', icon: 'checkSquare' },
  { id: 'habits', label: 'Habits', short: 'Habits', icon: 'sparkles' },
  { id: 'balance', label: 'Life Balance', short: 'Balance', icon: 'pie' },
  { id: 'energy', label: 'Energy Map', short: 'Energy', icon: 'activity' },
  { id: 'calendar', label: 'Calendar', short: 'Calendar', icon: 'calendar' },
  { id: 'goals', label: 'Goals', short: 'Goals', icon: 'target' },
];

const VIEW_RENDERERS = {
  dashboard: renderDashboard,
  today: renderTodayView,
  habits: renderHabitsView,
  balance: renderBalanceView,
  energy: renderEnergyView,
  calendar: renderCalendarView,
  goals: renderGoalsView,
};

function renderNavigation() {
  const overdue = store.getOverdueTasks().length;
  const isDark = store.settings.mode === 'dark';
  const sideNav = document.getElementById('sidebar-nav');
  const sideFoot = document.getElementById('sidebar-footer');
  const mobNav = document.getElementById('mobile-nav');

  if (sideNav) {
    sideNav.innerHTML = NAV_ITEMS.map(item => `
      <button type="button" class="nav-btn ${store.route === item.id ? 'active' : ''}" data-route="${item.id}" data-tooltip="${item.label}" aria-label="${item.label}" aria-current="${store.route === item.id ? 'page' : 'false'}">
        ${icon(item.icon)}
        ${item.id === 'today' && overdue > 0 ? `<span class="nav-badge">${overdue}</span>` : ''}
      </button>`).join('');
  }

  if (sideFoot) {
    sideFoot.innerHTML = `
      <button type="button" class="nav-btn" id="btn-nav-mode" data-tooltip="${isDark ? 'Light Mode' : 'Dark Mode'}" aria-label="Toggle Light or Dark mode">
        ${icon(isDark ? 'sun' : 'moon')}
      </button>
      <button type="button" class="nav-btn" id="btn-nav-theme" data-tooltip="Themes & Wallpapers" aria-label="Themes and Wallpapers">
        ${icon('palette')}
      </button>
      <button type="button" class="nav-btn" id="btn-nav-bell" data-tooltip="Hourly Reminders" aria-label="Hourly Reminders">
        ${icon('bell')}
      </button>`;
  }

  if (mobNav) {
    const mobileItems = [
      NAV_ITEMS[0],
      NAV_ITEMS[1],
      NAV_ITEMS[2],
      { id: '__themes', label: 'Themes', short: 'Themes', icon: 'palette' },
      { id: '__bell', label: 'Remind', short: 'Remind', icon: 'bell' },
    ];
    mobNav.innerHTML = mobileItems.map(item => `
      <button type="button" class="mobile-nav-btn ${store.route === item.id ? 'active' : ''}" data-route="${item.id}" aria-label="${item.label}">
        ${icon(item.icon)}
        <span>${item.short}</span>
      </button>`).join('');
  }

  document.querySelectorAll('[data-route]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.route;
      if (r === '__themes') { openThemeModal(); return; }
      if (r === '__bell') { openRemindersModal(); return; }
      store.setRoute(r);
      window.location.hash = `#/${r}`;
    });
  });

  document.getElementById('btn-nav-mode')?.addEventListener('click', () => store.toggleMode());
  document.getElementById('btn-nav-theme')?.addEventListener('click', () => openThemeModal());
  document.getElementById('btn-nav-bell')?.addEventListener('click', () => openRemindersModal());
}

function renderApp() {
  renderNavigation();
  const main = document.getElementById('main-content');
  if (!main) return;
  const renderer = VIEW_RENDERERS[store.route] || renderDashboard;
  renderer(main);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

async function boot() {
  bindChartTooltips();

  document.getElementById('brand-btn')?.addEventListener('click', () => {
    store.setRoute('dashboard');
    window.location.hash = '#/dashboard';
  });

  const initialHash = location.hash.replace(/^#\/?/, '').trim();
  if (initialHash && VIEW_RENDERERS[initialHash]) {
    store.route = initialHash;
  }
  window.addEventListener('hashchange', () => {
    const h = location.hash.replace(/^#\/?/, '').trim();
    if (h && VIEW_RENDERERS[h] && h !== store.route) {
      store.setRoute(h);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < NAV_ITEMS.length && e.key >= '1' && e.key <= '7') {
      store.setRoute(NAV_ITEMS[idx].id);
    }
  });

  window.addEventListener('offline', () => showToast('Offline — saved locally on this device'));
  window.addEventListener('online', () => renderNavigation());

  store.subscribe(() => renderApp());
  try {
    await store.init();
  } catch (err) {
    console.error('luma init error:', err);
    const main = document.getElementById('main-content');
    if (main) {
      main.innerHTML = `<div class="card" style="max-width:480px;margin:60px auto;text-align:center;">
        <h2 class="modal-title" style="margin-bottom:8px;">Could not load local storage</h2>
        <p class="card-caption">${String(err && err.message ? err.message : err)}</p>
      </div>`;
    }
    return;
  }
  registerServiceWorker();
  requestPersistentStorage();
  bindReminderLifecycle();

  if (initialHash === 'themes') {
    setTimeout(() => openThemeModal(), 160);
  } else if (initialHash === 'reminders') {
    setTimeout(() => openRemindersModal(), 160);
  } else if (initialHash === 'dark') {
    await store.toggleMode();
  } else if (initialHash === 'matcha') {
    await store.selectTheme('matcha');
  } else if (initialHash === 'carry' || (store.settings.autoOpenCarryOver && store.getOverdueTasks().length > 0)) {
    setTimeout(() => openCarryOverPopup(), 180);
  }
}

boot();

})();
