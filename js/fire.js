/* ==========================================================================
   BOROBAL — fire engine
   Canvas ember field + small helpers for the flame effects.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     EMBER FIELD
     Rising blue/cyan embers with a soft radial glow.
     ------------------------------------------------------------------ */
  function initEmbers(canvas) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var COLORS = ['#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#6366f1'];
    var embers = [];
    var w = 0, h = 0, dpr = 1, raf = null;

    function randomColor() {
      return COLORS[(Math.random() * COLORS.length) | 0];
    }

    function make(initial) {
      var depth = Math.random();
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 20 + Math.random() * 80,
        r: 0.5 + Math.random() * (1.2 + depth * 1.8),
        vy: -(0.16 + Math.random() * 0.55) * (0.55 + depth),
        vx: (Math.random() - 0.5) * 0.3,
        life: 0,
        max: 260 + Math.random() * 480,
        color: randomColor(),
        alpha: 0.22 + Math.random() * 0.55,
        wob: Math.random() * Math.PI * 2,
        wobSpeed: 0.008 + Math.random() * 0.022
      };
    }

    function seed() {
      var count = Math.round(Math.min(120, Math.max(34, (w * h) / 17000)));
      embers = [];
      for (var i = 0; i < count; i++) embers.push(make(true));
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (var i = 0; i < embers.length; i++) {
        var p = embers[i];
        p.life++;
        p.wob += p.wobSpeed;
        p.x += p.vx + Math.sin(p.wob) * 0.35;
        p.y += p.vy;

        if (p.y < -30 || p.life > p.max) {
          embers[i] = make(false);
          continue;
        }

        var t = p.life / p.max;
        var fade = Math.sin(Math.min(1, t) * Math.PI);
        var alpha = p.alpha * fade;
        if (alpha <= 0.01) continue;

        var glow = p.r * 8;
        var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glow);
        grad.addColorStop(0, p.color);
        grad.addColorStop(0.35, p.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.globalAlpha = alpha * 0.75;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glow, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = window.requestAnimationFrame(draw);
    }

    resize();

    if (reduceMotion) {
      // one static frame, no loop
      draw();
      window.cancelAnimationFrame(raf);
    } else {
      raf = window.requestAnimationFrame(draw);
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
      } else if (!reduceMotion) {
        raf = window.requestAnimationFrame(draw);
      }
    });
  }

  /* ------------------------------------------------------------------
     SPARK BURST — used when a profile opens
     ------------------------------------------------------------------ */
  function burst(x, y, amount) {
    if (reduceMotion) return;
    var count = amount || 26;
    var colors = ['#dbeafe', '#93c5fd', '#60a5fa', '#3b82f6'];
    var duration = 900;
    var start = performance.now();

    var layer = document.createElement('div');
    layer.className = 'spark-layer';
    document.body.appendChild(layer);

    for (var i = 0; i < count; i++) {
      var s = document.createElement('i');
      var angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      var dist = 70 + Math.random() * 150;
      s.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--ty', Math.sin(angle) * dist + 'px');
      s.style.setProperty('--d', (Math.random() * 0.25) + 's');
      s.style.background = colors[(Math.random() * colors.length) | 0];
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      layer.appendChild(s);
    }

    window.setTimeout(function () { layer.remove(); }, duration + 500);
  }

  /* ------------------------------------------------------------------
     EXPOSE
     ------------------------------------------------------------------ */
  window.BORBAL_FIRE = {
    initEmbers: initEmbers,
    burst: burst,
    reduceMotion: reduceMotion
  };

  document.addEventListener('DOMContentLoaded', function () {
    initEmbers(document.getElementById('embers'));
  });
})();
