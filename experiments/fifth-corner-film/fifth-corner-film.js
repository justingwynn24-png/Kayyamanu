/* The Fifth Corner — a cinematic declaration of a different point of view.
   The hidden ratio (Earth-Sun-observer) is DRAWN IN-FRAME, never smuggled: every clock/circle
   shows its gear train and its units-as-conventions. Not incorrect, not correct: a declared viewpoint.
   Deterministic render(t). Stylized animation, not footage; conventions vs laws bound stated in captions. */
(function () {
  'use strict';
  var W = 1920, H = 1080, DURATION = 90;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return smooth((t - a) / (b - a)); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var GOLD = '#e2b970', TEAL = '#59b5a4', BLUE = '#8eb5cf', PUR = '#c3a6e8', INK = '#f0e6d2', MUT = '#a3acb6';

  var CAPS = [
    [0, 9, "Asking where the edge is on a round earth imports a flat frame. The check is malformed."],
    [9, 22, "Every degree and every hour carries a ratio they don't know they have: Earth, Sun, observer."],
    [22, 36, "Two corners. Units are conventions and cancel. Relations are physical and do not."],
    [36, 52, "Each planet makes its own time: spin to orbit. aTo. Mixed radices, nesting level by level."],
    [52, 66, "When levels cannot carry cleanly, a new level emerges. The calendar is a nesting machine."],
    [66, 80, "Not incorrect. Not correct. A different point of view — declared, so it can be seen."],
    [80, 90, ""]
  ];
  function caption(t) { for (var i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0] && t < CAPS[i][1]) return CAPS[i][2]; return ""; }

  var canvas, ctx;
  function ensure(c) { canvas = c; ctx = c.getContext('2d'); }

  function sky(t) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#04060c'); g.addColorStop(0.5, '#0a1119'); g.addColorStop(1, '#0d1520');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var sg = ctx.createRadialGradient(W * 0.8, H * 0.2, 0, W * 0.8, H * 0.2, 520);
    sg.addColorStop(0, 'rgba(226,185,112,0.13)'); sg.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 150; i++) {
      var x = rnd(i) * W, y = rnd(i + 500) * H;
      var a = 0.18 + 0.4 * rnd(i + 900) * (0.6 + 0.4 * Math.sin(t * (0.4 + rnd(i)) + i));
      ctx.fillStyle = 'rgba(220,232,245,' + a.toFixed(3) + ')'; ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  function gear(x, y, r, teeth, rot, col, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = alpha;
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    for (var i = 0; i < teeth; i++) {
      var a = i / teeth * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10));
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, 7); ctx.stroke();
    ctx.restore();
  }

  // S0: flat map edge question dissolving into globe
  function edgeScene(t) {
    if (t >= 9) return;
    var u = seg(t, 4, 8);
    ctx.save(); ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = BLUE; ctx.lineWidth = 3;
    ctx.strokeRect(W / 2 - 420, H / 2 - 220, 840, 440);
    for (var i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(W / 2 - 420 + i * 140, H / 2 - 220); ctx.lineTo(W / 2 - 420 + i * 140, H / 2 + 220); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.font = '600 40px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('where is the edge?', W / 2 + 200, H / 2 - 260);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W / 2 + 420, H / 2); ctx.lineTo(W / 2 + 500, H / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 500, H / 2); ctx.lineTo(W / 2 + 480, H / 2 - 14); ctx.moveTo(W / 2 + 500, H / 2); ctx.lineTo(W / 2 + 480, H / 2 + 14); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = u;
    ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 240, 0, 7); ctx.stroke();
    for (var m = 0; m < 5; m++) {
      ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 240 * Math.abs(Math.cos(m * 0.6 + t * 0.2)), 240, 0, 0, 7); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 240, 90, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = MUT; ctx.font = '600 30px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('no edge: the question came from a flat frame', W / 2, H / 2 + 320);
    ctx.restore(); ctx.textAlign = 'left';
  }

  // S1: objective clock revealing its hidden gear train (observer-Earth-Sun)
  function hiddenRatio(t) {
    if (t < 9 || t >= 22) return;
    var a = seg(t, 9.5, 11) * (1 - seg(t, 20.5, 22));
    var reveal = seg(t, 13, 17);
    ctx.save(); ctx.globalAlpha = a;
    var cx = W / 2, cy = H / 2 - 20, R = 250;
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    for (var d = 0; d < 12; d++) {
      var ang = d / 12 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * (R - 18), cy + Math.sin(ang) * (R - 18));
      ctx.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R); ctx.stroke();
    }
    ctx.fillStyle = MUT; ctx.font = '600 28px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('360°  ·  60 min  ·  60 s  ·  "objective"', cx, cy - R - 40);
    // hidden gear train revealed inside
    ctx.globalAlpha = a * reveal;
    gear(cx - 110, cy + 40, 70, 12, t * 0.6, GOLD, 1);
    gear(cx + 30, cy + 40, 50, 10, -t * 0.84, TEAL, 1);
    gear(cx + 130, cy + 40, 34, 8, t * 1.2, BLUE, 1);
    ctx.fillStyle = GOLD; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('observer', cx - 110, cy + 150);
    ctx.fillStyle = TEAL; ctx.fillText('Earth', cx + 30, cy + 130);
    ctx.fillStyle = BLUE; ctx.fillText('Sun', cx + 130, cy + 112);
    ctx.fillStyle = INK; ctx.font = '600 30px Georgia,serif';
    ctx.fillText('the ratio they don\'t know they have', cx, cy + R + 70);
    ctx.restore(); ctx.textAlign = 'left';
  }

  // S2: two corners — units cancel, relations remain
  function twoCorners(t) {
    if (t < 22 || t >= 36) return;
    var a = seg(t, 22.5, 24) * (1 - seg(t, 34.5, 36));
    var cancel = seg(t, 28, 32);
    ctx.save(); ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.fillStyle = GOLD; ctx.font = '600 34px Georgia,serif';
    ctx.fillText('Corner 1 · conventions', W * 0.28, 220);
    ctx.fillStyle = TEAL; ctx.fillText('Corner 2 · relations', W * 0.72, 220);
    ctx.globalAlpha = a * (1 - cancel);
    ctx.fillStyle = INK; ctx.font = '600 44px system-ui,sans-serif';
    ctx.fillText('360°', W * 0.28, 340); ctx.fillText('60 · 60 · 24', W * 0.28, 420);
    ctx.fillText('7 · 12', W * 0.28, 500);
    ctx.fillStyle = MUT; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('Earth-Sun genealogy', W * 0.28, 580);
    ctx.fillText('(cancelable)', W * 0.28, 620);
    ctx.globalAlpha = a;
    gear(W * 0.72 - 90, 420, 80, 12, t * 0.5, TEAL, 1);
    gear(W * 0.72 + 60, 420, 56, 10, -t * 0.71, BLUE, 1);
    ctx.fillStyle = INK; ctx.font = '600 34px system-ui,sans-serif';
    ctx.fillText('rad / ratio · aTo', W * 0.72, 560);
    ctx.fillStyle = MUT; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('relations + relativity: not cancelable', W * 0.72, 610);
    ctx.strokeStyle = 'rgba(226,185,112,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W * 0.5, 200); ctx.lineTo(W * 0.5, 660); ctx.stroke();
    ctx.restore(); ctx.textAlign = 'left';
  }

  // S3: per-planet mixed-radix clocks (aTo)
  function planetClocks(t) {
    if (t < 36 || t >= 52) return;
    var a = seg(t, 36.5, 38) * (1 - seg(t, 50.5, 52));
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    var planets = [
      { n: 'Mercury', s: '3:2 resonance', d: '176 d = 2 yr', c: GOLD, r: 0.9 },
      { n: 'Venus', s: 'retrograde spin', d: '243 d / 224.7 d', c: PUR, r: -0.4 },
      { n: 'Earth', s: '365.25 d / yr', d: '60·60·24·7·12', c: TEAL, r: 1.0 },
      { n: 'Jupiter', s: '9.9 h day', d: '4333 d / yr', c: BLUE, r: 2.4 }
    ];
    for (var i = 0; i < 4; i++) {
      var p = planets[i], cx = W * (0.16 + i * 0.226), cy = H / 2 - 30;
      var u = seg(t, 37 + i * 1.2, 39 + i * 1.2);
      ctx.globalAlpha = a * u;
      // nested mixed-radix rings
      var rad = [150, 118, 88, 60, 34];
      var bases = [12, 7, 24, 60, 60];
      for (var L = 0; L < 5; L++) {
        ctx.strokeStyle = p.c; ctx.lineWidth = 2.4; ctx.globalAlpha = a * u * (0.85 - L * 0.12);
        ctx.beginPath(); ctx.arc(cx, cy, rad[L], 0, 7); ctx.stroke();
        var tick = bases[L];
        for (var k = 0; k < tick; k++) {
          var ang = k / tick * Math.PI * 2 + t * p.r * (0.1 + L * 0.05);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * (rad[L] - 7), cy + Math.sin(ang) * (rad[L] - 7));
          ctx.lineTo(cx + Math.cos(ang) * rad[L], cy + Math.sin(ang) * rad[L]); ctx.stroke();
        }
      }
      ctx.globalAlpha = a * u;
      ctx.fillStyle = INK; ctx.font = '600 32px Georgia,serif'; ctx.fillText(p.n, cx, cy + 210);
      ctx.fillStyle = MUT; ctx.font = '600 24px system-ui,sans-serif';
      ctx.fillText(p.s, cx, cy + 248); ctx.fillText(p.d, cx, cy + 280);
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = GOLD; ctx.font = '600 30px system-ui,sans-serif';
    ctx.fillText('aTo = axial spin : orbit  ·  each planet nests its own time', W / 2, 180);
    ctx.restore(); ctx.textAlign = 'left';
  }

  // S4: incommensurate carry -> Metonic higher level
  function metonic(t) {
    if (t < 52 || t >= 66) return;
    var a = seg(t, 52.5, 54) * (1 - seg(t, 64.5, 66));
    var rise = seg(t, 58, 62);
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    var y1 = H / 2 - 60, y2 = H / 2 + 40;
    ctx.fillStyle = MUT; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('lunar month 29.53 d', W / 2 - 380, y1 - 20);
    ctx.fillText('solar year 365.2422 d', W / 2 - 380, y2 - 20);
    // lunar ticks
    ctx.strokeStyle = PUR; ctx.lineWidth = 3;
    for (var i = 0; i < 12; i++) { var x = W / 2 - 300 + i * 52; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y1 + 34); ctx.stroke(); }
    // solar ticks (won't align)
    ctx.strokeStyle = TEAL;
    for (var j = 0; j < 12; j++) { var x2 = W / 2 - 300 + j * 52 * (365.2422 / (12 * 29.53)); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2, y2 + 34); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.font = '600 28px system-ui,sans-serif';
    ctx.fillText('the saturation points do not align', W / 2, H / 2 + 130);
    // higher level emerges
    ctx.globalAlpha = a * rise;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2 + 380, H / 2, 150, 0, 7); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.font = '600 34px Georgia,serif';
    ctx.fillText('Metonic', W / 2 + 380, H / 2 - 10);
    ctx.fillStyle = INK; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('19 y ≈ 235 months', W / 2 + 380, H / 2 + 30);
    ctx.fillStyle = MUT; ctx.fillText('a new level carries the remainder', W / 2 + 380, H / 2 + 190);
    ctx.restore(); ctx.textAlign = 'left';
  }

  // S5: the fifth corner — observer steps to the corner between two frames
  function corner(t) {
    if (t < 66 || t >= 80) return;
    var a = seg(t, 66.5, 68) * (1 - seg(t, 78.5, 80));
    var step = seg(t, 70, 74);
    ctx.save(); ctx.globalAlpha = a;
    var cx = W / 2, cy = H / 2 + 60;
    ctx.strokeStyle = BLUE; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 420, cy - 260); ctx.lineTo(cx, cy); ctx.lineTo(cx - 420, cy + 260); ctx.stroke();
    ctx.strokeStyle = TEAL;
    ctx.beginPath(); ctx.moveTo(cx + 420, cy - 260); ctx.lineTo(cx, cy); ctx.lineTo(cx + 420, cy + 260); ctx.stroke();
    ctx.fillStyle = MUT; ctx.font = '600 28px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('frame A', cx - 300, cy - 280); ctx.fillText('frame B', cx + 300, cy - 280);
    var ox = lerp(cx - 260, cx - 30, step), oy = lerp(cy + 160, cy + 20, step);
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(ox, oy, 16, 0, 7); ctx.fill();
    var gl = ctx.createRadialGradient(ox, oy, 0, ox, oy, 90);
    gl.addColorStop(0, 'rgba(226,185,112,0.5)'); gl.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(ox, oy, 90, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.font = '600 40px Georgia,serif';
    ctx.fillText('the fifth corner', cx, cy - 320);
    ctx.fillStyle = MUT; ctx.font = '600 28px system-ui,sans-serif';
    ctx.fillText('not incorrect · not correct · a declared point of view', cx, cy + 320);
    ctx.restore(); ctx.textAlign = 'left';
  }

  function grade(t) {
    var v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,8,0.72)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    var seed = Math.floor(t * 30);
    for (var i = 0; i < 900; i++) { ctx.fillRect(rnd(i + seed * 13) * W, rnd(i + seed * 7 + 50) * H, 1.4, 1.4); }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * 0.065); ctx.fillRect(0, H * 0.935, W, H * 0.065);
  }
  function captionBand(t) {
    if (t >= 80) return;
    var c = caption(t); if (!c) return;
    ctx.fillStyle = 'rgba(5,8,13,0.72)'; ctx.fillRect(0, H * 0.86, W, H * 0.075);
    ctx.fillStyle = INK; ctx.font = '600 29px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c, W / 2, H * 0.905); ctx.textAlign = 'left';
  }
  function titles(t) {
    if (t < 9) {
      var a = seg(t, 0.6, 2.2) * (1 - seg(t, 7.6, 9));
      ctx.save(); ctx.globalAlpha = a * 0.9; ctx.textAlign = 'center';
      ctx.fillStyle = GOLD; ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText('K A Y Y A M A N U   ·   W H Y ,   T W I C E .', W / 2, H * 0.24);
      ctx.fillStyle = INK; ctx.font = '400 92px Georgia,serif';
      ctx.fillText('The Fifth Corner', W / 2, H * 0.36);
      ctx.fillStyle = MUT; ctx.font = '400 28px system-ui,sans-serif';
      ctx.fillText('a different point of view, declared', W / 2, H * 0.43);
      ctx.restore(); ctx.textAlign = 'left';
    }
    if (t >= 80) {
      var b = seg(t, 80.5, 82.5);
      ctx.save(); ctx.fillStyle = 'rgba(3,5,9,' + (0.86 * b) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = b; ctx.textAlign = 'center';
      ctx.fillStyle = INK; ctx.font = '400 76px Georgia,serif';
      ctx.fillText('Say it. Show it. It survives.', W / 2, H * 0.42);
      ctx.fillStyle = GOLD; ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText('A DECLARED VIEWPOINT · CONVENTIONS VS LAWS · NOT A DISPROOF', W / 2, H * 0.50);
      ctx.fillStyle = MUT; ctx.font = '400 26px system-ui,sans-serif';
      ctx.fillText('kayyamanu.com', W / 2, H * 0.58);
      ctx.restore(); ctx.textAlign = 'left';
    }
  }

  function render(t) {
    if (!ctx) return;
    t = clamp(t, 0, DURATION);
    sky(t);
    edgeScene(t); hiddenRatio(t); twoCorners(t); planetClocks(t); metonic(t); corner(t);
    grade(t); captionBand(t); titles(t);
  }
  window.__film = { duration: DURATION, render: render, ensure: ensure };
})();