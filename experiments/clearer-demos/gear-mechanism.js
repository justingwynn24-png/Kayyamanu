/* Gear Theory, step by step. Review draft.
   Follows issue #4, Animation 7 (bicycle gears, common reference gear, ATo, R_ij, composition, calibration result, closing question)
   and the text on gear-theory.html. It adds no equation or definition. Planets are not mechanically meshed: the gears are a
   teaching reference (steps 1-2) and a visual metaphor (step 3). */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2;
  var GMAX = 30;   // largest drawing scale: pixels of belt or chain length per tooth or size unit
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function num(x, d) { var r = Math.round(x * Math.pow(10, d == null ? 3 : d)) / Math.pow(10, d == null ? 3 : d); return String(r); }

  // Step 1: sprocket A drives sprocket B by a chain. Turns of B per turn of A = N_A / N_B.
  function pair(a, b) { var g = gcd(a, b); return { bPerA: a / b, repeatA: b / g, repeatB: a / g }; }
  // Step 2: X (a teeth) -> S first sprocket (b teeth); S second sprocket (c) -> E (d teeth).
  // R_ij = f_i / f_j. Turns per unit time: f_X : f_S : f_E = 1 : a/b : (a/b)(c/d).
  function chain3(a, b, c, d) {
    var fx = 1, fs = a / b, fe = (a / b) * (c / d);
    return { fx: fx, fs: fs, fe: fe, Rxs: fx / fs, Rse: fs / fe, Rxe: fx / fe, product: (fx / fs) * (fs / fe), exactXE: (b * d) + '/' + (a * c) };
  }
  // Step 3: spin relative to distant stars per orbit = ATo (signed). Solar-day count per orbit = ATo - 1 (idealised circular orbit).
  function solarDays(ato) { return ato - 1; }
  // Step 4: toy bodies E and S. Orbital period of E = 1, of S = p. Spin frequency = ATo / period (constant rates).
  function shared(ae, as, p) {
    var fE = ae / 1, fS = as / p;
    return { atoRatio: ae / as, fE: fE, fS: fS, Res: fE / fS, eTurnsInSOrbit: ae * p, sTurnsInSOrbit: as };
  }
  function selfTest() {
    var r = [];
    function ok(name, pass, detail) { r.push({ name: name, pass: !!pass, detail: detail || '' }); }
    var p = pair(16, 32);
    ok('chain (step 3): 16-tooth A and 32-tooth B: B turns 0.5 per A turn; pattern repeats after A 2, B 1', p.bPerA === 0.5 && p.repeatA === 2 && p.repeatB === 1, JSON.stringify(p));
    var worst = 0, good = true;
    [[12, 24, 10, 30], [8, 36, 36, 8], [17, 23, 19, 31], [36, 8, 8, 36]].forEach(function (t) {
      var c = chain3(t[0], t[1], t[2], t[3]);
      var err = Math.abs(c.Rxe - c.product); worst = Math.max(worst, err);
      if (err > 1e-12 || Math.abs(c.Rxe - (t[1] * t[3]) / (t[0] * t[2])) > 1e-12) good = false;
      // counted-turns check: simulate 10 turns of X
      var thX = 10, thS = thX * t[0] / t[1], thE = thS * t[2] / t[3];
      if (Math.abs(thX / thE - c.Rxe) > 1e-9) good = false;
    });
    ok('compose (step 4): R_x,E = R_x,S x R_S,E, and equals the counted X-turns per E-turn (4 tooth sets)', good, 'max error ' + worst);
    ok('ATo (step 5): ATo = 8 gives 7 solar days per orbit; ATo = -8 gives -9 (retrograde)', solarDays(8) === 7 && solarDays(-8) === -9);
    var s = shared(8, 5, 3);
    ok('shared (step 6): toy E=8, S=5, period ratio 3: ATo ratio 1.6, spin-frequency ratio 4.8 = 1.6 x 3, E makes 24 turns in one S orbit', Math.abs(s.atoRatio - 1.6) < 1e-12 && Math.abs(s.Res - 4.8) < 1e-12 && s.eTurnsInSOrbit === 24);
    ok('shared (step 6): with equal periods the ATo ratio is the spin-frequency ratio', Math.abs(shared(8, 5, 1).Res - 1.6) < 1e-12);
    var belt = pair(16, 32), vA = 1 * 16, vB = belt.bPerA * 32;
    ok('belt: surface speed omega x r is the same at both gears (size 16 and 32)', Math.abs(vA - vB) < 1e-12, vA + ' = ' + vB);
    return r;
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { pair: pair, chain3: chain3, solarDays: solarDays, shared: shared, selfTest: selfTest }; }
  if (typeof document === 'undefined') { return; }

  function init() {
    var cv = document.getElementById('gear-canvas');
    if (!cv) { return; }
    var c = cv.getContext('2d');
    var reduce = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var $ = function (id) { return document.getElementById(id); };
    var smooth = false, LAST = 7;
    var st = { stage: 1, playing: !reduce, speed: 1, clock: reduce ? 4 : 0, b1: { a: 16, b: 32 }, b2: { a: 12, b: 24, c: 10, d: 30 }, g1: { a: 16, b: 32 }, g2: { a: 12, b: 24, c: 10, d: 30 }, ato: 8, g4: { ae: 8, as: 5, p: 3 } };
    var titles = ['A gear across a conveyor belt', 'Multiple gears and belts', 'The bicycle chain and gears: count the turns', 'Ratios compose through a common reference gear', 'Planetary cycles drawn as gears (metaphor)', 'A shared reference is needed', 'What is claimed, and what the public record does not yet say'];
    var playBtn = $('gear-play'), stepBtn = $('gear-step');

    function fit() {
      var dpr = Math.min(root.devicePixelRatio || 1, 2), w = Math.max(cv.clientWidth, 10), h = Math.max(cv.clientHeight, 10);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); return { w: w, h: h };
    }
    function sprocket(cx, cy, teeth, r, ang, col, label, labelDy) {
      c.save(); c.translate(cx, cy); c.rotate(ang);
      var tw = Math.min(5, TAU * r / teeth * 0.5);
      c.fillStyle = col; for (var i = 0; i < (smooth ? 0 : teeth); i++) { c.save(); c.rotate(TAU * i / teeth); c.fillRect(r - 1, -tw / 2, 6, tw); c.restore(); }
      c.fillStyle = '#14222d'; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
      c.lineWidth = 1.5; c.globalAlpha = 0.5; for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(k * TAU / 3) * r * 0.85, Math.sin(k * TAU / 3) * r * 0.85); c.stroke(); } c.globalAlpha = 1;
      c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.82, 0); c.stroke();
      c.beginPath(); c.arc(r * 0.82, 0, Math.max(3, r * 0.09), 0, TAU); c.fill();
      c.restore();
      c.fillStyle = '#e9e7e0'; c.font = '600 13px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(label, cx, cy + (labelDy == null ? r + 24 : labelDy)); c.textAlign = 'left';
    }
    function chainPath(x1, y1, r1, x2, y2, r2, shift, col) {
      var d = Math.hypot(x2 - x1, y2 - y1), nx = (r1 - r2) / d, ny = Math.sqrt(Math.max(0, 1 - nx * nx));
      // y is flat here (y1 = y2); upper tangent has negative y in canvas coordinates.
      var p1u = [x1 + r1 * nx, y1 - r1 * ny], p2u = [x2 + r2 * nx, y2 - r2 * ny], aU = Math.atan2(-ny, nx), aL = Math.atan2(ny, nx);
      function trace() { c.beginPath(); c.moveTo(p1u[0], p1u[1]); c.lineTo(p2u[0], p2u[1]); c.arc(x2, y2, r2, aU, aL, false); c.lineTo(x1 + r1 * nx, y1 + r1 * ny); c.arc(x1, y1, r1, aL, aU + TAU, false); }
      c.save();
      if (smooth) { c.strokeStyle = '#33414d'; c.lineWidth = 9; c.setLineDash([]); trace(); c.stroke(); c.strokeStyle = '#8fa6b6'; c.lineWidth = 9; c.setLineDash([3, 15]); c.lineDashOffset = -shift; trace(); c.stroke(); }
      else { c.strokeStyle = col; c.lineWidth = 4; c.setLineDash([7, 5]); c.lineDashOffset = -shift; trace(); c.stroke(); }
      c.restore();
      var Ltop = Math.hypot(p2u[0] - p1u[0], p2u[1] - p1u[1]);
      return { p1u: p1u, p2u: p2u, nx: nx, ny: ny, Ltop: Ltop, P: 2 * Ltop + r2 * (aL - aU) + r1 * (aU + TAU - aL) };
    }
    function caption(text, sz) {
      c.fillStyle = '#a3acb6'; c.font = '12px system-ui,sans-serif';
      var words = text.split(' '), lines = [], cur = '';
      words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > sz.w - 24 && cur) { lines.push(cur); cur = w; } else { cur = t; } });
      lines.push(cur);
      for (var i = 0; i < lines.length; i++) { c.fillText(lines[i], 12, sz.h - 10 - (lines.length - 1 - i) * 15); }
      return lines.length;
    }
    function bar(x, y, w, frac, col) { c.fillStyle = '#31404c'; c.fillRect(x, y, w, 4); c.fillStyle = col; c.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 4); }

    function drawPair(sz, o, belt) {
      smooth = belt; var a = o.a, b = o.b, gap = Math.min(70, sz.w * 0.1), p = Math.min((sz.w - 40 - gap) * Math.PI / (a + b), (sz.h - (belt ? 175 : 120)) * Math.PI / Math.max(a, b), GMAX);
      var rA = a * p / TAU, rB = b * p / TAU, total = 2 * (rA + rB) + gap, x0 = (sz.w - total) / 2, cy = sz.h / 2 + (belt ? 16 : -6);
      var xA = x0 + rA, xB = xA + rA + rB + gap;
      var thA = st.clock * 0.25 * TAU, thB = thA * a / b;
      var geo = chainPath(xA, cy, rA, xB, cy, rB, thA * rA, '#8eb5cf');
      var labA = belt ? 'Gear A \u00b7 size ' + a : 'A \u00b7 ' + a + ' teeth'; c.font = '600 13px system-ui,sans-serif';
      var dyA = rA + 24 + (rA < rB ? c.measureText(labA).width / 2 * Math.abs(geo.nx) / Math.max(geo.ny, 0.2) : 0);   // keep the small gear's label clear of the belt that slopes down past it
      sprocket(xA, cy, a, rA, thA, '#e2b970', labA, dyA);
      sprocket(xB, cy, b, rB, thB, '#9ad3a6', belt ? 'Gear B \u00b7 size ' + b : 'B \u00b7 ' + b + ' teeth');
      if (belt) {
        var spacing = 110, run = thA * rA;
        for (var q = 0; q < Math.ceil(geo.P / spacing) + 1; q++) {
          var u = ((run + q * spacing) % geo.P + geo.P) % geo.P;
          if (u <= geo.Ltop) { var f = u / geo.Ltop, ix = geo.p1u[0] + (geo.p2u[0] - geo.p1u[0]) * f, iy = geo.p1u[1] + (geo.p2u[1] - geo.p1u[1]) * f; c.fillStyle = '#e2b970'; c.strokeStyle = '#0a1119'; c.lineWidth = 1.5; c.fillRect(ix - 9 + geo.nx * 8, iy - 20 + (-geo.ny + 1) * 0, 18, 15); c.strokeRect(ix - 9 + geo.nx * 8, iy - 20, 18, 15); }
        }
        var mx = (geo.p1u[0] + geo.p2u[0]) / 2, my = Math.min(geo.p1u[1], geo.p2u[1]) - 24;
        c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx - 40, my); c.lineTo(mx + 40, my); c.stroke(); c.beginPath(); c.moveTo(mx + 40, my); c.lineTo(mx + 31, my - 5); c.lineTo(mx + 31, my + 5); c.closePath(); c.fill();
        c.font = '600 12px system-ui,sans-serif'; c.textAlign = 'center';
        var l1 = 'belt surface speed', l2 = '(one speed all the way round)', hw = Math.max(c.measureText(l1).width, c.measureText(l2).width) / 2 + 8, lx = Math.min(Math.max(mx, hw), sz.w - hw);
        c.fillText(l1, lx, my - 24); c.fillText(l2, lx, my - 9); c.textAlign = 'left';
      }
      var tA = st.clock * 0.25, tB = tA * a / b;
      c.fillStyle = '#e2b970'; c.font = '600 14px system-ui,sans-serif';
      var t = 'Complete turns so far \u2014 A: ' + Math.floor(tA + 1e-9) + '   B: ' + Math.floor(tB + 1e-9);
      c.fillText(t, 12, 22);
      caption(belt ? 'White marks show each gear\u2019s rotation. The belt does not slip, so its surface moves at one speed.' : 'White marks show each sprocket\u2019s rotation. The chain links move at one speed.', sz);
      $('gear-counters').textContent = 'Turns (fractional): A ' + num(tA, 2) + ', B ' + num(tB, 2) + '. Ratio B/A = ' + num(a / b, 3) + '.'; smooth = false;
    }
    function drawTriple(sz, o, belt) {
      smooth = belt; var g = o, big = Math.max(g.b, g.c), gap = Math.min(40, sz.w * 0.06);
      var pw = (sz.w - 40 - 2 * gap) * Math.PI / (g.a + big + g.d), p = Math.min(pw, (sz.h - 140) * Math.PI / Math.max(g.a, big, g.d), GMAX);
      var rX = g.a * p / TAU, rb = g.b * p / TAU, rc = g.c * p / TAU, rE = g.d * p / TAU, rBig = Math.max(rb, rc);
      var total = rX + (rX + rBig + gap) + (rBig + rE + gap) + rE, x0 = (sz.w - total) / 2, cy = sz.h / 2 - 8;
      var xX = x0 + rX, xS = xX + rX + rBig + gap, xE = xS + rBig + rE + gap;
      var thX = st.clock * 0.25 * TAU, thS = thX * g.a / g.b, thE = thS * g.c / g.d;
      var geoX = chainPath(xX, cy, rX, xS, cy, rb, thX * rX, '#8eb5cf');
      chainPath(xS, cy, rc, xE, cy, rE, thS * rc, '#c3a6e8');
      c.font = '600 13px system-ui,sans-serif'; var dyX = rX + 24 + (rX < rb ? c.measureText('X \u00b7 ' + g.a + 'T').width / 2 * Math.abs(geoX.nx) / Math.max(geoX.ny, 0.2) : 0);
      sprocket(xX, cy, g.a, rX, thX, '#e2b970', 'X \u00b7 ' + g.a + 'T', dyX);
      // S: two sprockets on one axle, bigger drawn first.
      // S: label below the axle (the belts run along the top and bottom of the pulleys, so a label above sits on them).
      if (rb >= rc) { sprocket(xS, cy, g.b, rb, thS, '#8eb5cf', '', 0); sprocket(xS, cy, g.c, rc, thS, '#c3a6e8', '', 0); }
      else { sprocket(xS, cy, g.c, rc, thS, '#c3a6e8', '', 0); sprocket(xS, cy, g.b, rb, thS, '#8eb5cf', '', 0); }
      c.fillStyle = '#e9e7e0'; c.font = '600 13px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('S (reference)', xS, cy + rBig + 24); c.fillText(g.b + 'T + ' + g.c + 'T', xS, cy + rBig + 40); c.textAlign = 'left';
      sprocket(xE, cy, g.d, rE, thE, '#9ad3a6', 'E \u00b7 ' + g.d + 'T');
      var tX = st.clock * 0.25, tS = tX * g.a / g.b, tE = tS * g.c / g.d;
      c.fillStyle = '#e2b970'; c.font = '600 14px system-ui,sans-serif';
      c.fillText('Turns so far \u2014 X: ' + num(tX, 2) + '   S: ' + num(tS, 2) + '   E: ' + num(tE, 2), 12, 22);
      caption(belt ? 'The two pulleys on S share one axle, so S turns as a single piece. Each belt has its own surface speed.' : 'The two sprockets on S share one axle, so S turns as a single piece.', sz);
      var k = chain3(g.a, g.b, g.c, g.d);
      smooth = false; $('gear-counters').textContent = 'Counted: X made ' + num(tX, 2) + ' turns while E made ' + num(tE, 2) + (tE > 0 ? ' (ratio ' + num(tX / tE, 3) + ')' : '') + '. Tooth ratio R x,E = ' + k.exactXE + ' = ' + num(k.Rxe, 3) + '.';
    }
    function body(cx, cy, r, spin, col) {
      c.save(); c.translate(cx, cy); c.rotate(spin); c.fillStyle = '#14222d'; c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(r, 0); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(r * 0.65, 0, 3, 0, TAU); c.fill(); c.restore();
    }
    function orbitPanel(cx, cy, R, phase, ato, col, title, sz) {
      c.strokeStyle = '#31404c'; c.lineWidth = 1.5; c.setLineDash([4, 6]); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#e2b970'; c.beginPath(); c.arc(cx, cy, Math.max(7, R * 0.09), 0, TAU); c.fill();
      var a = phase * TAU - Math.PI / 2, bx = cx + R * Math.cos(a), by = cy + R * Math.sin(a), br = Math.max(9, R * 0.12);
      // fixed direction toward a distant star (up), drawn at the body
      c.strokeStyle = '#8eb5cf'; c.lineWidth = 1.5; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - br * 2.2); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#8eb5cf'; c.font = '11px system-ui,sans-serif'; var ftw = c.measureText('fixed star direction').width; c.fillText('fixed star direction', Math.min(Math.max(bx - ftw / 2, 4), sz.w - ftw - 4), by - br * 2.5);
      body(bx, by, br, ato * phase * TAU - Math.PI / 2, col);
      c.fillStyle = '#e9e7e0'; c.font = '600 13px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(title, cx, cy + R + 34); c.textAlign = 'left';
    }
    function drawStage3(sz) {
      var R = Math.min(sz.h * 0.27, sz.w * 0.3), ph = st.clock / 12, cx = sz.w / 2, cy = sz.h / 2 - 4;
      orbitPanel(cx, cy, R, ph, st.ato, '#9ad3a6', 'Toy body \u00b7 illustrative ATo = ' + st.ato + ' (Sun at centre)', sz);
      c.fillStyle = '#e2b970'; c.font = '600 14px system-ui,sans-serif';
      c.fillText('Orbits: ' + num(ph, 2) + '   Axial turns vs distant stars: ' + num(st.ato * ph, 2), 12, 22);
      caption('Metaphor only: no gears, chains or contact between bodies. Toy numbers, not Earth or Saturn.', sz);
      $('gear-counters').textContent = 'Orbits ' + num(ph, 2) + '; axial turns ' + num(st.ato * ph, 2) + '.';
    }
    function drawStage4(sz) {
      var g = st.g4, R = Math.min(sz.h * 0.24, sz.w * 0.19), phE = st.clock / 6, phS = phE / g.p;
      orbitPanel(sz.w * 0.26, sz.h / 2 - 12, R, phE, g.ae, '#9ad3a6', 'E \u00b7 ATo ' + g.ae + ' \u00b7 period 1', sz);
      orbitPanel(sz.w * 0.74, sz.h / 2 - 12, R, phS, g.as, '#c3a6e8', 'S \u00b7 ATo ' + g.as + ' \u00b7 period ' + g.p, sz);
      var shared1 = phS % 1;
      c.fillStyle = '#e2b970'; c.font = '600 13px system-ui,sans-serif';
      c.fillText('E: orbits ' + num(phE, 2) + ', turns ' + num(g.ae * phE, 2), 12, 20);
      c.fillText('S: orbits ' + num(phS, 2) + ', turns ' + num(g.as * phS, 2), 12, 38);
      c.fillStyle = '#a3acb6'; c.font = '12px system-ui,sans-serif'; c.fillText('Shared interval = one orbit of S (bar below)', 12, sz.h - 20); bar(12, sz.h - 12, sz.w - 24, shared1, '#e2b970');
      $('gear-counters').textContent = 'E: ' + num(phE, 2) + ' orbits, ' + num(g.ae * phE, 2) + ' turns. S: ' + num(phS, 2) + ' orbits, ' + num(g.as * phS, 2) + ' turns.';
    }
    function draw() {
      if (st.stage === LAST) { return; }
      var sz = fit(); c.clearRect(0, 0, sz.w, sz.h); c.fillStyle = '#0c151e'; c.fillRect(0, 0, sz.w, sz.h);
      [null, function (z) { drawPair(z, st.b1, true); }, function (z) { drawTriple(z, st.b2, true); }, function (z) { drawPair(z, st.g1, false); }, function (z) { drawTriple(z, st.g2, false); }, drawStage3, drawStage4][st.stage](sz);
    }

    function readouts() {
      var ba = st.b1.a, bb = st.b1.b;
      $('gb1-a-o').textContent = ba; $('gb1-b-o').textContent = bb;
      $('gb1-read').textContent = 'The belt does not slip, so one belt speed v applies at both gears: v = \u03c9_A \u00d7 r_A = \u03c9_B \u00d7 r_B. Radius is proportional to size here, so B turns r_A \u00f7 r_B = ' + ba + ' \u00f7 ' + bb + ' = ' + num(ba / bb, 3) + ' times for each turn of A. The smaller gear turns faster.';
      var bg = st.b2, bk = chain3(bg.a, bg.b, bg.c, bg.d);
      ['a', 'b', 'c', 'd'].forEach(function (key) { $('gb2-' + key + '-o').textContent = bg[key]; });
      $('gb2-read').textContent = 'Belt 1: S turns ' + bg.a + ' \u00f7 ' + bg.b + ' = ' + num(bg.a / bg.b, 3) + ' times per turn of X. Belt 2: E turns ' + bg.c + ' \u00f7 ' + bg.d + ' = ' + num(bg.c / bg.d, 3) + ' times per turn of S. Chained: E turns ' + num(bk.fe, 3) + ' times per turn of X, so X turns ' + num(bk.Rxe, 3) + ' times per turn of E. Each belt adds one ratio and the ratios multiply.';
      var a = st.g1.a, b = st.g1.b, p = pair(a, b);
      $('g1-a-o').textContent = a; $('g1-b-o').textContent = b;
      $('g1-read').textContent = 'B turns N_A \u00f7 N_B = ' + a + ' \u00f7 ' + b + ' = ' + num(p.bPerA, 3) + ' times for each turn of A. The marks line up again after A has made ' + p.repeatA + ' turn' + (p.repeatA > 1 ? 's' : '') + ' and B has made ' + p.repeatB + '.';
      var g = st.g2, k = chain3(g.a, g.b, g.c, g.d);
      ['a', 'b', 'c', 'd'].forEach(function (key) { $('g2-' + key + '-o').textContent = g[key]; });
      $('g2-read').textContent = 'R x,S = f_x \u00f7 f_S = ' + g.b + ' \u00f7 ' + g.a + ' = ' + num(k.Rxs, 3) + '.  R S,E = f_S \u00f7 f_E = ' + g.d + ' \u00f7 ' + g.c + ' = ' + num(k.Rse, 3) + '.  Product = ' + num(k.product, 3) + ', which is R x,E = f_x \u00f7 f_E = ' + k.exactXE + ' = ' + num(k.Rxe, 3) + '. The ratios compose through S.';
      $('g3-ato-o').textContent = st.ato;
      var ato = st.ato;
      $('g3-read').textContent = 'Illustrative ATo = ' + ato + ': ' + Math.abs(ato) + ' axial turn' + (Math.abs(ato) === 1 ? '' : 's') + (ato < 0 ? ' in the retrograde sense (spin opposite to the orbital direction)' : ato === 0 ? ' (no turning relative to distant stars)' : '') + ' per orbit, counted against distant stars. Solar-day count per orbit is a different quantity: ATo \u2212 1 = ' + solarDays(ato) + ' (idealised circular orbit; the Animation 5 note about one extra axial turn per prograde orbit).';
      var h = st.g4, s = shared(h.ae, h.as, h.p);
      $('g4-ae-o').textContent = h.ae; $('g4-as-o').textContent = h.as; $('g4-p-o').textContent = h.p;
      $('g4-read').textContent = 'Counted per own orbit: ATo ratio E : S = ' + h.ae + ' : ' + h.as + ' = ' + num(s.atoRatio, 3) + '. Counted over one shared interval (one orbit of S = ' + h.p + ' orbit' + (h.p > 1 ? 's' : '') + ' of E): E makes ' + s.eTurnsInSOrbit + ' axial turns, S makes ' + s.sTurnsInSOrbit + '. Spin-frequency ratio f_E \u00f7 f_S = ' + num(s.Res, 3) + (h.p === 1 ? ' (equal periods, so it equals the ATo ratio).' : ' = ' + num(s.atoRatio, 3) + ' \u00d7 ' + h.p + '. The ATo ratio alone does not give the shared conversion.');
    }
    var canvasDesc = [
      '',
      'Two smooth gears of different sizes joined by a conveyor belt. Small boxes ride on the top of the belt to the right. An arrow shows the single belt surface speed. Counters show complete turns of each gear.',
      'Three gears in a line joined by two belts. Gear X drives the middle gear S by one belt. A second pulley on the same axle as S drives gear E by another belt. Counters show turns of X, S and E.',
      'Two toothed sprockets of different sizes joined by a bicycle chain, rotating. Counters show complete turns of each.',
      'Three toothed gears in a line. Gear X drives the middle gear S by a chain. A second sprocket on the same axle as S drives gear E by another chain. Counters show turns of X, S and E.',
      'A toy body orbits a central Sun while spinning. A dotted arrow shows a fixed direction toward a distant star, against which axial turns are counted. A caption says this is a metaphor only and planets are not meshed.',
      'Two toy bodies, E and S, orbit their own centres at different orbital periods while spinning at their own toy ATo values. A progress bar shows one orbit of S as the shared interval.'
    ];
    function setStage(n, announce) {
      st.stage = n;
      [].forEach.call(document.querySelectorAll('.cd-stage'), function (b) { if (Number(b.dataset.stage) === n) { b.setAttribute('aria-current', 'step'); } else { b.removeAttribute('aria-current'); } });
      [].forEach.call(document.querySelectorAll('.cd-stage-panel'), function (p) { p.hidden = Number(p.dataset.panel) !== n; });
      var single = n === LAST; document.querySelector('.cd-gear-grid').classList.toggle('cd-single', single);
      $('gear-canvas-wrap').hidden = single; $('gear-playbar').hidden = single; $('gear-counters').hidden = single;
      $('gear-prev').disabled = n === 1; $('gear-next').disabled = n === LAST;
      stepBtn.textContent = n <= 4 ? 'Advance a quarter turn' : 'Advance a quarter orbit';
      $('gear-canvas-desc').textContent = canvasDesc[n] || '';
      if (announce) { $('gear-announce').textContent = 'Step ' + n + ' of ' + LAST + ': ' + titles[n - 1] + '.' + (reduce && n < LAST ? ' Animation is paused because your device asks for reduced motion. Use Play or Advance.' : ''); }
      readouts(); draw();
    }
    function setPlaying(p) { st.playing = p; playBtn.setAttribute('aria-pressed', String(p)); playBtn.textContent = p ? 'Pause' : 'Play'; }
    function bind(id, obj, key, integer) { var el = $(id); el.addEventListener('input', function () { obj[key] = Number(el.value); readouts(); draw(); }); }
    bind('gb1-a', st.b1, 'a'); bind('gb1-b', st.b1, 'b');
    bind('gb2-a', st.b2, 'a'); bind('gb2-b', st.b2, 'b'); bind('gb2-c', st.b2, 'c'); bind('gb2-d', st.b2, 'd');
    bind('g1-a', st.g1, 'a'); bind('g1-b', st.g1, 'b');
    bind('g2-a', st.g2, 'a'); bind('g2-b', st.g2, 'b'); bind('g2-c', st.g2, 'c'); bind('g2-d', st.g2, 'd');
    bind('g4-ae', st.g4, 'ae'); bind('g4-as', st.g4, 'as'); bind('g4-p', st.g4, 'p');
    $('g3-ato').addEventListener('input', function () { st.ato = Number($('g3-ato').value); readouts(); draw(); });
    [].forEach.call(document.querySelectorAll('.cd-stage'), function (b) { b.addEventListener('click', function () { setStage(Number(b.dataset.stage), true); }); });
    $('gear-prev').addEventListener('click', function () { setStage(Math.max(1, st.stage - 1), true); });
    $('gear-next').addEventListener('click', function () { setStage(Math.min(LAST, st.stage + 1), true); });
    playBtn.addEventListener('click', function () { setPlaying(!st.playing); });
    stepBtn.addEventListener('click', function () { setPlaying(false); st.clock += st.stage <= 4 ? 1 : (st.stage === 5 ? 3 : 1.5); draw(); });
    $('gear-reset').addEventListener('click', function () { st.clock = 0; draw(); });
    $('gear-speed').addEventListener('change', function (e) { st.speed = Number(e.target.value); });
    root.addEventListener('resize', draw);
    if (root.ResizeObserver) { new root.ResizeObserver(function () { draw(); }).observe(cv); }   // redraw if the canvas box changes without a window resize
    var last = null;
    function frame(ts) { if (last === null) { last = ts; } var dt = Math.min((ts - last) / 1000, 0.1); last = ts; if (st.playing && st.stage < LAST) { st.clock += dt * st.speed; draw(); } root.requestAnimationFrame(frame); }
    setPlaying(st.playing); setStage(1, false); root.requestAnimationFrame(frame);
    root.__gearDemo = { state: st, setStage: setStage, draw: draw };
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})(typeof window !== 'undefined' ? window : globalThis);
