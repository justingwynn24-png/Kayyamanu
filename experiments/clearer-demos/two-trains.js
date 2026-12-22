/* Two trains and the observers. Review draft.
   Source: Justin Gwynn's description (relayed 2026-12-22): two trains travelling parallel; the people on them see a man outside;
   then another man sees them; each view is relative to the observer. Speeds, directions, and what each person sees are DRAFT
   choices he can correct. Model: one-dimensional Galilean relative velocity v_X/O = v_X/ground - v_O/ground. Not Einstein's
   lightning-strike example, and not relativistic. */
(function (root) {
  'use strict';
  var T = 10, K = 1;
  var TRK = 68, BANK = 118, MAN_Y = 142;   // drawing units: track centre lines, edge of the track bed, and the two men's rows
  var DEFAULTS = { t1: 60, t2: 80, b: -15 };          // km/h relative to the ground: DRAFT choices
  var OBS = [
    { id: 'p1', name: 'a passenger on Train 1', short: 'Passenger on Train 1', key: 't1' },
    { id: 'p2', name: 'a passenger on Train 2', short: 'Passenger on Train 2', key: 't2' },
    { id: 'a', name: 'Man A (outside, standing on the ground)', short: 'Man A', key: 'a' },
    { id: 'b', name: 'Man B (another man, outside)', short: 'Man B', key: 'b' }
  ];
  var OBJ = [{ key: 't1', label: 'Train 1' }, { key: 't2', label: 'Train 2' }, { key: 'a', label: 'Man A' }, { key: 'b', label: 'Man B' }];
  function fmt(n) { return (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(Math.round(n)); }
  function ground(p) { return { t1: p.t1, t2: p.t2, a: 0, b: p.b }; }            // km/h relative to the ground
  function rel(p, obsIndex) {                                                      // velocity of each object as seen by the observer
    var g = ground(p), o = g[OBS[obsIndex].key], out = {}; OBJ.forEach(function (x) { out[x.key] = g[x.key] - o; }); return out;
  }
  function matrix(p) { return OBS.map(function (_, i) { return rel(p, i); }); }
  function selfTest() {
    var r = [], p = { t1: 60, t2: 80, b: -15 };
    function ok(n, v, d) { r.push({ name: n, pass: !!v, detail: d || '' }); }
    var m = matrix(p);
    ok('draft defaults: from Train 1 the other train is +20, Man A is -60, Man B is -75 km/h', m[0].t2 === 20 && m[0].a === -60 && m[0].b === -75, JSON.stringify(m[0]));
    ok('draft defaults: from Man A the trains are +60 and +80 km/h and Man B is -15 km/h', m[2].t1 === 60 && m[2].t2 === 80 && m[2].b === -15, JSON.stringify(m[2]));
    var good = true;
    [{ t1: 60, t2: 80, b: -15 }, { t1: 50, t2: -70, b: 20 }, { t1: 0, t2: 0, b: 0 }, { t1: -150, t2: 150, b: 60 }].forEach(function (pp) {
      var mm = matrix(pp), keys = ['t1', 't2', 'a', 'b'];
      for (var i = 0; i < 4; i++) { for (var j = 0; j < 4; j++) {
        if (Math.abs(mm[i][keys[j]] + mm[j][keys[i]]) > 1e-9) { good = false; }             // v_X/O = -v_O/X
        for (var k = 0; k < 4; k++) { if (Math.abs(mm[i][keys[j]] - (mm[i][keys[k]] + mm[k][keys[j]])) > 1e-9) { good = false; } }  // v_X/O = v_Y/O + v_X/Y
      } }
    });
    ok('relative velocities are antisymmetric and compose (v_X/O = v_Y/O + v_X/Y), 4 sets', good);
    return r;
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { rel: rel, matrix: matrix, selfTest: selfTest, DEFAULTS: DEFAULTS }; }
  if (typeof document === 'undefined') { return; }

  function init() {
    var cv = document.getElementById('train-canvas');
    if (!cv) { return; }
    var ctx = cv.getContext('2d');
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = { p: { t1: DEFAULTS.t1, t2: DEFAULTS.t2, b: DEFAULTS.b }, obs: 0, prevObs: 0, camBlend: 1, playing: !reduce, speed: 1, tau: reduce ? 3 : 0 };
    var $ = function (id) { return document.getElementById(id); };
    var obsBtns = [].slice.call(document.querySelectorAll('.cd-tobs')), playBtn = $('train-play'), scrub = $('train-scrub'), scrubOut = $('train-scrub-out');
    var sz = { w: 10, h: 10 };
    function fit() {
      var dpr = Math.min(root.devicePixelRatio || 1, 2), w = Math.max(cv.clientWidth, 10), h = Math.max(cv.clientHeight, 10);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); sz = { w: w, h: h }; return sz;
    }
    // Vertical room: the banner takes the top 44 px, Man B's two label lines sit above his head, Man A's two label lines sit below his feet.
    function fitView() { var z = Math.min(sz.w / (sz.w < 520 ? 950 : 1500), (sz.h - 166) / 284); var vy = Math.min((sz.h - 166) / (2 * MAN_Y), z * 1.7); return { x: z, y: vy, yc: (100 + sz.h - 66) / 2 }; }
    function man(x, y, col, label, sub, below, id) {
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - 14, 6, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.moveTo(x - 7, y - 2); ctx.lineTo(x + 7, y - 2); ctx.moveTo(x, y + 8); ctx.lineTo(x - 5, y + 18); ctx.moveTo(x, y + 8); ctx.lineTo(x + 5, y + 18); ctx.stroke();
      ctx.font = '600 12px system-ui,sans-serif'; ctx.fillStyle = col; var t = label, tw = ctx.measureText(t).width;
      var ty = below ? y + 34 : Math.max(y - 46, 54), lx = Math.min(Math.max(x - tw / 2, 4), sz.w - tw - 4); ctx.fillText(t, lx, ty);
      boxes.push({ id: id + '-figure', kind: 'shape', x: x - 9, y: y - 21, w: 18, h: 41 }); boxes.push({ id: id + '-name', kind: 'label', x: lx, y: ty - 11, w: tw, h: 14 });
      ctx.font = '12px system-ui,sans-serif'; ctx.fillStyle = '#d4dae0'; var tw2 = ctx.measureText(sub).width; var sx = Math.min(Math.max(x - tw2 / 2, 4), sz.w - tw2 - 4); ctx.fillText(sub, sx, ty + 15); boxes.push({ id: id + '-speed', kind: 'label', x: sx, y: ty + 4, w: tw2, h: 14 });
    }
    function arrow(x, y, len, col) {
      if (Math.abs(len) < 2) { return; }
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
      var d = len > 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x + len, y); ctx.lineTo(x + len - d * 9, y - 5); ctx.lineTo(x + len - d * 9, y + 5); ctx.closePath(); ctx.fill();
    }
    var boxes = [];
    function draw() {
      boxes = []; fit(); var w = sz.w, h = sz.h, v = ground(st.p), s = st.tau - T / 2, O = OBS[st.obs], rv = rel(st.p, st.obs), view = fitView();
      function posOf(k) { return v[k] * K * s; }
      var camX = posOf(O.key) * st.camBlend + posOf(OBS[st.prevObs].key) * (1 - st.camBlend);
      function X(x) { return w / 2 + (x - camX) * view.x; }
      function Y(y) { return view.yc - y * view.y; }
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#12261f'; ctx.fillRect(0, 0, w, h);
      // ground: banks and ties fixed to the ground
      ctx.fillStyle = '#16303a'; ctx.fillRect(0, Y(BANK), w, Y(-BANK) - Y(BANK));
      var x0 = camX - w / 2 / view.x, x1 = camX + w / 2 / view.x;
      [[TRK, '#5a6b78'], [-TRK, '#5a6b78']].forEach(function (tr) {
        ctx.strokeStyle = '#3d5160'; ctx.lineWidth = 3; var first = Math.floor(x0 / 50) * 50; ctx.beginPath();
        for (var tx = first; tx <= x1; tx += 50) { if (50 * view.x < 4) { break; } ctx.moveTo(X(tx), Y(tr[0] + 20)); ctx.lineTo(X(tx), Y(tr[0] - 20)); } ctx.stroke();
        ctx.strokeStyle = '#8a9aa6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, Y(tr[0] + 14)); ctx.lineTo(w, Y(tr[0] + 14)); ctx.moveTo(0, Y(tr[0] - 14)); ctx.lineTo(w, Y(tr[0] - 14)); ctx.stroke();
      });
      ctx.fillStyle = '#1d3b2c'; ctx.fillRect(0, 0, w, Y(BANK)); ctx.fillRect(0, Y(-BANK), w, h - Y(-BANK));
      ctx.strokeStyle = '#2f5a45'; ctx.lineWidth = 2; ctx.beginPath(); for (var gx = Math.floor(x0 / 100) * 100; gx <= x1; gx += 100) { ctx.moveTo(X(gx), Y(BANK)); ctx.lineTo(X(gx), Y(BANK) - 8); ctx.moveTo(X(gx), Y(-BANK)); ctx.lineTo(X(gx), Y(-BANK) + 8); } ctx.stroke();
      // trains (windows move with the train)
      var trains = [{ k: 't1', y: -TRK, col: '#e2b970', name: 'TRAIN 1' }, { k: 't2', y: TRK, col: '#8eb5cf', name: 'TRAIN 2' }];
      trains.forEach(function (t) {
        var cx = posOf(t.k), L = X(cx - 300), R = X(cx + 300), T0 = Y(t.y + 24), B0 = Y(t.y - 24);
        ctx.fillStyle = '#243c52'; ctx.strokeStyle = t.col; ctx.lineWidth = 2.5; ctx.fillRect(L, T0, R - L, B0 - T0); ctx.strokeRect(L, T0, R - L, B0 - T0);
        ctx.fillStyle = 'rgba(233,231,224,.45)'; for (var wx = -270; wx <= 250; wx += 60) { ctx.fillRect(X(cx + wx), Y(t.y + 14), 30 * view.x, Y(t.y - 14) - Y(t.y + 14)); }
        var isObs = O.key === t.k, txt = t.name + (isObs ? ' \u00b7 you are on it (at rest)' : ' \u00b7 ' + fmt(rv[t.k]) + ' km/h');
        ctx.font = '600 12px system-ui,sans-serif'; ctx.fillStyle = t.col; var tw = ctx.measureText(txt).width, lx = Math.min(Math.max(L + 6, 6), Math.max(R - tw - 6, 6), w - tw - 6), ly = t.y > 0 ? B0 + 17 : T0 - 8;
        // Both train labels sit in the gap between the two tracks, so neither can run into the men outside.
        ctx.fillText(txt, lx, ly); boxes.push({ id: t.k + '-label', kind: 'label', x: lx, y: ly - 11, w: tw, h: 14 }); boxes.push({ id: t.k + '-body', kind: 'shape', x: L, y: Math.min(T0, B0), w: R - L, h: Math.abs(B0 - T0) });
        arrow(X(cx), Y(t.y), rv[t.k] * 0.8, '#fff');
        // passenger marker at the middle of the train
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(cx), Y(t.y) , 6, 0, 6.2832); ctx.fill(); ctx.strokeStyle = '#0a1119'; ctx.lineWidth = 2; ctx.stroke();
        if (isObs) { ctx.strokeStyle = '#e2b970'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(cx), Y(t.y), 11, 0, 6.2832); ctx.stroke(); }
      });
      // men outside
      var mA = { x: posOf('a'), y: -MAN_Y }, mB = { x: posOf('b'), y: MAN_Y };
      var aSub = O.key === 'a' ? 'you (at rest)' : fmt(rv.a) + ' km/h', bSub = O.key === 'b' ? 'you (at rest)' : fmt(rv.b) + ' km/h';
      man(X(mA.x), Y(mA.y), '#9ad3a6', 'MAN A (on the ground)', aSub, true, 'man-a');
      man(X(mB.x), Y(mB.y), '#c3a6e8', 'MAN B (another man)', bSub, false, 'man-b');
      arrow(X(mA.x) + (rv.a >= 0 ? 16 : -16), Y(mA.y) - 4, rv.a * 0.8, '#fff'); arrow(X(mB.x) + (rv.b >= 0 ? 16 : -16), Y(mB.y) - 4, rv.b * 0.8, '#fff');
      ctx.font = '600 13px system-ui,sans-serif'; ctx.fillStyle = '#e2b970';
      var ban = 'Observer: ' + O.name + ' \u2014 at rest in this view'; if (ctx.measureText(ban).width > w - 20) { ban = 'Observer: ' + O.short + ' (at rest)'; }
      ctx.fillText(ban, 10, 20);
      ctx.font = '12px system-ui,sans-serif'; ctx.fillStyle = '#a3acb6'; var lbl = 'Loop ' + st.tau.toFixed(1) + '/' + T + ' s'; ctx.fillText(lbl, w - ctx.measureText(lbl).width - 10, 38);
      ctx.fillStyle = '#31404c'; ctx.fillRect(10, 28, w - 20, 3); ctx.fillStyle = '#e2b970'; ctx.fillRect(10, 28, (w - 20) * st.tau / T, 3);
    }
    function summary() {
      var rv = rel(st.p, st.obs), O = OBS[st.obs], parts = [];
      OBJ.forEach(function (o) { if (o.key !== O.key) { parts.push(o.label + ' ' + fmt(rv[o.key]) + ' km/h'); } });
      $('train-explain').textContent = 'You are ' + O.name + '. In your view you are at rest. Relative to you: ' + parts.join('; ') + '. Positive means the same direction as Train 1 and Train 2 are heading in the draft setup; negative means the opposite way.';
      var M = matrix(st.p); var body = $('train-table-body'); body.textContent = '';
      OBS.forEach(function (o, i) {
        var tr = document.createElement('tr'); if (i === st.obs) { tr.className = 'cd-active-row'; }
        var th = document.createElement('th'); th.scope = 'row'; th.textContent = o.short; tr.appendChild(th);
        OBJ.forEach(function (x) { var td = document.createElement('td'); td.textContent = x.key === o.key ? 'at rest (you)' : fmt(M[i][x.key]); tr.appendChild(td); });
        body.appendChild(tr);
      });
      [['t1', 'v1'], ['t2', 'v2'], ['b', 'vb']].forEach(function (k) { $('train-o-' + k[1]).textContent = fmt(st.p[k[0]]) + ' km/h'; });
      $('train-desc').textContent = 'Top-down view of two parallel tracks with Train 1 and Train 2, Man A standing on the ground beside Train 1\u2019s track and Man B on the far side. The camera is attached to the chosen observer, who is at rest in the view. ' + $('train-explain').textContent;
    }
    function setObs(i) { if (i === st.obs) { return; } st.prevObs = st.obs; st.obs = i; st.camBlend = reduce ? 1 : 0; obsBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.tobs) === i)); }); summary(); draw(); }
    function setPlaying(p) { st.playing = p; playBtn.setAttribute('aria-pressed', String(p)); playBtn.textContent = p ? 'Pause' : 'Play'; }
    function setTau(t) { st.tau = ((t % T) + T) % T; scrub.value = st.tau.toFixed(1); scrubOut.textContent = st.tau.toFixed(1) + ' s'; }
    obsBtns.forEach(function (b) { b.addEventListener('click', function () { setObs(Number(b.dataset.tobs)); }); });
    playBtn.addEventListener('click', function () { setPlaying(!st.playing); });
    $('train-restart').addEventListener('click', function () { setTau(0); draw(); });
    $('train-speed').addEventListener('change', function (e) { st.speed = Number(e.target.value); });
    scrub.addEventListener('input', function () { setTau(Number(scrub.value)); setPlaying(false); draw(); });
    [['train-v1', 't1'], ['train-v2', 't2'], ['train-vb', 'b']].forEach(function (a) { $(a[0]).addEventListener('input', function () { st.p[a[1]] = Number($(a[0]).value); summary(); draw(); }); });
    $('train-example').addEventListener('click', function () { [['train-v1', 't1'], ['train-v2', 't2'], ['train-vb', 'b']].forEach(function (a) { st.p[a[1]] = DEFAULTS[a[1]]; $(a[0]).value = DEFAULTS[a[1]]; }); summary(); draw(); });
    $('train-opposite').addEventListener('click', function () { st.p.t2 = -Math.abs(st.p.t2); $('train-v2').value = st.p.t2; summary(); draw(); });
    root.addEventListener('resize', draw);
    if (root.ResizeObserver) { new root.ResizeObserver(function () { draw(); }).observe(cv); }
    var last = null;
    function frame(ts) { if (last === null) { last = ts; } var dt = Math.min((ts - last) / 1000, 0.1); last = ts; var dirty = false;
      if (st.playing) { setTau(st.tau + dt * st.speed); dirty = true; }
      if (st.camBlend < 1) { st.camBlend = Math.min(1, st.camBlend + dt / 0.6); dirty = true; }
      if (dirty) { draw(); } root.requestAnimationFrame(frame); }
    setPlaying(st.playing); setTau(st.tau); summary(); draw(); root.requestAnimationFrame(frame);
    root.__trainDemo = { state: st, draw: draw, layout: function () { return { boxes: boxes.slice(), w: sz.w, h: sz.h }; }, setObs: setObs, snap: function () { st.camBlend = 1; draw(); }, setTau: setTau,
      advance: function (dt) { if (st.playing) { setTau(st.tau + dt * st.speed); } if (st.camBlend < 1) { st.camBlend = Math.min(1, st.camBlend + dt / 0.6); } draw(); } };
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})(typeof window !== 'undefined' ? window : globalThis);
