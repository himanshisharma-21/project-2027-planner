/* =========================================================
   LUMA — FRESH 2027 BLANK START (Default for all new users)
   Optional sample preview available ONLY inside Settings
   ========================================================= */

import { defaultStartISO, addDays, getWeekDates, fromISO } from './dates.js';

export const STARTER_HABIT_TEMPLATES = [
  { name: 'Water', category: 'Health', area: 'health', target: 8, unit: 'glasses', icon: 'droplet' },
  { name: 'Gym', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'dumbbell' },
  { name: 'Stretch', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'sparkles' },
  { name: 'Read 10 pages', category: 'Mind', area: 'mind', target: 1, unit: 'done', icon: 'book' },
  { name: 'English', category: 'Mind', area: 'mind', target: 1, unit: 'practice', icon: 'message' },
  { name: 'Film a reel', category: 'Mind', area: 'life', target: 1, unit: 'reel', icon: 'video' },
];

export function createBlankData() {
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
export function createDemoData() {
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
