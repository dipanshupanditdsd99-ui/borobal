/* ==========================================================================
   BOROBAL — friend profile page
   Renders the profile, fires the entrance animations, wires prev/next.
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

  function initialsOf(f) {
    if (f.initials) return f.initials;
    return (f.name || '?').split(' ').map(function (p) { return p[0]; }).join('').toUpperCase();
  }

  function letters(name) {
    return String(name || '').split('').map(function (ch, i) {
      if (ch === ' ') return ' ';
      return '<span class="ltr" style="animation-delay:' + (0.25 + i * 0.045).toFixed(3) + 's">' +
        escapeHtml(ch) + '</span>';
    }).join('');
  }

  function photoMarkup(f, cls) {
    var init = escapeHtml(initialsOf(f));
    var img = f.photo
      ? '<img src="' + escapeHtml(f.photo) + '" alt="' + escapeHtml(f.name) + '" onerror="this.remove()">'
      : '';
    return '<div class="' + cls + '" data-photo-id="' + escapeHtml(f.id) + '">' + init + img + '</div>';
  }

  function factsMarkup(facts) {
    return (facts || []).map(function (row) {
      return '<li><b>' + escapeHtml(row.k) + '</b><span>' + escapeHtml(row.v) + '</span></li>';
    }).join('');
  }

  function statsMarkup(stats) {
    return (stats || []).map(function (s, i) {
      return '<div class="pstat" style="animation:cardIn .6s var(--ease-out) ' + (0.4 + i * 0.08).toFixed(2) + 's backwards">' +
        '<b>' + escapeHtml(String(s.n)) + (s.suffix || '') + '</b>' +
        '<span>' + escapeHtml(s.label) + '</span>' +
      '</div>';
    }).join('');
  }

  function timelineMarkup(timeline) {
    return (timeline || []).map(function (t, i) {
      return '<li style="animation-delay:' + (0.15 + i * 0.09).toFixed(2) + 's">' +
        '<time>' + escapeHtml(t.date) + '</time>' +
        '<p>' + escapeHtml(t.text) + '</p>' +
      '</li>';
    }).join('');
  }

  function galleryMarkup(f) {
    var items = f.gallery || [];
    var explicit = f.galleryPhotos || [];
    return items.map(function (item, i) {
      var label = typeof item === 'string' ? item : item.label;
      var photo = explicit[i] || null;
      var img = photo
        ? '<img src="' + escapeHtml(photo) + '" alt="' + escapeHtml(label) + '" onerror="this.remove()">'
        : '';
      return '<figure class="' + (img ? '' : 'is-empty') + '" ' +
        'data-gallery-id="' + escapeHtml(f.id) + '" ' +
        'data-gallery-index="' + i + '" ' +
        'data-gallery-label="' + escapeHtml(label) + '">' +
        img + '<figcaption>' + escapeHtml(label) + '</figcaption></figure>';
    }).join('');
  }

  function tagsMarkup(tags) {
    return (tags || []).map(function (t, i) {
      return '<span class="chip" style="animation-delay:' + (0.3 + i * 0.07).toFixed(2) + 's">' + escapeHtml(t) + '</span>';
    }).join('');
  }

  /* ------------------------------------------------------------------
     PHOTOS — fill avatars + gallery tiles from assets/photos/
     ------------------------------------------------------------------ */
  function applyPhotos(root) {
    if (!window.BORBAL_PHOTOS) return;

    window.BORBAL_PHOTOS.ready().then(function () {
      var scope = root || document;

      var slots = scope.querySelectorAll('[data-photo-id]');
      Array.prototype.forEach.call(slots, function (el) {
        if (el.querySelector('img')) return;
        var friend = window.BORBAL_PHOTOS.friendById(el.getAttribute('data-photo-id'));
        var url = window.BORBAL_PHOTOS.avatarUrl(friend);
        if (!url) return;
        el.insertAdjacentHTML('beforeend',
          '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(friend.name || '') + '">');
      });

      var figures = scope.querySelectorAll('[data-gallery-id]');
      Array.prototype.forEach.call(figures, function (el) {
        if (el.querySelector('img')) return;
        var friend = window.BORBAL_PHOTOS.friendById(el.getAttribute('data-gallery-id'));
        var index = parseInt(el.getAttribute('data-gallery-index'), 10);
        var urls = window.BORBAL_PHOTOS.galleryUrls(friend);
        var url = urls[index];
        if (!url) return;
        el.insertAdjacentHTML('afterbegin',
          '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(el.getAttribute('data-gallery-label') || '') + '">');
        el.classList.remove('is-empty');
      });
    });
  }

  /* ------------------------------------------------------------------
     RENDER
     ------------------------------------------------------------------ */
  function render(friend, index, list) {
    var root = document.getElementById('profile-root');
    if (!root) return;

    var loader = document.getElementById('profile-loader');
    if (loader) loader.remove();

    var prev = list[(index - 1 + list.length) % list.length];
    var next = list[(index + 1) % list.length];

    var accent = friend.accent || '#22d3ee';
    var accent2 = friend.accent2 || '#3b82f6';

    root.innerHTML = '' +
      '<a class="pback" href="friends.html">&#8592; Back to the crew</a>' +

      '<article class="pcard" style="--accent:' + accent + ';--accent2:' + accent2 + '">' +
        '<div class="pavatar">' +
          '<span class="pavatar__ring" aria-hidden="true"></span>' +
          '<span class="pavatar__ring2" aria-hidden="true"></span>' +
          '<span class="pavatar__fire" aria-hidden="true"></span>' +
          photoMarkup(friend, 'pavatar__photo') +
        '</div>' +

        '<div class="pinfo">' +
          '<h1 class="pname">' + letters(friend.name) + '</h1>' +
          (friend.nickname ? '<span class="pnick">"' + escapeHtml(friend.nickname) + '"</span>' : '') +
          '<p class="prole">' + escapeHtml(friend.role || '') + '</p>' +
          '<p class="ptag">' + escapeHtml(friend.tagline || '') + '</p>' +
          '<p class="pbio">' + escapeHtml(friend.bio || '') + '</p>' +
          '<div class="ptags">' + tagsMarkup(friend.tags) + '</div>' +
          '<div class="pstats">' + statsMarkup(friend.stats) + '</div>' +
        '</div>' +
      '</article>' +

      '<div class="pgrid">' +
        '<section class="pblock reveal">' +
          '<h3>Quick facts</h3>' +
          '<ul class="facts">' + factsMarkup(friend.facts) + '</ul>' +
        '</section>' +
        '<section class="pblock reveal" data-delay="1">' +
          '<h3>Timeline</h3>' +
          '<ul class="timeline">' + timelineMarkup(friend.timeline) + '</ul>' +
        '</section>' +
      '</div>' +

      '<section class="pblock reveal" style="margin-top:24px">' +
        '<h3>Gallery</h3>' +
        '<div class="pgallery">' + galleryMarkup(friend) + '</div>' +
      '</section>' +

      '<nav class="pnav reveal" aria-label="Other crew members">' +
        '<a class="pnav__side" href="friend.html?id=' + encodeURIComponent(prev.id) + '">' +
          photoMarkup(prev, 'pnav__avatar') +
          '<span><span class="pnav__label">Previous</span><br><span class="pnav__name">' + escapeHtml(prev.name) + '</span></span>' +
        '</a>' +
        '<span class="pnav__mid">Crew member <b>' + (index + 1) + '</b> of <b>' + list.length + '</b></span>' +
        '<a class="pnav__side" href="friend.html?id=' + encodeURIComponent(next.id) + '">' +
          '<span style="text-align:right"><span class="pnav__label">Next</span><br><span class="pnav__name">' + escapeHtml(next.name) + '</span></span>' +
          photoMarkup(next, 'pnav__avatar') +
        '</a>' +
      '</nav>' +

      '<div class="pactions">' +
        '<button class="btn btn--primary" type="button" data-random><span class="btn__dice">&#127922;</span> Open someone random</button>' +
        '<a class="btn btn--ghost" href="friends.html">See the whole crew</a>' +
      '</div>';

    document.title = friend.name + ' — BOROBAL';

    // reveal + counters for the freshly injected markup
    window.BORBAL_UI.reveal(root);
    window.BORBAL_UI.count(root);
    applyPhotos(root);

    // bind the random button inside the profile
    var rand = root.querySelector('[data-random]');
    if (rand) rand.addEventListener('click', window.BORBAL_UI.randomFriend);

    // firework burst from the avatar
    var avatar = root.querySelector('.pavatar__photo');
    if (avatar && window.BORBAL_FIRE) {
      window.setTimeout(function () {
        var r = avatar.getBoundingClientRect();
        window.BORBAL_FIRE.burst(r.left + r.width / 2, r.top + r.height / 2, 34);
      }, 420);
    }

    // subtle parallax on the profile card
    var pcard = root.querySelector('.pcard');
    if (pcard && !window.BORBAL_FIRE.reduceMotion) {
      pcard.addEventListener('mousemove', function (e) {
        var r = pcard.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        pcard.style.transform =
          'perspective(1400px) rotateY(' + (px * 4).toFixed(2) + 'deg) rotateX(' + (-py * 3).toFixed(2) + 'deg)';
      });
      pcard.addEventListener('mouseleave', function () { pcard.style.transform = ''; });
    }

    // keyboard: ← / → walk through the crew
    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        window.BORBAL_UI.go('friend.html?id=' + encodeURIComponent(prev.id));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        window.BORBAL_UI.go('friend.html?id=' + encodeURIComponent(next.id));
      }
    });
  }

  /* ------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    var list = friendList();
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');

    var index = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { index = i; break; }
    }

    if (index === -1) {
      window.location.replace('friends.html');
      return;
    }

    render(list[index], index, list);
  });
})();
