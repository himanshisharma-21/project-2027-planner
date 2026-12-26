/* =========================================================
   PROJECT 2027 — EXPANDED LIFE BALANCE & MONTHLY OVERVIEW
   ========================================================= */

import { store } from '../state.js';
import { icon } from '../icons.js';
import { escapeHTML, MONTHS_LONG, getMonthGrid, defaultStartISO } from '../dates.js';
import { renderLifeBalanceWheel } from '../charts.js';
import { openGoalModal } from './modals.js';

export function renderBalanceView(container) {
  const balance = store.getLifeBalance();
  const now = new Date();
  const year = store.calendarYear;
  const month = store.calendarMonth;
  const grid = getMonthGrid(year, month, store.settings.weekStartsOn);
  const t = defaultStartISO();

  const areaCards = balance.areas.map(a => `
    <div class="card card-hoverable" style="padding:14px 16px;">
      <div class="card-head" style="margin-bottom:6px;">
        <span style="display:inline-flex;align-items:center;gap:7px;font-family:var(--font-serif);font-size:17px;font-weight:500;">
          <span class="legend-dot" style="background:${a.color};width:10px;height:10px;"></span>
          ${escapeHTML(a.name)}
        </span>
        <span class="metric-big tabular" style="font-size:20px;color:${a.color};">${a.score}%</span>
      </div>
      <div class="thin-track" style="height:6px;margin-bottom:10px;">
        <div class="thin-fill" style="width:${a.score}%;background:linear-gradient(90deg, ${a.colorA}, ${a.colorB});"></div>
      </div>
      <div class="card-caption">
        ${a.tasksDone}/${a.tasksTotal} tasks done · ${a.habitsCount} habits · ${a.goalsCount} goals
      </div>
    </div>`).join('');

  const miniCal = grid.map(cell => {
    const tasks = store.getTasksForDate(cell.iso);
    const done = tasks.filter(x => x.completed).length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const e = store.getEnergy(cell.iso);
    const bg = e ? `var(--energy-${e.level})` : 'var(--surface-soft)';
    return `
      <button type="button" data-jump-date="${cell.iso}" title="${cell.iso}: ${done}/${tasks.length} tasks${e ? `, energy ${e.level * 20}%` : ''}"
        style="aspect-ratio:1;border-radius:9px;border:${cell.iso === t ? '1.8px solid var(--accent)' : '1px solid var(--border-subtle)'};background:${bg};opacity:${cell.inMonth ? 1 : 0.35};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:600;color:${e && e.level >= 4 ? '#fffafd' : 'var(--ink)'};">
        <span>${cell.day}</span>
        ${tasks.length ? `<span style="width:5px;height:5px;border-radius:99px;background:${e && e.level >= 4 ? '#fffafd' : 'var(--accent)'};opacity:.9;"></span>` : ''}
      </button>`;
  }).join('');

  container.innerHTML = `
    <div class="view-enter">
      <div class="view-header">
        <div>
          <h1 class="view-title"><span class="accent">${store.settings.year}</span> Life Balance</h1>
          <p class="view-subtitle">Calculated dynamically from your 30-day habits (45%), tasks (30%), and annual goals (25%).</p>
        </div>
        <div class="view-actions">
          <div class="segmented" aria-label="Switch year">
            <button class="seg-btn" id="bal-prev-year" style="padding:5px 9px;" aria-label="Previous year">${icon('chevronLeft')}</button>
            <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
            <button class="seg-btn" id="bal-next-year" style="padding:5px 9px;" aria-label="Next year">${icon('chevronRight')}</button>
          </div>
          <button class="btn btn-primary btn-sm" id="add-goal-bal">${icon('plus')} New goal</button>
        </div>
      </div>

      <div class="balance-layout">
        <section class="card balance-card">
          <div class="card-head">
            <span class="micro-label">OVERALL HARMONY</span>
            <span class="pill-badge solid tabular">${balance.avg}% avg</span>
          </div>
          <div class="balance-wheel-wrap" style="min-height:320px;">
            ${renderLifeBalanceWheel(balance.areas, 330)}
          </div>
          <div class="balance-legend">
            ${balance.areas.map(a => `
              <span class="legend-pill">
                <span class="legend-dot" style="background:${a.color}"></span>
                <span>${escapeHTML(a.name)}</span>
                <strong class="tabular">${a.score}%</strong>
              </span>`).join('')}
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="balance-areas-grid">${areaCards}</div>

          <section class="card">
            <div class="card-head">
              <span class="micro-label">${MONTHS_LONG[month]} ${year} · RHYTHM CALENDAR</span>
              <button class="btn btn-secondary btn-sm" data-nav-cal>Open full calendar</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin-bottom:5px;text-align:center;font-size:9px;color:var(--ink-subtle);font-weight:700;">
              ${(store.settings.weekStartsOn === 1 ? ['M','T','W','T','F','S','S'] : ['S','M','T','W','T','F','S']).map(d => `<span>${d}</span>`).join('')}
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;">
              ${miniCal}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#bal-prev-year')?.addEventListener('click', () => {
    store.calendarYear -= 1;
    store.settings.year = store.calendarYear;
    store.emit('calendar');
  });
  container.querySelector('#bal-next-year')?.addEventListener('click', () => {
    store.calendarYear += 1;
    store.settings.year = store.calendarYear;
    store.emit('calendar');
  });
  container.querySelector('#add-goal-bal')?.addEventListener('click', () => openGoalModal());
  container.querySelector('[data-nav-cal]')?.addEventListener('click', () => store.setRoute('calendar'));
  container.querySelectorAll('[data-jump-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setSelectedDate(btn.dataset.jumpDate);
      store.setRoute('today');
    });
  });
}
