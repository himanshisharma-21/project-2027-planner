/* =========================================================
   PROJECT 2027 — HABITS 2×2 CATEGORY OVERVIEW GRID
   Exact visual match to Frame 00:05 (Today | Week | Year)
   ========================================================= */

import { store, HABIT_CATEGORIES } from '../state.js';
import { icon } from '../icons.js';
import {
  defaultStartISO,
  getWeekDates,
  WEEKDAYS_SHORT,
  MONTHS_SHORT,
  fromISO,
  escapeHTML,
} from '../dates.js';
import { openHabitModal, showToast } from './modals.js';

export function renderHabitsView(container) {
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
