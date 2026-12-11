/* طبقة التفاعل: مؤشر مخصص، أزرار مغناطيسية، خطوات شغل، مقارنة باقات، عدّادات، ميل ثلاثي الأبعاد */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;

  function ar(n) {
    var map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, function (d) { return map[+d]; });
  }

  /* ---------- مؤشر مخصص ---------- */
  if (fine && !reduce) {
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    var tx = window.innerWidth / 2, ty = window.innerHeight / 2, cx = tx, cy = ty, raf = 0, shown = false;

    function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      ring.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%)';
      raf = Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2 ? requestAnimationFrame(loop) : 0;
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; ring.classList.add('is-on'); }
      if (!raf) raf = requestAnimationFrame(loop);
      var hot = e.target.closest('a,button,[data-cursor]');
      ring.classList.toggle('is-hot', !!hot);
    }, { passive: true });

    document.addEventListener('pointerleave', function () { ring.classList.remove('is-on'); });
    document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
  }

  /* ---------- أزرار مغناطيسية ---------- */
  if (fine && !reduce) {
    Array.prototype.forEach.call(document.querySelectorAll('.btn, .pkg-pick, .theme-btn'), function (el) {
      var box = null;
      el.addEventListener('pointerenter', function () { box = el.getBoundingClientRect(); el.classList.add('is-mag'); });
      el.addEventListener('pointermove', function (e) {
        if (!box || e.pointerType !== 'mouse') return;
        var dx = (e.clientX - (box.left + box.width / 2)) / box.width;
        var dy = (e.clientY - (box.top + box.height / 2)) / box.height;
        el.style.transform = 'translate(' + (dx * 6).toFixed(2) + 'px,' + (dy * 5).toFixed(2) + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        box = null; el.classList.remove('is-mag'); el.style.transform = '';
      });
    });
  }

  /* ---------- ميل ثلاثي الأبعاد على كارت المثال ---------- */
  var tiltCard = document.querySelector('[data-tilt]');
  if (tiltCard && fine && !reduce && window.Atropos) {
    window.Atropos({ el: tiltCard, activeOffset: 24, rotateXMax: 7, rotateYMax: 9, shadow: false, highlight: false });
  }

  /* ---------- عدّادات ---------- */
  var counters = document.querySelectorAll('[data-count-to]');
  if (counters.length && window.countUp && !reduce) {
    var CountUpCtor = window.countUp.CountUp || (window.countUp.default && window.countUp.default.CountUp);
    if (CountUpCtor) {
      var run = function (el) {
        var to = parseFloat(el.getAttribute('data-count-to')) || 0;
        el.textContent = ar(0);
        new CountUpCtor(el, to, {
          duration: 1.5,
          useGrouping: false,
          formattingFn: function (v) { return ar(Math.round(v)); }
        }).start();
      };
      if ('IntersectionObserver' in window) {
        var cio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); }
          });
        }, { threshold: 0.4 });
        Array.prototype.forEach.call(counters, function (el) { cio.observe(el); });
      } else {
        Array.prototype.forEach.call(counters, run);
      }
    }
  } else {
    Array.prototype.forEach.call(counters, function (el) { el.textContent = ar(el.getAttribute('data-count-to')); });
  }

  /* ---------- خطوات الشغل: تبويبات ---------- */
  var steps = document.querySelector('[data-steps]');
  if (steps) {
    var tabs = Array.prototype.slice.call(steps.querySelectorAll('[data-step]'));
    var panels = Array.prototype.slice.call(steps.querySelectorAll('[data-panel]'));

    function show(i, focus) {
      tabs.forEach(function (t, k) {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false');
        t.setAttribute('tabindex', k === i ? '0' : '-1');
      });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      if (focus) tabs[i].focus();
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowLeft') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowRight') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
    });
    show(0);
  }

  /* ---------- مقارنة الباقات ---------- */
  var cmpBtn = document.querySelector('[data-compare-toggle]');
  var cmpBox = document.querySelector('[data-compare]');
  if (cmpBtn && cmpBox) {
    cmpBtn.addEventListener('click', function () {
      var open = cmpBtn.getAttribute('aria-expanded') === 'true';
      var done = false;
      var flip = function () {
        if (done) return;
        done = true;
        cmpBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
        cmpBox.hidden = open;
        if (!open && cmpBox.scrollIntoView) cmpBox.scrollIntoView({ block: 'nearest' });
      };
      // View Transitions إن توفّرت، وبدونها يتغيّر فورًا (مع مؤقّت أمان)
      if (!reduce && document.startViewTransition) {
        try { document.startViewTransition(flip); } catch (e) { flip(); }
        setTimeout(flip, 150);
      } else {
        flip();
      }
    });
  }

  /* ---------- شريط الكلمات المتحرك: نسخة ثانية للحلقة ---------- */
  var marquee = document.querySelector('[data-marquee]');
  if (marquee) {
    var track = marquee.querySelector('.marquee-track');
    if (track) {
      var clone = track.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      marquee.appendChild(clone);
    }
  }
})();
