(function () {
  var root = document.documentElement;

  function setLang(lang) {
    root.dataset.lang = lang === 'en' ? 'en' : 'de';
    root.lang = lang === 'en' ? 'en' : 'de';
    try { localStorage.setItem('lang', root.dataset.lang); } catch (e) {}
    document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
      b.textContent = root.dataset.lang === 'en' ? 'DE' : 'EN';
    });
  }

  document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      setLang(root.dataset.lang === 'en' ? 'de' : 'en');
    });
  });

  var menu = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');
  if (menu && mobileNav) {
    menu.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var form = document.querySelector('[data-order-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = document.querySelector('[data-form-ok]');
      if (ok) { ok.classList.add('show'); ok.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      form.reset();
    });
  }

  var saved = 'de';
  try { saved = localStorage.getItem('lang') || 'de'; } catch (e) {}
  setLang(saved);

  /* Carousels: arrows, dots, keyboard, autoplay.
     Controls are hidden from 900px up, where .carousel becomes a grid. */
  var CAROUSEL_TEXT = {
    de: {
      region: 'Karussell',
      prev: 'Vorheriges Element',
      next: 'Nächstes Element',
      dot: 'Zu Element %d',
      slide: '%d von %d'
    },
    en: {
      region: 'Carousel',
      prev: 'Previous slide',
      next: 'Next slide',
      dot: 'Go to slide %d',
      slide: '%d of %d'
    }
  };
  var DESKTOP_QUERY = '(min-width: 900px)';
  var REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
  var HOVER_QUERY = '(hover: hover)';
  var AUTOPLAY_MS = 5000;
  var RESUME_MS = 4000;
  var INK = 'var(--ink, #1d1b19)';
  var LINE = 'var(--line, #d8cfc0)';
  var instances = [];
  var keyboardLast = false;

  document.addEventListener('keydown', function () { keyboardLast = true; }, true);
  document.addEventListener('mousedown', function () { keyboardLast = false; }, true);
  document.addEventListener('touchstart', function () { keyboardLast = false; }, true);

  function mediaQuery(q) {
    return window.matchMedia ? window.matchMedia(q) : null;
  }
  function isOn(mql) {
    return !!(mql && mql.matches);
  }
  function onMediaChange(mql, fn) {
    if (!mql) return;
    if (mql.addEventListener) mql.addEventListener('change', fn);
    else if (mql.addListener) mql.addListener(fn);
  }
  function fill(str, a, b) {
    var s = str.replace('%d', String(a));
    return b === undefined ? s : s.replace('%d', String(b));
  }
  function textFor() {
    return CAROUSEL_TEXT[root.getAttribute('data-lang') === 'en' ? 'en' : 'de'];
  }
  function arrowButton(glyph) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = glyph;
    b.style.cssText = 'width:44px;height:44px;padding:0;border-radius:999px;border:1px solid ' + LINE +
      ';background:var(--surface, #fff);color:' + INK +
      ';font:inherit;font-size:1.25rem;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center';
    return b;
  }

  function initCarousel(el) {
    var slides = Array.prototype.slice.call(el.children);
    if (slides.length < 2 || !el.parentNode) return;

    var count = slides.length;
    var last = count - 1;
    var desktop = mediaQuery(DESKTOP_QUERY);
    var reduced = mediaQuery(REDUCED_QUERY);
    var canHover = mediaQuery(HOVER_QUERY);
    var holdHover = false;
    var holdFocus = false;
    var holdTouch = false;
    var inView = true;
    var resumeTimer = null;

    var controls = document.createElement('div');
    controls.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:12px;margin-top:4px';
    var prevBtn = arrowButton('‹');
    var nextBtn = arrowButton('›');
    var dotBar = document.createElement('div');
    dotBar.style.cssText = 'display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px';

    var dots = [];
    var dotFills = [];
    for (var i = 0; i < count; i++) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.style.cssText = 'width:24px;height:24px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:center;justify-content:center';
      var fillEl = document.createElement('span');
      fillEl.style.cssText = 'display:block;width:10px;height:10px;border-radius:50%;background:' + LINE;
      dot.appendChild(fillEl);
      dot.addEventListener('click', (function (index) {
        return function () { goTo(index); };
      })(i));
      dotBar.appendChild(dot);
      dots.push(dot);
      dotFills.push(fillEl);
    }

    controls.appendChild(prevBtn);
    controls.appendChild(dotBar);
    controls.appendChild(nextBtn);
    el.parentNode.insertBefore(controls, el.nextSibling);

    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'region');
    el.setAttribute('aria-roledescription', 'carousel');
    slides.forEach(function (s) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'slide');
    });

    function refreshLabels() {
      var t = textFor();
      el.setAttribute('aria-label', t.region);
      prevBtn.setAttribute('aria-label', t.prev);
      nextBtn.setAttribute('aria-label', t.next);
      dots.forEach(function (d, n) { d.setAttribute('aria-label', fill(t.dot, n + 1)); });
      slides.forEach(function (s, n) { s.setAttribute('aria-label', fill(t.slide, n + 1, count)); });
    }

    function paddingLeft() {
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      return cs ? (parseFloat(cs.paddingLeft) || 0) : 0;
    }
    // Horizontal gap between the visible start edge and slide n (0 = aligned).
    function distanceTo(n) {
      return slides[n].getBoundingClientRect().left - el.getBoundingClientRect().left - paddingLeft();
    }
    function atStart() {
      return el.scrollLeft <= 2;
    }
    function atEnd() {
      return el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    }
    function nearestIndex() {
      if (atEnd()) return last;
      var best = 0;
      var bestGap = Infinity;
      for (var n = 0; n < count; n++) {
        var gap = Math.abs(distanceTo(n));
        if (gap < bestGap) { best = n; bestGap = gap; }
      }
      return best;
    }
    function markActive(n) {
      dots.forEach(function (d, k) {
        var on = k === n;
        dotFills[k].style.background = on ? INK : LINE;
        if (on) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
    function syncState() {
      markActive(nearestIndex());
    }
    function goTo(n) {
      var target = ((n % count) + count) % count;
      var left = el.scrollLeft + distanceTo(target);
      if (el.scrollTo) {
        el.scrollTo({ left: left, behavior: isOn(reduced) ? 'auto' : 'smooth' });
      } else {
        el.scrollLeft = left;
      }
      markActive(target);
    }
    function next() {
      if (atEnd()) goTo(0);
      else goTo(nearestIndex() + 1);
    }
    function prev() {
      if (atStart()) goTo(last);
      else goTo(nearestIndex() - 1);
    }

    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);

    el.addEventListener('keydown', function (e) {
      if (e.target !== el) return;
      var k = e.key;
      if (k === 'ArrowRight' || k === 'Right') { e.preventDefault(); next(); }
      else if (k === 'ArrowLeft' || k === 'Left') { e.preventDefault(); prev(); }
      else if (k === 'Home') { e.preventDefault(); goTo(0); }
      else if (k === 'End') { e.preventDefault(); goTo(last); }
    });

    [el, controls].forEach(function (node) {
      node.addEventListener('mouseenter', function () {
        if (isOn(canHover)) holdHover = true;
      });
      node.addEventListener('mouseleave', function () { holdHover = false; });
      node.addEventListener('focusin', function () { holdFocus = keyboardLast; });
      node.addEventListener('focusout', function () { holdFocus = false; });
    });

    function releaseTouch() {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () {
        holdTouch = false;
        resumeTimer = null;
      }, RESUME_MS);
    }
    el.addEventListener('touchstart', function () {
      holdTouch = true;
      if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; }
    });
    el.addEventListener('touchend', releaseTouch);
    el.addEventListener('touchcancel', releaseTouch);

    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
      });
      io.observe(el);
    }

    function tick() {
      if (isOn(desktop) || isOn(reduced) || document.hidden || !inView) return;
      if (holdHover || holdFocus || holdTouch) return;
      next();
    }
    window.setInterval(tick, AUTOPLAY_MS);

    function applyMode() {
      var isDesktop = isOn(desktop);
      controls.style.display = isDesktop ? 'none' : 'flex';
      if (!isDesktop) syncState();
    }

    el.addEventListener('scroll', syncState);
    window.addEventListener('resize', syncState);
    onMediaChange(desktop, applyMode);

    refreshLabels();
    applyMode();
    instances.push(refreshLabels);
  }

  Array.prototype.forEach.call(document.querySelectorAll('.carousel'), initCarousel);

  function refreshCarouselLabels() {
    instances.forEach(function (fn) { fn(); });
  }
  if (instances.length) {
    if (window.MutationObserver) {
      var langObserver = new MutationObserver(refreshCarouselLabels);
      langObserver.observe(root, { attributes: true, attributeFilter: ['data-lang'] });
    } else {
      document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
        b.addEventListener('click', refreshCarouselLabels);
      });
    }
  }
})();

/* Night mode: localStorage key 'fitness-theme' ('night' or 'light'; light is the default).
   The early inline script in <head> applies the saved theme before first paint. */
(function () {
  var KEY = 'fitness-theme';
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-night-toggle]');

  function readSaved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function saveChoice(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }
  function syncPressed(night) {
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', night ? 'true' : 'false');
    });
  }
  function applyTheme(night) {
    if (night) root.dataset.theme = 'night';
    else root.removeAttribute('data-theme');
    syncPressed(night);
  }

  // On load, keep the theme the head script already set; only sync the buttons.
  // A saved choice is applied here too, in case the head script could not read storage.
  var saved = readSaved();
  if (saved === 'night' || saved === 'light') applyTheme(saved === 'night');
  else syncPressed(root.getAttribute('data-theme') === 'night');

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var night = root.getAttribute('data-theme') !== 'night';
      applyTheme(night);
      saveChoice(night ? 'night' : 'light');
    });
  });
})();
