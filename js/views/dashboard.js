/* =========================================================
   LUMA — MINIMALIST 2027 DASHBOARD
   Airy, calm, uncluttered · Frosted glass over cartoon themes
   ========================================================= */

import { store } from '../state.js';
import { STARTER_HABIT_TEMPLATES } from '../seed.js';
import { icon } from '../icons.js';
import { cardDoodleHTML } from '../doodles.js';
import { defaultStartISO, escapeHTML, formatShortDate } from '../dates.js';
import {
  renderLifeBalanceWheel,
  renderWeeklyTasksChart,
  renderHabitsSparkline,
  renderEnergyMiniBars,
} from '../charts.js';
import {
  openVisionModal,
  openTaskModal,
  openHabitModal,
  openThemeModal,
  openCarryOverPopup,
  openEnergyModal,
  showToast,
} from './modals.js';

export function renderDashboard(container) {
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
