// Fahrradwerkstatt Musterrad · Musterprojekt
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
    try { localStorage.setItem('musterrad-lang', lang); } catch (e) {}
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
    var saved = localStorage.getItem('musterrad-lang');
    if (saved === 'en' || saved === 'de') { setLang(saved); }
  } catch (e) {}
})();
