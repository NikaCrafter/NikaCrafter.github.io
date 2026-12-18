// Nachhilfe Musterlern · Musterprojekt
(function () {
  var root = document.documentElement;
  var langBtn = document.querySelector('[data-lang-toggle]');
  var menuBtn = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.getElementById('mobile-nav');
  var form = document.getElementById('kontakt-form');
  var note = form ? form.querySelector('.form-note') : null;

  function setLang(lang) {
    root.lang = lang;
    root.setAttribute('data-lang', lang);
    if (langBtn) {
      langBtn.textContent = lang === 'de' ? 'EN' : 'DE';
      langBtn.setAttribute('aria-label', lang === 'de' ? 'Switch language / Sprache wechseln' : 'Sprache wechseln / Switch language');
    }
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (mobileNav) { mobileNav.hidden = true; }
    try { localStorage.setItem('starter-nachhilfe-lang', lang); } catch (e) {}
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(root.lang === 'de' ? 'en' : 'de');
    });
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      mobileNav.hidden = open;
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      }
    });
  }

  if (form && note) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      note.hidden = false;
      note.innerHTML = '<span lang="de">Dies ist ein Musterformular. Es wird nichts gesendet.</span>' +
        '<span lang="en">This is a sample form. Nothing is sent.</span>';
      setLang(root.lang);
    });
  }

  // Keep the chosen language when the page is reloaded
  try {
    var saved = localStorage.getItem('starter-nachhilfe-lang');
    if (saved === 'en' || saved === 'de') { setLang(saved); }
  } catch (e) {}
})();

// Night mode (dark theme). Light is the default; 'night' is stored when chosen.
(function () {
  var KEY = 'starter-nachhilfe-theme';
  var root = document.documentElement;
  var toggles = document.querySelectorAll('[data-night-toggle]');

  function isNight() { return root.dataset.theme === 'night'; }

  function syncButtons() {
    var on = isNight();
    for (var i = 0; i < toggles.length; i++) {
      toggles[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setNight(on) {
    if (on) { root.dataset.theme = 'night'; } else { delete root.dataset.theme; }
    syncButtons();
    try { localStorage.setItem(KEY, on ? 'night' : 'light'); } catch (e) {}
  }

  // Apply a saved choice; with no saved choice, keep whatever the page already set (light by default).
  try {
    var savedTheme = localStorage.getItem(KEY);
    if (savedTheme === 'night' || savedTheme === 'light') {
      if (savedTheme === 'night') { root.dataset.theme = 'night'; } else { delete root.dataset.theme; }
    }
  } catch (e) {}
  syncButtons();

  for (var j = 0; j < toggles.length; j++) {
    toggles[j].addEventListener('click', function () { setNight(!isNight()); });
  }
})();
