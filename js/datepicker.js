/* PostTrace — calendar popover for date/month inputs and steppers for number inputs.
   Native inputs stay the source of truth: the picker writes .value and fires
   'input' + 'change', so every existing listener keeps working. */
(function () {
  'use strict';

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  var ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  var ICON_PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>';
  var ICON_NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>';
  var ICON_CARET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
  var ICON_MINUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>';
  var ICON_PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }
  function isoMonth(y, m) { return y + '-' + pad(m + 1); }
  function parseDay(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null;
  }
  function parseMonth(v) {
    var m = /^(\d{4})-(\d{2})/.exec(v || '');
    return m ? { y: +m[1], m: +m[2] - 1 } : null;
  }
  function todayParts() {
    var t = new Date();
    return { y: t.getFullYear(), m: t.getMonth(), d: t.getDate() };
  }
  function daysIn(y, m) { return new Date(y, m + 1, 0).getDate(); }

  function commit(input, value) {
    if (input.value === value) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------------- Popover ---------------- */
  var pop = null;      // root element
  var state = null;    // { input, kind, view, y, m, focus }

  function buildPop() {
    pop = document.createElement('div');
    pop.className = 'dp';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'false');
    pop.hidden = true;
    pop.innerHTML =
      '<div class="dp-head">' +
        '<button type="button" class="dp-title" data-act="view"></button>' +
        '<div class="dp-nav">' +
          '<button type="button" class="dp-arrow" data-act="prev" aria-label="Previous">' + ICON_PREV + '</button>' +
          '<button type="button" class="dp-arrow" data-act="next" aria-label="Next">' + ICON_NEXT + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="dp-body"></div>' +
      '<div class="dp-foot">' +
        '<button type="button" class="dp-link" data-act="clear">Clear</button>' +
        '<button type="button" class="dp-link dp-link--strong" data-act="today">Today</button>' +
      '</div>';
    document.body.appendChild(pop);

    pop.addEventListener('click', onPopClick);
    pop.addEventListener('keydown', onPopKey);
  }

  function limits() {
    var inp = state.input;
    return { min: inp.min || '', max: inp.max || '' };
  }

  function dayDisabled(v) {
    var l = limits();
    return (l.min && v < l.min) || (l.max && v > l.max);
  }

  function monthDisabled(v) {
    var l = limits();
    var mn = l.min ? l.min.slice(0, 7) : '';
    var mx = l.max ? l.max.slice(0, 7) : '';
    return (mn && v < mn) || (mx && v > mx);
  }

  function yearBounds() {
    var l = limits();
    var t = todayParts();
    var lo = l.min ? +l.min.slice(0, 4) : 1990;
    var hi = l.max ? +l.max.slice(0, 4) : t.y + 1;
    if (hi < lo) hi = lo;
    return { lo: lo, hi: hi };
  }

  function render(dir) {
    var title = pop.querySelector('.dp-title');
    var body = pop.querySelector('.dp-body');
    var t = todayParts();
    var html = '';

    pop.dataset.view = state.view;

    if (state.view === 'days') {
      title.innerHTML = '<span>' + MONTHS[state.m] + ' ' + state.y + '</span>' + ICON_CARET;
      title.setAttribute('aria-label', MONTHS[state.m] + ' ' + state.y + ', choose month and year');
      var sel = parseDay(state.input.value);
      var first = new Date(state.y, state.m, 1).getDay();
      var total = daysIn(state.y, state.m);
      html += '<div class="dp-week">' + WEEKDAYS.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
      html += '<div class="dp-grid" role="grid">';
      for (var i = 0; i < first; i++) html += '<span class="dp-pad"></span>';
      for (var d = 1; d <= total; d++) {
        var v = iso(state.y, state.m, d);
        var cls = 'dp-day';
        if (sel && sel.y === state.y && sel.m === state.m && sel.d === d) cls += ' is-selected';
        if (t.y === state.y && t.m === state.m && t.d === d) cls += ' is-today';
        var dis = dayDisabled(v);
        html += '<button type="button" class="' + cls + '" data-v="' + v + '" tabindex="-1"' +
          (dis ? ' disabled' : '') + ' aria-label="' + d + ' ' + MONTHS[state.m] + ' ' + state.y + '">' + d + '</button>';
      }
      html += '</div>';
    } else if (state.view === 'months') {
      title.innerHTML = '<span>' + state.y + '</span>' + ICON_CARET;
      title.setAttribute('aria-label', state.y + ', choose year');
      var selM = state.kind === 'month' ? parseMonth(state.input.value) : parseDay(state.input.value);
      html += '<div class="dp-months">';
      for (var mm = 0; mm < 12; mm++) {
        var mv = isoMonth(state.y, mm);
        var mcls = 'dp-month';
        if (selM && selM.y === state.y && selM.m === mm) mcls += ' is-selected';
        if (t.y === state.y && t.m === mm) mcls += ' is-today';
        html += '<button type="button" class="' + mcls + '" data-m="' + mm + '" tabindex="-1"' +
          (monthDisabled(mv) ? ' disabled' : '') + '>' + MONTHS_SHORT[mm] + '</button>';
      }
      html += '</div>';
    } else {
      var b = yearBounds();
      title.innerHTML = '<span>' + b.lo + ' to ' + b.hi + '</span>';
      title.setAttribute('aria-label', 'Choose a year');
      html += '<div class="dp-years" tabindex="-1">';
      for (var y = b.hi; y >= b.lo; y--) {
        var ycls = 'dp-year';
        if (y === state.y) ycls += ' is-selected';
        if (y === t.y) ycls += ' is-today';
        html += '<button type="button" class="' + ycls + '" data-y="' + y + '" tabindex="-1">' + y + '</button>';
      }
      html += '</div>';
    }

    body.innerHTML = '<div class="dp-pane' + (dir ? ' dp-pane--' + dir : '') + '">' + html + '</div>';

    var showNav = state.view !== 'years';
    pop.querySelector('.dp-nav').style.visibility = showNav ? 'visible' : 'hidden';
    pop.querySelector('.dp-foot').hidden = state.view === 'years';
    pop.querySelector('[data-act="today"]').textContent = state.kind === 'month' ? 'This month' : 'Today';

    if (showNav) {
      var prevBtn = pop.querySelector('[data-act="prev"]');
      var nextBtn = pop.querySelector('[data-act="next"]');
      var l = limits();
      if (state.view === 'days') {
        var pm = new Date(state.y, state.m, 0);
        var nm = new Date(state.y, state.m + 1, 1);
        prevBtn.disabled = Boolean(l.min && iso(pm.getFullYear(), pm.getMonth(), pm.getDate()) < l.min);
        nextBtn.disabled = Boolean(l.max && iso(nm.getFullYear(), nm.getMonth(), 1) > l.max);
      } else {
        var yb = yearBounds();
        prevBtn.disabled = state.y <= yb.lo;
        nextBtn.disabled = state.y >= yb.hi;
      }
      prevBtn.setAttribute('aria-label', state.view === 'days' ? 'Previous month' : 'Previous year');
      nextBtn.setAttribute('aria-label', state.view === 'days' ? 'Next month' : 'Next year');
    }

    if (state.view === 'years') {
      var list = pop.querySelector('.dp-years');
      var cur = list.querySelector('.is-selected') || list.querySelector('.is-today');
      if (cur) list.scrollTop = cur.offsetTop - list.clientHeight / 2 + cur.offsetHeight / 2;
    }
  }

  function focusCell() {
    var sel = state.view === 'days' ? '.dp-day' : (state.view === 'months' ? '.dp-month' : '.dp-year');
    var cells = pop.querySelectorAll(sel + ':not(:disabled)');
    if (!cells.length) return;
    var target = pop.querySelector(sel + '.is-selected:not(:disabled)') ||
      pop.querySelector(sel + '.is-today:not(:disabled)') || cells[0];
    cells.forEach(function (c) { c.tabIndex = -1; });
    target.tabIndex = 0;
    target.focus({ preventScroll: state.view !== 'years' });
  }

  function position() {
    if (!state) return;
    var r = state.input.getBoundingClientRect();
    var pw = pop.offsetWidth;
    var ph = pop.offsetHeight;
    var vw = document.documentElement.clientWidth;
    var vh = window.innerHeight;
    var left = Math.min(Math.max(8, r.left), vw - pw - 8);
    var below = r.bottom + 8;
    var top = below + ph > vh - 8 && r.top - ph - 8 > 8 ? r.top - ph - 8 : below;
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.dataset.side = top < r.top ? 'top' : 'bottom';
  }

  function open(input, viaKeyboard) {
    if (!pop) buildPop();
    if (state && state.input === input && !pop.hidden) return;
    var kind = input.type === 'month' ? 'month' : 'date';
    var cur = kind === 'month' ? parseMonth(input.value) : parseDay(input.value);
    var t = todayParts();
    var base = cur || (input.max && input.max < iso(t.y, t.m, t.d) ? parseDay(input.max) || parseMonth(input.max) : t);
    state = { input: input, kind: kind, view: kind === 'month' ? 'months' : 'days', y: base.y, m: base.m };
    input.setAttribute('aria-expanded', 'true');
    pop.setAttribute('aria-label', kind === 'month' ? 'Choose month' : 'Choose date');
    render();
    pop.hidden = false;
    position();
    pop.classList.remove('is-in');
    void pop.offsetWidth;
    pop.classList.add('is-in');
    if (viaKeyboard) focusCell();
    document.addEventListener('pointerdown', onOutside, true);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
  }

  function close(returnFocus) {
    if (!state) return;
    var input = state.input;
    input.setAttribute('aria-expanded', 'false');
    pop.hidden = true;
    pop.classList.remove('is-in');
    state = null;
    document.removeEventListener('pointerdown', onOutside, true);
    window.removeEventListener('resize', position);
    window.removeEventListener('scroll', position, true);
    if (returnFocus) input.focus();
  }

  function onOutside(e) {
    if (!state) return;
    if (pop.contains(e.target)) return;
    var wrap = state.input.closest('.date-wrap');
    if (wrap && wrap.contains(e.target)) return;
    close(false);
  }

  function step(delta) {
    if (state.view === 'days') {
      var d = new Date(state.y, state.m + delta, 1);
      state.y = d.getFullYear();
      state.m = d.getMonth();
    } else {
      state.y += delta;
    }
    render(delta > 0 ? 'next' : 'prev');
  }

  function onPopClick(e) {
    var btn = e.target.closest('button');
    if (!btn || btn.disabled || !state) return;
    var act = btn.dataset.act;

    if (act === 'prev') return step(-1);
    if (act === 'next') return step(1);
    if (act === 'view') {
      if (state.view === 'days') state.view = 'months';
      else if (state.view === 'months') state.view = 'years';
      render('zoom');
      return;
    }
    if (act === 'clear') {
      commit(state.input, '');
      close(true);
      return;
    }
    if (act === 'today') {
      var t = todayParts();
      var v = state.kind === 'month' ? isoMonth(t.y, t.m) : iso(t.y, t.m, t.d);
      var blocked = state.kind === 'month' ? monthDisabled(v) : dayDisabled(v);
      if (blocked) return;
      commit(state.input, v);
      close(true);
      return;
    }
    if (btn.dataset.v) {
      commit(state.input, btn.dataset.v);
      close(true);
      return;
    }
    if (btn.dataset.m) {
      state.m = +btn.dataset.m;
      if (state.kind === 'month') {
        commit(state.input, isoMonth(state.y, state.m));
        close(true);
      } else {
        state.view = 'days';
        render('zoom');
      }
      return;
    }
    if (btn.dataset.y) {
      state.y = +btn.dataset.y;
      state.view = 'months';
      render('zoom');
    }
  }

  function onPopKey(e) {
    if (!state) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.key === 'Tab') {
      var focusables = Array.prototype.filter.call(
        pop.querySelectorAll('button:not(:disabled)'),
        function (b) { return b.offsetParent !== null && (b.tabIndex === 0 || !b.matches('.dp-day,.dp-month,.dp-year')); }
      );
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    var cell = document.activeElement;
    if (!cell || !cell.matches('.dp-day,.dp-month,.dp-year')) return;

    var deltas = state.view === 'days'
      ? { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
      : state.view === 'months'
        ? { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }
        : { ArrowUp: -1, ArrowDown: 1 };
    if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      step(e.key === 'PageUp' ? -1 : 1);
      focusCell();
      return;
    }
    if (!(e.key in deltas)) return;
    e.preventDefault();

    if (state.view === 'days') {
      var p = parseDay(cell.dataset.v);
      var next = new Date(p.y, p.m, p.d + deltas[e.key]);
      var nv = iso(next.getFullYear(), next.getMonth(), next.getDate());
      if (dayDisabled(nv)) return;
      if (next.getMonth() !== state.m || next.getFullYear() !== state.y) {
        state.y = next.getFullYear();
        state.m = next.getMonth();
        render(deltas[e.key] > 0 ? 'next' : 'prev');
      }
      var target = pop.querySelector('.dp-day[data-v="' + nv + '"]');
      if (target) { pop.querySelectorAll('.dp-day').forEach(function (c) { c.tabIndex = -1; }); target.tabIndex = 0; target.focus(); }
      return;
    }

    var cells = Array.prototype.slice.call(pop.querySelectorAll(state.view === 'months' ? '.dp-month' : '.dp-year'));
    var idx = cells.indexOf(cell) + deltas[e.key];
    var t2 = cells[idx];
    if (t2 && !t2.disabled) {
      cells.forEach(function (c) { c.tabIndex = -1; });
      t2.tabIndex = 0;
      t2.focus();
    }
  }

  /* ---------------- Enhance inputs ---------------- */
  function enhanceDate(input) {
    if (input.dataset.dp) return;
    input.dataset.dp = '1';
    var wrap = document.createElement('span');
    wrap.className = 'date-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'date-trigger';
    btn.tabIndex = -1;
    btn.setAttribute('aria-label', input.type === 'month' ? 'Open month picker' : 'Open calendar');
    btn.innerHTML = ICON_CAL;
    wrap.appendChild(btn);
    input.setAttribute('aria-haspopup', 'dialog');
    input.setAttribute('aria-expanded', 'false');

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (state && state.input === input) { close(true); return; }
      input.focus({ preventScroll: true });
      open(input, false);
    });
    input.addEventListener('mousedown', function (e) {
      // Native Firefox/Safari pickers open on click; route every click to the custom calendar.
      e.preventDefault();
      input.focus({ preventScroll: true });
      if (state && state.input === input) close(false);
      else open(input, false);
    });
    input.addEventListener('keydown', function (e) {
      if ((e.altKey && e.key === 'ArrowDown') || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(input, true);
        if (pop && !pop.hidden) focusCell();
      } else if (e.key === 'Escape' && state && state.input === input) {
        close(false);
      } else if (e.key === 'Tab' && state && state.input === input) {
        close(false);
      }
    });
    input.addEventListener('input', function () {
      if (state && state.input === input) {
        var p = state.kind === 'month' ? parseMonth(input.value) : parseDay(input.value);
        if (p) { state.y = p.y; state.m = p.m; render(); }
      }
    });
  }

  function enhanceNumber(input) {
    if (input.dataset.stepper) return;
    input.dataset.stepper = '1';
    var wrap = document.createElement('span');
    wrap.className = 'num-wrap';
    input.parentNode.insertBefore(wrap, input);
    var dec = document.createElement('button');
    dec.type = 'button';
    dec.className = 'num-step';
    dec.tabIndex = -1;
    dec.setAttribute('aria-label', 'Decrease');
    dec.innerHTML = ICON_MINUS;
    var inc = dec.cloneNode(false);
    inc.setAttribute('aria-label', 'Increase');
    inc.innerHTML = ICON_PLUS;
    wrap.appendChild(dec);
    wrap.appendChild(input);
    wrap.appendChild(inc);

    function nudge(dir) {
      var min = input.min !== '' ? +input.min : -Infinity;
      var max = input.max !== '' ? +input.max : Infinity;
      var cur = input.value === '' ? NaN : +input.value;
      var stepVal = +input.step || 1;
      if (isNaN(cur)) {
        var ph = +input.placeholder;
        cur = !isNaN(ph) && input.placeholder !== '' ? ph : (isFinite(min) ? min : 0);
        if (input.id && /year/.test(input.id)) cur = new Date().getFullYear();
        cur -= dir * stepVal;
      }
      var next = Math.min(max, Math.max(min, cur + dir * stepVal));
      commit(input, String(next));
      sync();
    }

    function sync() {
      var v = input.value === '' ? NaN : +input.value;
      dec.disabled = !isNaN(v) && input.min !== '' && v <= +input.min;
      inc.disabled = !isNaN(v) && input.max !== '' && v >= +input.max;
    }

    function hold(btn, dir) {
      var timer = null;
      var delay = 380;
      function tick() {
        nudge(dir);
        delay = Math.max(45, delay * 0.78);
        timer = setTimeout(tick, delay);
      }
      function stop() {
        clearTimeout(timer);
        timer = null;
        delay = 380;
      }
      btn.addEventListener('pointerdown', function (e) {
        if (btn.disabled || e.button !== 0) return;
        e.preventDefault();
        btn.setPointerCapture && btn.setPointerCapture(e.pointerId);
        tick();
      });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { btn.addEventListener(ev, stop); });
      btn.addEventListener('click', function (e) {
        if (e.detail === 0) nudge(dir); // keyboard activation
      });
    }

    hold(dec, -1);
    hold(inc, 1);
    input.addEventListener('input', sync);
    input.addEventListener('wheel', function (e) {
      if (document.activeElement !== input) return;
      e.preventDefault();
      nudge(e.deltaY < 0 ? 1 : -1);
    }, { passive: false });
    sync();
  }

  function scan(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('input[type="date"], input[type="month"]').forEach(enhanceDate);
    root.querySelectorAll('input[type="number"]').forEach(enhanceNumber);
  }

  function start() {
    scan(document);
    new MutationObserver(function (records) {
      records.forEach(function (r) {
        r.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1 || n.classList.contains('dp')) return;
          if (n.matches && n.matches('input')) scan(n.parentNode);
          else scan(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
