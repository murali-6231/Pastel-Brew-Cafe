/*
  Pastel Brew Café — Vanilla JS
  Features:
  - Theme switcher via CSS variables (html[data-theme]) + localStorage
  - Responsive nav menu toggle
  - Smooth scrolling
  - Menu category tabs (accessible-ish: role=tablist/tab/tabpanel)
  - Scroll-based reveal animations (IntersectionObserver)
*/

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('pastel-brew-theme', theme);
    } catch (_) {
      // Ignore if storage is blocked
    }
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem('pastel-brew-theme');
    } catch (_) {
      return null;
    }
  }

  function initTheme() {
    const select = qs('#themeSelect');
    if (!select) return;

    const saved = getSavedTheme();
    if (saved) {
      setTheme(saved);
      select.value = saved;
    }

    select.addEventListener('change', () => {
      setTheme(select.value);
    });
  }

  function initFooterYear() {
    const y = qs('#year');
    if (y) y.textContent = String(new Date().getFullYear());
  }

  function initNav() {
    const toggle = qs('#navToggle');
    const menu = qs('#navMenu');
    if (!toggle || !menu) return;

    const open = () => {
      menu.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
    };

    const close = () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('is-open');
      if (isOpen) close();
      else open();
    });

    // Close when clicking a nav link on mobile
    qsa('a.nav__link', menu).forEach((a) => {
      a.addEventListener('click', () => {
        close();
      });
    });

    // Escape closes
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  function initSmoothScroll() {
    // Keep CSS-only smooth scrolling out of reduced-motion paths.
    if (!prefersReducedMotion) {
      document.documentElement.style.scrollBehavior = 'smooth';
    }

    qsa('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;

        const target = qs(href);
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });

        // Keep URL updated without jumping
        history.pushState(null, '', href);
      });
    });
  }

  function initTabs() {
    const tabs = qsa('.tab[data-tab]');
    const panels = qsa('.panel[role="tabpanel"]');
    if (!tabs.length || !panels.length) return;

    const activate = (name, focusPanel = false) => {
      tabs.forEach((t) => {
        const isActive = t.dataset.tab === name;
        t.classList.toggle('is-active', isActive);
        t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        t.tabIndex = isActive ? 0 : -1;
      });

      panels.forEach((p) => {
        const isActive = p.id === `panel-${name}`;
        p.classList.toggle('is-active', isActive);
        p.hidden = !isActive;
        if (isActive && focusPanel) p.focus();
      });
    };

    tabs.forEach((t) => {
      t.addEventListener('click', () => activate(t.dataset.tab));

      t.addEventListener('keydown', (e) => {
        const currentIndex = tabs.indexOf(t);

        // Left/Right (or Up/Down) to move between tabs
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = tabs[(currentIndex + 1) % tabs.length];
          next.focus();
          activate(next.dataset.tab);
        }

        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = tabs[(currentIndex - 1 + tabs.length) % tabs.length];
          prev.focus();
          activate(prev.dataset.tab);
        }

        if (e.key === 'Home') {
          e.preventDefault();
          tabs[0].focus();
          activate(tabs[0].dataset.tab);
        }

        if (e.key === 'End') {
          e.preventDefault();
          tabs[tabs.length - 1].focus();
          activate(tabs[tabs.length - 1].dataset.tab);
        }

        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(t.dataset.tab, true);
        }
      });
    });

    activate('coffee');
  }

  function initScrollAnimations() {
    const items = qsa('[data-animate]');
    if (!items.length) return;

    // Stagger via optional data-delay
    items.forEach((el) => {
      const delay = el.getAttribute('data-delay');
      if (delay) el.style.transitionDelay = `${Number(delay)}ms`;
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { root: null, threshold: 0.12 }
    );

    items.forEach((el) => io.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initFooterYear();
    initNav();
    initSmoothScroll();
    initTabs();
    initScrollAnimations();
  });
})();
