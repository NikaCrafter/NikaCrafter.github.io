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
})();
