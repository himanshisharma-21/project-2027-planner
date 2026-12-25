/* =========================================================
   PROJECT 2027 — DATA BACKUP, VALIDATION & RESTORATION
   Full JSON export & safe validated import with preview
   ========================================================= */

import { db, ALL_STORES } from './db.js';
import { store } from './state.js';
import { todayISO } from './dates.js';

export const BACKUP_FORMAT = 'project-2027-backup';
export const BACKUP_VERSION = 1;

export async function buildBackupPayload() {
  const data = await db.exportAll();
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    app: 'Project 2027 — Offline Personal Life Planner',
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

export async function downloadBackupJSON() {
  const payload = await buildBackupPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `project-2027-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return payload.counts;
}

export function validateBackupJSON(rawText) {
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

export async function restoreFromValidatedBackup(validatedData) {
  // Ensure seeded flag stays true after import
  const kv = Array.isArray(validatedData.kv) ? [...validatedData.kv] : [];
  if (!kv.some(x => x.key === 'seeded')) kv.push({ key: 'seeded', value: true });
  await db.importAll({ ...validatedData, kv });
  await store.reloadFromDB();
  store.emit('restore');
}
