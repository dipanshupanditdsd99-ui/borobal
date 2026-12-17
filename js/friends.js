/* ==========================================================================
   BOROBAL — crew grid (homepage preview + friends page)
   Renders friend cards, handles search + random jumps.
   ========================================================================== */
(function () {
  'use strict';

  function friendList() {
    var data = window.BORBAL_DATA;
    return (data && data.friends) ? data.friends : [];
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '\u0026')
      .replace(/</g, '\u003c')
      .replace(/>/g, '\u003e')
      .replace(/"/g, '\u0022')
      .replace(/'/g, '\u0027');
  }

  function cardMarkup(f, index) {
    var initials = (f.initials || (f.name || '?').split(' ').map(function (p) { return p[0]; }).join('')).toUpperCase();
    var tags = (f.tags || []).slice(0, 3).map(function (t) {
      return '<span class="chip">' + escapeHtml(t) + '</span>';
    }).join('');

    var photo = f.photo
      ? '<img src="' + escapeHtml(f.photo) + '" alt="' + escapeHtml(f.name) + '" loading="lazy" onerror="this.remove()">'
      : '';

    return '' +
      '<a class="fcard" href="friend.html?id=' + encodeURIComponent(f.id) + '" ' +
      'style="animation-delay:' + (index * 0.075).toFixed(2) + 's;' +
      '--accent:' + escapeHtml(f.accent || '#22d3ee') + '">' +
        '<span class="fcard__shine" aria-hidden="true"></span>' +
        '<span class="fcard__top">' +
          '<span class="fcard__rings" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="fcard__photo" data-photo-id="' + escapeHtml(f.id) + '">' + escapeHtml(initials) + photo + '</span>' +
        '</span>' +
        '<span class="fcard__body">' +
          '<span class="fcard__name">' + escapeHtml(f.name) +
            (f.nickname ? '<span class="fcard__nick">"' + escapeHtml(f.nickname) + '"</span>' : '') +
          '</span>' +
          '<span class="fcard__role">' + escapeHtml(f.role || '') + '</span>' +
          '<span class="fcard__tag">' + escapeHtml(f.tagline || '') + '</span>' +
          '<span class="fcard__tags">' + tags + '</span>' +
          '<span class="fcard__cta">' +
            '<span>' + (f.facts && f.facts[1] ? 'Joined ' + escapeHtml(f.facts[1].v) : 'Crew member') + '</span>' +
            '<span class="fcard__go">Open profile <span>&#8594;</span></span>' +
          '</span>' +
        '</span>' +
      '</a>';
  }

  function renderAll() {
    var grids = document.querySelectorAll('[data-friends-grid]');
    var friends = friendList();

    Array.prototype.forEach.call(grids, function (grid) {
      var limit = parseInt(grid.getAttribute('data-limit'), 10);
      var shown = (limit > 0) ? friends.slice(0, limit) : friends;
      grid.innerHTML = shown.map(cardMarkup).join('');
    });

    return friends;
  }

  /* ------------------------------------------------------------------
     PHOTOS — fill avatars once the photo list arrives
     ------------------------------------------------------------------ */
  function applyPhotos() {
    if (!window.BORBAL_PHOTOS) return;

    window.BORBAL_PHOTOS.ready().then(function () {
      var slots = document.querySelectorAll('[data-photo-id]');

      Array.prototype.forEach.call(slots, function (el) {
        if (el.querySelector('img')) return;
        var friend = window.BORBAL_PHOTOS.friendById(el.getAttribute('data-photo-id'));
        var url = window.BORBAL_PHOTOS.avatarUrl(friend);
        if (!url) return;
        el.insertAdjacentHTML('beforeend',
          '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(friend.name || '') + '" loading="lazy">');
      });
    });
  }

  /* ------------------------------------------------------------------
     SEARCH
     ------------------------------------------------------------------ */
  function initSearch() {
    var input = document.getElementById('friend-search');
    var clear = document.querySelector('[data-search-clear]');
    var empty = document.getElementById('friends-empty');
    if (!input) return;

    var grid = document.getElementById('friends-grid');
    var friends = friendList();

    function apply() {
      var q = input.value.trim().toLowerCase();

      if (clear) clear.hidden = q.length === 0;

      var visible = 0;
      var cards = grid ? grid.querySelectorAll('.fcard') : [];

      Array.prototype.forEach.call(cards, function (card) {
        var haystack = (card.textContent || '').toLowerCase();
        var hit = !q || haystack.indexOf(q) !== -1;
        if (hit) {
          card.removeAttribute('data-hidden');
          visible++;
        } else {
          card.setAttribute('data-hidden', '1');
        }
      });

      if (empty) empty.hidden = visible !== 0;
    }

    input.addEventListener('input', apply);

    if (clear) {
      clear.addEventListener('click', function () {
        input.value = '';
        apply();
        input.focus();
      });
    }

    // Enter opens the first matching profile
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var first = grid ? grid.querySelector('.fcard:not([data-hidden])') : null;
      if (first) {
        e.preventDefault();
        window.BORBAL_UI.go(first.getAttribute('href'));
      }
    });

    apply();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderAll();
    initSearch();
    applyPhotos();
    window.BORBAL_UI.reveal();
  });
})();
