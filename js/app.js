/* =========================================================
   LUMA — MAIN APP BOOTSTRAP, ROUTER & THEME SHORTCUTS
   100% offline-first · Fresh 2027 start · Light/Dark + Themes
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
import { openCarryOverPopup, openRemindersModal, openThemeModal, showToast } from './views/modals.js';
import { bindReminderLifecycle, requestPersistentStorage } from './notifications.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', short: 'Home', icon: 'grid' },
  { id: 'today', label: 'Today', short: 'Today', icon: 'checkSquare' },
  { id: 'habits', label: 'Habits', short: 'Habits', icon: 'sparkles' },
  { id: 'balance', label: 'Life Balance', short: 'Balance', icon: 'pie' },
  { id: 'energy', label: 'Energy Map', short: 'Energy', icon: 'activity' },
  { id: 'calendar', label: 'Calendar', short: 'Calendar', icon: 'calendar' },
  { id: 'goals', label: 'Goals', short: 'Goals', icon: 'target' },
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
  const isDark = store.settings.mode === 'dark';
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
      <button type="button" class="nav-btn" id="btn-nav-mode" data-tooltip="${isDark ? 'Light Mode' : 'Dark Mode'}" aria-label="Toggle Light or Dark mode">
        ${icon(isDark ? 'sun' : 'moon')}
      </button>
      <button type="button" class="nav-btn" id="btn-nav-theme" data-tooltip="Themes & Wallpapers" aria-label="Themes and Wallpapers">
        ${icon('palette')}
      </button>
      <button type="button" class="nav-btn" id="btn-nav-bell" data-tooltip="Hourly Reminders" aria-label="Hourly Reminders">
        ${icon('bell')}
      </button>`;
  }

  if (mobNav) {
    const mobileItems = [
      NAV_ITEMS[0],
      NAV_ITEMS[1],
      NAV_ITEMS[2],
      { id: '__themes', label: 'Themes', short: 'Themes', icon: 'palette' },
      { id: '__bell', label: 'Remind', short: 'Remind', icon: 'bell' },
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
      if (r === '__themes') { openThemeModal(); return; }
      if (r === '__bell') { openRemindersModal(); return; }
      store.setRoute(r);
      window.location.hash = `#/${r}`;
    });
  });

  document.getElementById('btn-nav-mode')?.addEventListener('click', () => store.toggleMode());
  document.getElementById('btn-nav-theme')?.addEventListener('click', () => openThemeModal());
  document.getElementById('btn-nav-bell')?.addEventListener('click', () => openRemindersModal());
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
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

async function boot() {
  bindChartTooltips();

  document.getElementById('brand-btn')?.addEventListener('click', () => {
    store.setRoute('dashboard');
    window.location.hash = '#/dashboard';
  });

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

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < NAV_ITEMS.length && e.key >= '1' && e.key <= '7') {
      store.setRoute(NAV_ITEMS[idx].id);
    }
  });

  window.addEventListener('offline', () => showToast('Offline — saved locally on this device'));
  window.addEventListener('online', () => renderNavigation());

  store.subscribe(() => renderApp());
  try {
    await store.init();
  } catch (err) {
    console.error('luma init error:', err);
    const main = document.getElementById('main-content');
    if (main) {
      main.innerHTML = `<div class="card" style="max-width:480px;margin:60px auto;text-align:center;">
        <h2 class="modal-title" style="margin-bottom:8px;">Could not load local storage</h2>
        <p class="card-caption">${String(err && err.message ? err.message : err)}</p>
      </div>`;
    }
    return;
  }
  registerServiceWorker();
  requestPersistentStorage();
  bindReminderLifecycle();

  if (initialHash === 'themes') {
    setTimeout(() => openThemeModal(), 160);
  } else if (initialHash === 'reminders') {
    setTimeout(() => openRemindersModal(), 160);
  } else if (initialHash === 'dark') {
    await store.toggleMode();
  } else if (initialHash === 'matcha') {
    await store.selectTheme('matcha');
  } else if (initialHash === 'carry' || (store.settings.autoOpenCarryOver && store.getOverdueTasks().length > 0)) {
    setTimeout(() => openCarryOverPopup(), 180);
  }
}

boot();
