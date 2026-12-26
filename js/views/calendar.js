/* =========================================================
   PROJECT 2027 — FULL MONTHLY CALENDAR VIEW
   ========================================================= */

import { store } from '../state.js';
import { icon } from '../icons.js';
import { MONTHS_LONG, getMonthGrid, defaultStartISO, escapeHTML } from '../dates.js';
import { openTaskModal } from './modals.js';

export function renderCalendarView(container) {
  const year = store.calendarYear;
  const month = store.calendarMonth;
  const grid = getMonthGrid(year, month, store.settings.weekStartsOn);
  const t = defaultStartISO();
  const weekdays = store.settings.weekStartsOn === 1
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  container.innerHTML = `
    <div class="view-enter">
      <div class="view-header">
        <div>
          <h1 class="view-title">${MONTHS_LONG[month]} <span class="accent">${year}</span></h1>
          <p class="view-subtitle">Select any day to plan tasks, check habits, or review past progress.</p>
        </div>
        <div class="view-actions">
          <div class="segmented" aria-label="Switch year">
            <button class="seg-btn" id="cal-prev-year" style="padding:5px 9px;" aria-label="Previous year">${icon('chevronLeft')}</button>
            <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
            <button class="seg-btn" id="cal-next-year" style="padding:5px 9px;" aria-label="Next year">${icon('chevronRight')}</button>
          </div>
          <div class="segmented" aria-label="Switch month">
            <button class="seg-btn" id="cal-prev" style="padding:5px 10px;" aria-label="Previous month">${icon('chevronLeft')}</button>
            <button class="seg-btn active" id="cal-today">Today</button>
            <button class="seg-btn" id="cal-next" style="padding:5px 10px;" aria-label="Next month">${icon('chevronRight')}</button>
          </div>
          <button class="btn btn-primary btn-sm" id="cal-add-task">${icon('plus')} Task</button>
        </div>
      </div>

      <section class="card" style="padding:14px 16px;">
        <div class="cal-grid" style="margin-bottom:4px;">
          ${weekdays.map(w => `<div class="cal-weekday">${w}</div>`).join('')}
        </div>
        <div class="cal-grid">
          ${grid.map(cell => {
            const tasks = store.getTasksForDate(cell.iso);
            const energy = store.getEnergy(cell.iso);
            const doneHabits = store.habits.filter(h => store.isHabitDone(h, cell.iso)).length;
            return `
              <button type="button" class="cal-day ${cell.inMonth ? '' : 'other-month'} ${cell.iso === t ? 'today' : ''}" data-open-date="${cell.iso}">
                <div class="cal-day-num">
                  <span>${cell.day}</span>
                  ${energy ? `<span class="hm-swatch" style="background:var(--energy-${energy.level});width:8px;height:8px;" title="Energy: ${energy.level * 20}%"></span>` : ''}
                </div>
                <div style="display:flex;flex-direction:column;gap:2px;width:100%;">
                  ${tasks.slice(0, 2).map(tk => `<span class="cal-task-pill ${tk.completed ? 'done' : ''}">${escapeHTML(tk.title)}</span>`).join('')}
                  ${tasks.length > 2 ? `<span class="card-caption" style="font-size:9px;">+${tasks.length - 2} more</span>` : ''}
                </div>
                ${doneHabits ? `<span class="card-caption" style="font-size:9px;">${doneHabits}/${store.habits.length} habits</span>` : ''}
              </button>`;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelector('#cal-prev-year')?.addEventListener('click', () => {
    store.calendarYear -= 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-next-year')?.addEventListener('click', () => {
    store.calendarYear += 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-prev')?.addEventListener('click', () => {
    if (store.calendarMonth === 0) { store.calendarMonth = 11; store.calendarYear -= 1; }
    else store.calendarMonth -= 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-next')?.addEventListener('click', () => {
    if (store.calendarMonth === 11) { store.calendarMonth = 0; store.calendarYear += 1; }
    else store.calendarMonth += 1;
    store.emit('calendar');
  });
  container.querySelector('#cal-today')?.addEventListener('click', () => {
    const now = new Date();
    store.calendarYear = now.getFullYear();
    store.calendarMonth = now.getMonth();
    store.emit('calendar');
  });
  container.querySelector('#cal-add-task')?.addEventListener('click', () => openTaskModal(null, { date: t }));
  container.querySelectorAll('[data-open-date]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setSelectedDate(btn.dataset.openDate);
      store.setRoute('today');
    });
  });
}
