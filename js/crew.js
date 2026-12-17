/* ==========================================================================
   BOROBAL — the crew photo page
   Turns the group shot into a set of clickable faces.
   ========================================================================== */
(function () {
  'use strict';

  function photoData() {
    var data = window.BORBAL_DATA;
    return (data && data.crewPhoto) ? data.crewPhoto : { people: [] };
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '\u0026')
      .replace(/</g, '\u003c')
      .replace(/>/g, '\u003e')
      .replace(/"/g, '\u0022')
      .replace(/'/g, '\u0027');
  }

  function spotMarkup(p) {
    var linked = !!p.id;
    var tag = linked ? 'button' : 'span';
    var attrs = linked
      ? ' type="button" data-open="' + escapeHtml(p.id) + '" aria-label="Open profile of ' + escapeHtml(p.name) + '"'
      : ' aria-label="' + escapeHtml(p.name) + ' — no profile yet"';

    return '<' + tag + ' class="crew-hot' + (linked ? '' : ' is-pending') + '" ' +
      'style="--x:' + Number(p.x) + '%;--y:' + Number(p.y) + '%;--r:' + Number(p.r) + '%" ' +
      'data-slot="' + Number(p.slot) + '"' + attrs + '>' +
        '<span class="crew-hot__ring" aria-hidden="true"></span>' +
        '<span class="crew-hot__dot" aria-hidden="true">' + Number(p.slot) + '</span>' +
        '<span class="crew-hot__label" aria-hidden="true">' + escapeHtml(p.name) + '</span>' +
      '</' + tag + '>';
  }

  function renderSpots() {
    var wrap = document.getElementById('crew-spots');
    var photo = photoData();
    if (!wrap) return;

    var people = photo.people || [];
    wrap.innerHTML = people.map(spotMarkup).join('');

    var img = document.getElementById('crew-img');
    if (img && photo.image) img.src = photo.image;

    var linked = people.filter(function (p) { return p.id; }).length;
    var hint = document.getElementById('crew-hint');
    if (hint) {
      hint.textContent = linked === people.length
        ? 'Tap a face to open their profile'
        : linked + ' of ' + people.length + ' faces have profiles — the rest are waiting on a name.';
    }
  }

  function openProfile(id) {
    if (!id) return;
    if (window.BORBAL_UI) window.BORBAL_UI.go('friend.html?id=' + encodeURIComponent(id));
    else window.location.href = 'friend.html?id=' + encodeURIComponent(id);
  }

  /* pointer spotlight + subtle parallax on the photo */
  function wireFrame() {
    var frame = document.getElementById('crew-frame');
    var spot = document.getElementById('crew-spot');
    var img = document.getElementById('crew-img');
    if (!frame) return;

    frame.addEventListener('mousemove', function (e) {
      var r = frame.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;

      if (spot) {
        spot.style.setProperty('--mx', (px * 100) + '%');
        spot.style.setProperty('--my', (py * 100) + '%');
      }
      if (img && !(window.BORBAL_FIRE && window.BORBAL_FIRE.reduceMotion)) {
        img.style.setProperty('--px', ((px - 0.5) * 12).toFixed(2) + 'px');
        img.style.setProperty('--py', ((py - 0.5) * 12).toFixed(2) + 'px');
      }
    });

    frame.addEventListener('mouseleave', function () {
      if (img) {
        img.style.setProperty('--px', '0px');
        img.style.setProperty('--py', '0px');
      }
    });

    /* hovering a face zooms the photo toward that face */
    frame.addEventListener('mouseover', function (e) {
      var hot = e.target.closest ? e.target.closest('.crew-hot') : null;
      if (!hot || !img) return;
      img.style.setProperty('--origin-x', hot.style.getPropertyValue('--x'));
      img.style.setProperty('--origin-y', hot.style.getPropertyValue('--y'));
      img.classList.add('is-zoom');
    });

    frame.addEventListener('mouseout', function (e) {
      var hot = e.target.closest ? e.target.closest('.crew-hot') : null;
      if (!hot || !img) return;
      img.classList.remove('is-zoom');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderSpots();
    wireFrame();

    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-open]') : null;
      if (!btn) return;
      e.preventDefault();
      openProfile(btn.getAttribute('data-open'));
    });

    window.BORBAL_UI.reveal();
  });
})();
