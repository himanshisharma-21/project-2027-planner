/* =========================================================
   PROJECT 2027 — CUSTOM HIGH-DPI SVG CHART ENGINE
   Zero external charting libraries — 100% offline & crisp
   ========================================================= */

import { escapeHTML } from './dates.js';

// ---- Tooltip Controller ----
const tooltipEl = () => document.getElementById('chart-tooltip');

export function showTooltip(x, y, html) {
  const el = tooltipEl();
  if (!el) return;
  el.innerHTML = html;
  el.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, x))}px`;
  el.style.top = `${Math.max(46, y)}px`;
  el.classList.add('visible');
  el.setAttribute('aria-hidden', 'false');
}

export function hideTooltip() {
  const el = tooltipEl();
  if (!el) return;
  el.classList.remove('visible');
  el.setAttribute('aria-hidden', 'true');
}

// Helper for SVG polar math
function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function sectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
    `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/* ---------------------------------------------------------
   1. 2027 LIFE BALANCE GLOSSY PASTEL RADIAL WHEEL
   Exact match to the centerpiece wheel in Frames 00:00–00:01 & 00:13
   --------------------------------------------------------- */
export function renderLifeBalanceWheel(areas, size = 300) {
  const cx = 150;
  const cy = 150;
  const maxR = 118;
  const innerR = 26;
  const count = Math.max(1, areas.length);
  const step = 360 / count;
  const gap = 2.6;

  // Arrange so Health (pink) sits top-left, Mind (gold) top-right, Travel (blue) right, Money (teal) bottom-right, Life (mint) bottom-left
  const startOffset = -72;

  const defs = areas.map((a, i) => {
    const mid = startOffset + i * step + step / 2;
    const [gx, gy] = polar(0, 0, 1, mid);
    return `
      <radialGradient id="wheelGrad_${a.id}" cx="50%" cy="50%" r="65%" fx="${(50 - gx * 12).toFixed(0)}%" fy="${(50 - gy * 12).toFixed(0)}%">
        <stop offset="0%" stop-color="${a.colorA}" stop-opacity="0.96"/>
        <stop offset="68%" stop-color="${a.colorB}" stop-opacity="0.92"/>
        <stop offset="100%" stop-color="${a.colorB}" stop-opacity="0.98"/>
      </radialGradient>`;
  }).join('');

  const guides = [0.34, 0.56, 0.78, 1.0].map(f =>
    `<circle cx="${cx}" cy="${cy}" r="${(innerR + (maxR - innerR) * f).toFixed(1)}" fill="none" stroke="rgba(210,164,186,0.28)" stroke-width="0.9" stroke-dasharray="2.5 3.5"/>`
  ).join('');

  const wedges = areas.map((a, i) => {
    const a0 = startOffset + i * step + gap / 2;
    const a1 = startOffset + (i + 1) * step - gap / 2;
    const mid = (a0 + a1) / 2;
    const rScale = 0.34 + (Math.max(8, a.score) / 100) * 0.66;
    const rOut = innerR + (maxR - innerR) * rScale;

    // Soft full-potential petal halo behind each active score wedge
    const bgPath = sectorPath(cx, cy, innerR, maxR, a0, a1);
    const valPath = sectorPath(cx, cy, innerR, rOut, a0, a1);

    // Label sits comfortably inside/near outer rim
    const lblR = Math.max(innerR + 34, Math.min(maxR - 20, innerR + (rOut - innerR) * 0.62));
    const [lx, ly] = polar(cx, cy, lblR, mid);

    const tipHTML = `<strong>${escapeHTML(a.name)}</strong><br/>Balance: <strong>${a.score}%</strong><br/>Tasks: ${a.tasksDone}/${a.tasksTotal} · Habits: ${a.habitsCount}`;

    return `
      <g class="wheel-wedge" data-area="${a.id}" data-tip="${escapeHTML(tipHTML)}">
        <path d="${bgPath}" fill="${a.colorA}" fill-opacity="0.22" stroke="var(--surface-strong)" stroke-width="1.2"/>
        <path d="${valPath}" fill="url(#wheelGrad_${a.id})" stroke="var(--surface-strong)" stroke-width="1.6"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle"
              font-size="13.5" font-weight="700" fill="var(--ink)"
              style="paint-order:stroke;stroke:var(--wheel-label-stroke);stroke-width:3.5px;stroke-linejoin:round;font-variant-numeric:tabular-nums;">
          ${a.score}%
        </text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 300 300" width="${size}" height="${size}" role="img" aria-label="2027 Life Balance Wheel">
      <defs>
        ${defs}
        <radialGradient id="wheelHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fffafd" stop-opacity="0.95"/>
          <stop offset="72%" stop-color="#fbeaf2" stop-opacity="0.65"/>
          <stop offset="100%" stop-color="#f7dce8" stop-opacity="0"/>
        </radialGradient>
        <filter id="wheelGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#c97ea0" flood-opacity="0.16"/>
        </filter>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="140" fill="url(#wheelHalo)"/>
      <g filter="url(#wheelGlow)">
        ${guides}
        ${wedges}
      </g>
      <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="var(--wheel-center)" stroke="var(--border)" stroke-width="1.4"/>
      <circle cx="${cx}" cy="${cy}" r="5" fill="var(--accent)" opacity="0.32"/>
    </svg>`;
}

/* ---------------------------------------------------------
   2. TASKS THIS WEEK — VERTICAL PILL BAR CHART
   --------------------------------------------------------- */
export function renderWeeklyTasksChart(byDay) {
  const w = 210;
  const h = 76;
  const padX = 10;
  const colW = (w - padX * 2) / Math.max(1, byDay.length);
  const barW = Math.min(13, colW * 0.48);
  const maxBarH = 48;
  const baseY = 58;

  const bars = byDay.map((d, i) => {
    const cx = padX + colW * i + colW / 2;
    const x = cx - barW / 2;
    const pct = d.total ? Math.round((d.done / d.total) * 100) : 0;
    const bh = d.total ? Math.max(6, (pct / 100) * maxBarH) : 4;
    const fill = pct >= 80 ? 'var(--accent)' : pct >= 40 ? 'var(--accent-mid)' : d.total ? 'var(--accent-soft)' : 'var(--energy-0)';
    const tip = `<strong>${d.fullLabel}</strong><br/>${d.done} of ${d.total} tasks (${pct}%)`;
    return `
      <g class="chart-hover" data-tip="${escapeHTML(tip)}">
        <rect x="${x.toFixed(1)}" y="${(baseY - maxBarH).toFixed(1)}" width="${barW.toFixed(1)}" height="${maxBarH}" rx="${(barW / 2).toFixed(1)}" fill="var(--surface-muted)"/>
        <rect x="${x.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(barW / 2).toFixed(1)}" fill="${fill}"/>
        <text x="${cx.toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--ink-subtle)">${d.label}</text>
      </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Tasks completed this week">${bars}</svg>`;
}

/* ---------------------------------------------------------
   3. HABITS THIS WEEK — SMOOTH GRADIENT AREA SPARKLINE
   --------------------------------------------------------- */
export function renderHabitsSparkline(byDay, avg) {
  const w = 210;
  const h = 88;
  const padX = 12;
  const padTop = 10;
  const padBot = 18;
  const innerW = w - padX * 2;
  const innerH = h - padTop - padBot;

  const pts = byDay.map((d, i) => {
    const x = padX + (byDay.length > 1 ? (i / (byDay.length - 1)) * innerW : innerW / 2);
    const y = padTop + innerH * (1 - d.pct / 100);
    return { ...d, x, y };
  });

  // Smooth cubic bezier path
  let line = '';
  pts.forEach((p, i) => {
    if (i === 0) line = `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    else {
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      line += ` C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }
  });
  const baseY = padTop + innerH;
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
  const avgY = padTop + innerH * (1 - Math.min(100, Math.max(0, avg)) / 100);

  const dots = pts.map(p => {
    const tip = `<strong>${p.fullLabel}</strong><br/>Habits: <strong>${p.pct}%</strong>`;
    return `
      <g class="chart-hover" data-tip="${escapeHTML(tip)}">
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7" fill="transparent"/>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.1" fill="var(--wheel-center)" stroke="var(--accent)" stroke-width="1.8"/>
        <text x="${p.x.toFixed(1)}" y="${h - 3}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--ink-subtle)">${p.label}</text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Habits consistency sparkline">
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <line x1="${padX}" y1="${avgY.toFixed(1)}" x2="${w - padX}" y2="${avgY.toFixed(1)}" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="3 3"/>
      <path d="${area}" fill="url(#sparkFill)"/>
      <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round"/>
      ${dots}
    </svg>`;
}

/* ---------------------------------------------------------
   4. ENERGY MINI RISING BAR CHART (Dashboard Bottom-Right)
   --------------------------------------------------------- */
export function renderEnergyMiniBars(recent) {
  const w = 210;
  const h = 76;
  const padX = 6;
  const colW = (w - padX * 2) / Math.max(1, recent.length);
  const barW = Math.min(11, colW * 0.56);
  const maxBarH = 54;
  const baseY = 60;

  const bars = recent.map((d, i) => {
    const cx = padX + colW * i + colW / 2;
    const x = cx - barW / 2;
    const bh = d.level ? Math.max(7, (d.level / 5) * maxBarH) : 4;
    const fill = d.level >= 5 ? 'var(--energy-5)'
      : d.level === 4 ? 'var(--energy-4)'
      : d.level === 3 ? 'var(--energy-3)'
      : d.level === 2 ? 'var(--energy-2)'
      : d.level === 1 ? 'var(--energy-1)'
      : 'var(--energy-0)';
    const tip = `<strong>${d.fullLabel} · ${d.iso.slice(5)}</strong><br/>Energy: ${d.level ? `${d.pct}% (${d.level}/5)` : 'Not logged'}${d.note ? `<br/><em>${escapeHTML(d.note)}</em>` : ''}`;
    return `
      <g class="chart-hover" data-tip="${escapeHTML(tip)}">
        <rect x="${x.toFixed(1)}" y="${(baseY - bh).toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}"/>
        <text x="${cx.toFixed(1)}" y="${h - 2}" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--ink-subtle)">${d.label}</text>
      </g>`;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Daily energy bars">${bars}</svg>`;
}

/* ---------------------------------------------------------
   5. ANNUAL RESULTS SMOOTH MULTI-LAYER WAVE AREA CHART
   Exact match to the silky translucent wave graph in Frame 00:08
   --------------------------------------------------------- */
function smoothPath(points, minY = 0, maxY = 999) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  const clampY = (y) => Math.max(minY, Math.min(maxY, y));
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function renderAnnualWaveChart(series, visibleKeys) {
  const w = 880;
  const h = 240;
  const padL = 38;
  const padR = 20;
  const padT = 22;
  const padB = 34;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const baseY = padT + innerH;

  const palette = [
    { key: 'balance', label: 'Balance', color: '#7eb4e5', topOp: 0.42 },
    { key: 'tasks', label: 'Tasks', color: '#72c4b9', topOp: 0.44 },
    { key: 'habits', label: 'Habits', color: '#ecd276', topOp: 0.44 },
    { key: 'energy', label: 'Energy', color: '#e47da6', topOp: 0.50 },
  ];

  const yTicks = [0, 25, 50, 75, 100];
  const grid = yTicks.map(val => {
    const y = padT + innerH * (1 - val / 100);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="rgba(216,178,198,0.34)" stroke-width="1" stroke-dasharray="3 4"/>
      <text x="${padL - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#aa8798">${val}</text>`;
  }).join('');

  const xOf = (i) => padL + (series.length > 1 ? (i / (series.length - 1)) * innerW : innerW / 2);
  const yOf = (val) => padT + innerH * (1 - Math.max(0, Math.min(100, val)) / 100);

  const defs = palette.map(p => `
    <linearGradient id="waveGrad_${p.key}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.color}" stop-opacity="${p.topOp}"/>
      <stop offset="100%" stop-color="${p.color}" stop-opacity="0.04"/>
    </linearGradient>`).join('');

  const layers = palette.filter(p => visibleKeys[p.key]).map(p => {
    const pts = series.map((row, i) => ({ x: xOf(i), y: yOf(row[p.key] || 0) }));
    const line = smoothPath(pts, padT, baseY);
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;
    return `
      <path d="${area}" fill="url(#waveGrad_${p.key})"/>
      <path d="${line}" fill="none" stroke="${p.color}" stroke-width="2.2" stroke-linecap="round"/>`;
  }).join('');

  const labels = series.map((row, i) => {
    const x = xOf(i);
    const tipLines = [`<strong>${row.month}</strong>`];
    if (visibleKeys.energy) tipLines.push(`<span style="color:#d4316f">●</span> Energy: <strong>${row.energy}%</strong>`);
    if (visibleKeys.habits) tipLines.push(`<span style="color:#c4a124">●</span> Habits: <strong>${row.habits}%</strong>`);
    if (visibleKeys.tasks) tipLines.push(`<span style="color:#3e9e92">●</span> Tasks: <strong>${row.tasks}%</strong>`);
    if (visibleKeys.balance) tipLines.push(`<span style="color:#4588c9">●</span> Balance: <strong>${row.balance}%</strong>`);

    const colW = innerW / Math.max(1, series.length);
    return `
      <g class="wave-col" data-tip="${escapeHTML(tipLines.join('<br/>'))}">
        <rect x="${(x - colW / 2).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${innerH + 4}" fill="transparent"/>
        <line class="wave-guide" x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${baseY}" stroke="rgba(212,49,111,0.38)" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>
        <text x="${x.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#9a7587">${row.month}</text>
      </g>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="auto" role="img" aria-label="Annual results wave chart">
      <defs>${defs}</defs>
      ${grid}
      ${layers}
      ${labels}
    </svg>`;
}

// Attach global delegated tooltip listeners once
export function bindChartTooltips() {
  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) return;
    if (target.classList.contains('wave-col')) {
      const guide = target.querySelector('.wave-guide');
      if (guide) guide.setAttribute('opacity', '1');
    }
    const rect = target.getBoundingClientRect();
    showTooltip(rect.left + rect.width / 2, rect.top, target.dataset.tip);
  });
  document.addEventListener('pointermove', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) {
      hideTooltip();
      return;
    }
    showTooltip(e.clientX, e.clientY - 12, target.dataset.tip);
  });
  document.addEventListener('pointerout', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) return;
    if (target.classList.contains('wave-col')) {
      const guide = target.querySelector('.wave-guide');
      if (guide) guide.setAttribute('opacity', '0');
    }
    hideTooltip();
  });
}
