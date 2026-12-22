/**
 * CHESSVERSE Application Bootstrap
 */

import { initI18n, setLanguage, getLanguage } from './i18n.js';
import { getUser } from './user/profile.js';
import { lsGet, lsSet } from './storage.js';

export function initApp() {
  initI18n();

  // Language selector
  const langSelect = document.getElementById('langSelect');
  if (langSelect) {
    langSelect.value = getLanguage();
    langSelect.addEventListener('change', (e) => setLanguage(e.target.value));
  }

  // Mobile menu
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileBtn && mobileNav) {
    mobileBtn.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
    });
    mobileNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => mobileNav.classList.remove('open'));
    });
  }

  // Apply saved board theme
  const user = getUser();
  if (user.boardTheme) {
    document.documentElement.setAttribute('data-board-theme', user.boardTheme);
  }

  // Toast helper
  window.cvToast = showToast;
}

export function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toastContainer') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

function createToastContainer() {
  const c = document.createElement('div');
  c.className = 'toast-container';
  c.id = 'toastContainer';
  document.body.appendChild(c);
  return c;
}

// Shared navbar HTML injector for subpages
export function injectNavbar(active = '') {
  // Pages use their own navbar markup for simplicity and offline reliability
}

// Boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
