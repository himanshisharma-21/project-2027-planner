/* =========================================================
   PROJECT 2027 — MAIN APP BOOTSTRAP & ROUTER
   100% offline-first SPA with Service Worker registration
   ========================================================= */

import { store } from './state.js';
import { icon } from './icons.js';
import { bindChartTooltips } from './charts.js';
import { renderDashboard } from './views/dashboard.js';
import { renderTodayView } from './views/today.js';
import { renderHabitsView } from './views/habits.js';
import { renderEnergyView } from './views/energy.js';
import { renderBalanceView } from './views/balance.js';
import { renderCalendarView } from './views/calendar.js';
import { renderGoalsView } from './views/goals.js';
import { openCarryOverPopup, openBackupSettingsModal, showToast } from './views/modals.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', short: 'Home', icon: 'grid' },
  { id: 'today', label: 'Today Planner', short: 'Today', icon: 'checkSquare' },
  { id: 'habits', label: 'Habits', short: 'Habits', icon: 'sparkles' },
  { id: 'balance', label: 'Life Balance', short: 'Balance', icon: 'pie' },
  { id: 'energy', label: 'Energy Map', short: 'Energy', icon: 'activity' },
  { id: 'calendar', label: 'Calendar', short: 'Calendar', icon: 'calendar' },
  { id: 'goals', label: 'Vision & Goals', short: 'Goals', icon: 'target' },
];

const VIEW_RENDERERS = {
  dashboard: renderDashboard,
  today: renderTodayView,
  habits: renderHabitsView,
  balance: renderBalanceView,
  energy: renderEnergyView,
  calendar: renderCalendarView,
  goals: renderGoalsView,
};

function renderNavigation() {
  const overdue = store.getOverdueTasks().length;
  const sideNav = document.getElementById('sidebar-nav');
  const sideFoot = document.getElementById('sidebar-footer');
  const mobNav = document.getElementById('mobile-nav');

  if (sideNav) {
    sideNav.innerHTML = NAV_ITEMS.map(item => `
      <button type="button" class="nav-btn ${store.route === item.id ? 'active' : ''}" data-route="${item.id}" data-tooltip="${item.label}" aria-label="${item.label}" aria-current="${store.route === item.id ? 'page' : 'false'}">
        ${icon(item.icon)}
        ${item.id === 'today' && overdue > 0 ? `<span class="nav-badge">${overdue}</span>` : ''}
      </button>`).join('');
  }

  if (sideFoot) {
    sideFoot.innerHTML = `
      <button type="button" class="nav-btn" id="btn-nav-carry" data-tooltip="Unfinished Tasks (${overdue})" aria-label="Unfinished Tasks">
        ${icon('inbox')}
        ${overdue > 0 ? `<span class="nav-badge">${overdue}</span>` : ''}
      </button>
      <button type="button" class="nav-btn" id="btn-nav-backup" data-tooltip="Backup & Data" aria-label="Backup and Restore">
        ${icon('database')}
      </button>
      <button type="button" class="nav-btn" id="btn-nav-settings" data-tooltip="Settings & Offline" aria-label="Settings">
        ${icon('settings')}
      </button>`;
  }

  if (mobNav) {
    const mobileItems = [
      NAV_ITEMS[0], // Home
      NAV_ITEMS[1], // Today
      NAV_ITEMS[2], // Habits
      NAV_ITEMS[4], // Energy
      { id: '__menu', label: 'More', short: 'Data', icon: 'database' },
    ];
    mobNav.innerHTML = mobileItems.map(item => `
      <button type="button" class="mobile-nav-btn ${store.route === item.id ? 'active' : ''}" data-route="${item.id}" aria-label="${item.label}">
        ${icon(item.icon)}
        <span>${item.short}</span>
      </button>`).join('');
  }

  document.querySelectorAll('[data-route]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.route;
      if (r === '__menu') {
        openBackupSettingsModal('backup');
        return;
      }
      store.setRoute(r);
      window.location.hash = `#/${r}`;
    });
  });
  document.getElementById('btn-nav-carry')?.addEventListener('click', () => openCarryOverPopup());
  document.getElementById('btn-nav-backup')?.addEventListener('click', () => openBackupSettingsModal('backup'));
  document.getElementById('btn-nav-settings')?.addEventListener('click', () => openBackupSettingsModal('settings'));
}

function renderApp() {
  renderNavigation();
  const main = document.getElementById('main-content');
  if (!main) return;
  const renderer = VIEW_RENDERERS[store.route] || renderDashboard;
  renderer(main);
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* Service worker registration skipped on unsupported context */
    });
  });
}

async function boot() {
  bindChartTooltips();

  // Brand icon returns home
  document.getElementById('brand-btn')?.addEventListener('click', () => {
    store.setRoute('dashboard');
    window.location.hash = '#/dashboard';
  });

  // Restore hash route
  const initialHash = location.hash.replace(/^#\/?/, '').trim();
  if (initialHash && VIEW_RENDERERS[initialHash]) {
    store.route = initialHash;
  }
  window.addEventListener('hashchange', () => {
    const h = location.hash.replace(/^#\/?/, '').trim();
    if (h && VIEW_RENDERERS[h] && h !== store.route) {
      store.setRoute(h);
    }
  });

  // Keyboard shortcuts (1-7 switch views cleanly)
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < NAV_ITEMS.length && e.key >= '1' && e.key <= '7') {
      store.setRoute(NAV_ITEMS[idx].id);
    }
  });

  // Online/offline live toast
  window.addEventListener('offline', () => showToast('You are offline — everything continues locally'));
  window.addEventListener('online', () => renderNavigation());

  store.subscribe(() => renderApp());
  try {
    await store.init();
  } catch (err) {
    console.error('Project 2027 init error:', err);
    const main = document.getElementById('main-content');
    if (main) {
      main.innerHTML = `<div class="card" style="max-width:520px;margin:60px auto;text-align:center;">
        <h2 class="modal-title" style="margin-bottom:8px;">Could not load local database</h2>
        <p class="card-caption">${String(err && err.message ? err.message : err)}</p>
      </div>`;
    }
    return;
  }
  registerServiceWorker();

  // Optional auto-open unfinished tasks carry-over popup if enabled in Settings
  if (location.hash === '#/carry' || (store.settings.autoOpenCarryOver && store.getOverdueTasks().length > 0)) {
    setTimeout(() => openCarryOverPopup(), 180);
  }
}

boot();
