/* =========================================================
   PROJECT 2027 — REACTIVE STATE & DYNAMIC ANALYTICS
   Every chart, percentage, streak & counter is computed live
   from actual IndexedDB records — zero hardcoded display stats.
   ========================================================= */

import { db } from './db.js';
import { createSeedData } from './seed.js';
import {
  todayISO,
  addDays,
  getWeekDates,
  MONTHS_SHORT,
  WEEKDAYS_SHORT,
  fromISO,
  uid,
} from './dates.js';

export const LIFE_AREAS = [
  { id: 'health', name: 'Health', colorA: '#f3b5cc', colorB: '#d95285', color: '#d95285' },
  { id: 'mind', name: 'Mind', colorA: '#fbf0b5', colorB: '#e5c352', color: '#d6ae2e' },
  { id: 'travel', name: 'Travel', colorA: '#a4d1f5', colorB: '#3e8cde', color: '#3e8cde' },
  { id: 'money', name: 'Money', colorA: '#98e0e2', colorB: '#2fa6b7', color: '#2fa6b7' },
  { id: 'life', name: 'Life', colorA: '#d2ecb4', colorB: '#68ba83', color: '#55a973' },
];

export const HABIT_CATEGORIES = ['Health', 'Mind', 'Money', 'Vitamins & supplements'];

class Store {
  constructor() {
    this.route = 'dashboard';
    this.selectedDate = todayISO();
    this.habitsRange = 'week'; // today | week | year
    this.energyYear = new Date().getFullYear();
    this.calendarYear = new Date().getFullYear();
    this.calendarMonth = new Date().getMonth();
    this.waveSeries = { energy: true, habits: true, tasks: true, balance: true };

    this.vision = {
      label: 'PROJECT 2027 · VISION',
      subtitle: 'Your one-year promise, always in sight',
      prefix: 'My energy is precious, and ',
      highlight: 'I choose where it goes.',
      suffix: '',
    };
    this.settings = {
      year: 2027,
      weekStartsOn: 1,
      tint: 'blush',
      autoOpenCarryOver: false,
      showCompletedTasks: true,
      dailyEnergyTarget: 75,
    };
    this.metrics = {
      savedAmount: 0,
      savedGoal: 12000,
      booksRead: 0,
      booksGoal: 24,
      projectsCount: 0,
      focusHours: 0,
    };

    this.tasks = [];
    this.habits = [];
    this.habitLogs = []; // [{ id: `${habitId}__${date}`, habitId, date, value }]
    this.energyLogs = []; // [{ date, level: 1..5, note }]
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
    const seeded = await db.getKV('seeded', false);
    if (!seeded) {
      const seed = createSeedData();
      await db.importAll(seed);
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
    this._rebuildIndexes();
    this.applyTheme();
  }

  applyTheme() {
    document.documentElement.dataset.tint = this.settings.tint || 'blush';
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
      date: data.date || this.selectedDate || todayISO(),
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
    const t = todayISO();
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

  // -------- Reset / Restore --------
  async resetToEmpty() {
    await db.clearAll();
    await db.setKV('seeded', true);
    await db.setKV('vision', {
      label: 'PROJECT 2027 · VISION',
      subtitle: 'Click to write your promise',
      prefix: 'My energy is precious, and ',
      highlight: 'I choose where it goes.',
      suffix: '',
    });
    await db.setKV('settings', this.settings);
    await db.setKV('metrics', { savedAmount: 0, savedGoal: 10000, booksRead: 0, booksGoal: 12, projectsCount: 0, focusHours: 0 });
    await this.reloadFromDB();
    this.emit('reset');
  }

  async restoreDemoData() {
    const seed = createSeedData();
    await db.importAll(seed);
    await this.reloadFromDB();
    this.emit('reset');
  }

  // =========================================================
  // REAL COMPUTED ANALYTICS (Zero hardcoded display values!)
  // =========================================================

  getTasksForDate(iso) {
    return this.tasks.filter(t => t.date === iso);
  }

  getOverdueTasks() {
    const t = todayISO();
    return this.tasks
      .filter(task => !task.completed && !task.archived && task.date < t)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  getTasksThisWeek(refISO = todayISO()) {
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
      .slice(0, 4);

    return { done, total, pct: total ? Math.round((done / total) * 100) : 0, byDay, categories };
  }

  getHabitsThisWeek(refISO = todayISO()) {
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
    const activeDays = byDay.filter(d => d.iso <= todayISO());
    const avg = activeDays.length ? Math.round(activeDays.reduce((s, d) => s + d.pct, 0) / activeDays.length) : 0;
    return { avg, byDay };
  }

  getHabitStreak(habitId) {
    const habit = this.habits.find(h => h.id === habitId);
    if (!habit) return 0;
    let streak = 0;
    let cursor = todayISO();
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

  getEnergyStats(refISO = todayISO()) {
    const recent = [];
    for (let i = 9; i >= 0; i--) {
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

  // Real computed 5-area Life Balance Wheel scores (0..100%)
  getLifeBalance() {
    const t = todayISO();
    const last30 = Array.from({ length: 30 }, (_, i) => addDays(t, -i));
    const areas = LIFE_AREAS.map(area => {
      // Combine: habit completion (45%), task completion (30%), goal progress (25%)
      const areaHabits = this.habits.filter(h => h.area === area.id);
      let habitPct = null;
      if (areaHabits.length) {
        let hSum = 0;
        for (const h of areaHabits) hSum += this.getHabitRateInDates(h, last30);
        habitPct = hSum / areaHabits.length;
      }

      const areaTasks = this.tasks.filter(tk => tk.area === area.id && tk.date <= t);
      const taskPct = areaTasks.length ? (areaTasks.filter(tk => tk.completed).length / areaTasks.length) * 100 : null;

      const areaGoals = this.goals.filter(g => g.area === area.id);
      const goalPct = areaGoals.length
        ? areaGoals.reduce((s, g) => s + Math.min(100, (g.current / Math.max(1, g.target)) * 100), 0) / areaGoals.length
        : null;

      const parts = [];
      if (habitPct !== null) parts.push([habitPct, 0.45]);
      if (taskPct !== null) parts.push([taskPct, 0.30]);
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

      series.push({
        month: MONTHS_SHORT[m],
        energy: energyVal,
        habits: habitsVal,
        tasks: tasksVal,
        balance: balanceVal,
      });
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

    const now = new Date();
    const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    const weeksLeft = Math.max(0, Math.ceil((endOfYear - now) / (86400000 * 7)));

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

export const store = new Store();
