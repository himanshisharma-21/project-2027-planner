/* =========================================================
   PROJECT 2027 — TODAY DAILY PLANNER & TODAY'S HABITS
   Exact split-view match to Frames 00:03, 00:04, 00:06, 00:07
   Full drag-and-drop between Morning, Afternoon & Evening
   ========================================================= */

import { store } from '../state.js';
import { STARTER_HABIT_TEMPLATES } from '../seed.js';
import { icon } from '../icons.js';
import {
  defaultStartISO,
  addDays,
  relativeDayLabel,
  formatShortDate,
  currentSlot,
  escapeHTML,
  fromISO,
  toISO,
} from '../dates.js';
import {
  openTaskModal,
  openHabitModal,
  openCarryOverPopup,
  showToast,
} from './modals.js';

export function renderTodayView(container) {
  const iso = store.selectedDate;
  const startRef = defaultStartISO();
  const isRealToday = iso === startRef;
  const activeSlot = isRealToday ? currentSlot() : null;
  const dayTasks = store.getTasksForDate(iso);
  const doneCount = dayTasks.filter(t => t.completed).length;
  const overdueCount = store.getOverdueTasks().length;

  const slots = [
    { id: 'morning', label: 'MORNING' },
    { id: 'afternoon', label: 'AFTERNOON' },
    { id: 'evening', label: 'EVENING' },
  ];

  const tasksSectionsHTML = slots.map(slot => {
    const items = dayTasks
      .filter(t => (t.slot || 'morning') === slot.id)
      .sort((a, b) => Number(a.completed) - Number(b.completed) || (b.priority === 'high' ? 1 : 0) - (a.priority === 'high' ? 1 : 0));

    return `
      <section class="today-section">
        <div class="today-section-head">
          <div class="today-section-label">
            <span>${slot.label}</span>
            ${activeSlot === slot.id ? `<span class="pill-badge solid">NOW</span>` : ''}
          </div>
          <button class="add-inline-btn" data-add-slot="${slot.id}">${icon('plus')} Add</button>
        </div>
        <div class="task-list" data-drop-slot="${slot.id}">
          ${items.length ? items.map(task => `
            <div class="task-row ${task.completed ? 'done' : ''}" draggable="true" data-task-id="${task.id}">
              <button class="check-circle ${task.completed ? 'checked' : ''}" data-toggle-task="${task.id}" aria-label="Toggle ${escapeHTML(task.title)}">${icon('check')}</button>
              <div class="task-body" data-edit-task="${task.id}">
                <div class="task-title">${escapeHTML(task.title)}</div>
                <div class="task-meta">
                  ${task.timeLabel ? `<span>${escapeHTML(task.timeLabel)}</span>` : ''}
                  <span>${escapeHTML(task.category || 'LIFE')}</span>
                </div>
              </div>
              <div class="task-actions">
                <button class="flag-btn ${task.priority === 'high' ? 'high' : ''}" data-toggle-prio="${task.id}" title="Toggle priority flag" aria-label="Toggle priority">${icon('flag')}</button>
              </div>
            </div>
          `).join('') : `
            <div style="padding:10px 12px;border:1px dashed var(--border-subtle);border-radius:11px;font-size:11.5px;color:var(--ink-subtle);">
              Drop a task here or click + Add
            </div>`}
        </div>
      </section>`;
  }).join('');

  // Exact Today's Habits list order from Frames 00:03 & 00:04 (Water first with pill glasses!)
  const orderedHabits = [...store.habits].sort((a, b) => {
    if (a.target > 1 && b.target <= 1) return -1;
    if (b.target > 1 && a.target <= 1) return 1;
    return (a.order ?? 99) - (b.order ?? 99);
  });

  const habitsListHTML = orderedHabits.length ? orderedHabits.map(h => {
    const val = store.getHabitValue(h.id, iso);
    const target = h.target || 1;
    const isDone = val >= target;
    const streak = store.getHabitStreak(h.id);

    if (target > 1) {
      const pills = Array.from({ length: target }, (_, i) => {
        const filled = i < val;
        return `<button class="water-pill ${filled ? 'filled' : ''}" data-set-habit="${h.id}" data-val="${i + 1}" title="Set ${escapeHTML(h.name)} to ${i + 1}/${target}" aria-label="${escapeHTML(h.name)} ${i + 1}">${icon(h.icon || 'droplet')}</button>`;
      }).join('');
      return `
        <div class="th-row counter-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div class="th-left" style="cursor:pointer;" data-edit-habit="${h.id}">
              <div class="th-icon-well">${icon(h.icon || 'droplet')}</div>
              <div>
                <div class="th-name">${escapeHTML(h.name)}</div>
                <div class="th-sub">${streak ? `${streak}-day streak` : `Daily goal: ${target} ${escapeHTML(h.unit || '')}`}</div>
              </div>
            </div>
            <span class="water-count">${val} / ${target}</span>
          </div>
          <div class="water-row">
            <div class="water-pills">${pills}</div>
          </div>
        </div>`;
    }

    return `
      <div class="th-row">
        <div class="th-left" style="cursor:pointer;" data-edit-habit="${h.id}">
          <div class="th-icon-well">${icon(h.icon || 'sparkles')}</div>
          <div>
            <div class="th-name">${escapeHTML(h.name)}</div>
            <div class="th-sub">${streak ? `${streak}-day streak` : escapeHTML(h.category)}</div>
          </div>
        </div>
        <button class="check-circle ${isDone ? 'checked' : ''}" data-toggle-habit="${h.id}" aria-label="Toggle ${escapeHTML(h.name)}">${icon('check')}</button>
      </div>`;
  }).join('') : `
    <div class="empty-state">
      <strong>No habits yet</strong>
      Add your own with <code>+</code> or tap a quick starter:
      <div class="starter-chips">
        ${STARTER_HABIT_TEMPLATES.map((tpl, i) => `
          <button type="button" class="starter-chip" data-starter-idx="${i}">
            ${icon(tpl.icon)} ${escapeHTML(tpl.name)}
          </button>`).join('')}
      </div>
    </div>`;

  container.innerHTML = `
    <div class="today-split view-enter">
      <!-- Left: Today Daily Planner -->
      <section class="card today-card">
        <div class="today-header">
          <div>
            <h1 class="today-title">${escapeHTML(relativeDayLabel(iso))}</h1>
            <div class="today-date-nav">
              <button class="btn-icon" style="width:24px;height:24px;" id="prev-day" aria-label="Previous day">${icon('chevronLeft')}</button>
              <span>${escapeHTML(formatShortDate(iso))}</span>
              <button class="btn-icon" style="width:24px;height:24px;" id="next-day" aria-label="Next day">${icon('chevronRight')}</button>
              <span style="opacity:.4;margin:0 2px;">|</span>
              <button class="btn-icon" style="width:24px;height:24px;" id="prev-year-day" aria-label="Previous year">${icon('chevronLeft')}</button>
              <span class="tabular" style="font-weight:600;color:var(--ink-secondary);">${fromISO(iso).getFullYear()}</span>
              <button class="btn-icon" style="width:24px;height:24px;" id="next-year-day" aria-label="Next year">${icon('chevronRight')}</button>
              ${!isRealToday ? `<button class="pill-badge" id="jump-today" style="margin-left:4px;">Back to today</button>` : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
            ${overdueCount ? `<button class="pill-badge" id="open-carry-btn" title="Review unfinished tasks from earlier days">${icon('inbox')} ${overdueCount} pending</button>` : ''}
            <span class="pill-badge muted tabular">${doneCount}/${dayTasks.length}</span>
            <button class="btn btn-primary btn-sm" id="add-task-top">${icon('plus')} Task</button>
          </div>
        </div>

        ${tasksSectionsHTML}
      </section>

      <!-- Right: Today's Habits -->
      <section class="card today-habits-card">
        <div class="card-head" style="margin-bottom:14px;">
          <span class="micro-label">TODAY'S HABITS</span>
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="pill-badge">${isRealToday ? 'TODAY' : escapeHTML(formatShortDate(iso).toUpperCase())}</span>
            <button class="btn-icon" style="width:26px;height:26px;" id="add-habit-top" title="Add new habit">${icon('plus')}</button>
          </div>
        </div>
        <div class="th-list">${habitsListHTML}</div>
      </section>
    </div>
  `;

  // Date navigation
  container.querySelector('#prev-day')?.addEventListener('click', () => store.setSelectedDate(addDays(iso, -1)));
  container.querySelector('#next-day')?.addEventListener('click', () => store.setSelectedDate(addDays(iso, 1)));
  const shiftYear = (delta) => {
    const d = fromISO(iso);
    d.setFullYear(d.getFullYear() + delta);
    store.setSelectedDate(toISO(d));
  };
  container.querySelector('#prev-year-day')?.addEventListener('click', () => shiftYear(-1));
  container.querySelector('#next-year-day')?.addEventListener('click', () => shiftYear(1));
  container.querySelector('#jump-today')?.addEventListener('click', () => store.setSelectedDate(defaultStartISO()));
  container.querySelectorAll('[data-starter-idx]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const tpl = STARTER_HABIT_TEMPLATES[Number(btn.dataset.starterIdx)];
      if (!tpl) return;
      await store.addHabit(tpl);
      showToast(`Added "${tpl.name}"`);
    });
  });
  container.querySelector('#open-carry-btn')?.addEventListener('click', () => openCarryOverPopup());
  container.querySelector('#add-task-top')?.addEventListener('click', () => openTaskModal(null, { date: iso, slot: activeSlot || 'morning' }));
  container.querySelector('#add-habit-top')?.addEventListener('click', () => openHabitModal());

  container.querySelectorAll('[data-add-slot]').forEach(btn => {
    btn.addEventListener('click', () => openTaskModal(null, { date: iso, slot: btn.dataset.addSlot }));
  });

  // Task actions
  container.querySelectorAll('[data-toggle-task]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.toggleTask;
      const updated = await store.toggleTask(id);
      if (updated) {
        showToast(updated.completed ? 'Task completed ✨' : 'Marked as pending', 'Undo', () => store.toggleTask(id));
      }
    });
  });

  container.querySelectorAll('[data-edit-task]').forEach(el => {
    el.addEventListener('click', () => {
      const t = store.tasks.find(x => x.id === el.dataset.editTask);
      if (t) openTaskModal(t);
    });
  });

  container.querySelectorAll('[data-toggle-prio]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const t = store.tasks.find(x => x.id === btn.dataset.togglePrio);
      if (!t) return;
      await store.updateTask(t.id, { priority: t.priority === 'high' ? 'normal' : 'high' });
    });
  });

  // Drag-and-drop between Morning, Afternoon, Evening
  let draggedId = null;
  container.querySelectorAll('.task-row[draggable="true"]').forEach(row => {
    row.addEventListener('dragstart', (e) => {
      draggedId = row.dataset.taskId;
      row.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', draggedId);
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('dragging');
      container.querySelectorAll('.task-list').forEach(l => l.classList.remove('drag-over'));
    });
  });
  container.querySelectorAll('[data-drop-slot]').forEach(list => {
    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      list.classList.add('drag-over');
    });
    list.addEventListener('dragleave', () => list.classList.remove('drag-over'));
    list.addEventListener('drop', async (e) => {
      e.preventDefault();
      list.classList.remove('drag-over');
      const id = draggedId || e.dataTransfer.getData('text/plain');
      const slot = list.dataset.dropSlot;
      if (id && slot) {
        await store.moveTask(id, iso, slot);
        showToast(`Moved to ${slot}`);
      }
      draggedId = null;
    });
  });

  // Habit interactions (counter pills + boolean toggles)
  container.querySelectorAll('[data-set-habit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.setHabit;
      const targetVal = Number(btn.dataset.val);
      const cur = store.getHabitValue(id, iso);
      // Clicking the current filled top glass decrements by 1; otherwise sets exact count
      const next = targetVal === cur ? cur - 1 : targetVal;
      await store.setHabitValue(id, iso, next);
    });
  });
  container.querySelectorAll('[data-toggle-habit]').forEach(btn => {
    btn.addEventListener('click', async () => {
      await store.toggleHabit(btn.dataset.toggleHabit, iso);
    });
  });
  container.querySelectorAll('[data-edit-habit]').forEach(el => {
    el.addEventListener('click', () => {
      const h = store.habits.find(x => x.id === el.dataset.editHabit);
      if (h) openHabitModal(h);
    });
  });
}
