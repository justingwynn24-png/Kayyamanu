/* Kayyamanu cinema module — the opening shot.
   Presentation only: no scientific content or evidence label is touched here.
   Progressive enhancement: everything stays visible if JS fails (the .cinema class gates the hidden reveal state).
   Honors prefers-reduced-motion: static key art, no animation loop, no drone auto-start. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('cinema');
  if (!reduce) document.documentElement.classList.add('cinema-anim');

  /* ---------- Scroll reveals (site-wide, content untouched) ---------- */
  var revealSel = 'main .section, main .section-sm, main .page-head, .chapter-card, .info-card, .wide-call, .cosmic-banner, .diagram-figure, .cinema-interlude';
  var revealEls = [].slice.call(document.querySelectorAll(revealSel));
  if (!reduce && 'IntersectionObserver' in window) {
    revealEls.forEach(function (el) { el.setAttribute('data-reveal', ''); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Letterbox bars retract on first scroll ---------- */
  var bars = [].slice.call(document.querySelectorAll('.cinema-bar'));
  if (bars.length) {
    var retract = function () {
      var y = window.scrollY || window.pageYOffset;
      bars.forEach(function (b) { b.classList.toggle('retracted', y > 48); });
    };
    window.addEventListener('scroll', retract, { passive: true });
    retract();
  }

  /* ---------- The living opening: starfield + golden nested helix ---------- */
  var canvas = document.getElementById('cinema-canvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, stars = [], dust = [], running = false, raf = 0, last = 0, t = 0;

    function size() {
      var r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      seed();
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function seed() {
      stars = []; dust = [];
      var n = Math.round(W * H / 6500);
      for (var i = 0; i < n; i++) {
        var z = rnd(0.25, 1);
        stars.push({ x: Math.random() * W, y: Math.random() * H, z: z, r: rnd(0.4, 1.5) * z, p: Math.random() * 6.28, s: rnd(0.4, 1.4) });
      }
      for (var j = 0; j < 34; j++) dust.push({ x: Math.random() * W, y: Math.random() * H, z: rnd(0.3, 1), r: rnd(0.6, 2.2), v: rnd(2, 9) });
    }

    /* A golden coil flowing across the right of the frame: the nested-motion idea —
       a current of orbiting beads winding forward as the whole system drifts. */
    function helix(time) {
      var cx0 = W * 0.52, cx1 = W * 1.02;
      var cy0 = H * 0.30, cy1 = H * 0.78;
      var turns = 5.5, R = Math.min(W, H) * 0.16;
      var spin = time * 0.18;
      var steps = 240;
      // soft wide glow pass, then bright core pass
      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (var i = 0; i <= steps; i++) {
          var u = i / steps;
          var bx = cx0 + (cx1 - cx0) * u;
          var by = cy0 + (cy1 - cy0) * u;
          var th = u * turns * 6.283 + spin;
          var depth = 0.55 + 0.45 * Math.sin(th);           // faux perspective
          var ox = Math.cos(th) * R * (0.5 + 0.5 * u);
          var oy = Math.sin(th) * R * 0.42 * (0.5 + 0.5 * u);
          var x = bx + ox, y = by + oy;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        if (pass === 0) { ctx.strokeStyle = 'rgba(226,185,112,0.10)'; ctx.lineWidth = 9; }
        else { ctx.strokeStyle = 'rgba(233,205,150,0.5)'; ctx.lineWidth = 1.4; }
        ctx.stroke();
      }
      // planet beads riding the coil
      for (var b = 0; b < 7; b++) {
        var ub = (b + 0.5) / 7;
        var thb = ub * turns * 6.283 + spin;
        var bx2 = cx0 + (cx1 - cx0) * ub, by2 = cy0 + (cy1 - cy0) * ub;
        var x2 = bx2 + Math.cos(thb) * R * (0.5 + 0.5 * ub);
        var y2 = by2 + Math.sin(thb) * R * 0.42 * (0.5 + 0.5 * ub);
        var rr = 1.6 + 2.6 * (0.5 + 0.5 * Math.sin(thb));
        var g = ctx.createRadialGradient(x2, y2, 0, x2, y2, rr * 6);
        g.addColorStop(0, 'rgba(247,228,180,0.9)');
        g.addColorStop(0.25, 'rgba(226,185,112,0.35)');
        g.addColorStop(1, 'rgba(226,185,112,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x2, y2, rr * 6, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(250,240,214,0.95)'; ctx.beginPath(); ctx.arc(x2, y2, rr, 0, 6.283); ctx.fill();
      }
      // the warm beacon at the heart of the coil
      var hx = cx0 + (cx1 - cx0) * 0.16, hy = cy0 + (cy1 - cy0) * 0.16;
      var hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, R * 1.6);
      hg.addColorStop(0, 'rgba(255,236,190,0.55)');
      hg.addColorStop(0.2, 'rgba(226,185,112,0.18)');
      hg.addColorStop(1, 'rgba(226,185,112,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, R * 1.6, 0, 6.283); ctx.fill();
    }

    function frame(now) {
      if (!running) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now; t += dt;
      ctx.clearRect(0, 0, W, H);
      // starfield with parallax drift + twinkle
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x -= dt * 3 * s.z;
        if (s.x < -2) { s.x = W + 2; s.y = Math.random() * H; }
        var a = 0.35 + 0.5 * s.z * (0.6 + 0.4 * Math.sin(t * s.s + s.p));
        ctx.fillStyle = 'rgba(220,232,245,' + a.toFixed(3) + ')';
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      helix(t);
      // drifting dust
      for (var d = 0; d < dust.length; d++) {
        var m = dust[d];
        m.x -= dt * m.v * m.z; m.y += dt * 1.5 * m.z;
        if (m.x < -3) { m.x = W + 3; m.y = Math.random() * H; }
        if (m.y > H + 3) m.y = -3;
        ctx.fillStyle = 'rgba(226,185,112,' + (0.05 + 0.08 * m.z).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
      }
      raf = window.requestAnimationFrame(frame);
    }
    function start() { if (running || reduce) return; running = true; last = 0; raf = window.requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) window.cancelAnimationFrame(raf); raf = 0; }

    size();
    if (reduce) { t = 8; ctx.clearRect(0, 0, W, H); for (var q = 0; q < stars.length; q++) { var st = stars[q]; ctx.fillStyle = 'rgba(220,232,245,' + (0.3 + 0.4 * st.z) + ')'; ctx.fillRect(st.x, st.y, st.r, st.r); } helix(t); }
    else {
      start();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0.02 }).observe(canvas);
      }
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
      var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (reduce) { t = 8; helix(t); } }, 180); });
    }
  }

  /* ---------- Optional ambient drone (default OFF, WebAudio, no files) ---------- */
  var soundBtn = document.getElementById('cinema-sound');
  if (soundBtn && (window.AudioContext || window.webkitAudioContext)) {
    var ac = null, master = null, nodes = [], on = false;
    function build() {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.Q.value = 0.6; lp.connect(master);
      [55, 55.4, 82.5, 110.3].forEach(function (f, i) {
        var o = ac.createOscillator(); o.type = i < 2 ? 'sine' : 'triangle'; o.frequency.value = f;
        var g = ac.createGain(); g.gain.value = i < 2 ? 0.5 : 0.16;
        o.connect(g); g.connect(lp); o.start(); nodes.push(o);
      });
      var lfo = ac.createOscillator(); lfo.frequency.value = 0.06;
      var lg = ac.createGain(); lg.gain.value = 90; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); nodes.push(lfo);
    }
    soundBtn.addEventListener('click', function () {
      if (!ac) build();
      if (ac.state === 'suspended') ac.resume();
      on = !on;
      var now = ac.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(on ? 0.12 : 0, now + (on ? 2.5 : 1.2));
      soundBtn.setAttribute('aria-pressed', String(on));
      soundBtn.classList.toggle('on', on);
      soundBtn.querySelector('.cinema-sound-label').textContent = on ? 'Sound on' : 'Sound off';
    });
  }
})();