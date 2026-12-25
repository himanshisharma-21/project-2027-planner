/* =========================================================
   PROJECT 2027 — INDEXEDDB LOCAL DATABASE LAYER
   Primary durable storage with automatic localStorage fallback
   100% offline, zero external backend or cloud dependencies
   ========================================================= */

const DB_NAME = 'project2027_offline_db';
const DB_VERSION = 1;
const STORE_KV = 'kv';
const STORE_TASKS = 'tasks';
const STORE_HABITS = 'habits';
const STORE_HABIT_LOGS = 'habitLogs';
const STORE_ENERGY_LOGS = 'energyLogs';
const STORE_GOALS = 'goals';

export const ALL_STORES = [
  STORE_KV,
  STORE_TASKS,
  STORE_HABITS,
  STORE_HABIT_LOGS,
  STORE_ENERGY_LOGS,
  STORE_GOALS,
];

let dbPromise = null;
let fallbackMode = false;
const LS_PREFIX = 'p2027_fallback_';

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

export const db = {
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
