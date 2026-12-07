/* Shared app shell behaviour: Theme, Motion, Sidebar, Scroll-spy TOC, Dialogs, Toasts */
(function () {
  'use strict';

  function getToastRegion() {
    var region = document.getElementById('toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'toast-region';
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      document.body.appendChild(region);
    }
    return region;
  }

  window.showToast = function (message) {
    var region = getToastRegion();
    var item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = message;
    region.appendChild(item);
    requestAnimationFrame(function () {
      item.classList.add('is-visible');
    });
    setTimeout(function () {
      item.classList.remove('is-visible');
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 220);
    }, 2400);
  };

  /* Theme toggle */
  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    function sync() {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      var lbl = btn.querySelector('.btn-label');
      if (lbl) lbl.textContent = isDark ? 'Dark' : 'Light';
      btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    sync();
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme');
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('fdp-theme', next); } catch (e) {}
      sync();
      window.showToast(next === 'dark' ? 'Dark theme enabled' : 'Light theme enabled');
    });
  }

  /* Reduce motion toggle */
  function initMotionToggle() {
    var btn = document.getElementById('motion-toggle');
    if (!btn) return;
    function sync() {
      var reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
      btn.setAttribute('aria-pressed', String(reduced));
      var lbl = btn.querySelector('.btn-label');
      if (lbl) lbl.textContent = reduced ? 'Motion off' : 'Motion on';
    }
    sync();
    btn.addEventListener('click', function () {
      var reduced = document.documentElement.getAttribute('data-motion') === 'reduced';
      if (reduced) {
        document.documentElement.removeAttribute('data-motion');
        try { localStorage.setItem('fdp-motion', 'full'); } catch (e) {}
        window.showToast('Animations enabled');
      } else {
        document.documentElement.setAttribute('data-motion', 'reduced');
        try { localStorage.setItem('fdp-motion', 'reduced'); } catch (e) {}
        window.showToast('Reduced motion enabled');
      }
      sync();
    });
  }

  /* Collapsible left sidebar (desktop collapse + mobile drawer) */
  function initSidebar() {
    var btn = document.getElementById('sidebar-toggle');
    var backdrop = document.getElementById('sidebar-backdrop');
    if (!btn) return;

    function isMobile() {
      return window.matchMedia('(max-width: 860px)').matches;
    }

    btn.addEventListener('click', function () {
      if (isMobile()) {
        var open = document.body.classList.toggle('sidebar-mobile-open');
        btn.setAttribute('aria-expanded', String(open));
      } else {
        var collapsed = document.body.classList.toggle('sidebar-collapsed');
        btn.setAttribute('aria-expanded', String(!collapsed));
      }
    });

    if (backdrop) {
      backdrop.addEventListener('click', function () {
        document.body.classList.remove('sidebar-mobile-open');
        btn.setAttribute('aria-expanded', 'false');
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('sidebar-mobile-open')) {
        document.body.classList.remove('sidebar-mobile-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  /* Right TOC scroll-spy & mobile toggle */
  function initToc() {
    var toc = document.getElementById('page-toc');
    var tocBtn = document.getElementById('mobile-toc-btn');
    if (!toc) return;

    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) {
      var id = a.getAttribute('href').slice(1);
      return { link: a, el: document.getElementById(id) };
    }).filter(function (item) { return item.el; });

    function updateActive() {
      var scrollY = window.scrollY + 120;
      var current = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].el.offsetTop <= scrollY) {
          current = targets[i];
        }
      }
      targets.forEach(function (t) {
        t.link.classList.toggle('is-active', t === current);
      });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();

    if (tocBtn) {
      tocBtn.addEventListener('click', function () {
        var open = toc.classList.toggle('is-mobile-open');
        tocBtn.setAttribute('aria-expanded', String(open));
      });
      links.forEach(function (a) {
        a.addEventListener('click', function () {
          toc.classList.remove('is-mobile-open');
          tocBtn.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && toc.classList.contains('is-mobile-open')) {
          toc.classList.remove('is-mobile-open');
          tocBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* Back-to-top floating button */
  function initBackToTop() {
    var btn = document.getElementById('back-to-top');
    if (!btn) return;
    function onScroll() {
      btn.hidden = window.scrollY < 320;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: document.documentElement.getAttribute('data-motion') === 'reduced' ? 'auto' : 'smooth' });
    });
  }

  /* Native <dialog> modals for "Learn more" info icons */
  function initDialogs() {
    var triggers = document.querySelectorAll('[data-dialog]');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var id = trigger.getAttribute('data-dialog');
        var dlg = document.getElementById(id);
        if (dlg && typeof dlg.showModal === 'function') {
          dlg.showModal();
        }
      });
    });

    var dialogs = document.querySelectorAll('dialog.info-dialog');
    dialogs.forEach(function (dlg) {
      var closeBtn = dlg.querySelector('[data-dialog-close]');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () { dlg.close(); });
      }
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg) dlg.close();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMotionToggle();
    initSidebar();
    initToc();
    initBackToTop();
    initDialogs();
  });
})();
