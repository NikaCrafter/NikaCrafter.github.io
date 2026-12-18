/* Physiotherapie Musterpraxis · Musterprojekt — language toggle, mobile menu, sample form */
(function () {
  var root = document.documentElement;

  function setLang(lang) {
    var value = lang === 'en' ? 'en' : 'de';
    root.dataset.lang = value;
    root.lang = value;
    try { localStorage.setItem('musterpraxis-lang', value); } catch (e) {}
    document.querySelectorAll('[data-lang-toggle]').forEach(function (button) {
      button.textContent = value === 'en' ? 'DE' : 'EN';
      button.setAttribute('aria-label', value === 'en' ? 'Switch to German' : 'Auf Englisch wechseln');
    });
  }

  document.querySelectorAll('[data-lang-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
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
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Sample appointment form: validates, shows a note, and sends nothing.
  document.querySelectorAll('[data-sample-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var note = form.querySelector('[data-form-note]');
      if (note) {
        note.classList.add('show');
        note.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      form.reset();
    });
  });

  var saved = 'de';
  try { saved = localStorage.getItem('musterpraxis-lang') || 'de'; } catch (e) {}
  setLang(saved);
})();

// Night mode: light is the default; 'night' is stored under paket-premium-theme.
// An inline script in each page <head> applies the stored theme before first paint.
(function () {
  var root = document.documentElement;
  var KEY = 'paket-premium-theme';

  function applyTheme(theme) {
    if (theme === 'night') {
      root.dataset.theme = 'night';
    } else {
      delete root.dataset.theme;
    }
    var pressed = theme === 'night' ? 'true' : 'false';
    document.querySelectorAll('[data-night-toggle]').forEach(function (button) {
      button.setAttribute('aria-pressed', pressed);
    });
  }

  function storedTheme() {
    try {
      var value = localStorage.getItem(KEY);
      if (value === 'night' || value === 'light') return value;
    } catch (e) {}
    // Nothing stored: keep whatever the page already set (light by default).
    return root.dataset.theme === 'night' ? 'night' : 'light';
  }

  document.querySelectorAll('[data-night-toggle]').forEach(function (button) {
    button.addEventListener('click', function () {
      var next = root.dataset.theme === 'night' ? 'light' : 'night';
      try { localStorage.setItem(KEY, next); } catch (e) {}
      applyTheme(next);
    });
  });

  applyTheme(storedTheme());
})();
