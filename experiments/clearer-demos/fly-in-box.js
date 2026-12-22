/* Fly in the box: one motion, four observer frames. Review draft.
   Model: the one-dimensional classical model of gear-theory.html. v_fly/shore = v_fly/box + v_car/train + v_train/ship + v_ship/shore.
   Illustration only: the sideways wobble, the 10 s replay loop, and the lane lengths. */
(function (root) {
  'use strict';
  var T = 10;            // replay loop, model seconds
  var K = 1;             // drawing units per (km/h * s), one common scale for every frame
  var WOB = 16, WCYC = 3; // illustrative sideways wobble: amplitude (units) and cycles per loop
  var HUD = 100;          // px: top band for the banner and the 'what the fly does here' card; the scene is drawn below it
  var BOX_CY = 195;      // box centre height in drawing units
  var EXAMPLE = [3, 30, 80, 40];
  var FRAMES = [
    { id: 'box', name: 'the box (fixed to the car)', dash: [], width: 3, color: '#e2b970', label: 'box' },
    { id: 'train', name: 'the train', dash: [10, 6], width: 3, color: '#8eb5cf', label: 'train' },
    { id: 'ship', name: 'the ship', dash: [2, 5], width: 3, color: '#c3a6e8', label: 'ship' },
    { id: 'shore', name: 'the shore', dash: [11, 4, 2, 4], width: 3, color: '#9ad3a6', label: 'shore' }
  ];
  // Per observer level: visible width and height (drawing units), camera centre height, and the most the height may be stretched.
  var FIT = [{ w: 300, h: 300, cy: 125, an: 1 }, { w: 1350, h: 340, cy: 125, an: 2 }, { w: 2950, h: 380, cy: 130, an: 3 }, { w: 3500, h: 420, cy: 120, an: 3.5 }];
  var LINKS = ['v_fly/box', 'v_car/train', 'v_train/ship', 'v_ship/shore'];

  function cumulative(v) { return [v[0], v[0] + v[1], v[0] + v[1] + v[2], v[0] + v[1] + v[2] + v[3]]; }
  function fmt(n) { return (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(Math.round(n)); }
  // Velocities of each body relative to the shore (km/h).
  function shoreVel(v) { return { fly: v[0] + v[1] + v[2] + v[3], box: v[1] + v[2] + v[3], train: v[2] + v[3], ship: v[3], shore: 0 }; }
  function relVel(v, F) {
    var u = shoreVel(v), uf = [u.box, u.train, u.ship, u.shore][F];
    return { fly: u.fly - uf, box: u.box - uf, train: u.train - uf, ship: u.ship - uf, shore: u.shore - uf };
  }
  // Shore-frame x of each body centre, s seconds after the loop midpoint (all lanes are centred at s = 0).
  function bodyX(v, s) {
    var u = shoreVel(v);
    return { fly: u.fly * K * s, box: u.box * K * s, train: u.train * K * s, ship: u.ship * K * s, shore: 0 };
  }
  // Fly position in the coordinates of frame F, tau seconds into the loop.
  function flyLocal(v, F, tau) {
    return { x: cumulative(v)[F] * K * (tau - T / 2), y: BOX_CY + WOB * Math.sin(2 * Math.PI * WCYC * tau / T) };
  }
  function selfTest() {
    var r = [], v = EXAMPLE.slice();
    function ok(name, pass, detail) { r.push({ name: name, pass: !!pass, detail: detail || '' }); }
    var c = cumulative(v);
    ok('example totals match gear-theory.html (3, 33, 113, 153)', c.join(',') === '3,33,113,153', c.join(','));
    var good = true, worst = 0;
    [[3, 30, 80, 40], [-7, 12, -40, 25], [0, 0, 0, 0], [10, -100, 150, -60]].forEach(function (vv) {
      for (var F = 0; F < 4; F++) {
        var rv = relVel(vv, F), cum = cumulative(vv)[F];
        worst = Math.max(worst, Math.abs(rv.fly - cum));
        if (Math.abs(rv.fly - cum) > 1e-9) good = false;
        // Galilean consistency: fly-minus-frame position in the shore frame equals the local coordinate.
        [0.3, 4.2, 9.9].forEach(function (tau) {
          var s = tau - T / 2, bx = bodyX(vv, s), fb = [bx.box, bx.train, bx.ship, bx.shore][F];
          var d = Math.abs((bx.fly - fb) - flyLocal(vv, F, tau).x);
          if (d > 1e-9) good = false;
        });
      }
    });
    ok('fly velocity in frame F equals the running sum of links (4 sets x 4 frames), and positions agree', good, 'max error ' + worst);
    ok('stopping locally is not stopping globally: v_fly/box = 0 leaves ' + cumulative([0, 30, 80, 40])[3] + ' km/h relative to shore', cumulative([0, 30, 80, 40])[0] === 0 && cumulative([0, 30, 80, 40])[3] === 150);
    var dy = Math.abs(flyLocal(v, 0, 2.5).y - flyLocal(v, 3, 2.5).y);
    ok('the sideways wobble is identical in every frame (only the along-axis stretch changes)', dy < 1e-12);
    return r;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { cumulative: cumulative, relVel: relVel, flyLocal: flyLocal, bodyX: bodyX, shoreVel: shoreVel, selfTest: selfTest, T: T }; }
  if (typeof document === 'undefined') { return; }

  function init() {
    var cv = document.getElementById('fly-canvas');
    if (!cv) { return; }
    var ctx = cv.getContext('2d');
    var lad = document.getElementById('ladder-canvas'), lctx = lad.getContext('2d');
    var pth = document.getElementById('paths-canvas'), pctx = pth.getContext('2d');
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = { v: EXAMPLE.slice(), obs: 0, playing: !reduce, speed: 1, tau: reduce ? 3.0 : 0, zoom: null, camBlend: 1, prevObs: 0 };
    var sliders = [].slice.call(document.querySelectorAll('[data-fv]'));
    var obsBtns = [].slice.call(document.querySelectorAll('.cd-obs'));
    var playBtn = document.getElementById('fly-play'), scrub = document.getElementById('fly-scrub'), scrubOut = document.getElementById('fly-scrub-out');
    var explain = document.getElementById('fly-explain'), localMsg = document.getElementById('fly-local'), stepLbl = document.getElementById('fly-step');
    var sizes = new Map();

    function fit(c) {
      var dpr = Math.min(root.devicePixelRatio || 1, 2), w = Math.max(c.clientWidth, 10), h = Math.max(c.clientHeight, 10);
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      sizes.set(c, { w: w, h: h });
      return sizes.get(c);
    }
    var NARROW = [1, 0.9, 0.78, 0.72];   // phones: show a little less of the lanes at the sides so the scene is drawn larger
    function targetZoom(sz) { var f = FIT[st.obs], zx = sz.w / (f.w * (sz.w < 520 ? NARROW[st.obs] : 1)), zy = (sz.h - HUD) / f.h, z = Math.min(zx, zy); return { x: z, y: Math.min(zy, z * f.an * (sz.w < 520 ? 1.25 : 1)), cy: f.cy }; }

    function textWidth(c, t) { return c.measureText(t).width; }
    // Label inside a body, only when the body is tall enough on screen to hold it.
    function bodyLabel(text, xl, xr, ytop, ybot, sz, color, dy) {
      if (ybot - ytop < 15 || xr < 0 || xl > sz.w) { return; }
      ctx.font = '600 11px system-ui,sans-serif'; ctx.fillStyle = color;
      var tw = textWidth(ctx, text), x = Math.max(xl + 6, 6), ly = Math.max(ytop + (dy || 12), HUD + 12);
      if (ly > ybot - 3) { return; }
      if (xr - xl < tw + 10 && !(xl < 0 && xr > sz.w)) { return; }
      x = Math.min(x, Math.max(xr - tw - 6, 6));
      ctx.fillText(text, x, ly);
    }
    function ticks(x0, x1, spacing, camX, z, X, ya, yb, col, w) {
      var first = Math.floor(x0 / spacing) * spacing; ctx.strokeStyle = col; ctx.lineWidth = w || 1.5; ctx.beginPath();
      for (var tx = first; tx <= x1; tx += spacing) { if (spacing * z < 5) { break; } ctx.moveTo(X(tx), ya); ctx.lineTo(X(tx), yb); }
      ctx.stroke();
    }

    function draw() {
      var sz = fit(cv), w = sz.w, h = sz.h, v = st.v, F = st.obs, tau = st.tau, s = tau - T / 2;
      var bx = bodyX(v, s), frameX = [bx.box, bx.train, bx.ship, bx.shore];
      var camX = frameX[F] * st.camBlend + frameX[st.prevObs] * (1 - st.camBlend);
      var z = st.zoom.x, zy = st.zoom.y, camCy = st.zoom.cy;
      function X(x) { return w / 2 + (x - camX) * z; }
      function Y(y) { return HUD + (h - HUD) / 2 - (y - camCy) * zy; }
      ctx.clearRect(0, 0, w, h);
      var g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0e1a26'); g.addColorStop(1, '#0a1119'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      var x0 = camX - w / 2 / z, x1 = camX + w / 2 / z;
      ctx.save(); ctx.beginPath(); ctx.rect(0, HUD, w, h - HUD); ctx.clip();   // the scene never draws over the top band
      // Shore (fixed ground): ticks every 100 units, moving at the shore's velocity as seen from the observer.
      var gy = Y(0);
      ctx.fillStyle = '#16303a'; ctx.fillRect(0, gy, w, Math.max(h - gy, 0));
      ctx.strokeStyle = '#2d5a66'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      ticks(x0, x1, 100, camX, z, X, gy, gy + 12 * zy + 4, '#6fb0bd', 2);
      bodyLabel('SHORE (fixed ground)', 0, w, gy + 12 * zy + 8, gy + 12 * zy + 30, sz, '#9fc4cc');   // below the ground ticks, not on them
      // Ship hull (cutaway) with deck marks that move with the ship.
      var sL = X(bx.ship - 1400), sR = X(bx.ship + 1400), sT = Y(270), sB = Y(0);
      ctx.fillStyle = '#1a2a38'; ctx.strokeStyle = '#7d93a5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sL, sT); ctx.lineTo(sR, sT); ctx.lineTo(sR - 90 * z, sB); ctx.lineTo(sL + 90 * z, sB); ctx.closePath(); ctx.fill(); ctx.stroke();
      ticks(x0, x1, 100, camX, z, function (x) { return X(bx.ship + x); }, Y(14), Y(4), '#b7a0dd', 2);
      bodyLabel('SHIP (cutaway hull)', sL, sR, sT, sB, sz, '#c3a6e8');
      // Train with sleepers that move with the train.
      var tL = X(bx.train - 600), tR = X(bx.train + 600), tT = Y(110), tB = Y(30);
      ctx.fillStyle = '#243c52'; ctx.strokeStyle = '#8eb5cf'; ctx.lineWidth = 2; ctx.fillRect(tL, tT, tR - tL, tB - tT); ctx.strokeRect(tL, tT, tR - tL, tB - tT);
      ticks(x0, x1, 100, camX, z, function (x) { return X(bx.train + x); }, tB - 2, tB - 11, '#8eb5cf', 2);
      bodyLabel('TRAIN (track fixed to the ship)', tL, tR, tT, tB, sz, '#8eb5cf', 22 + 8 * Math.min(z, zy));   // below the car wheels
      // Car.
      var cL = X(bx.box - 75), cR = X(bx.box + 75), cT = Y(160), cB = Y(110);
      ctx.fillStyle = '#4b3a22'; ctx.strokeStyle = '#e2b970'; ctx.lineWidth = 2; ctx.fillRect(cL, cT, cR - cL, cB - cT); ctx.strokeRect(cL, cT, cR - cL, cB - cT);
      ctx.fillStyle = '#0a1119'; [bx.box - 40, bx.box + 40].forEach(function (wx) { ctx.beginPath(); ctx.arc(X(wx), cB, Math.max(3, 8 * Math.min(z, zy)), 0, 6.2832); ctx.fill(); ctx.stroke(); });
      bodyLabel('CAR', cL, cR, cT, cB, sz, '#e2b970');
      // Box.
      var bL = X(bx.box - 60), bR = X(bx.box + 60), bT = Y(230), bB = Y(160);
      ctx.fillStyle = 'rgba(142,181,207,.10)'; ctx.strokeStyle = '#e9e7e0'; ctx.lineWidth = 2; ctx.fillRect(bL, bT, bR - bL, bB - bT); ctx.strokeRect(bL, bT, bR - bL, bB - bT);
      bodyLabel('BOX', bL, bR, bT, bB, sz, '#e9e7e0');
      if (bB - bT < 15 && bR > 0 && bL < w) { ctx.font = '600 11px system-ui,sans-serif'; ctx.fillStyle = '#e9e7e0'; ctx.fillText('BOX + CAR', Math.min(Math.max(bL, 4), w - 70), bT - 5); }
      // Fly path in the observer's frame, attached to that frame's body.
      var anchor = frameX[F], fr = FRAMES[F], N = 200, i, p;
      ctx.lineWidth = fr.width; ctx.strokeStyle = fr.color; ctx.setLineDash(fr.dash.slice());
      ctx.globalAlpha = 0.35; ctx.beginPath();
      for (i = 0; i <= N; i++) { p = flyLocal(v, F, T * i / N); if (i === 0) { ctx.moveTo(X(anchor + p.x), Y(p.y)); } else { ctx.lineTo(X(anchor + p.x), Y(p.y)); } }
      ctx.stroke(); ctx.globalAlpha = 1; ctx.beginPath();
      var n2 = Math.max(2, Math.round(N * tau / T));
      for (i = 0; i <= n2; i++) { p = flyLocal(v, F, tau * i / n2); if (i === 0) { ctx.moveTo(X(anchor + p.x), Y(p.y)); } else { ctx.lineTo(X(anchor + p.x), Y(p.y)); } }
      ctx.stroke(); ctx.setLineDash([]);
      // Fly marker (fixed screen size) and its label.
      var fp = flyLocal(v, F, tau), fx = X(anchor + fp.x), fy = Y(fp.y), rv = relVel(v, F);
      var mk = Math.max(0.5, Math.min(1, 120 * z * 0.3 / 8));   // shrink the marker when the box itself is only a few pixels wide
      ctx.save(); ctx.translate(fx, fy); ctx.scale(mk, mk);
      ctx.fillStyle = '#0a1119'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 2.6, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-7, -8); ctx.moveTo(2, -2); ctx.lineTo(7, -8); ctx.stroke(); ctx.restore();
      ctx.restore();
      // Top band: what the fly does in this frame. The label is never drawn over the nested bodies; a small fixed close-up
      // (box on car, fly inside the box, box frame) shows which dot is the fly.
      ctx.fillStyle = '#0c151e'; ctx.fillRect(0, 42, w, HUD - 42); ctx.strokeStyle = '#31404c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, HUD - 0.5); ctx.lineTo(w, HUD - 0.5); ctx.stroke();
      var mu = 0.42, mcx = 46, mby = 94, mfy = flyLocal(v, 0, tau);
      ctx.fillStyle = '#4b3a22'; ctx.strokeStyle = '#e2b970'; ctx.lineWidth = 1.5; ctx.fillRect(mcx - 75 * mu, mby - 50 * mu, 150 * mu, 50 * mu); ctx.strokeRect(mcx - 75 * mu, mby - 50 * mu, 150 * mu, 50 * mu);
      ctx.fillStyle = '#0a1119'; [-40, 40].forEach(function (wx) { ctx.beginPath(); ctx.arc(mcx + wx * mu, mby, 3, 0, 6.2832); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = 'rgba(142,181,207,.10)'; ctx.strokeStyle = '#e9e7e0'; ctx.fillRect(mcx - 60 * mu, mby - 120 * mu, 120 * mu, 70 * mu); ctx.strokeRect(mcx - 60 * mu, mby - 120 * mu, 120 * mu, 70 * mu);
      var mfx = mcx + Math.max(-50, Math.min(50, mfy.x)) * mu, mfy2 = mby - (mfy.y - 110) * mu;
      ctx.fillStyle = '#0a1119'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mfx, mfy2, 5, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(mfx, mfy2, 2.8, 1.6, 0, 0, 6.2832); ctx.fill();
      var ft = 'FLY ' + fmt(rv.fly) + ' km/h', tx0 = 96;
      ctx.font = '700 17px system-ui,sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(ft, tx0, 66);
      ctx.font = '12px system-ui,sans-serif'; ctx.fillStyle = '#c9d1d8';
      var sub = 'seen from the ' + FRAMES[F].label + ' frame (at rest)'; if (textWidth(ctx, sub) > w - tx0 - 8) { sub = FRAMES[F].label + ' frame'; }
      ctx.fillText(sub, tx0, 85);
      // Banner and replay progress.
      ctx.font = '600 13px system-ui,sans-serif'; ctx.fillStyle = '#e2b970';
      var ban = 'Observer: ' + FRAMES[F].name + ' \u2014 at rest in this view';
      if (textWidth(ctx, ban) > w - 20) { ban = 'Observer: ' + FRAMES[F].label + ' frame (at rest)'; }
      ctx.fillText(ban, 10, 20);
      ctx.font = '12px system-ui,sans-serif'; ctx.fillStyle = '#a3acb6';
      var lbl = 'Loop ' + tau.toFixed(1) + '/' + T + ' s'; ctx.fillText(lbl, w - textWidth(ctx, lbl) - 10, 43);
      ctx.fillStyle = '#31404c'; ctx.fillRect(10, 27, w - 20, 3); ctx.fillStyle = '#e2b970'; ctx.fillRect(10, 27, (w - 20) * tau / T, 3);
      drawLadder(); drawPaths();
    }

    function drawLadder() {
      var sz = fit(lad), w = sz.w, h = sz.h, v = st.v, F = st.obs, c = lctx;
      c.clearRect(0, 0, w, h); c.fillStyle = '#0c151e'; c.fillRect(0, 0, w, h);
      var cum = cumulative(v);
      // Arrow i goes from running total (i-1) to running total i.
      var tot = [0, cum[0], cum[1], cum[2], cum[3]];
      var mn = Math.min.apply(null, tot.concat([0])), mx = Math.max.apply(null, tot.concat([1])), span = (mx - mn) || 1;
      var padL = 16, padR = 16, row = (h - 44) / 4;
      function px(val) { return padL + (val - mn) / span * (w - padL - padR); }
      c.strokeStyle = '#31404c'; c.lineWidth = 1; c.beginPath(); c.moveTo(px(0), 8); c.lineTo(px(0), h - 30); c.stroke();
      c.font = '11px system-ui,sans-serif';
      for (var i = 0; i < 4; i++) {
        var y = 16 + row * i + row / 2, a = px(tot[i]), b = px(tot[i + 1]), active = i <= F;
        c.strokeStyle = active ? '#e2b970' : '#6f7d89'; c.fillStyle = c.strokeStyle; c.lineWidth = 3;
        c.setLineDash(i === 0 ? [] : i === 1 ? [9, 5] : i === 2 ? [2, 5] : [11, 4, 2, 4]);
        c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); c.setLineDash([]);
        var dir = b >= a ? 1 : -1; if (Math.abs(b - a) > 1) { c.beginPath(); c.moveTo(b, y); c.lineTo(b - dir * 8, y - 5); c.lineTo(b - dir * 8, y + 5); c.closePath(); c.fill(); }
        c.fillStyle = active ? '#e9e7e0' : '#8c97a1';
        var t = LINKS[i] + ' ' + fmt(v[i]); var tw = c.measureText(t).width, mid = (a + b) / 2;
        c.fillText(t, Math.min(Math.max(mid - tw / 2, 4), w - tw - 4), y - 8);
        c.strokeStyle = '#31404c'; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(b, y); c.lineTo(b, y + row * 0.45); c.stroke(); c.setLineDash([]);
      }
      var fx = px(tot[F + 1]); c.strokeStyle = '#e2b970'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, 10); c.lineTo(fx, h - 28); c.stroke();
      c.fillStyle = '#e2b970'; c.font = '600 12px system-ui,sans-serif';
      var s1 = 'running total = ' + fmt(cum[F]) + ' km/h (' + FRAMES[F].label + ' frame)', tw2 = c.measureText(s1).width;
      c.fillText(s1, Math.min(Math.max(fx - tw2 / 2, 4), w - tw2 - 4), h - 10);
      document.getElementById('ladder-desc').textContent = 'Velocity ladder. The four link velocities ' + LINKS.map(function (l, i) { return l + ' ' + fmt(v[i]); }).join(', ') + ' km/h are laid head to tail. Running totals: ' + cum.map(fmt).join(', ') + ' km/h. Highlighted total, ' + FRAMES[F].label + ' frame: ' + fmt(cum[F]) + ' km/h.';
    }

    function drawPaths() {
      var sz = fit(pth), w = sz.w, h = sz.h, v = st.v, c = pctx, cum = cumulative(v), tau = st.tau;
      c.clearRect(0, 0, w, h); c.fillStyle = '#0c151e'; c.fillRect(0, 0, w, h);
      var maxSpan = 0; cum.forEach(function (V) { maxSpan = Math.max(maxSpan, Math.abs(V) * K * T); });
      var Wp = w - 24, sc = maxSpan > 1 ? Wp / (maxSpan * 1.04) : 1, row = h / 4, amp = Math.min(row * 0.22, 16);
      for (var F = 0; F < 4; F++) {
        var cy = row * F + row * 0.64, fr = FRAMES[F], active = F === st.obs, N = 240, i, p;
        c.font = (active ? '600 ' : '') + '11px system-ui,sans-serif'; c.fillStyle = active ? '#e2b970' : '#a3acb6';
        c.fillText(fr.label + ' frame: path length ' + Math.round(Math.abs(cum[F]) * K * T) + ' (v ' + fmt(cum[F]) + ' km/h)', 8, row * F + 13);
        c.strokeStyle = fr.color; c.lineWidth = active ? 3 : 2; c.setLineDash(fr.dash); c.globalAlpha = active ? 1 : 0.7; c.beginPath();
        for (i = 0; i <= N; i++) { p = flyLocal(v, F, T * i / N); var x = w / 2 + p.x * sc, y = cy - (p.y - BOX_CY) * (amp / WOB); if (i === 0) { c.moveTo(x, y); } else { c.lineTo(x, y); } }
        c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        var q = flyLocal(v, F, tau); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2 + q.x * sc, cy - (q.y - BOX_CY) * (amp / WOB), 4, 0, 6.2832); c.fill();
      }
      document.getElementById('paths-desc').textContent = 'Four rows, one per observer frame, drawn on one common scale. Along-axis path length over the loop: ' + cum.map(function (V, i) { return FRAMES[i].label + ' ' + Math.round(Math.abs(V) * K * T); }).join(', ') + ' units. The sideways wobble has the same three cycles in every row; it is stretched along the axis in proportion to the frame\'s velocity.';
    }

    function setExplain() {
      var v = st.v, F = st.obs, cum = cumulative(v), parts = [], i;
      for (i = 0; i <= F; i++) { parts.push(LINKS[i]); }
      var nums = []; for (i = 0; i <= F; i++) { nums.push('(' + fmt(v[i]) + ')'); }
      var who = [
        'You are riding in the box. The box is fixed to the car, so box and car are at rest here, and the fly crosses the box at ' + fmt(v[0]) + ' km/h. The train, the ship and the shore stream past behind you.',
        'You are on the train. The car moves at ' + fmt(v[1]) + ' km/h relative to you, carrying the box. The fly adds its own motion to the car\'s.',
        'You are on the ship. The train moves at ' + fmt(v[2]) + ' km/h relative to you. The fly now carries the car\'s and the train\'s motion as well as its own.',
        'You are on the shore. The ship moves at ' + fmt(v[3]) + ' km/h relative to you. The fly takes part in all four motions at once. The shore itself takes part in Earth\'s motions, which this model does not include.'
      ][F];
      explain.textContent = who + ' Fly velocity in this frame: ' + parts.join(' + ') + ' = ' + nums.join(' + ') + ' = ' + fmt(cum[F]) + ' km/h along the shared axis.';
      for (i = 0; i < 4; i++) {
        document.getElementById('fly-t' + i).textContent = fmt(cum[i]);
        document.querySelector('[data-card="' + i + '"]').classList.toggle('cd-active', i === F);
        document.getElementById('fly-o' + i).textContent = fmt(v[i]) + ' km/h';
      }
      var rv = relVel(v, F), names = [['Fly', 'fly'], ['Box (on the car)', 'box'], ['Car', 'box'], ['Train', 'train'], ['Ship', 'ship'], ['Shore (ground)', 'shore']], selfName = ['Box (on the car)', 'Train', 'Ship', 'Shore (ground)'][F];
      var vl = document.getElementById('fly-vlist'); vl.textContent = '';
      names.forEach(function (n) { if (n[0] === 'Car') { return; } var li = document.createElement('li'); var self = n[0] === selfName; li.textContent = (n[0] === 'Box (on the car)' ? 'Box and car' : n[0]) + ': ' + (self ? 'at rest (the observer)' : fmt(rv[n[1]]) + ' km/h'); if (self) { li.className = 'cd-obs-self'; } vl.appendChild(li); });
      stepLbl.textContent = 'Level ' + (F + 1) + ' of 4';
      document.getElementById('fly-in').disabled = F === 0; document.getElementById('fly-out').disabled = F === 3;
      localMsg.textContent = v[0] === 0 ? 'The fly is at rest relative to the box (box frame: 0 km/h). Relative to the shore it is still moving at ' + fmt(cum[3]) + ' km/h. Stopping locally is not stopping globally.' : '';
    }

    function setObs(F) {
      if (F === st.obs) { return; }
      st.prevObs = st.obs; st.obs = F; st.camBlend = reduce ? 1 : 0;
      obsBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.obs) === F)); });
      setExplain(); if (reduce) { st.zoom = targetZoom(sizes.get(cv) || fit(cv)); } draw();
    }
    function setPlaying(p) { st.playing = p; playBtn.setAttribute('aria-pressed', String(p)); playBtn.textContent = p ? 'Pause' : 'Play'; }
    function setTau(t) { st.tau = ((t % T) + T) % T; scrub.value = st.tau.toFixed(1); scrubOut.textContent = st.tau.toFixed(1) + ' s'; }

    obsBtns.forEach(function (b) { b.addEventListener('click', function () { setObs(Number(b.dataset.obs)); }); });
    document.getElementById('fly-in').addEventListener('click', function () { setObs(Math.max(0, st.obs - 1)); });
    document.getElementById('fly-out').addEventListener('click', function () { setObs(Math.min(3, st.obs + 1)); });
    playBtn.addEventListener('click', function () { setPlaying(!st.playing); if (!st.playing) { draw(); } });
    document.getElementById('fly-restart').addEventListener('click', function () { setTau(0); draw(); });
    document.getElementById('fly-speed').addEventListener('change', function (e) { st.speed = Number(e.target.value); });
    scrub.addEventListener('input', function () { setTau(Number(scrub.value)); if (st.playing) { setPlaying(false); } draw(); });
    sliders.forEach(function (sl) { sl.addEventListener('input', function () { st.v[Number(sl.dataset.fv)] = Number(sl.value); setExplain(); draw(); }); });
    document.getElementById('fly-example').addEventListener('click', function () { sliders.forEach(function (sl, i) { sl.value = EXAMPLE[i]; st.v[i] = EXAMPLE[i]; }); setExplain(); draw(); });
    document.getElementById('fly-stop-local').addEventListener('click', function () { sliders[0].value = 0; st.v[0] = 0; setExplain(); draw(); });
    root.addEventListener('resize', function () { st.zoom = targetZoom(fit(cv)); draw(); });
    if (root.ResizeObserver) { new root.ResizeObserver(function () { st.zoom = targetZoom(fit(cv)); draw(); }).observe(cv); }

    var last = null;
    function frame(ts) {
      if (last === null) { last = ts; }
      var dt = Math.min((ts - last) / 1000, 0.1); last = ts;
      if (st.playing) { setTau(st.tau + dt * st.speed); }
      var tz = targetZoom(sizes.get(cv) || fit(cv)), k = 1 - Math.exp(-dt * 7);
      if (reduce || !st.zoom) { st.zoom = tz; } else { st.zoom = { x: st.zoom.x + (tz.x - st.zoom.x) * k, y: st.zoom.y + (tz.y - st.zoom.y) * k, cy: st.zoom.cy + (tz.cy - st.zoom.cy) * k }; }
      if (st.camBlend < 1) { st.camBlend = Math.min(1, st.camBlend + dt / 0.7); }
      var moving = Math.abs(tz.x - st.zoom.x) > 1e-4 || Math.abs(tz.y - st.zoom.y) > 1e-4 || Math.abs(tz.cy - st.zoom.cy) > 0.01;
      if (st.playing || st.camBlend < 1 || moving) { draw(); }
      root.requestAnimationFrame(frame);
    }
    setPlaying(st.playing); setTau(st.tau); setExplain(); st.zoom = targetZoom(fit(cv)); draw();
    root.requestAnimationFrame(frame);
    root.__flyDemo = { state: st, draw: draw, setObs: setObs, setTau: setTau,
      // Deterministic step used only by make-videos.mjs (same maths as the animation loop, without requestAnimationFrame).
      advance: function (dt) {
        if (st.playing) { setTau(st.tau + dt * st.speed); }
        var tz = targetZoom(fit(cv)), k = 1 - Math.exp(-dt * 7);
        if (!st.zoom) { st.zoom = tz; } else { st.zoom = { x: st.zoom.x + (tz.x - st.zoom.x) * k, y: st.zoom.y + (tz.y - st.zoom.y) * k, cy: st.zoom.cy + (tz.cy - st.zoom.cy) * k }; }
        if (st.camBlend < 1) { st.camBlend = Math.min(1, st.camBlend + dt / 0.7); }
        draw();
      } };
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})(typeof window !== 'undefined' ? window : globalThis);
