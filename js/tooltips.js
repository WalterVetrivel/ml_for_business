/* Accessible Term Tooltips / Toggletips using Popover API with viewport-clamped positioning */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var terms = window.GLOSSARY_TERMS || {};
    var pop = document.createElement('div');
    pop.id = 'term-popover';
    pop.className = 'term-popover';
    pop.setAttribute('role', 'tooltip');
    var supportsPopover = typeof pop.showPopover === 'function';
    if (supportsPopover) {
      pop.setAttribute('popover', 'manual');
    } else {
      pop.hidden = true;
    }

    var titleEl = document.createElement('div');
    titleEl.className = 'term-popover-title';
    var bodyEl = document.createElement('div');
    pop.appendChild(titleEl);
    pop.appendChild(bodyEl);
    document.body.appendChild(pop);

    var activeTrigger = null;
    var pinned = false;
    var hideTimer = null;

    function positionPopover(trigger) {
      var rect = trigger.getBoundingClientRect();
      var pw = pop.offsetWidth || 280;
      var ph = pop.offsetHeight || 90;
      var left = Math.max(12, Math.min(rect.left + rect.width / 2 - pw / 2, window.innerWidth - pw - 12));
      var top = rect.top - ph - 10;
      if (top < 66) {
        top = rect.bottom + 10;
      }
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }

    function showFor(trigger, pin) {
      clearTimeout(hideTimer);
      var key = trigger.getAttribute('data-term');
      var entry = terms[key];
      if (!entry) {
        var customTip = trigger.getAttribute('data-tip');
        if (!customTip) return;
        titleEl.textContent = trigger.getAttribute('data-tip-title') || '';
        titleEl.hidden = !titleEl.textContent;
        bodyEl.textContent = customTip;
      } else {
        titleEl.textContent = entry.term;
        titleEl.hidden = false;
        bodyEl.textContent = entry.def;
      }

      if (activeTrigger && activeTrigger !== trigger) {
        activeTrigger.setAttribute('aria-expanded', 'false');
      }
      activeTrigger = trigger;
      pinned = Boolean(pin);
      trigger.setAttribute('aria-expanded', 'true');

      if (supportsPopover) {
        try { pop.showPopover(); } catch (e) {}
      } else {
        pop.hidden = false;
      }
      positionPopover(trigger);
      requestAnimationFrame(function () {
        pop.classList.add('is-open');
      });
    }

    function hideNow() {
      clearTimeout(hideTimer);
      pop.classList.remove('is-open');
      if (activeTrigger) {
        activeTrigger.setAttribute('aria-expanded', 'false');
      }
      activeTrigger = null;
      pinned = false;
      setTimeout(function () {
        if (!activeTrigger) {
          if (supportsPopover) {
            try { pop.hidePopover(); } catch (e) {}
          } else {
            pop.hidden = true;
          }
        }
      }, 140);
    }

    var triggers = document.querySelectorAll('.term-tip, [data-tip]');
    triggers.forEach(function (el) {
      el.setAttribute('aria-expanded', 'false');
      el.setAttribute('aria-describedby', 'term-popover');

      el.addEventListener('mouseenter', function () {
        if (!pinned) showFor(el, false);
      });
      el.addEventListener('mouseleave', function () {
        if (!pinned) {
          hideTimer = setTimeout(hideNow, 120);
        }
      });
      el.addEventListener('focus', function () {
        if (!pinned) showFor(el, false);
      });
      el.addEventListener('blur', function () {
        if (!pinned) hideNow();
      });
      el.addEventListener('click', function (e) {
        if (el.classList.contains('term-tip')) {
          e.stopPropagation();
          if (activeTrigger === el && pinned) {
            hideNow();
          } else {
            showFor(el, true);
          }
        }
      });
    });

    document.addEventListener('click', function (e) {
      if (activeTrigger && !pop.contains(e.target) && !activeTrigger.contains(e.target)) {
        hideNow();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeTrigger) {
        var prev = activeTrigger;
        hideNow();
        prev.focus();
      }
    });

    window.addEventListener('scroll', function () {
      if (activeTrigger) positionPopover(activeTrigger);
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (activeTrigger) positionPopover(activeTrigger);
    }, { passive: true });
  });
})();
