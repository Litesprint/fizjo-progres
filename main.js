/* ===== Fizjo-Progres — main.js ===== */
(function () {
  'use strict';

  /* --- adres, na który trafiają zgłoszenia --- */
  var WA_URL = 'https://wa.me/48606139572';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---- przewijanie: nagłówek, pasek postępu, belka mobile, linia kroków, paralaksa ---- */
  var hdr = $('#hdr');
  var bar = $('.mobile-bar');
  var hero = $('.hero');
  var steps = $('.step-grid');
  var stepEls = steps ? $$('.step', steps) : [];
  var frame = $('.hero-frame');
  var ticking = false;

  var update = function () {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    var docH = document.documentElement.scrollHeight - vh;

    if (hdr) {
      hdr.classList.toggle('scrolled', y > 8);
      hdr.style.setProperty('--sp', docH > 0 ? Math.min(y / docH, 1).toFixed(4) : 0);
    }
    if (bar && hero) bar.classList.toggle('show', y > hero.offsetHeight * 0.6);

    if (steps) {
      var r = steps.getBoundingClientRect();
      // linia zaczyna się wypełniać, gdy sekcja wchodzi w dolne 85% ekranu, kończy w okolicy połowy
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.25);
      p = reduce ? 1 : Math.max(0, Math.min(1, p));
      steps.style.setProperty('--p', p.toFixed(3));
      stepEls.forEach(function (el, i) {
        el.classList.toggle('on', p >= (i / Math.max(stepEls.length - 1, 1)) * 0.98);
      });
    }

    if (frame && !reduce && window.innerWidth > 900 && y < vh) {
      frame.style.setProperty('--par', (y * 0.06).toFixed(1) + 'px');
    }
  };
  var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  /* ---- menu mobilne ---- */
  var burger = $('#burger'), nav = $('#nav');
  if (burger && nav) {
    var setNav = function (open) {
      nav.classList.toggle('open', open);
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    };
    burger.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 760) setNav(false); });
  }

  /* ---- pojawianie się przy przewijaniu (z kaskadą w siatkach) ---- */
  var els = $$('.reveal');
  // elementy w tej samej siatce pojawiają się po kolei
  ['.m-grid', '.step-grid', '.rev-grid'].forEach(function (sel) {
    $$(sel).forEach(function (grid) {
      $$('.reveal', grid).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.09) + 's'); });
    });
  });
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- animacje działają tylko, gdy sekcja jest na ekranie ---- */
  var animEls = $$('[data-anim]');
  if (hasIO) {
    var aio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('is-vis', e.isIntersecting); });
    }, { rootMargin: '80px 0px' });
    animEls.forEach(function (el) { aio.observe(el); });
  } else {
    animEls.forEach(function (el) { el.classList.add('is-vis'); });
  }

  /* ---- animowane liczniki ---- */
  var counters = $$('[data-count]');
  var animate = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target) || reduce) { el.textContent = el.getAttribute('data-count'); return; }
    var dur = 1300, start = null;
    var tick = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (counters.length && hasIO && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animate(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; cio.observe(el); });
  }

  /* ---- mapa: podświetlanie miasta z listy i odwrotnie ---- */
  var mapG = {};
  $$('.mc[data-city]').forEach(function (g) { mapG[g.getAttribute('data-city')] = g; });
  var items = $$('.area-list li[data-city]');
  var setHl = function (city, on) {
    if (mapG[city]) mapG[city].classList.toggle('hl', on);
    items.forEach(function (li) { if (li.getAttribute('data-city') === city) li.classList.toggle('hl', on); });
  };
  items.forEach(function (li) {
    var c = li.getAttribute('data-city');
    li.addEventListener('mouseenter', function () { setHl(c, true); });
    li.addEventListener('mouseleave', function () { setHl(c, false); });
    li.addEventListener('focus', function () { setHl(c, true); });
    li.addEventListener('blur', function () { setHl(c, false); });
  });
  Object.keys(mapG).forEach(function (c) {
    mapG[c].addEventListener('mouseenter', function () { setHl(c, true); });
    mapG[c].addEventListener('mouseleave', function () { setHl(c, false); });
  });

  /* ---- rok w stopce ---- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---- formularz -> WhatsApp (gotowa wiadomość, nic nie jest zapisywane) ---- */
  var form = $('#cform');
  if (form) {
    var note = $('#cform-note');
    var fields = { name: $('#f-name'), city: $('#f-city'), msg: $('#f-msg'), rodo: $('#f-rodo') };

    var showNote = function (text, ok) {
      if (!note) return;
      note.textContent = text;
      note.hidden = false;
      note.style.background = ok ? '' : '#FDF3F3';
      note.style.borderColor = ok ? '' : '#D14343';
      note.style.color = ok ? '' : '#8A2020';
    };

    if (fields.name) fields.name.addEventListener('input', function () { fields.name.classList.remove('invalid'); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (fields.name.value || '').trim();
      var city = (fields.city.value || '').trim();
      var msg = (fields.msg.value || '').trim();

      if (!name) {
        fields.name.classList.add('invalid');
        showNote('Podaj swoje imię.', false);
        fields.name.focus();
        return;
      }
      if (fields.rodo && !fields.rodo.checked) {
        showNote('Zaznacz zgodę na kontakt w sprawie zgłoszenia.', false);
        fields.rodo.focus();
        return;
      }

      var text = 'Dzień dobry, nazywam się ' + name + '.' +
        (city ? ' Miejscowość: ' + city + '.' : '') +
        (msg ? '\n' + msg : '\nChciał(a)bym umówić wizytę domową.');

      window.open(WA_URL + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      showNote('Otwieram WhatsApp z gotową wiadomością – wystarczy kliknąć „Wyślij”. Jeśli nic się nie otworzyło, zadzwoń: 606 139 572.', true);
    });
  }
  /* ---- voucher: przełączanie wersji graficznej ---- */
  var vMain = $('#voucher-main');
  $$('.voucher-pick button').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-v');
      $$('.voucher-pick button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      vMain.classList.add('swap');
      setTimeout(function () {
        vMain.onload = function () { vMain.classList.remove('swap'); };
        vMain.srcset = '/assets/voucher-' + v + '-450.webp 450w, /assets/voucher-' + v + '.webp 900w';
        vMain.src = '/assets/voucher-' + v + '.webp';
        vMain.alt = 'Voucher na fizjoterapię domową Fizjo-Progres – ' + b.getAttribute('data-alt');
      }, 200);
    });
  });
})();
