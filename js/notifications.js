/* =========================================================
   LUMA — HOURLY OS / PHONE NOTIFICATIONS MODULE
   Uses native Web Notifications API + Service Worker
   showNotification (appears OUTSIDE the app on phone/desktop).
   Also provides 1-click offline .ics calendar alarm export
   for guaranteed phone alerts even when browser is closed.
   ========================================================= */

import { db } from './db.js';
import { store } from './state.js';
import { todayISO } from './dates.js';

const DEFAULT_NOTIF = {
  enabled: false,
  intervalMinutes: 60, // every 1 hour
  quietStart: 22,      // 10 PM
  quietEnd: 8,         // 8 AM
  message: 'Check in with your tasks, water & energy ✨',
  lastSentAt: 0,
};

let timerId = null;

export function getNotifConfig() {
  return { ...DEFAULT_NOTIF, ...(store.settings.notifications || {}) };
}

export async function saveNotifConfig(patch) {
  const next = { ...getNotifConfig(), ...patch };
  await store.updateSettings({ notifications: next });
  startReminderLoop();
  return next;
}

export function isQuietHour(hour, quietStart, quietEnd) {
  if (quietStart === quietEnd) return false;
  if (quietStart > quietEnd) return hour >= quietStart || hour < quietEnd;
  return hour >= quietStart && hour < quietEnd;
}

export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

export async function showNativeNotification(title, body) {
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

export async function checkAndSendScheduledReminder() {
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

export function startReminderLoop() {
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
export function bindReminderLifecycle() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkAndSendScheduledReminder();
  });
  window.addEventListener('focus', () => checkAndSendScheduledReminder());
  startReminderLoop();
}

// Request durable persistent storage so phone/browser never auto-clears IndexedDB
export async function requestPersistentStorage() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch {
    /* ignore gracefully */
  }
}

// 1-click offline .ics Calendar Alarm export (guaranteed phone alerts even when browser is closed!)
export function downloadHourlyCalendarICS() {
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
