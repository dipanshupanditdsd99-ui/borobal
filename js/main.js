/* ==========================================================================
   BOROBAL — shared UI behaviour
   Nav, scroll reveal, counters, mouse tilt, page transitions, random friend.
   ========================================================================== */
(function () {
  'use strict';

  var UI = {};

  /* ------------------------------------------------------------------
     SCROLL REVEAL
     ------------------------------------------------------------------ */
  var revealObserver = null;

  UI.reveal = function (root) {
    var scope = root || document;
    var items = scope.querySelectorAll('.reveal:not(.is-in)');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    }

    Array.prototype.forEach.call(items, function (el) { revealObserver.observe(el); });
  };

  /* ------------------------------------------------------------------
     COUNTERS
     ------------------------------------------------------------------ */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1500;
    var start = null;

    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      // a target of 0 with an affix (e.g. "∞" for cancelled plans) shows
      // the affix alone instead of "∞0"
      var hasAffix = !!(prefix || suffix);
      var value = (target === 0 && hasAffix)
        ? ''
        : Math.round(target * ease(p)).toLocaleString();
      el.textContent = prefix + value + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  UI.count = function (root) {
    var scope = root || document;
    var nums = scope.querySelectorAll('[data-count]:not([data-counted])');
    if (!nums.length) return;

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nums, function (el) { el.setAttribute('data-counted', '1'); animateCount(el); });
      return;
    }

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-counted', '1');
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    Array.prototype.forEach.call(nums, function (el) { obs.observe(el); });
  };

  /* ------------------------------------------------------------------
     MOUSE TILT (3D parallax on the hero title)
     ------------------------------------------------------------------ */
  UI.tilt = function () {
    var targets = document.querySelectorAll('[data-tilt]');
    Array.prototype.forEach.call(targets, function (el) {
      var host = el.closest('.hero') || el.parentElement;

      host.addEventListener('mousemove', function (e) {
        var r = host.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (px * 16).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-py * 10).toFixed(2) + 'deg');
        el.style.setProperty('--ty', (py * -10).toFixed(1) + 'px');
      });

      host.addEventListener('mouseleave', function () {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ty', '0px');
      });
    });
  };

  /* ------------------------------------------------------------------
     RANDOM FRIEND
     ------------------------------------------------------------------ */
  UI.randomFriend = function () {
    var data = window.BORBAL_DATA;
    if (!data || !data.friends || !data.friends.length) return;
    var list = data.friends;
    var pick = list[Math.floor(Math.random() * list.length)];
    UI.go('friend.html?id=' + encodeURIComponent(pick.id));
  };

  /* ------------------------------------------------------------------
     PAGE TRANSITION CURTAIN
     ------------------------------------------------------------------ */
  UI.go = function (url) {
    var curtain = document.getElementById('curtain');
    if (!curtain) { window.location.href = url; return; }
    try { sessionStorage.setItem('borbal:transition', '1'); } catch (e) {}
    curtain.classList.add('is-in');
    window.setTimeout(function () { window.location.href = url; }, 420);
  };

  function bindTransitions() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) === '#' || href.indexOf('http') === 0 || link.target === '_blank') return;
      if (href.indexOf('.html') === -1) return;
      e.preventDefault();
      UI.go(href);
    });
  }

  function playExitCurtain() {
    var curtain = document.getElementById('curtain');
    if (!curtain) return;
    var flag = null;
    try { flag = sessionStorage.getItem('borbal:transition'); } catch (e) {}
    if (flag) {
      curtain.classList.add('is-in');
      window.setTimeout(function () { curtain.classList.remove('is-in'); }, 120);
      try { sessionStorage.removeItem('borbal:transition'); } catch (e) {}
    }
  }

  /* ------------------------------------------------------------------
     NAV
     ------------------------------------------------------------------ */
  function initNav() {
    var nav = document.getElementById('nav');
    var toggle = document.querySelector('[data-menu-toggle]');
    var links = document.querySelector('.nav__links');

    if (nav) {
      var onScroll = function () {
        nav.classList.toggle('is-stuck', window.scrollY > 24);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    if (toggle && links) {
      toggle.addEventListener('click', function () {
        var open = links.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      links.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          links.classList.remove('is-open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ------------------------------------------------------------------
     CARD SHINE (mouse-following glow)
     ------------------------------------------------------------------ */
  function initShine() {
    document.addEventListener('mousemove', function (e) {
      var card = e.target.closest ? e.target.closest('.fcard') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  }

  /* ------------------------------------------------------------------
     INIT
     ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initNav();
    initShine();
    bindTransitions();
    playExitCurtain();
    UI.tilt();
    UI.reveal();
    UI.count();

    var randomButtons = document.querySelectorAll('[data-random]');
    Array.prototype.forEach.call(randomButtons, function (btn) {
      btn.addEventListener('click', UI.randomFriend);
    });
  });

  window.BORBAL_UI = UI;
})();
