/* =========================================================
   PROJECT 2027 — MODALS, CARRY-OVER POPUP, BACKUP & TOASTS
   Exact visual match to the Task Management Popup in
   reference frames 00:09, 00:10, 00:11
   ========================================================= */

import { store, LIFE_AREAS, HABIT_CATEGORIES, THEMES } from '../state.js';
import { icon } from '../icons.js';
import { defaultStartISO, addDays, relativeDayLabel, escapeHTML, formatLongDate } from '../dates.js';
import { downloadBackupJSON, validateBackupJSON, restoreFromValidatedBackup } from '../backup.js';
import { db } from '../db.js';
import {
  getNotifConfig,
  saveNotifConfig,
  notificationsSupported,
  requestNotificationPermission,
  showNativeNotification,
  downloadHourlyCalendarICS,
} from '../notifications.js';

const modalRoot = () => document.getElementById('modal-root');
const toastRoot = () => document.getElementById('toast-root');

let activeCloseHandler = null;

export function closeModal() {
  const root = modalRoot();
  if (root) root.innerHTML = '';
  activeCloseHandler = null;
}

function openModalShell(html, { wide = false, onClose = null } = {}) {
  const root = modalRoot();
  if (!root) return null;
  activeCloseHandler = onClose;
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-card ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
        ${html}
      </div>
    </div>`;
  const backdrop = document.getElementById('modal-backdrop');
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal());
  });
  return backdrop;
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalRoot()?.innerHTML) closeModal();
});

export function showToast(message, actionLabel = null, onAction = null) {
  const root = toastRoot();
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${escapeHTML(message)}</span>${actionLabel ? `<button class="toast-action" type="button">${escapeHTML(actionLabel)}</button>` : ''}`;
  if (actionLabel && onAction) {
    el.querySelector('.toast-action').addEventListener('click', () => {
      onAction();
      el.remove();
    });
  }
  root.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity 200ms ease, transform 200ms ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 220);
  }, actionLabel ? 5200 : 2800);
}

/* ---------------------------------------------------------
   1. EXACT UNFINISHED TASKS CARRY-OVER POPUP (Frames 00:09–00:11)
   --------------------------------------------------------- */
export function openCarryOverPopup() {
  const t = defaultStartISO();
  let datePickerTaskId = null;

  function render() {
    const overdue = store.getOverdueTasks();
    const rowsHTML = overdue.length ? overdue.map(task => {
      const dayLbl = relativeDayLabel(task.date);
      const slotLbl = task.slot || 'afternoon';
      return `
        <div class="carry-row" data-task-id="${task.id}">
          <div class="carry-top">
            <button class="check-circle" data-action="complete" data-id="${task.id}" title="Mark completed" aria-label="Complete ${escapeHTML(task.title)}">${icon('check')}</button>
            <div class="carry-info">
              <div class="carry-title" data-action="edit" data-id="${task.id}">${escapeHTML(task.title)}</div>
              <div class="carry-meta">${escapeHTML(dayLbl)} · ${escapeHTML(slotLbl)}</div>
            </div>
          </div>
          <div class="carry-pills">
            <button type="button" class="slot-pill ${slotLbl === 'morning' ? 'selected' : ''}" data-action="move" data-id="${task.id}" data-slot="morning">Morning</button>
            <button type="button" class="slot-pill ${slotLbl === 'afternoon' ? 'selected' : ''}" data-action="move" data-id="${task.id}" data-slot="afternoon">Afternoon</button>
            <button type="button" class="slot-pill ${slotLbl === 'evening' ? 'selected' : ''}" data-action="move" data-id="${task.id}" data-slot="evening">Evening</button>
            <button type="button" class="slot-pill" data-action="pick-date" data-id="${task.id}">Another day</button>
            <button type="button" class="slot-pill ghost" data-action="let-go" data-id="${task.id}">Let go</button>
          </div>
          ${datePickerTaskId === task.id ? `
            <div class="inline-date-row">
              <input type="date" class="input" style="max-width:170px;padding:5px 9px;font-size:12px;" value="${addDays(t, 1)}" data-date-input="${task.id}" />
              <button type="button" class="btn btn-primary btn-sm" data-action="confirm-date" data-id="${task.id}">Move</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="cancel-date">Cancel</button>
            </div>
          ` : ''}
        </div>`;
    }).join('') : `
      <div class="empty-state">
        <strong>All caught up ✨</strong>
        You have no unfinished tasks from earlier days.
      </div>`;

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Unfinished tasks</h2>
          <span class="pill-badge">${overdue.length} pending</span>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close popup">${icon('x')}</button>
      </div>
      <div class="modal-body">${rowsHTML}</div>
      <div class="modal-foot">
        ${overdue.length ? `<button type="button" class="btn btn-primary" id="btn-move-all">Move all to today</button>` : ''}
        <button type="button" class="btn btn-secondary" data-close-modal>Later</button>
      </div>
    `);

    const moveAllBtn = backdrop.querySelector('#btn-move-all');
    if (moveAllBtn) {
      moveAllBtn.addEventListener('click', async () => {
        const count = await store.moveAllOverdueToToday();
        closeModal();
        showToast(`Moved ${count} task${count === 1 ? '' : 's'} to today`);
      });
    }

    backdrop.querySelectorAll('[data-action]').forEach(el => {
      el.addEventListener('click', async () => {
        const action = el.dataset.action;
        const id = el.dataset.id;
        if (action === 'complete') {
          await store.updateTask(id, { completed: true });
          showToast('Task completed ✨', 'Undo', () => store.updateTask(id, { completed: false }));
          render();
        } else if (action === 'move') {
          await store.moveTask(id, t, el.dataset.slot);
          showToast(`Moved to Today · ${el.dataset.slot}`);
          render();
        } else if (action === 'pick-date') {
          datePickerTaskId = datePickerTaskId === id ? null : id;
          render();
        } else if (action === 'cancel-date') {
          datePickerTaskId = null;
          render();
        } else if (action === 'confirm-date') {
          const inp = backdrop.querySelector(`[data-date-input="${id}"]`);
          if (inp && inp.value) {
            await store.updateTask(id, { date: inp.value });
            datePickerTaskId = null;
            showToast(`Scheduled for ${relativeDayLabel(inp.value)}`);
            render();
          }
        } else if (action === 'let-go') {
          const removed = await store.deleteTask(id);
          showToast(`Let go of "${removed?.title || 'task'}"`, 'Undo', () => store.restoreTask(removed));
          render();
        } else if (action === 'edit') {
          const task = store.tasks.find(x => x.id === id);
          if (task) openTaskModal(task, () => openCarryOverPopup());
        }
      });
    });
  }

  render();
}

/* ---------------------------------------------------------
   2. ADD / EDIT TASK MODAL
   --------------------------------------------------------- */
export function openTaskModal(existing = null, defaults = null) {
  const isEdit = Boolean(existing && existing.id);
  const d = isEdit ? existing : {
    title: '',
    date: defaults?.date || store.selectedDate || defaultStartISO(),
    slot: defaults?.slot || 'morning',
    timeLabel: '',
    category: 'LIFE',
    area: 'life',
    priority: 'normal',
    notes: '',
  };

  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">${isEdit ? 'Edit task' : 'New task'}</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="task-form">
      <div class="modal-body">
        <div class="field">
          <label for="tf-title">Task name</label>
          <input id="tf-title" class="input" type="text" required placeholder="e.g. Film one reel" value="${escapeHTML(d.title)}" autofocus />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="tf-date">Date</label>
            <input id="tf-date" class="input" type="date" required value="${escapeHTML(d.date)}" />
          </div>
          <div class="field">
            <label for="tf-time">Time indicator (optional)</label>
            <input id="tf-time" class="input" type="text" placeholder="e.g. 10 AM or 7:30 PM" value="${escapeHTML(d.timeLabel || '')}" />
          </div>
        </div>
        <div class="field">
          <label>Time of day</label>
          <div style="display:flex;gap:7px;flex-wrap:wrap;" id="tf-slot-group">
            ${['morning', 'afternoon', 'evening'].map(s => `
              <button type="button" class="slot-pill ${d.slot === s ? 'selected' : ''}" data-slot="${s}" style="text-transform:capitalize;">${s}</button>
            `).join('')}
          </div>
          <input type="hidden" id="tf-slot" value="${d.slot}" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="tf-cat">Label tag</label>
            <input id="tf-cat" class="input" type="text" placeholder="WORK, LIFE, CONTENT…" value="${escapeHTML(d.category || 'LIFE')}" />
          </div>
          <div class="field">
            <label for="tf-area">Life balance area</label>
            <select id="tf-area" class="select">
              ${LIFE_AREAS.map(a => `<option value="${a.id}" ${d.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label>Priority</label>
          <div style="display:flex;gap:8px;">
            <button type="button" class="slot-pill ${d.priority !== 'high' ? 'selected' : ''}" data-prio="normal">Normal</button>
            <button type="button" class="slot-pill ${d.priority === 'high' ? 'selected' : ''}" data-prio="high">${icon('flag')} High priority</button>
          </div>
          <input type="hidden" id="tf-prio" value="${d.priority || 'normal'}" />
        </div>
        <div class="field">
          <label for="tf-notes">Notes (optional)</label>
          <textarea id="tf-notes" class="textarea" placeholder="Quiet details or links…">${escapeHTML(d.notes || '')}</textarea>
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="tf-delete">${icon('trash')} Delete</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save changes' : 'Add task'}</button>
        </div>
      </div>
    </form>
  `);

  backdrop.querySelectorAll('[data-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      backdrop.querySelectorAll('[data-slot]').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      backdrop.querySelector('#tf-slot').value = btn.dataset.slot;
    });
  });
  backdrop.querySelectorAll('[data-prio]').forEach(btn => {
    btn.addEventListener('click', () => {
      backdrop.querySelectorAll('[data-prio]').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      backdrop.querySelector('#tf-prio').value = btn.dataset.prio;
    });
  });
  const delBtn = backdrop.querySelector('#tf-delete');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      const removed = await store.deleteTask(existing.id);
      closeModal();
      showToast('Task deleted', 'Undo', () => store.restoreTask(removed));
    });
  }
  backdrop.querySelector('#task-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      title: backdrop.querySelector('#tf-title').value.trim(),
      date: backdrop.querySelector('#tf-date').value,
      timeLabel: backdrop.querySelector('#tf-time').value.trim(),
      slot: backdrop.querySelector('#tf-slot').value,
      category: backdrop.querySelector('#tf-cat').value.trim().toUpperCase() || 'LIFE',
      area: backdrop.querySelector('#tf-area').value,
      priority: backdrop.querySelector('#tf-prio').value,
      notes: backdrop.querySelector('#tf-notes').value.trim(),
    };
    if (!payload.title) return;
    if (isEdit) {
      await store.updateTask(existing.id, payload);
      showToast('Task updated');
    } else {
      await store.addTask(payload);
      showToast('Task added');
    }
    closeModal();
    if (typeof defaults === 'function') defaults();
  });
}

/* ---------------------------------------------------------
   3. ADD / EDIT HABIT MODAL
   --------------------------------------------------------- */
export function openHabitModal(existing = null) {
  const isEdit = Boolean(existing);
  const h = existing || { name: '', category: 'Health', area: 'health', target: 1, unit: 'done', icon: 'sparkles' };
  const iconChoices = ['droplet', 'dumbbell', 'sparkles', 'book', 'message', 'video', 'wallet', 'piggy', 'sun', 'pill', 'moon', 'heart'];

  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">${isEdit ? 'Edit habit' : 'New habit'}</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="habit-form">
      <div class="modal-body">
        <div class="field">
          <label for="hf-name">Habit name</label>
          <input id="hf-name" class="input" type="text" required placeholder="e.g. Water, Stretch, Read 10 pages" value="${escapeHTML(h.name)}" autofocus />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="hf-cat">Category group</label>
            <select id="hf-cat" class="select">
              ${HABIT_CATEGORIES.map(c => `<option value="${c}" ${h.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="hf-area">Life balance area</label>
            <select id="hf-area" class="select">
              ${LIFE_AREAS.map(a => `<option value="${a.id}" ${h.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="hf-target">Daily target count</label>
            <input id="hf-target" class="input" type="number" min="1" max="20" value="${h.target}" />
          </div>
          <div class="field">
            <label for="hf-unit">Unit (e.g. glasses, pages)</label>
            <input id="hf-unit" class="input" type="text" value="${escapeHTML(h.unit || 'done')}" />
          </div>
        </div>
        <div class="field">
          <label>Icon</label>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="hf-icons">
            ${iconChoices.filter(ic => ic !== 'heart').map(ic => `
              <button type="button" class="btn-icon ${h.icon === ic ? 'active' : ''}" data-ic="${ic}" style="width:36px;height:36px;border:1px solid ${h.icon === ic ? 'var(--accent)' : 'var(--border-subtle)'};background:${h.icon === ic ? 'var(--accent-softer)' : '#fffafd'};color:${h.icon === ic ? 'var(--accent)' : 'var(--ink-muted)'};">${icon(ic)}</button>
            `).join('')}
          </div>
          <input type="hidden" id="hf-icon" value="${h.icon}" />
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="hf-delete">${icon('trash')} Delete</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save habit' : 'Create habit'}</button>
        </div>
      </div>
    </form>
  `);

  backdrop.querySelectorAll('[data-ic]').forEach(btn => {
    btn.addEventListener('click', () => {
      backdrop.querySelectorAll('[data-ic]').forEach(b => {
        b.style.borderColor = 'var(--border-subtle)';
        b.style.background = '#fffafd';
        b.style.color = 'var(--ink-muted)';
      });
      btn.style.borderColor = 'var(--accent)';
      btn.style.background = 'var(--accent-softer)';
      btn.style.color = 'var(--accent)';
      backdrop.querySelector('#hf-icon').value = btn.dataset.ic;
    });
  });

  const delBtn = backdrop.querySelector('#hf-delete');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      await store.deleteHabit(existing.id);
      closeModal();
      showToast('Habit deleted');
    });
  }

  backdrop.querySelector('#habit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: backdrop.querySelector('#hf-name').value.trim(),
      category: backdrop.querySelector('#hf-cat').value,
      area: backdrop.querySelector('#hf-area').value,
      target: Number(backdrop.querySelector('#hf-target').value) || 1,
      unit: backdrop.querySelector('#hf-unit').value.trim() || 'done',
      icon: backdrop.querySelector('#hf-icon').value,
    };
    if (!payload.name) return;
    if (isEdit) {
      await store.updateHabit(existing.id, payload);
      showToast('Habit updated');
    } else {
      await store.addHabit(payload);
      showToast('Habit added');
    }
    closeModal();
  });
}

/* ---------------------------------------------------------
   4. VISION EDIT MODAL
   --------------------------------------------------------- */
export function openVisionModal() {
  const v = store.vision;
  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">Edit Personal Vision</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="vision-form">
      <div class="modal-body">
        <div class="field">
          <label for="vf-label">Header label</label>
          <input id="vf-label" class="input" value="${escapeHTML(v.label)}" />
        </div>
        <div class="field">
          <label for="vf-sub">Subtitle</label>
          <input id="vf-sub" class="input" value="${escapeHTML(v.subtitle)}" />
        </div>
        <div class="field">
          <label for="vf-prefix">Opening phrase</label>
          <input id="vf-prefix" class="input" value="${escapeHTML(v.prefix)}" />
        </div>
        <div class="field">
          <label for="vf-high">Highlighted pink phrase</label>
          <input id="vf-high" class="input" value="${escapeHTML(v.highlight)}" />
        </div>
        <div class="field">
          <label for="vf-suf">Closing phrase (optional)</label>
          <input id="vf-suf" class="input" value="${escapeHTML(v.suffix || '')}" />
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" class="btn btn-primary">Save vision</button>
      </div>
    </form>
  `);
  backdrop.querySelector('#vision-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.updateVision({
      label: backdrop.querySelector('#vf-label').value.trim() || 'PROJECT 2027 · VISION',
      subtitle: backdrop.querySelector('#vf-sub').value.trim(),
      prefix: backdrop.querySelector('#vf-prefix').value,
      highlight: backdrop.querySelector('#vf-high').value,
      suffix: backdrop.querySelector('#vf-suf').value,
    });
    closeModal();
    showToast('Vision saved offline');
  });
}

/* ---------------------------------------------------------
   5. ENERGY LOG POPOVER MODAL
   --------------------------------------------------------- */
export function openEnergyModal(iso) {
  const existing = store.getEnergy(iso);
  let level = existing?.level || 3;
  const labels = ['', 'Low', 'Gentle', 'Steady', 'Bright', 'Peak'];
  const colors = ['var(--energy-1)', 'var(--energy-1)', 'var(--energy-2)', 'var(--energy-3)', 'var(--energy-4)', 'var(--energy-5)'];

  const backdrop = openModalShell(`
    <div class="modal-head">
      <div>
        <h2 class="modal-title">Energy check-in</h2>
        <div class="card-caption">${escapeHTML(formatLongDate(iso))}</div>
      </div>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="energy-form">
      <div class="modal-body">
        <div class="field">
          <label>How was your energy?</label>
          <div class="energy-picker" id="ep-grid">
            ${[1, 2, 3, 4, 5].map(n => `
              <button type="button" class="energy-pick-btn ${level === n ? 'active' : ''}" data-lvl="${n}" style="background:${colors[n]};color:${n >= 4 ? '#fffafd' : 'var(--ink)'};">
                <strong style="font-size:15px;">${n * 20}%</strong>
                <span>${labels[n]}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <label for="ef-note">Short reflection (optional)</label>
          <input id="ef-note" class="input" type="text" placeholder="e.g. Calm & focused morning walk" value="${escapeHTML(existing?.note || '')}" />
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="ef-clear">Clear day</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">Save energy</button>
        </div>
      </div>
    </form>
  `);

  backdrop.querySelectorAll('[data-lvl]').forEach(btn => {
    btn.addEventListener('click', () => {
      level = Number(btn.dataset.lvl);
      backdrop.querySelectorAll('[data-lvl]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const clr = backdrop.querySelector('#ef-clear');
  if (clr) {
    clr.addEventListener('click', async () => {
      await store.setEnergy(iso, 0);
      closeModal();
      showToast('Energy entry cleared');
    });
  }

  backdrop.querySelector('#energy-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.setEnergy(iso, level, backdrop.querySelector('#ef-note').value);
    closeModal();
    showToast(`Saved ${level * 20}% energy`);
  });
}

/* ---------------------------------------------------------
   6. GOAL ADD / EDIT MODAL
   --------------------------------------------------------- */
export function openGoalModal(existing = null) {
  const isEdit = Boolean(existing);
  const g = existing || { label: 'Health', title: '', area: 'health', current: 0, target: 100, unit: '%', notes: '' };
  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">${isEdit ? 'Edit goal' : 'New annual goal'}</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="goal-form">
      <div class="modal-body">
        <div class="field-row">
          <div class="field">
            <label for="gf-label">Short label</label>
            <input id="gf-label" class="input" required value="${escapeHTML(g.label)}" placeholder="Health, Money…" />
          </div>
          <div class="field">
            <label for="gf-area">Balance area</label>
            <select id="gf-area" class="select">
              ${LIFE_AREAS.map(a => `<option value="${a.id}" ${g.area === a.id ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label for="gf-title">Goal description</label>
          <input id="gf-title" class="input" required value="${escapeHTML(g.title)}" placeholder="e.g. Build calm emergency cushion" />
        </div>
        <div class="field-row">
          <div class="field">
            <label for="gf-cur">Current progress</label>
            <input id="gf-cur" class="input" type="number" min="0" step="any" value="${g.current}" />
          </div>
          <div class="field">
            <label for="gf-tgt">Target</label>
            <input id="gf-tgt" class="input" type="number" min="1" step="any" value="${g.target}" />
          </div>
        </div>
        <div class="field">
          <label for="gf-unit">Unit (%, $, books, trips, reels)</label>
          <input id="gf-unit" class="input" value="${escapeHTML(g.unit)}" />
        </div>
        <div class="field">
          <label for="gf-notes">Notes</label>
          <textarea id="gf-notes" class="textarea">${escapeHTML(g.notes || '')}</textarea>
        </div>
      </div>
      <div class="modal-foot" style="justify-content:space-between;">
        <div>
          ${isEdit ? `<button type="button" class="btn btn-danger btn-sm" id="gf-delete">${icon('trash')} Delete</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Save goal' : 'Add goal'}</button>
        </div>
      </div>
    </form>
  `);
  const del = backdrop.querySelector('#gf-delete');
  if (del) {
    del.addEventListener('click', async () => {
      await store.deleteGoal(existing.id);
      closeModal();
      showToast('Goal deleted');
    });
  }
  backdrop.querySelector('#goal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      label: backdrop.querySelector('#gf-label').value.trim(),
      area: backdrop.querySelector('#gf-area').value,
      title: backdrop.querySelector('#gf-title').value.trim(),
      current: Number(backdrop.querySelector('#gf-cur').value) || 0,
      target: Math.max(1, Number(backdrop.querySelector('#gf-tgt').value) || 1),
      unit: backdrop.querySelector('#gf-unit').value.trim() || '%',
      notes: backdrop.querySelector('#gf-notes').value.trim(),
    };
    if (isEdit) {
      await store.updateGoal(existing.id, payload);
      showToast('Goal updated');
    } else {
      await store.addGoal(payload);
      showToast('Goal added');
    }
    closeModal();
  });
}

/* ---------------------------------------------------------
   7. ANNUAL METRICS QUICK-EDIT MODAL (2027 in Numbers)
   --------------------------------------------------------- */
export function openMetricsModal() {
  const m = store.metrics;
  const backdrop = openModalShell(`
    <div class="modal-head">
      <h2 class="modal-title">Edit annual trackers</h2>
      <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
    </div>
    <form id="metrics-form">
      <div class="modal-body">
        <p class="card-caption" style="margin-top:0;">Tasks done, days tracked, habits logged, and weeks left are calculated automatically from your IndexedDB records. Update manual counters below:</p>
        <div class="field-row">
          <div class="field">
            <label for="mf-saved">Saved amount ($)</label>
            <input id="mf-saved" class="input" type="number" min="0" value="${m.savedAmount}" />
          </div>
          <div class="field">
            <label for="mf-books">Books read</label>
            <input id="mf-books" class="input" type="number" min="0" value="${m.booksRead}" />
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="mf-proj">Active projects</label>
            <input id="mf-proj" class="input" type="number" min="0" value="${m.projectsCount}" />
          </div>
          <div class="field">
            <label for="mf-focus">Focus hours</label>
            <input id="mf-focus" class="input" type="number" min="0" value="${m.focusHours}" />
          </div>
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Cancel</button>
        <button type="submit" class="btn btn-primary">Save trackers</button>
      </div>
    </form>
  `);
  backdrop.querySelector('#metrics-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await store.updateMetrics({
      savedAmount: Math.max(0, Number(backdrop.querySelector('#mf-saved').value) || 0),
      booksRead: Math.max(0, Number(backdrop.querySelector('#mf-books').value) || 0),
      projectsCount: Math.max(0, Number(backdrop.querySelector('#mf-proj').value) || 0),
      focusHours: Math.max(0, Number(backdrop.querySelector('#mf-focus').value) || 0),
    });
    closeModal();
    showToast('Annual trackers updated');
  });
}

/* ---------------------------------------------------------
   8. BACKUP, RESTORE & OFFLINE SETTINGS MODAL
   --------------------------------------------------------- */
export function openBackupSettingsModal(tab = 'backup') {
  let pendingImport = null;

  function render() {
    const counts = {
      tasks: store.tasks.length,
      habits: store.habits.length,
      habitLogs: store.habitLogs.length,
      energyLogs: store.energyLogs.length,
      goals: store.goals.length,
    };
    const isOffline = !navigator.onLine;
    const storageMode = db.isFallback() ? 'LocalStorage fallback' : 'IndexedDB (durable)';

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Data &amp; Offline Settings</h2>
          <span class="pill-badge ${isOffline ? 'solid' : ''}">${isOffline ? 'Offline' : 'Local-first'}</span>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div style="margin-bottom:14px;">
          <div class="segmented">
            <button type="button" class="seg-btn ${tab === 'backup' ? 'active' : ''}" data-tab="backup">Backup &amp; Restore</button>
            <button type="button" class="seg-btn ${tab === 'settings' ? 'active' : ''}" data-tab="settings">Preferences</button>
            <button type="button" class="seg-btn ${tab === 'install' ? 'active' : ''}" data-tab="install">Install Guide</button>
          </div>
        </div>

        ${tab === 'backup' ? `
          <div class="info-banner" style="margin-bottom:14px;">
            <strong>100% Local &amp; Private.</strong> Storage engine: <strong>${storageMode}</strong>.
            Your data stays strictly on this device and works with zero internet. Data does <em>not</em> automatically sync across devices — use JSON Export/Import below whenever you want to move or back up your records.
          </div>

          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:14px;text-align:center;">
            ${Object.entries(counts).map(([k, v]) => `
              <div style="background:var(--surface-soft);border:1px solid var(--border-subtle);border-radius:10px;padding:8px 4px;">
                <div style="font-size:16px;font-weight:700;" class="tabular">${v}</div>
                <div style="font-size:9px;color:var(--ink-subtle);text-transform:uppercase;letter-spacing:0.05em;">${k.replace('Logs', ' logs')}</div>
              </div>`).join('')}
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" class="btn btn-primary" id="btn-export-json">${icon('download')} Export JSON Backup</button>
          </div>

          <label class="backup-dropzone" id="import-dropzone" style="display:block;">
            <input type="file" id="import-file-input" accept=".json,application/json" style="display:none;" />
            <div style="color:var(--accent);margin-bottom:6px;">${icon('upload')}</div>
            <strong style="font-size:13px;display:block;margin-bottom:3px;">Import &amp; restore from JSON backup</strong>
            <span class="card-caption">Click to choose a previously exported <code>project-2027-backup-*.json</code> file. It will be validated before overwriting anything.</span>
          </label>

          <div id="import-preview" style="margin-top:12px;"></div>

          <div class="divider"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
            <span class="card-caption">Reset workspace</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-restore-demo">${icon('refresh')} Load Sample Preview</button>
              <button type="button" class="btn btn-danger btn-sm" id="btn-clear-all">${icon('trash')} Clear All Data</button>
            </div>
          </div>
        ` : tab === 'settings' ? `
          <div class="field-row">
            <div class="field">
              <label for="st-year">Planning year</label>
              <input id="st-year" class="input" type="number" min="2024" max="2035" value="${store.settings.year}" />
            </div>
            <div class="field">
              <label for="st-week">Week starts on</label>
              <select id="st-week" class="select">
                <option value="1" ${store.settings.weekStartsOn === 1 ? 'selected' : ''}>Monday</option>
                <option value="0" ${store.settings.weekStartsOn === 0 ? 'selected' : ''}>Sunday</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="st-tint">Theme shortcut</label>
            <button type="button" class="btn btn-soft btn-sm" id="st-open-themes">${icon('palette')} Open Themes &amp; Wallpapers</button>
          </div>
          <label style="display:flex;align-items:center;gap:9px;font-size:12.5px;margin-top:8px;cursor:pointer;">
            <input type="checkbox" id="st-carry" ${store.settings.autoOpenCarryOver ? 'checked' : ''} />
            <span>Automatically open unfinished tasks popup on launch</span>
          </label>
          <div style="margin-top:16px;">
            <button type="button" class="btn btn-primary" id="btn-save-settings">Save preferences</button>
          </div>
        ` : `
          <div class="info-banner" style="margin-bottom:10px;">
            <strong>Windows / macOS / Linux (Desktop):</strong> Run the included launcher in <code>launchers/</code> for an instant standalone offline window with zero internet required — or use the <code>desktop/</code> Electron package to build native installers (<code>.exe</code>, <code>.dmg</code>, <code>.AppImage</code>).
          </div>
          <div class="info-banner" style="margin-bottom:10px;">
            <strong>Android Phone &amp; Tablet:</strong> Open the app URL in Chrome and tap <em>Add to Home screen / Install app</em> for full offline PWA support. A ready-to-build Capacitor config is also included in <code>mobile/</code> for generating a native APK.
          </div>
          <div class="info-banner">
            <strong>iPhone &amp; iPad (iOS):</strong> Open in Safari → tap the <strong>Share</strong> icon → select <strong>Add to Home Screen</strong>. Launch offline anytime from your home screen.
          </div>
        `}
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Done</button>
      </div>
    `, { wide: true });

    backdrop.querySelectorAll('[data-tab]').forEach(b => {
      b.addEventListener('click', () => {
        tab = b.dataset.tab;
        render();
      });
    });

    if (tab === 'backup') {
      backdrop.querySelector('#btn-export-json').addEventListener('click', async () => {
        const c = await downloadBackupJSON();
        showToast(`Exported backup (${c.tasks} tasks, ${c.habits} habits)`);
      });

      const fileInput = backdrop.querySelector('#import-file-input');
      const preview = backdrop.querySelector('#import-preview');
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        const text = await file.text();
        const res = validateBackupJSON(text);
        if (!res.valid) {
          pendingImport = null;
          preview.innerHTML = `<div class="info-banner" style="background:#fdeef3;border-color:#e5a5ba;color:#9d1e48;"><strong>Validation failed:</strong> ${escapeHTML(res.error)}</div>`;
          return;
        }
        pendingImport = res.data;
        preview.innerHTML = `
          <div class="info-banner">
            <strong>Backup validated ✓</strong> Found ${res.counts.tasks} tasks, ${res.counts.habits} habits, ${res.counts.habitLogs} habit logs, ${res.counts.energyLogs} energy logs, ${res.counts.goals} goals.
            ${res.exportedAt ? `<br/><span class="card-caption">Exported ${new Date(res.exportedAt).toLocaleString()}</span>` : ''}
            <div style="margin-top:10px;display:flex;gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" id="btn-confirm-import">Replace current data &amp; restore</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-cancel-import">Cancel</button>
            </div>
          </div>`;
        preview.querySelector('#btn-cancel-import').addEventListener('click', () => {
          pendingImport = null;
          preview.innerHTML = '';
        });
        preview.querySelector('#btn-confirm-import').addEventListener('click', async () => {
          if (!pendingImport) return;
          await restoreFromValidatedBackup(pendingImport);
          closeModal();
          showToast('Backup restored successfully ✨');
        });
      });

      backdrop.querySelector('#btn-restore-demo').addEventListener('click', async () => {
        if (!confirm('Replace your current data with the initial Project 2027 demo dataset? Consider exporting a backup first.')) return;
        await store.restoreDemoData();
        closeModal();
        showToast('Demo data restored');
      });

      backdrop.querySelector('#btn-clear-all').addEventListener('click', async () => {
        if (!confirm('Permanently clear ALL tasks, habits, logs, and goals on this device?')) return;
        await store.resetToEmpty();
        closeModal();
        showToast('All local data cleared');
      });
    } else if (tab === 'settings') {
      backdrop.querySelector('#st-open-themes')?.addEventListener('click', () => openThemeModal());
      backdrop.querySelector('#btn-save-settings').addEventListener('click', async () => {
        await store.updateSettings({
          year: Number(backdrop.querySelector('#st-year').value) || 2027,
          weekStartsOn: Number(backdrop.querySelector('#st-week').value),
          autoOpenCarryOver: backdrop.querySelector('#st-carry').checked,
        });
        closeModal();
        showToast('Preferences saved');
      });
    }
  }

  render();
}

/* ---------------------------------------------------------
   9. THEMES & CARTOON WALLPAPERS PICKER MODAL
   --------------------------------------------------------- */
export function openThemeModal() {
  function render() {
    const mode = store.settings.mode || 'light';
    const activeTheme = store.settings.theme || 'blush';
    const opacity = Number(store.settings.wallpaperOpacity ?? 72);

    const tiles = THEMES.map(t => {
      const bgStyle = t.wallpaper
        ? `background-image:url('./wallpapers/${t.wallpaper}')`
        : `background:linear-gradient(135deg, ${mode === 'dark' ? '#252131, #191622' : '#f7f5f9, #e6e2ec'})`;
      return `
        <button type="button" class="theme-tile ${activeTheme === t.id ? 'active' : ''}" data-pick-theme="${t.id}">
          <div class="theme-thumb" style="${bgStyle}">
            <span class="theme-swatch-dot" style="background:${t.swatch}"></span>
          </div>
          <div class="theme-tile-meta">
            <div class="theme-tile-name">${escapeHTML(t.name)}</div>
            <div class="theme-tile-desc">${escapeHTML(t.desc)}</div>
          </div>
        </button>`;
    }).join('');

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Themes &amp; Wallpapers</h2>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
          <span class="micro-label">APPEARANCE</span>
          <div class="segmented" role="tablist" aria-label="Light or Dark mode">
            <button type="button" class="seg-btn ${mode === 'light' ? 'active' : ''}" data-pick-mode="light">${icon('sun')} Light</button>
            <button type="button" class="seg-btn ${mode === 'dark' ? 'active' : ''}" data-pick-mode="dark">${icon('moon')} Dark</button>
          </div>
        </div>

        <div class="micro-label" style="margin-bottom:10px;">CARTOON WALLPAPER THEMES (OFFLINE)</div>
        <div class="theme-grid">${tiles}</div>

        <div style="margin-top:18px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="micro-label">WALLPAPER SOFTNESS</span>
            <span class="card-caption tabular">${opacity}%</span>
          </div>
          <input type="range" id="wp-opacity" min="0" max="100" value="${opacity}" style="width:100%;accent-color:var(--accent);" />
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-primary" data-close-modal>Done</button>
      </div>
    `, { wide: true });

    backdrop.querySelectorAll('[data-pick-mode]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await store.updateSettings({ mode: btn.dataset.pickMode });
        render();
      });
    });

    backdrop.querySelectorAll('[data-pick-theme]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await store.selectTheme(btn.dataset.pickTheme);
        render();
      });
    });

    const slider = backdrop.querySelector('#wp-opacity');
    slider?.addEventListener('input', () => {
      const val = Number(slider.value);
      document.documentElement.style.setProperty('--wallpaper-opacity', String(val / 100));
    });
    slider?.addEventListener('change', async () => {
      await store.updateSettings({ wallpaperOpacity: Number(slider.value) });
      render();
    });
  }

  render();
}

/* ---------------------------------------------------------
   10. HOURLY OS / PHONE REMINDERS MODAL
   --------------------------------------------------------- */
export function openRemindersModal() {
  function render() {
    const cfg = getNotifConfig();
    const supported = notificationsSupported();
    const perm = supported ? Notification.permission : 'unsupported';

    const backdrop = openModalShell(`
      <div class="modal-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <h2 class="modal-title">Hourly Reminders</h2>
          <span class="pill-badge ${cfg.enabled && perm === 'granted' ? 'solid' : 'muted'}">
            ${cfg.enabled && perm === 'granted' ? 'Active' : perm === 'denied' ? 'Blocked' : 'Off'}
          </span>
        </div>
        <button class="btn-icon" data-close-modal aria-label="Close">${icon('x')}</button>
      </div>
      <div class="modal-body">
        <div class="info-banner" style="margin-bottom:14px;">
          <strong>Outside-the-app notifications:</strong> Shows real system banners on your laptop or phone.
          <br/>
          <span class="card-caption">Honest limit: Because luma is 100% offline with zero server, live background notifications run whenever your browser/PWA is open or waking. For <strong>guaranteed every-hour alarms on iPhone/Android even when closed</strong>, use the 1-click Calendar Alarms button below!</span>
        </div>

        <label style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--surface-soft);border:1px solid var(--border-subtle);border-radius:12px;margin-bottom:14px;cursor:pointer;">
          <div>
            <strong style="font-size:13.5px;display:block;">Enable automatic reminders</strong>
            <span class="card-caption">Sends a gentle OS banner every ${cfg.intervalMinutes} min</span>
          </div>
          <input type="checkbox" id="rem-enabled" ${cfg.enabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--accent);" />
        </label>

        <div class="field-row">
          <div class="field">
            <label for="rem-interval">Repeat every</label>
            <select id="rem-interval" class="select">
              <option value="30" ${Number(cfg.intervalMinutes) === 30 ? 'selected' : ''}>30 minutes</option>
              <option value="60" ${Number(cfg.intervalMinutes) === 60 ? 'selected' : ''}>1 hour</option>
              <option value="120" ${Number(cfg.intervalMinutes) === 120 ? 'selected' : ''}>2 hours</option>
            </select>
          </div>
          <div class="field">
            <label>Active hours</label>
            <div style="display:flex;align-items:center;gap:6px;">
              <input id="rem-start" class="input" type="number" min="0" max="23" value="${cfg.quietEnd}" title="Start hour (0-23)" />
              <span class="card-caption">to</span>
              <input id="rem-end" class="input" type="number" min="0" max="23" value="${cfg.quietStart}" title="End hour (0-23)" />
            </div>
          </div>
        </div>

        <div class="field">
          <label for="rem-msg">Notification message</label>
          <input id="rem-msg" class="input" type="text" value="${escapeHTML(cfg.message)}" />
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-soft btn-sm" id="rem-test">${icon('bell')} Send Test Notification</button>
          <button type="button" class="btn btn-secondary btn-sm" id="rem-ics">${icon('calendar')} Phone Alarms (.ics)</button>
        </div>

        ${perm === 'denied' ? `<p class="card-caption" style="color:var(--danger-ink);margin-top:10px;">Notifications are blocked in your browser settings. Allow notifications for this site to receive banners.</p>` : ''}
        <div class="divider"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span class="card-caption">All progress saves automatically on this device.</span>
          <button type="button" class="add-inline-btn" id="rem-open-backup">Backup / Export JSON</button>
        </div>
      </div>
      <div class="modal-foot end">
        <button type="button" class="btn btn-secondary" data-close-modal>Close</button>
        <button type="button" class="btn btn-primary" id="rem-save">Save reminders</button>
      </div>
    `);

    backdrop.querySelector('#rem-test')?.addEventListener('click', async () => {
      const p = await requestNotificationPermission();
      if (p !== 'granted') {
        showToast('Please allow browser notifications first');
        render();
        return;
      }
      const ok = await showNativeNotification('luma 🧿', backdrop.querySelector('#rem-msg').value || 'Hourly check-in works!');
      showToast(ok ? 'Test notification sent!' : 'Notification unavailable in this context');
      render();
    });

    backdrop.querySelector('#rem-ics')?.addEventListener('click', () => {
      downloadHourlyCalendarICS();
      showToast('Downloaded hourly phone alarms (.ics)');
    });

    backdrop.querySelector('#rem-open-backup')?.addEventListener('click', () => {
      openBackupSettingsModal('backup');
    });

    backdrop.querySelector('#rem-save')?.addEventListener('click', async () => {
      const wantOn = backdrop.querySelector('#rem-enabled').checked;
      if (wantOn) {
        const p = await requestNotificationPermission();
        if (p !== 'granted') {
          showToast('Permission needed for outside-app alerts');
        }
      }
      await saveNotifConfig({
        enabled: wantOn,
        intervalMinutes: Number(backdrop.querySelector('#rem-interval').value) || 60,
        quietEnd: Math.max(0, Math.min(23, Number(backdrop.querySelector('#rem-start').value) || 8)),
        quietStart: Math.max(0, Math.min(23, Number(backdrop.querySelector('#rem-end').value) || 22)),
        message: backdrop.querySelector('#rem-msg').value.trim() || 'Check in with luma ✨',
      });
      closeModal();
      showToast(wantOn ? 'Hourly reminders enabled 🔔' : 'Reminders paused');
    });
  }

  render();
}
