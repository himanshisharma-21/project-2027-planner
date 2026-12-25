/* =========================================================
   PROJECT 2027 — INITIAL SEED DATASET
   Mirrors every visible item from the reference video so the
   app launches visually faithful AND immediately live-editable.
   All charts & stats are calculated dynamically from these records.
   ========================================================= */

import { todayISO, addDays, getWeekDates, fromISO } from './dates.js';

// Deterministic pseudo-random helper so initial heatmap looks harmonious & natural
function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function createSeedData() {
  const today = todayISO();
  const activeYear = new Date().getFullYear();
  const weekDates = getWeekDates(today, 1);

  const vision = {
    label: 'PROJECT 2027 · VISION',
    subtitle: 'Your one-year promise, always in sight',
    prefix: 'My energy is precious, and ',
    highlight: 'I choose where it goes.',
    suffix: '',
  };

  const settings = {
    year: 2027,
    weekStartsOn: 1, // Monday
    tint: 'blush',
    autoOpenCarryOver: false,
    showCompletedTasks: true,
    dailyEnergyTarget: 75,
  };

  // Extra editable annual counters shown in "2027 IN NUMBERS" alongside live computed stats
  const metrics = {
    savedAmount: 5500,
    savedGoal: 12000,
    booksRead: 19,
    booksGoal: 24,
    projectsCount: 5,
    focusHours: 243,
  };

  const habits = [
    // Health
    { id: 'hab_water', name: 'Water', category: 'Health', area: 'health', target: 8, unit: 'glasses', icon: 'droplet', order: 1, createdAt: addDays(today, -196) },
    { id: 'hab_gym', name: 'Gym', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'dumbbell', order: 2, createdAt: addDays(today, -196) },
    { id: 'hab_stretch', name: 'Stretch', category: 'Health', area: 'health', target: 1, unit: 'session', icon: 'sparkles', order: 3, createdAt: addDays(today, -196) },
    // Mind
    { id: 'hab_read', name: 'Read 10 pages', category: 'Mind', area: 'mind', target: 1, unit: 'done', icon: 'book', order: 4, createdAt: addDays(today, -180) },
    { id: 'hab_english', name: 'English', category: 'Mind', area: 'mind', target: 1, unit: 'practice', icon: 'message', order: 5, createdAt: addDays(today, -180) },
    { id: 'hab_reel', name: 'Film a reel', category: 'Mind', area: 'life', target: 1, unit: 'reel', icon: 'video', order: 6, createdAt: addDays(today, -160) },
    // Money
    { id: 'hab_spend', name: 'Track daily spending', category: 'Money', area: 'money', target: 1, unit: 'logged', icon: 'wallet', order: 7, createdAt: addDays(today, -150) },
    { id: 'hab_nospend', name: 'No-spend day', category: 'Money', area: 'money', target: 1, unit: 'day', icon: 'piggy', order: 8, createdAt: addDays(today, -150) },
    // Vitamins & supplements
    { id: 'hab_vitd', name: 'Vitamin D', category: 'Vitamins & supplements', area: 'health', target: 1, unit: 'dose', icon: 'sun', order: 9, createdAt: addDays(today, -196) },
    { id: 'hab_omega', name: 'Omega 3', category: 'Vitamins & supplements', area: 'health', target: 1, unit: 'dose', icon: 'pill', order: 10, createdAt: addDays(today, -196) },
    { id: 'hab_mag', name: 'Magnesium', category: 'Vitamins & supplements', area: 'health', target: 1, unit: 'dose', icon: 'moon', order: 11, createdAt: addDays(today, -196) },
  ];

  // Exact tasks visible in the reference video (Today + Carry-Over Popup + Week history)
  const tasks = [
    // Today (Frames 00:03, 00:04, 00:06, 00:07)
    { id: 'tsk_t1', title: 'Film one reel', date: today, slot: 'morning', timeLabel: '10 AM', category: 'CONTENT', area: 'life', priority: 'high', completed: false, createdAt: today },
    { id: 'tsk_t2', title: 'Answer the two enquiries', date: today, slot: 'afternoon', timeLabel: '3 PM', category: 'WORK', area: 'money', priority: 'normal', completed: false, createdAt: today },
    { id: 'tsk_t3', title: 'Reply to Maria about Saturday', date: today, slot: 'afternoon', timeLabel: '', category: 'LIFE', area: 'life', priority: 'normal', completed: false, createdAt: today },
    { id: 'tsk_t4', title: 'Yoga, 20 minutes', date: today, slot: 'evening', timeLabel: '7:30 PM', category: 'LIFE', area: 'health', priority: 'normal', completed: false, createdAt: today },
    { id: 'tsk_t5', title: 'Plan tomorrow', date: today, slot: 'evening', timeLabel: '9:30 PM', category: 'LIFE', area: 'mind', priority: 'normal', completed: false, createdAt: today },
    // Already completed today for 3/8 progress feel
    { id: 'tsk_t6', title: 'Morning hydration & vitamins', date: today, slot: 'morning', timeLabel: '8 AM', category: 'HEALTH', area: 'health', priority: 'normal', completed: true, completedAt: today, createdAt: today },
    { id: 'tsk_t7', title: 'Review weekly budget sheet', date: today, slot: 'morning', timeLabel: '9 AM', category: 'MONEY', area: 'money', priority: 'normal', completed: true, completedAt: today, createdAt: today },
    { id: 'tsk_t8', title: 'Save Paris flight options', date: today, slot: 'morning', timeLabel: '9:30 AM', category: 'TRAVEL', area: 'travel', priority: 'normal', completed: true, completedAt: today, createdAt: today },

    // Exact unfinished carry-over popup tasks (Frames 00:09, 00:10, 00:11)
    { id: 'tsk_p1', title: 'Edit the Christmas reel', date: addDays(today, -3), slot: 'afternoon', timeLabel: '2 PM', category: 'CONTENT', area: 'life', priority: 'high', completed: false, createdAt: addDays(today, -3) },
    { id: 'tsk_p2', title: 'Morning pages', date: addDays(today, -3), slot: 'evening', timeLabel: '', category: 'MIND', area: 'mind', priority: 'normal', completed: false, createdAt: addDays(today, -3) },
    { id: 'tsk_p3', title: 'Book the dentist', date: addDays(today, -1), slot: 'afternoon', timeLabel: '', category: 'HEALTH', area: 'health', priority: 'normal', completed: false, createdAt: addDays(today, -1) },
    { id: 'tsk_p4', title: 'Birthday gift for Marta', date: addDays(today, -1), slot: 'evening', timeLabel: '', category: 'LIFE', area: 'life', priority: 'normal', completed: false, createdAt: addDays(today, -1) },
  ];

  // Add completed tasks across this week so "TASKS THIS WEEK" chart is populated dynamically
  const sampleWeekTitles = [
    ['Outline Q1 content ideas', 'CONTENT', 'life'],
    ['30 min strength session', 'HEALTH', 'health'],
    ['Client invoice follow-up', 'WORK', 'money'],
    ['Read chapter 4 notes', 'MIND', 'mind'],
    ['Pack travel toiletries', 'TRAVEL', 'travel'],
    ['Grocery prep list', 'LIFE', 'life'],
    ['Deep focus writing sprint', 'WORK', 'mind'],
  ];
  const slots = ['morning', 'afternoon', 'evening'];
  let tid = 1;
  weekDates.forEach((iso, dIdx) => {
    if (iso === today) return;
    const isPast = iso < today;
    const count = 4 + (dIdx % 3);
    for (let i = 0; i < count; i++) {
      const [title, cat, area] = sampleWeekTitles[(dIdx + i) % sampleWeekTitles.length];
      // Historical days in this week are marked completed so ONLY the 4 authentic carry-over tasks are pending!
      const completed = isPast;
      tasks.push({
        id: `tsk_wk_${tid++}`,
        title,
        date: iso,
        slot: slots[i % 3],
        timeLabel: i === 0 ? '9 AM' : i === 1 ? '2 PM' : '6 PM',
        category: cat,
        area,
        priority: i === 0 && dIdx === 2 ? 'high' : 'normal',
        completed,
        completedAt: completed ? iso : undefined,
        createdAt: iso,
      });
    }
  });

  // Historical monthly task records for rich Annual Results wave chart
  const areas = ['health', 'mind', 'travel', 'money', 'life'];
  for (let m = 0; m < 12; m++) {
    const waveBase = Math.round(8 + 5 * Math.sin((m / 11) * Math.PI * 1.6 - 0.5) + (seeded(m + 4) * 3));
    for (let k = 0; k < waveBase; k++) {
      const day = Math.min(26, 2 + k * 2);
      const iso = `${activeYear}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (iso >= addDays(today, -7) && iso <= addDays(today, 2)) continue;
      const done = iso <= today ? seeded(m * 31 + k * 11) > 0.22 : false;
      tasks.push({
        id: `tsk_yr_${m}_${k}`,
        title: `Milestone check-in #${k + 1}`,
        date: iso,
        slot: slots[k % 3],
        timeLabel: '',
        category: areas[k % 5].toUpperCase(),
        area: areas[k % 5],
        priority: 'normal',
        completed: done,
        archived: !done && iso < addDays(today, -7),
        completedAt: done ? iso : undefined,
        createdAt: iso,
      });
    }
  }

  // Annual goals across all 5 balance areas + Creative
  const goals = [
    { id: 'g_health', title: 'Consistent movement & hydration', area: 'health', label: 'Health', target: 100, current: 75, unit: '%', notes: 'Gym 4x/week, daily stretch & 8 glasses of water.' },
    { id: 'g_travel', title: 'Autumn escape & passport stamps', area: 'travel', label: 'Travel', target: 3, current: 3, unit: 'trips', notes: 'Plan weekend escapes and capture memories.' },
    { id: 'g_life', title: 'Present evenings & creative joy', area: 'life', label: 'Life', target: 100, current: 62, unit: '%', notes: 'Unplugged dinners, Sunday resets, filming weekly reels.' },
    { id: 'g_money', title: 'Build calm emergency cushion', area: 'money', label: 'Money', target: 12000, current: 8040, unit: '$', notes: 'Automatic savings transfer + mindful no-spend days.' },
    { id: 'g_creative', title: 'Publish 52 cozy reels this year', area: 'life', label: 'Creative', target: 52, current: 40, unit: 'reels', notes: 'One authentic short video every week.' },
    { id: 'g_mind', title: 'Read 24 books & daily English', area: 'mind', label: 'Mind', target: 24, current: 19, unit: 'books', notes: '10 pages before sleep + 15 min speaking practice.' },
  ];

  // Habit Logs (Water starts at 4/8 today just like Frame 00:03!)
  const habitLogs = [];
  const startOfYr = new Date(activeYear, 0, 1, 12, 0, 0);
  const endDay = fromISO(today);
  for (let d = new Date(startOfYr); d <= endDay; d.setDate(d.getDate() + 1)) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const daySeed = d.getMonth() * 40 + d.getDate();

    if (iso === today) {
      habitLogs.push({ id: `hab_water__${iso}`, habitId: 'hab_water', date: iso, value: 4 });
      habitLogs.push({ id: `hab_vitd__${iso}`, habitId: 'hab_vitd', date: iso, value: 1 });
      habitLogs.push({ id: `hab_spend__${iso}`, habitId: 'hab_spend', date: iso, value: 1 });
      continue;
    }

    // Recent week & historical consistency curves
    const isRecent = iso >= addDays(today, -14);
    for (let hIdx = 0; hIdx < habits.length; hIdx++) {
      const h = habits[hIdx];
      const r = seeded(daySeed * 7 + hIdx * 17);
      const baseChance = h.area === 'travel' ? 0.85 : h.area === 'money' ? 0.78 : h.area === 'life' ? 0.82 : h.area === 'mind' ? 0.62 : 0.68;
      if (h.target > 1) {
        const val = r > 0.1 ? Math.max(2, Math.min(h.target, Math.round(3 + r * 5.2))) : 0;
        if (val > 0) habitLogs.push({ id: `${h.id}__${iso}`, habitId: h.id, date: iso, value: val });
      } else if (r < (isRecent ? baseChance + 0.08 : baseChance)) {
        habitLogs.push({ id: `${h.id}__${iso}`, habitId: h.id, date: iso, value: 1 });
      }
    }
  }

  // Energy Logs across the year (rich pastel lilac → berry heatmap pattern like Frame 00:08)
  const energyLogs = [];
  const notes = ['Calm & focused', 'Good momentum', 'Restorative evening', 'Busy morning, steady afternoon', 'Creative flow', 'Light & easy pace', 'Recharging today'];
  for (let d = new Date(startOfYr); d <= endDay; d.setDate(d.getDate() + 1)) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const m = d.getMonth();
    const dow = d.getDay();
    const r = seeded(m * 97 + d.getDate() * 23 + 13);
    // Natural alternating rhythm matching reference Energy Map
    const seasonal = Math.sin((m / 11) * Math.PI * 1.4) * 0.75;
    const alt = ((d.getDate() + dow) % 2 === 0 ? 0.45 : -0.35);
    const raw = 2.6 + seasonal + alt + (r - 0.5) * 2.2;
    const level = Math.max(1, Math.min(5, Math.round(raw)));
    if (r > 0.16 || iso >= addDays(today, -10)) {
      energyLogs.push({
        date: iso,
        level,
        note: notes[(d.getDate() + m) % notes.length],
      });
    }
  }

  return {
    kv: [
      { key: 'vision', value: vision },
      { key: 'settings', value: settings },
      { key: 'metrics', value: metrics },
      { key: 'seeded', value: true },
    ],
    tasks,
    habits,
    habitLogs,
    energyLogs,
    goals,
  };
}
