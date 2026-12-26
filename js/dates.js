/* =========================================================
   PROJECT 2027 — LOCAL DATE UTILITIES (Zero Dependencies)
   ========================================================= */

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function toISO(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function fromISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function todayISO() {
  return toISO(new Date());
}

export function defaultStartISO() {
  return todayISO();
}

export function addDays(iso, delta) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + delta);
  return toISO(d);
}

export function startOfWeek(iso, weekStartsOn = 1) {
  const d = fromISO(iso);
  const day = d.getDay(); // 0 Sun..6 Sat
  const diff = (day - weekStartsOn + 7) % 7;
  d.setDate(d.getDate() - diff);
  return toISO(d);
}

export function getWeekDates(iso, weekStartsOn = 1) {
  const start = startOfWeek(iso, weekStartsOn);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatShortDate(iso) {
  const d = fromISO(iso);
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function formatLongDate(iso) {
  const d = fromISO(iso);
  return `${WEEKDAYS_LONG[d.getDay()]}, ${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function relativeDayLabel(iso) {
  const t = todayISO();
  if (iso === t) return 'Today';
  if (iso === addDays(t, -1)) return 'Yesterday';
  if (iso === addDays(t, 1)) return 'Tomorrow';
  const d = fromISO(iso);
  const diffDays = Math.round((fromISO(t) - d) / 86400000);
  if (diffDays > 1 && diffDays < 7) return WEEKDAYS_LONG[d.getDay()];
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}`;
}

export function currentSlot() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

export function getYearDays(year) {
  const days = [];
  const d = new Date(year, 0, 1, 12, 0, 0);
  while (d.getFullYear() === year) {
    days.push(toISO(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

export function getMonthGrid(year, monthIndex, weekStartsOn = 1) {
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

export function getDayOfYear(iso) {
  const d = fromISO(iso);
  const start = new Date(d.getFullYear(), 0, 1, 12, 0, 0);
  return Math.floor((d - start) / 86400000) + 1;
}

export function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
