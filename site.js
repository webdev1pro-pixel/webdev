(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.remove('no-js');


  // روابط الأقسام: تمرير فعلي داخل الصفحة، لأن الهاش لا يحرّك الإطار في صفحة الملف
  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    var before = window.pageYOffset || document.documentElement.scrollTop || 0;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (!reduce) {
      // داخل صفحة الملف يقع التمرير على الإطار الأب، فقد لا يصل التمرير الناعم: نتحقق ونمرّر مباشرة
      setTimeout(function () {
        var now = window.pageYOffset || document.documentElement.scrollTop || 0;
        if (Math.abs(now - before) < 4) el.scrollIntoView({ block: 'start' });
      }, 420);
    }
    if (id === 'main') {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }
    return true;
  }

  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var id = (a.getAttribute('href') || '').replace('#', '');
      if (!id) return;
      if (scrollToSection(id)) {
        e.preventDefault();
        if (window.history && window.history.replaceState) window.history.replaceState(null, '', '#' + id);
      }
    });
  });

  var KEY = 'webdev-theme';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.4A8.5 8.5 0 0 1 9.6 4a8.5 8.5 0 1 0 10.4 10.4Z"/></svg>';
  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M4.4 12H2M22 12h-2.4M6.5 6.5 4.8 4.8M19.2 19.2l-1.7-1.7M17.5 6.5l1.7-1.7M4.8 19.2l1.7-1.7"/></svg>';
  var root = document.documentElement;
  var toggle = document.getElementById('themeToggle');

  function applyTheme(mode, save) {
    root.setAttribute('data-theme', mode);
    if (toggle) {
      toggle.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      toggle.setAttribute('aria-label', mode === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الغامق');
      var ic = toggle.querySelector('.ic');
      if (ic) ic.innerHTML = mode === 'dark' ? ICON_SUN : ICON_MOON;
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#0B1714' : '#0F3D35');
    if (save) { try { localStorage.setItem(KEY, mode); } catch (e) {} }
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  applyTheme(saved === 'dark' ? 'dark' : 'light', false);

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
    });
  }

  var reveals = document.querySelectorAll('.reveal');
  reveals.forEach(function (el, i) { el.style.setProperty('--i', String(i % 4)); });
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  var track = document.querySelector('[data-track]');
  var countEl = document.querySelector('[data-count]');
  var dotsEl = document.querySelector('[data-dots]');
  var prevBtn = document.querySelector('[data-dir="prev"]');
  var nextBtn = document.querySelector('[data-dir="next"]');

  function cards() { return track ? Array.prototype.slice.call(track.querySelectorAll('.pkg')) : []; }

  function step() {
    var list = cards();
    if (!list.length) return 0;
    var cs = getComputedStyle(track);
    var gap = parseFloat(cs.columnGap || cs.gap || '16') || 16;
    return list[0].getBoundingClientRect().width + gap;
  }

  function index() {
    var s = step();
    if (!s) return 0;
    return Math.min(cards().length - 1, Math.max(0, Math.round(Math.abs(track.scrollLeft) / s)));
  }

  function goTo(i) {
    var s = step();
    var max = cards().length - 1;
    var target = Math.min(max, Math.max(0, i));
    track.scrollTo({ left: -(target * s), behavior: reduce ? 'auto' : 'smooth' });
    sync(target);
  }

  function sync(i) {
    var list = cards();
    var cur = typeof i === 'number' ? i : index();
    if (countEl) countEl.textContent = String(cur + 1);
    if (dotsEl) {
      Array.prototype.forEach.call(dotsEl.children, function (b, k) {
        var d = b.firstElementChild || b;
        d.setAttribute('data-on', k === cur ? 'true' : 'false');
      });
    }
    if (prevBtn) prevBtn.disabled = cur <= 0;
    if (nextBtn) nextBtn.disabled = cur >= list.length - 1;
  }

  if (track) {
    var list0 = cards();
    if (dotsEl) {
      dotsEl.innerHTML = '';
      list0.forEach(function (_, k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'الباقة ' + (k + 1));
        var d = document.createElement('i');
        d.setAttribute('data-on', k === 0 ? 'true' : 'false');
        b.appendChild(d);
        b.addEventListener('click', function () { goTo(k); });
        dotsEl.appendChild(b);
      });
    }
    var totalEl = document.querySelector('[data-total]');
    if (totalEl) totalEl.textContent = String(list0.length);

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(index() - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(index() + 1); });

    var t = null;
    track.addEventListener('scroll', function () {
      if (t) clearTimeout(t);
      t = setTimeout(function () { sync(); }, 90);
    }, { passive: true });

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index() + 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index() - 1); }
    });

    window.addEventListener('resize', function () { sync(); });
    sync(0);
  }

  var needSel = document.getElementById('f-need');
  var pickedNote = document.getElementById('pickedNote');
  var pickedName = document.getElementById('pickedName');
  var chosen = '';

  function selectPkg(card) {
    cards().forEach(function (c) {
      var on = c === card;
      c.setAttribute('data-selected', on ? 'true' : 'false');
      var b = c.querySelector('.pkg-pick');
      if (b) {
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? 'تم اختيار هذه الباقة' : 'اختيار هذه الباقة';
      }
    });
    chosen = card.getAttribute('data-pkg') || '';
    if (needSel && chosen) {
      var found = false;
      Array.prototype.forEach.call(needSel.options, function (o) {
        if (o.value === chosen) { needSel.value = chosen; found = true; }
      });
      if (!found) needSel.value = 'لم أحدد بعد';
    }
    if (pickedNote && pickedName) {
      pickedName.textContent = chosen;
      pickedNote.hidden = !chosen;
    }
  }

  cards().forEach(function (card) {
    var b = card.querySelector('.pkg-pick');
    if (b) {
      b.addEventListener('click', function () {
        selectPkg(card);
        var target = document.getElementById('contact');
        if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        var nameInput = document.getElementById('f-name');
        if (nameInput) setTimeout(function () { nameInput.focus({ preventScroll: true }); }, reduce ? 0 : 500);
      });
    }
  });

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-copy');
      var done = function () {
        var old = btn.textContent;
        btn.textContent = 'تم النسخ';
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done, function () {});
      }
    });
  });

  var nameEl = document.getElementById('f-name');
  var bizEl = document.getElementById('f-biz');
  var errEl = document.getElementById('f-error');
  var sendBtn = document.getElementById('f-send');

  function send() {
    var name = (nameEl && nameEl.value || '').trim();
    var biz = (bizEl && bizEl.value || '').trim();
    var need = needSel ? needSel.value : '';
    var bad = !name || name.length < 2 || !biz || biz.length < 2;
    if (errEl) errEl.hidden = !bad;
    if (bad) { (name.length < 2 ? nameEl : bizEl).focus(); return; }

    sendBtn.setAttribute('data-state', 'loading');
    sendBtn.setAttribute('aria-disabled', 'true');

    var lines = ['السلام عليكم،', 'الاسم: ' + name, 'النشاط: ' + biz];
    if (chosen) { lines.push('الباقة المختارة: ' + chosen); }
    else if (need) { lines.push('ما أحتاجه: ' + need); }
    var url = 'https://wa.me/201552316270?text=' + encodeURIComponent(lines.join('\n'));

    setTimeout(function () {
      window.open(url, '_blank', 'noopener');
      sendBtn.setAttribute('data-state', 'idle');
      sendBtn.removeAttribute('aria-disabled');
    }, 600);
  }

  if (sendBtn) sendBtn.addEventListener('click', send);
  [nameEl, bizEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', function () { if (errEl) errEl.hidden = true; });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
  });
})();
