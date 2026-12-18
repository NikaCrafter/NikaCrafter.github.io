/* Portfolio category filter.
   Shows only the cards whose data-category matches the tapped button.
   script.js builds the carousel controls once from the full card list, so
   while a filter is on, the carousel class "is-filtered" switches the
   carousel to a plain list (see css/portfolio.css). "Alle" restores it. */
(function () {
  var section = document.getElementById('portfolio');
  if (!section) return;

  var carousel = section.querySelector('.carousel[data-carousel]');
  var buttons = Array.prototype.slice.call(section.querySelectorAll('[data-filter]'));
  var cards = carousel
    ? Array.prototype.slice.call(carousel.querySelectorAll('.card[data-category]'))
    : [];
  if (!carousel || !buttons.length || !cards.length) return;

  function applyFilter(value) {
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === value ? 'true' : 'false');
    });
    cards.forEach(function (card) {
      var match;
      if (value === 'all') {
        match = true;
      } else if (value.indexOf('tier-') === 0) {
        match = card.getAttribute('data-tier') === value.slice(5);
      } else {
        match = card.getAttribute('data-category') === value;
      }
      card.hidden = !match;
    });
    carousel.classList.toggle('is-filtered', value !== 'all');
    carousel.scrollLeft = 0;
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      applyFilter(b.getAttribute('data-filter'));
    });
  });
})();
