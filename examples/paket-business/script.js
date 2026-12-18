/* Café Musterhof · Musterprojekt — language toggle, mobile menu, sample form */
(function () {
  var root = document.documentElement;

  function setLang(lang) {
    var next = lang === 'en' ? 'en' : 'de';
    root.dataset.lang = next;
    root.lang = next;
    try { localStorage.setItem('musterhof-lang', next); } catch (e) {}
    document.querySelectorAll('[data-lang-toggle]').forEach(function (b) {
      b.textContent = next === 'en' ? 'DE' : 'EN';
      b.setAttribute('aria-label', next === 'en' ? 'Auf Deutsch wechseln' : 'Switch to English');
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

  /* Sample reservation form: sends nothing, only shows a confirmation note. */
  document.querySelectorAll('[data-sample-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = form.parentElement.querySelector('[data-form-ok]');
      if (ok) {
        ok.classList.add('show');
        ok.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      form.reset();
    });
  });

  var saved = 'de';
  try { saved = localStorage.getItem('musterhof-lang') || 'de'; } catch (e) {}
  setLang(saved);
})();

/* Night mode: stored in localStorage; light is the default.
   The early inline script in <head> applies the saved theme before paint. */
(function () {
  var KEY = 'paket-business-theme';
  var root = document.documentElement;

  function readSaved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function writeSaved(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }
  function applyNight(on) {
    if (on) { root.dataset.theme = 'night'; } else { delete root.dataset.theme; }
    document.querySelectorAll('[data-night-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  applyNight(root.dataset.theme === 'night' || readSaved() === 'night');

  document.querySelectorAll('[data-night-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = root.dataset.theme !== 'night';
      applyNight(on);
      writeSaved(on ? 'night' : 'light');
    });
  });
})();
