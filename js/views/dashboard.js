/* =========================================================
   PROJECT 2027 — MAIN DASHBOARD VIEW
   Exact visual layout match to Frames 00:00, 00:01, 00:02, 00:12, 00:13
   ========================================================= */

import { store, HABIT_CATEGORIES } from '../state.js';
import { icon } from '../icons.js';
import { todayISO, addDays, escapeHTML } from '../dates.js';
import {
  renderLifeBalanceWheel,
  renderWeeklyTasksChart,
  renderHabitsSparkline,
  renderEnergyMiniBars,
} from '../charts.js';
import {
  openVisionModal,
  openMetricsModal,
  openGoalModal,
  openCarryOverPopup,
  showToast,
} from './modals.js';

export function renderDashboard(container) {
  const t = todayISO();
  const v = store.vision;
  const nums = store.getYearNumbers();
  const weekTasks = store.getTasksThisWeek(t);
  const weekHabits = store.getHabitsThisWeek(t);
  const balance = store.getLifeBalance();
  const energyStats = store.getEnergyStats(t);
  const overdueCount = store.getOverdueTasks().length;
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));

  const habitGroupsHTML = HABIT_CATEGORIES.map(cat => {
    const list = store.habits.filter(h => h.category === cat);
    if (!list.length) return '';
    return `
      <div class="habit-cat-block">
        <div class="habit-cat-title">
          <span>${escapeHTML(cat)}</span>
        </div>
        ${list.map(h => {
          const doneToday = store.isHabitDone(h, t);
          const curVal = store.getHabitValue(h.id, t);
          const dots = last7.map(iso => {
            const val = store.getHabitValue(h.id, iso);
            const cls = val >= (h.target || 1) ? 'on' : val > 0 ? 'partial' : '';
            return `<span class="mini-dot ${cls}" title="${iso}: ${val}/${h.target}"></span>`;
          }).join('');
          return `
            <div class="habit-mini-row ${doneToday ? 'done' : ''}">
              <div class="habit-mini-left">
                <button class="check-circle sm ${doneToday ? 'checked' : ''}" data-toggle-habit="${h.id}" aria-label="Toggle ${escapeHTML(h.name)}">${icon('check')}</button>
                <span class="habit-mini-name">${escapeHTML(h.name)}${h.target > 1 ? ` <span class="card-caption">(${curVal}/${h.target})</span>` : ''}</span>
              </div>
              <div class="mini-dots">${dots}</div>
            </div>`;
        }).join('')}
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="dash-grid view-enter">
      <!-- Row 1: Vision Card (Left) + 2027 in Numbers (Right) -->
      <div class="dash-top-row">
        <section class="card card-hoverable vision-card" id="vision-card" role="button" tabindex="0" title="Click to edit your personal vision">
          <div class="card-head" style="margin-bottom:2px;">
            <span class="micro-label">${escapeHTML(v.label)}</span>
            <span class="vision-edit-hint">${icon('edit')} Edit</span>
          </div>
          <div class="vision-sub">${escapeHTML(v.subtitle)}</div>
          <h1 class="vision-quote">${escapeHTML(v.prefix)}<span class="highlight">${escapeHTML(v.highlight)}</span>${escapeHTML(v.suffix || '')}</h1>
        </section>

        <section class="card numbers-card">
          <div class="card-head" style="margin-bottom:9px;">
            <span class="micro-label">${store.settings.year} IN NUMBERS</span>
            <button class="btn-icon" id="edit-metrics-btn" style="width:24px;height:24px;" title="Edit manual trackers" aria-label="Edit annual trackers">${icon('edit')}</button>
          </div>
          <div class="numbers-grid">
            <button class="num-tile" data-nav="today" title="View tasks">
              <span class="num-val">${nums.tasksDone.toLocaleString()}</span>
              <span class="num-lbl">Tasks done</span>
            </button>
            <button class="num-tile" id="tile-projects" title="Edit projects count">
              <span class="num-val">${nums.projectsCount}</span>
              <span class="num-lbl">Projects</span>
            </button>
            <button class="num-tile" data-nav="energy" title="View tracked days">
              <span class="num-val">${nums.trackedDays}</span>
              <span class="num-lbl">Days tracked</span>
            </button>
            <button class="num-tile" data-nav="habits" title="View habits logged">
              <span class="num-val">${nums.habitsLogged.toLocaleString()}</span>
              <span class="num-lbl">Habits logged</span>
            </button>
            <button class="num-tile" id="tile-saved" title="Edit savings amount">
              <span class="num-val">$${nums.savedAmount.toLocaleString()}</span>
              <span class="num-lbl">Saved</span>
            </button>
            <button class="num-tile" id="tile-books" title="Edit books read">
              <span class="num-val">${nums.booksRead}</span>
              <span class="num-lbl">Books read</span>
            </button>
            <button class="num-tile" data-nav="calendar" title="Open calendar">
              <span class="num-val">${nums.weeksLeft}</span>
              <span class="num-lbl">Weeks left</span>
            </button>
            <button class="num-tile" id="tile-focus" title="Edit focus hours">
              <span class="num-val">${nums.focusHours}</span>
              <span class="num-lbl">Focus hrs</span>
            </button>
          </div>
        </section>
      </div>

      <!-- Row 2: 3-Column Bento Grid -->
      <div class="dash-body-row">
        <!-- Left 2x2 Sub-Cards -->
        <div class="dash-left-quad">
          <!-- Tasks This Week -->
          <section class="card card-hoverable" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div class="card-head">
                <span class="micro-label">TASKS THIS WEEK</span>
                ${overdueCount ? `<button class="pill-badge" id="dash-overdue-btn" title="Open unfinished tasks popup">${overdueCount} pending</button>` : `<span class="pill-badge muted">${weekTasks.pct}%</span>`}
              </div>
              <div class="card-metric-row">
                <span class="metric-big tabular">${weekTasks.done}</span>
                <span class="metric-unit">of ${weekTasks.total} done</span>
              </div>
              ${renderWeeklyTasksChart(weekTasks.byDay)}
            </div>
            <div class="task-cats-row">
              ${weekTasks.categories.slice(0, 3).map(c => `
                <div class="task-cat-chip">
                  <span class="task-cat-chip-name">${escapeHTML(c.name)}</span>
                  <span class="task-cat-chip-val">${c.pct}%</span>
                </div>`).join('')}
            </div>
          </section>

          <!-- Habits This Week -->
          <section class="card card-hoverable" style="display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-nav="habits">
            <div>
              <div class="card-head">
                <span class="micro-label">HABITS THIS WEEK</span>
                <span class="pill-badge">${weekHabits.avg}%</span>
              </div>
              <div class="card-metric-row">
                <span class="metric-big accent tabular">${weekHabits.avg}%</span>
                <span class="metric-unit">avg consistency</span>
              </div>
              ${renderHabitsSparkline(weekHabits.byDay, weekHabits.avg)}
            </div>
            <div class="card-caption" style="margin-top:6px;">${store.habits.length} active rituals · Click to open grid</div>
          </section>

          <!-- Goals of the Year -->
          <section class="card card-hoverable" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div class="card-head">
              <span class="micro-label">GOALS OF THE YEAR</span>
              <button class="btn-icon" style="width:22px;height:22px;" data-nav="goals" title="Manage goals">${icon('chevronRight')}</button>
            </div>
            <div class="mini-goals-grid">
              ${store.goals.slice(0, 6).map(g => {
                const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
                return `
                  <div class="mini-goal-item" data-edit-goal="${g.id}" title="${escapeHTML(g.title)}">
                    <div class="mini-goal-top">
                      <span class="mini-goal-name">${escapeHTML(g.label)}</span>
                      <span class="mini-goal-pct">${pct}%</span>
                    </div>
                    <div class="thin-track"><div class="thin-fill" style="width:${pct}%"></div></div>
                  </div>`;
              }).join('')}
            </div>
          </section>

          <!-- Energy -->
          <section class="card card-hoverable" style="display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-nav="energy">
            <div>
              <div class="card-head">
                <span class="micro-label">ENERGY</span>
                <span class="pill-badge muted">10 days</span>
              </div>
              <div class="card-metric-row">
                <span class="metric-big accent tabular">${energyStats.avg}%</span>
                <span class="metric-unit">average</span>
              </div>
              ${renderEnergyMiniBars(energyStats.recent)}
            </div>
            <div class="card-caption" style="margin-top:6px;">Your average: <strong>${energyStats.avg}%</strong> · Best: ${escapeHTML(energyStats.bestDay)}</div>
          </section>
        </div>

        <!-- Centerpiece: 2027 Life Balance Wheel -->
        <section class="card card-hoverable balance-card">
          <div class="card-head" style="align-items:flex-start;margin-bottom:2px;">
            <div>
              <h2 class="balance-title"><span class="yr">${store.settings.year}</span> Life Balance</h2>
              <div class="balance-subtitle">${balance.areas.length} areas · avg ${balance.avg}% · live score</div>
            </div>
            <button class="btn-icon" data-nav="balance" title="Expand Life Balance view">${icon('chevronRight')}</button>
          </div>
          <div class="balance-wheel-wrap">
            ${renderLifeBalanceWheel(balance.areas, 300)}
          </div>
          <div class="balance-legend">
            ${balance.areas.map(a => `
              <button class="legend-pill" data-nav="balance" title="${escapeHTML(a.name)}: ${a.score}%">
                <span class="legend-dot" style="background:${a.color}"></span>
                <span>${escapeHTML(a.name)}</span>
                <strong class="tabular">${a.score}%</strong>
              </button>`).join('')}
          </div>
        </section>

        <!-- Right Column: All Habits -->
        <section class="card dash-habits-card dash-habits-col">
          <div class="card-head">
            <span class="micro-label">ALL HABITS · <span style="color:var(--accent);">TODAY</span></span>
            <button class="btn-icon" style="width:24px;height:24px;" data-nav="today" title="Open Today's Habits">${icon('chevronRight')}</button>
          </div>
          <div class="dash-habits-list-grid">
            ${habitGroupsHTML}
          </div>
        </section>
      </div>
    </div>
  `;

  // Bind Interactions
  container.querySelector('#vision-card')?.addEventListener('click', () => openVisionModal());
  container.querySelector('#vision-card')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVisionModal(); }
  });
  container.querySelector('#edit-metrics-btn')?.addEventListener('click', () => openMetricsModal());
  ['#tile-projects', '#tile-saved', '#tile-books', '#tile-focus'].forEach(sel => {
    container.querySelector(sel)?.addEventListener('click', () => openMetricsModal());
  });
  container.querySelector('#dash-overdue-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openCarryOverPopup();
  });
  container.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-toggle-habit]') || e.target.closest('#dash-overdue-btn')) return;
      store.setRoute(el.dataset.nav);
    });
  });
  container.querySelectorAll('[data-edit-goal]').forEach(el => {
    el.addEventListener('click', () => {
      const g = store.goals.find(x => x.id === el.dataset.editGoal);
      if (g) openGoalModal(g);
    });
  });
  container.querySelectorAll('[data-toggle-habit]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.dataset.toggleHabit;
      await store.toggleHabit(id, t);
      const h = store.habits.find(x => x.id === id);
      if (h) showToast(store.isHabitDone(h, t) ? `${h.name} logged ✨` : `${h.name} reset for today`);
    });
  });
  container.querySelectorAll('.wheel-wedge').forEach(w => {
    w.addEventListener('click', () => store.setRoute('balance'));
  });
}
