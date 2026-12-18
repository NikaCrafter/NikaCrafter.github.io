(function () {
  var root = document.documentElement;

  function setLang(lang) {
    root.dataset.lang = lang === 'en' ? 'en' : 'de';
    root.lang = root.dataset.lang;
    try { localStorage.setItem('hansen-lang', root.dataset.lang); } catch (e) {}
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

  // Contact form stub: validates nothing is sent, shows a sample notice.
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = form.querySelector('[data-form-ok]');
      if (ok) {
        ok.hidden = false;
        ok.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
    form.addEventListener('input', function () {
      var ok = form.querySelector('[data-form-ok]');
      if (ok) ok.hidden = true;
    });
  }

  var saved = 'de';
  try { saved = localStorage.getItem('hansen-lang') || 'de'; } catch (e) {}
  setLang(saved);
})();

// Night mode: stored in localStorage 'construction-theme' ('night' or 'light'; light is the default).
(function () {
  var KEY = 'construction-theme';
  var root = document.documentElement;

  function readStored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function writeStored(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }
  function applyTheme(theme) {
    if (theme === 'night') {
      root.dataset.theme = 'night';
    } else {
      delete root.dataset.theme;
    }
    var on = theme === 'night' ? 'true' : 'false';
    document.querySelectorAll('[data-night-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', on);
    });
  }

  var stored = readStored();
  if (stored === 'night' || stored === 'light') {
    applyTheme(stored);
  } else {
    applyTheme(root.dataset.theme === 'night' ? 'night' : 'light');
  }

  document.querySelectorAll('[data-night-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = root.dataset.theme === 'night' ? 'light' : 'night';
      applyTheme(next);
      writeStored(next);
    });
  });
})();
