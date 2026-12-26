/* =========================================================
   PROJECT 2027 — ENERGY MAP HEATMAP & ANNUAL RESULTS
   Exact visual match to Frame 00:08
   ========================================================= */

import { store } from '../state.js';
import { icon } from '../icons.js';
import { getYearDays, fromISO, MONTHS_SHORT, defaultStartISO, escapeHTML } from '../dates.js';
import { renderAnnualWaveChart } from '../charts.js';
import { openEnergyModal } from './modals.js';

export function renderEnergyView(container) {
  const year = store.energyYear;
  const days = getYearDays(year);
  const firstDow = (fromISO(days[0]).getDay() + 6) % 7; // Mon=0..Sun=6
  const paddedStart = Array.from({ length: firstDow }, () => `<span class="hm-cell empty"></span>`);

  const cellsHTML = paddedStart.concat(days.map(iso => {
    const entry = store.getEnergy(iso);
    const lvl = entry ? entry.level : 0;
    const tasksCount = store.tasks.filter(t => t.date === iso && t.completed).length;
    const habitsCount = store.habitLogs.filter(l => l.date === iso).length;
    const tip = `<strong>${iso}</strong><br/>Energy: ${lvl ? `${lvl * 20}% (${lvl}/5)` : 'Not logged'}<br/>Tasks done: ${tasksCount} · Habits: ${habitsCount}${entry?.note ? `<br/><em>${escapeHTML(entry.note)}</em>` : ''}<br/><span style="opacity:.7">Click to log / edit</span>`;
    return `<button type="button" class="hm-cell lvl-${lvl}" data-energy-date="${iso}" data-tip="${escapeHTML(tip)}" aria-label="${iso}: energy level ${lvl}"></button>`;
  })).join('');

  const summary = store.getEnergyYearSummary(year);
  const series = store.getAnnualSeries(year);
  const vis = store.waveSeries;

  const avgOf = (key) => {
    const active = series.filter(r => r[key] > 0);
    return active.length ? Math.round(active.reduce((s, r) => s + r[key], 0) / active.length) : 0;
  };

  container.innerHTML = `
    <div class="energy-stack view-enter">
      <!-- Top Card: Energy Map Heatmap Grid -->
      <section class="card">
        <div class="card-head" style="flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h1 class="view-title" style="font-size:26px;">Energy Map</h1>
            <p class="view-subtitle">Click any square to log your daily energy score &amp; reflection note.</p>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="hm-legend">
              <span>Low</span>
              ${[0, 1, 2, 3, 4, 5].map(n => `<span class="hm-swatch" style="background:var(--energy-${n})"></span>`).join('')}
              <span>High</span>
            </div>
            <div class="segmented">
              <button class="seg-btn" id="em-prev" style="padding:4px 8px;" aria-label="Previous year">${icon('chevronLeft')}</button>
              <span class="seg-btn active tabular" style="cursor:default;">${year}</span>
              <button class="seg-btn" id="em-next" style="padding:4px 8px;" aria-label="Next year">${icon('chevronRight')}</button>
            </div>
            <button class="btn btn-primary btn-sm" id="em-log-today">${icon('plus')} Log today</button>
          </div>
        </div>

        <div class="heatmap-wrap">
          <div class="heatmap-months">
            ${MONTHS_SHORT.map(m => `<span>${m}</span>`).join('')}
          </div>
          <div class="heatmap-body">
            <div class="heatmap-weekdays">
              <span>M</span><span></span><span>W</span><span></span><span>F</span><span></span><span>S</span>
            </div>
            <div class="heatmap-grid">${cellsHTML}</div>
          </div>
        </div>

        <div class="energy-summary-strip tabular">
          <span>Energy · <strong>${summary.loggedDays}</strong> days logged</span>
          <span>Average: <strong>${summary.avgPct}%</strong> (${summary.avgLevel}/5)</span>
          <span>Peak month: <strong>${summary.peakMonth}</strong>${summary.peakAvg ? ` (${summary.peakAvg}/5)` : ''}</span>
        </div>
      </section>

      <!-- Bottom Card: Annual Results Multi-Layer Wave Area Chart -->
      <section class="card">
        <div class="card-head" style="margin-bottom:8px;flex-wrap:wrap;gap:8px;">
          <div>
            <h2 class="habit-cat-heading" style="font-size:22px;">Annual results</h2>
            <div class="card-caption">Monthly trajectory calculated from your real energy, habit, and task history</div>
          </div>
          <span class="pill-badge muted">${year}</span>
        </div>

        <div class="wave-chart-wrap">
          ${renderAnnualWaveChart(series, vis)}
        </div>

        <div class="wave-legend">
          ${[
            { key: 'energy', label: 'Energy', color: '#e47da6' },
            { key: 'habits', label: 'Habits', color: '#d4b239' },
            { key: 'tasks', label: 'Tasks', color: '#58b4a7' },
            { key: 'balance', label: 'Balance', color: '#6ba5dc' },
          ].map(item => `
            <button type="button" class="wave-toggle ${vis[item.key] ? '' : 'off'}" data-wave="${item.key}">
              <span class="legend-dot" style="background:${item.color}"></span>
              <span>${item.label}</span>
              <strong class="tabular">${avgOf(item.key)}%</strong>
            </button>`).join('')}
        </div>
      </section>
    </div>
  `;

  container.querySelector('#em-prev')?.addEventListener('click', () => {
    store.energyYear -= 1;
    store.emit('energyYear');
  });
  container.querySelector('#em-next')?.addEventListener('click', () => {
    store.energyYear += 1;
    store.emit('energyYear');
  });
  container.querySelector('#em-log-today')?.addEventListener('click', () => openEnergyModal(defaultStartISO()));
  container.querySelectorAll('[data-energy-date]').forEach(cell => {
    cell.addEventListener('click', () => openEnergyModal(cell.dataset.energyDate));
  });
  container.querySelectorAll('[data-wave]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.wave;
      store.waveSeries[k] = !store.waveSeries[k];
      store.emit('waveSeries');
    });
  });
}
