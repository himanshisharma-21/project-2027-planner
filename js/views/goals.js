/* =========================================================
   PROJECT 2027 — PERSONAL VISION & ANNUAL GOALS VIEW
   ========================================================= */

import { store, LIFE_AREAS } from '../state.js';
import { icon } from '../icons.js';
import { escapeHTML } from '../dates.js';
import { openGoalModal, openVisionModal, openMetricsModal } from './modals.js';

export function renderGoalsView(container) {
  const v = store.vision;
  const nums = store.getYearNumbers();

  container.innerHTML = `
    <div class="view-enter" style="display:flex;flex-direction:column;gap:14px;">
      <div class="view-header" style="margin-bottom:0;">
        <div>
          <h1 class="view-title">Vision &amp; <span class="accent">Goals</span></h1>
          <p class="view-subtitle">Your quiet north star, annual promises, and measurable milestones.</p>
        </div>
        <div class="view-actions">
          <button class="btn btn-secondary btn-sm" id="vg-edit-metrics">${icon('edit')} Edit numbers</button>
          <button class="btn btn-primary btn-sm" id="vg-add-goal">${icon('plus')} New goal</button>
        </div>
      </div>

      <section class="card card-hoverable vision-card" id="vg-vision-card">
        <div class="card-head">
          <span class="micro-label">${escapeHTML(v.label)}</span>
          <span class="vision-edit-hint" style="opacity:1;">${icon('edit')} Edit vision</span>
        </div>
        <div class="vision-sub">${escapeHTML(v.subtitle)}</div>
        <h2 class="vision-quote">${escapeHTML(v.prefix)}<span class="highlight">${escapeHTML(v.highlight)}</span>${escapeHTML(v.suffix || '')}</h2>
      </section>

      <div class="numbers-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));">
        <div class="card" style="padding:12px 14px;"><div class="num-val">$${nums.savedAmount.toLocaleString()}</div><div class="num-lbl">Saved of $${store.metrics.savedGoal.toLocaleString()}</div></div>
        <div class="card" style="padding:12px 14px;"><div class="num-val">${nums.booksRead}</div><div class="num-lbl">Books of ${store.metrics.booksGoal}</div></div>
        <div class="card" style="padding:12px 14px;"><div class="num-val">${nums.projectsCount}</div><div class="num-lbl">Active projects</div></div>
        <div class="card" style="padding:12px 14px;"><div class="num-val">${nums.focusHours}</div><div class="num-lbl">Focus hours</div></div>
      </div>

      <div class="goals-grid">
        ${store.goals.length ? store.goals.map(g => {
          const area = LIFE_AREAS.find(a => a.id === g.area) || LIFE_AREAS[0];
          const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
          return `
            <section class="card card-hoverable" style="display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;" data-edit-goal="${g.id}">
              <div>
                <div class="card-head" style="margin-bottom:8px;">
                  <span class="pill-badge" style="background:${area.colorA}38;color:${area.color};border-color:${area.color}44;">${escapeHTML(g.label)}</span>
                  <span class="metric-big tabular" style="font-size:20px;color:${area.color};">${pct}%</span>
                </div>
                <h3 style="font-family:var(--font-serif);font-size:18px;font-weight:500;margin:0 0 6px;">${escapeHTML(g.title)}</h3>
                <p class="card-caption" style="margin:0 0 12px;line-height:1.45;">${escapeHTML(g.notes || 'Click to update progress or add reflections.')}</p>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--ink-muted);margin-bottom:5px;" class="tabular">
                  <span>Progress</span>
                  <strong>${g.unit === '$' ? '$' : ''}${g.current.toLocaleString()} / ${g.unit === '$' ? '$' : ''}${g.target.toLocaleString()}${g.unit !== '$' ? ' ' + escapeHTML(g.unit) : ''}</strong>
                </div>
                <div class="thin-track" style="height:6px;">
                  <div class="thin-fill" style="width:${pct}%;background:linear-gradient(90deg, ${area.colorA}, ${area.colorB});"></div>
                </div>
              </div>
            </section>`;
        }).join('') : `
          <div class="card empty-state" style="grid-column:1 / -1;">
            <strong>No 2027 goals yet</strong>
            Tap <em>+ New goal</em> above to add your first intention.
          </div>`}
      </div>
    </div>
  `;

  container.querySelector('#vg-vision-card')?.addEventListener('click', () => openVisionModal());
  container.querySelector('#vg-edit-metrics')?.addEventListener('click', () => openMetricsModal());
  container.querySelector('#vg-add-goal')?.addEventListener('click', () => openGoalModal());
  container.querySelectorAll('[data-edit-goal]').forEach(card => {
    card.addEventListener('click', () => {
      const g = store.goals.find(x => x.id === card.dataset.editGoal);
      if (g) openGoalModal(g);
    });
  });
}
