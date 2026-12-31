/* The Nested Sort — a cinematic short about the MS-IB hierarchical-sorting study.
   Presentation only. The numbers shown are the study's recorded results:
   hierarchical LFR-style (n=300, spectral): MS-IB 0.714/0.393 vs Ward 0.632/0.322, paired t=3.75 (n=10);
   flat LFR (n=250): no advantage (spectral t=-1.2); adjacency on hierarchical: t=1.36 (not significant).
   Deterministic render(t) so frames are reproducible. Stylized animation, not footage. */
(function () {
  'use strict';
  var W = 1920, H = 1080;
  var DURATION = 90;

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return smooth((t - a) / (b - a)); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // ---- network geometry (stylized 300-node nested graph: 4 coarse x 4 fine) ----
  var COARSE_COL = ['#e2b970', '#59b5a4', '#8eb5cf', '#c3a6e8'];
  var N = 300, NF = 16;
  var coarseC = [], fineC = [];
  (function () {
    for (var c = 0; c < 4; c++) {
      var a = c * Math.PI / 2 + Math.PI / 4;
      coarseC.push({ x: Math.cos(a) * 330, y: Math.sin(a) * 300 });
      for (var f = 0; f < 4; f++) {
        var b = f * Math.PI / 2 + Math.PI / 4 + 0.35;
        fineC.push({ x: coarseC[c].x + Math.cos(b) * 128, y: coarseC[c].y + Math.sin(b) * 112, c: c });
      }
    }
  })();
  var nodes = [];
  (function () {
    for (var i = 0; i < N; i++) {
      var f = i % NF, c = Math.floor(f / 4);
      var r1 = rnd(i * 3 + 1), r2 = rnd(i * 3 + 2);
      var ang = r1 * Math.PI * 2, rad = 52 * Math.sqrt(r2);
      nodes.push({
        x: fineC[f].x + Math.cos(ang) * rad, y: fineC[f].y + Math.sin(ang) * rad,
        f: f, c: c,
        fx: 0, fy: 0 // flat layout, filled below
      });
    }
    // flat layout: 8 single-level communities on a ring (for the negative scene)
    for (var j = 0; j < N; j++) {
      var g = j % 8, ga = g * Math.PI / 4;
      var gx = Math.cos(ga) * 380, gy = Math.sin(ga) * 330;
      var a2 = rnd(j * 5 + 7) * Math.PI * 2, r3 = 62 * Math.sqrt(rnd(j * 5 + 9));
      nodes[j].fx = gx + Math.cos(a2) * r3; nodes[j].fy = gy + Math.sin(a2) * r3; nodes[j].g = g;
    }
  })();
  var edges = [];
  (function () {
    var byFine = [];
    for (var f = 0; f < NF; f++) byFine.push([]);
    nodes.forEach(function (n, i) { byFine[n.f].push(i); });
    for (var i = 0; i < N; i++) {
      var mates = byFine[nodes[i].f];
      for (var k = 0; k < 2; k++) {
        var j = mates[Math.floor(rnd(i * 11 + k * 17) * mates.length)];
        if (j !== i) edges.push([i, j, 0]);
      }
      if (rnd(i * 13 + 3) < 0.30) { // coarse-level bridge
        var same = nodes.filter(function (n) { return n.c === nodes[i].c; });
        var q = nodes.indexOf(same[Math.floor(rnd(i * 19 + 5) * same.length)]);
        if (q !== i) edges.push([i, q, 1]);
      }
      if (rnd(i * 23 + 8) < 0.06) { // sparse outside edge
        var r = Math.floor(rnd(i * 29 + 2) * N);
        if (r !== i) edges.push([i, r, 2]);
      }
    }
  })();

  // ---- camera ----
  var KEYS = [ // [t, zoom, cx, cy] — panel scenes push the network right of the charts
    [0, 0.60, 0, 0], [9, 0.60, 0, 0], [12, 0.86, 0, 0], [22, 0.86, 0, 0],
    [25, 0.55, -430, 0], [42, 0.55, -430, 0], [45, 0.55, -430, 0], [58, 0.55, -430, 0],
    [61, 0.55, -430, 0], [72, 0.55, -430, 0], [75, 0.55, 0, 0], [90, 0.55, 0, 0]
  ];
  function camera(t) {
    var i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    var a = KEYS[i], b = KEYS[i + 1], u = seg(t, a[0], b[0]);
    return { z: lerp(a[1], b[1], u), x: lerp(a[2], b[2], u), y: lerp(a[3], b[3], u) };
  }

  // ---- captions (burned in) ----
  var CAPS = [
    [0, 9, "A network hides its structure. Can information find the layers?"],
    [9, 22, "300 nodes. 16 groups nested inside 4. The sorter sees only connections."],
    [22, 32, "MS-IB reads the network at many resolutions at once."],
    [32, 42, "It merges the pair that loses the least shared information. A hierarchy emerges."],
    [42, 58, "On nested structure with a spectral view: MS-IB beats Ward. Paired t = 3.75."],
    [58, 72, "On flat communities the advantage vanishes. The negative is reported plainly."],
    [72, 83, "A characterized finding, not a breakthrough claim. Public v9 to v12 data and corrections. Earlier v7 and v8 raw outputs are incomplete."],
    [83, 90, "v12 real annotated networks: no confirmation. Nested H1 failed; flat controls held."]
  ];
  function caption(t) { for (var i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0] && t < CAPS[i][1]) return CAPS[i][2]; return ""; }

  var canvas, ctx;
  function ensure(c) { canvas = c; ctx = c.getContext('2d'); }

  function sky(t) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#04060c'); g.addColorStop(0.5, '#0a1119'); g.addColorStop(1, '#0d1520');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var sx = W * 0.82, sy = H * 0.2;
    var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 520);
    sg.addColorStop(0, 'rgba(226,185,112,0.14)'); sg.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 150; i++) {
      var x = rnd(i) * W, y = rnd(i + 500) * H;
      var a = 0.18 + 0.4 * rnd(i + 900) * (0.6 + 0.4 * Math.sin(t * (0.4 + rnd(i)) + i));
      ctx.fillStyle = 'rgba(220,232,245,' + a.toFixed(3) + ')';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  function nodePos(n, t) {
    var u = seg(t, 58, 61) * (1 - seg(t, 72, 75));
    return { x: lerp(n.x, n.fx, u), y: lerp(n.y, n.fy, u) };
  }

  function drawNet(t, cam, mode, alpha) {
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
    ctx.globalAlpha = alpha;
    var flat = seg(t, 58, 61) * (1 - seg(t, 72, 75));
    // edges
    ctx.lineWidth = 1.1;
    for (var e = 0; e < edges.length; e++) {
      var A = nodes[edges[e][0]], B = nodes[edges[e][1]];
      var pa = nodePos(A, t), pb = nodePos(B, t);
      var kind = edges[e][2];
      var ea = kind === 0 ? 0.14 : kind === 1 ? 0.08 : 0.045;
      if (flat > 0.5) ea *= (A.g === B.g ? 1.4 : 0.35);
      ctx.strokeStyle = 'rgba(160,190,215,' + ea + ')';
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    }
    // nodes
    for (var i = 0; i < N; i++) {
      var n = nodes[i], p = nodePos(n, t), col = '#9aa7b2', r = 4.2;
      if (mode === 'truth') { col = COARSE_COL[n.c]; r = 4.6; }
      else if (mode === 'recovered') { col = COARSE_COL[n.c]; r = 4.6; }
      else if (mode === 'flat') { col = n.g % 2 ? '#8eb5cf' : '#a9c4d8'; }
      else if (mode === 'merge') {
        var merged = mergeProgress(t);
        col = merged > 0 && n.c === 0 ? COARSE_COL[0] : '#9aa7b2';
      }
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();
    }
    // recovered hierarchy rings (finding scene)
    if (mode === 'recovered') {
      var ru = seg(t, 46, 50);
      ctx.lineWidth = 2.4;
      for (var c = 0; c < 4; c++) {
        ctx.strokeStyle = COARSE_COL[c]; ctx.globalAlpha = alpha * 0.55 * ru;
        ctx.beginPath(); ctx.arc(coarseC[c].x, coarseC[c].y, 190, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = alpha;
    }
    ctx.restore();
  }

  function mergeProgress(t) { return seg(t, 34, 38); }

  // ---- method overlays (screen space, left side) ----
  function miniNet(x, y, s, k, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
    for (var i = 0; i < N; i++) {
      var n = nodes[i], col;
      if (k === 4) col = COARSE_COL[n.c];
      else if (k === 8) col = COARSE_COL[n.c];
      else if (k === 16) col = COARSE_COL[n.c];
      else col = '#9aa7b2';
      var light = k === 8 ? (n.f % 2 ? 0.55 : 1) : k === 16 ? (0.5 + 0.5 * ((n.f % 4) / 3)) : k === 32 ? (0.4 + 0.6 * rnd(i)) : 1;
      ctx.globalAlpha = alpha * light;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(n.x, n.y, 6, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function methodPanels(t) {
    if (t < 22 || t >= 42) return;
    var inU = seg(t, 22.5, 24.5), outU = 1 - seg(t, 40.5, 42);
    var a = inU * outU;
    ctx.save(); ctx.globalAlpha = a;
    // resolution strip
    ctx.fillStyle = '#e2b970'; ctx.font = '600 25px system-ui,sans-serif';
    ctx.fillText('many resolutions, one network', 120, 150);
    var ks = [4, 8, 16, 32];
    for (var i = 0; i < 4; i++) {
      var px = 120 + i * 190, py = 180;
      var u = seg(t, 23 + i * 1.2, 24.5 + i * 1.2);
      ctx.strokeStyle = 'rgba(226,185,112,0.5)'; ctx.lineWidth = 2;
      ctx.strokeRect(px, py, 170, 150);
      ctx.save(); ctx.beginPath(); ctx.rect(px, py, 170, 150); ctx.clip();
      miniNet(px + 85, py + 75, 0.135, ks[i], u);
      ctx.restore();
      ctx.fillStyle = '#cbd2d7'; ctx.font = '600 22px system-ui,sans-serif';
      ctx.fillText('k = ' + ks[i], px + 60, py + 176);
    }
    // merge-cost comparison
    var mu = seg(t, 27, 30);
    if (mu > 0) {
      var y0 = 430;
      ctx.fillStyle = '#f0e6d2'; ctx.font = '600 27px Georgia,serif';
      ctx.fillText('which merge loses less shared information?', 120, y0);
      ctx.font = '600 23px system-ui,sans-serif';
      ctx.fillStyle = '#cbd2d7'; ctx.fillText('within a family', 120, y0 + 52);
      ctx.fillStyle = '#cbd2d7'; ctx.fillText('across families', 120, y0 + 112);
      var bw = 480;
      ctx.fillStyle = 'rgba(226,185,112,0.9)'; ctx.fillRect(360, y0 + 32, bw * 0.18 * mu, 26);
      ctx.fillStyle = 'rgba(142,181,207,0.75)'; ctx.fillRect(360, y0 + 92, bw * 0.66 * mu, 26);
      ctx.fillStyle = '#e9e7e0'; ctx.font = '600 22px system-ui,sans-serif';
      ctx.fillText('small loss', 360 + bw * 0.18 * mu + 14, y0 + 52);
      ctx.fillText('large loss', 360 + bw * 0.66 * mu + 14, y0 + 112);
      var win = seg(t, 33, 34.5);
      if (win > 0) {
        ctx.globalAlpha = a * win;
        ctx.strokeStyle = '#e2b970'; ctx.lineWidth = 3;
        ctx.strokeRect(352, y0 + 26, bw * 0.18 + 110, 38);
        ctx.fillStyle = '#e2b970'; ctx.font = '700 24px system-ui,sans-serif';
        ctx.fillText('merge this pair', 360 + bw * 0.18 + 130, y0 + 52);
        ctx.globalAlpha = a;
      }
    }
    // dendrogram grows
    var du = seg(t, 34, 41);
    if (du > 0) {
      var dx = 120, dy = 700, dw = 740, leaves = 16;
      ctx.strokeStyle = 'rgba(226,185,112,0.85)'; ctx.lineWidth = 2.4;
      var step = dw / (leaves - 1);
      var heights = [0.25, 0.25, 0.25, 0.25, 0.55, 0.55, 0.85];
      var order = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15],
                   [0, 3], [4, 7], [8, 11], [12, 15], [0, 7], [8, 15], [0, 15]];
      var tops = {};
      for (var L = 0; L < leaves; L++) { tops[L] = { x: dx + L * step, y: dy }; }
      var shown = Math.floor(du * order.length + 0.999);
      for (var s2 = 0; s2 < shown; s2++) {
        var pr = order[s2], lo = pr[0], hi = pr[1];
        var span = hi - lo;
        var hgt = span <= 1 ? 26 : span <= 3 ? 56 : span <= 7 ? 92 : 128;
        var yTop = dy - hgt;
        var xa = tops[lo].x, xb = tops[hi].x;
        ctx.beginPath();
        ctx.moveTo(xa, tops[lo].y); ctx.lineTo(xa, yTop);
        ctx.lineTo(xb, yTop); ctx.lineTo(xb, tops[hi].y);
        ctx.stroke();
        var mid = { x: (xa + xb) / 2, y: yTop };
        tops[lo] = mid; tops[hi] = mid;
      }
      ctx.fillStyle = '#a3acb6'; ctx.font = '600 22px system-ui,sans-serif';
      ctx.fillText('a hierarchy, built least-loss first', dx, dy + 40);
    }
    ctx.restore();
  }

  // ---- result charts ----
  function bars(x, y, w, rows, u, title, sub) {
    ctx.save();
    ctx.fillStyle = '#f0e6d2'; ctx.font = '600 30px Georgia,serif';
    ctx.fillText(title, x, y);
    if (sub) { ctx.fillStyle = '#a3acb6'; ctx.font = '600 22px system-ui,sans-serif'; ctx.fillText(sub, x, y + 32); }
    var y0 = y + 70, rowH = 108;
    ctx.font = '600 23px system-ui,sans-serif';
    rows.forEach(function (r, i) {
      var yy = y0 + i * rowH;
      ctx.fillStyle = '#cbd2d7'; ctx.fillText(r.label, x, yy + 4);
      var bh = 24, gap = 8;
      ctx.fillStyle = 'rgba(226,185,112,0.92)'; ctx.fillRect(x, yy + 16, w * r.msib * u, bh);
      ctx.fillStyle = 'rgba(142,181,207,0.8)'; ctx.fillRect(x, yy + 16 + bh + gap, w * r.ward * u, bh);
      ctx.fillStyle = '#e9e7e0'; ctx.font = '600 21px system-ui,sans-serif';
      ctx.fillText('MS-IB ' + r.msib.toFixed(3), x + w * r.msib * u + 12, yy + 34);
      ctx.fillText('Ward ' + r.ward.toFixed(3), x + w * r.ward * u + 12, yy + 34 + bh + gap);
      ctx.font = '600 23px system-ui,sans-serif';
    });
    ctx.restore();
  }

  function findingPanel(t) {
    if (t < 42 || t >= 58) return;
    var a = seg(t, 42.5, 44.5) * (1 - seg(t, 56.5, 58));
    ctx.save(); ctx.globalAlpha = a;
    var u = seg(t, 44, 49);
    bars(120, 200, 620, [
      { label: 'easy mixing', msib: 0.714, ward: 0.632 },
      { label: 'hard mixing', msib: 0.393, ward: 0.322 }
    ], u, 'Nested structure · spectral view', 'mean AMI, hierarchical LFR-style graphs (n=300, 5 seeds x 2 settings)');
    var tu = seg(t, 50, 52);
    if (tu > 0) {
      ctx.globalAlpha = a * tu;
      ctx.fillStyle = '#e2b970'; ctx.font = '700 64px Georgia,serif';
      ctx.fillText('paired t = 3.75', 120, 620);
      ctx.fillStyle = '#cbd2d7'; ctx.font = '600 24px system-ui,sans-serif';
      ctx.fillText('MS-IB minus Ward, ten paired runs — significant', 120, 660);
      ctx.fillStyle = '#a3acb6'; ctx.font = '600 22px system-ui,sans-serif';
      ctx.fillText('also on HSBM toys: t = 2.71 (spectral), t = 3.15 (adjacency)', 120, 700);
    }
    ctx.restore();
  }

  function negativePanel(t) {
    if (t < 58 || t >= 72) return;
    var a = seg(t, 58.5, 60.5) * (1 - seg(t, 70.5, 72));
    ctx.save(); ctx.globalAlpha = a;
    var u = seg(t, 60, 64);
    bars(120, 200, 620, [
      { label: 'flat LFR, easy (mu=0.1)', msib: 0.948, ward: 0.972 },
      { label: 'flat LFR, hard (mu=0.5)', msib: 0.060, ward: 0.067 }
    ], u, 'Flat structure · the honest negative', 'standard LFR benchmark (n=250) — the advantage did not confirm');
    var tu = seg(t, 64.5, 66.5);
    if (tu > 0) {
      ctx.globalAlpha = a * tu;
      ctx.fillStyle = '#cf9a8e'; ctx.font = '700 56px Georgia,serif';
      ctx.fillText('t = \u22121.2 \u00b7 no advantage', 120, 620);
      ctx.fillStyle = '#cbd2d7'; ctx.font = '600 24px system-ui,sans-serif';
      ctx.fillText('reported plainly, not defended away', 120, 660);
      ctx.fillStyle = '#a3acb6'; ctx.font = '600 22px system-ui,sans-serif';
      ctx.fillText('representation matters too: adjacency on nested graphs, t = 1.36 (not significant)', 120, 700);
    }
    ctx.restore();
  }

  function claimCard(t) {
    if (t < 72 || t >= 83) return;
    var a = seg(t, 72.5, 74.5) * (1 - seg(t, 81.5, 83));
    ctx.save(); ctx.globalAlpha = a;
    var x = W / 2 - 620, y = 240, w = 1240, h = 480;
    ctx.fillStyle = 'rgba(8,13,20,0.88)'; ctx.strokeStyle = 'rgba(226,185,112,0.6)'; ctx.lineWidth = 2.5;
    roundRect(x, y, w, h, 18); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2b970'; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('T H E   C H A R A C T E R I Z E D   F I N D I N G', W / 2, y + 70);
    ctx.font = '400 34px Georgia,serif'; ctx.fillStyle = '#f0e6d2';
    ctx.fillText('Nested structure + a spectral view: information sorting wins (t \u2248 3.75).', W / 2, y + 150);
    ctx.fillText('Flat structure: no advantage — the negative stands.', W / 2, y + 215);
    ctx.fillStyle = '#a3acb6'; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('Synthetic graphs \u00b7 computational only \u00b7 v12 real annotated networks: not confirmed', W / 2, y + 300);
    ctx.fillStyle = '#a3acb6'; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText('Nested H1 failed \u00b7 flat controls held \u00b7 synthetic nested result only', W / 2, y + 340);
    ctx.fillStyle = '#8eb5cf'; ctx.font = '600 24px system-ui,sans-serif';
    ctx.fillText('public v9\u2013v12 data and correction trail \u00b7 earlier raw outputs incomplete', W / 2, y + 380);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function grade(t) {
    var v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,8,0.72)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    var seed = Math.floor(t * 30);
    for (var i = 0; i < 900; i++) { var x = rnd(i + seed * 13) * W, y = rnd(i + seed * 7 + 50) * H; ctx.fillRect(x, y, 1.4, 1.4); }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * 0.065); ctx.fillRect(0, H * 0.935, W, H * 0.065);
    var fg = ctx.createLinearGradient(0, 0, W, 0);
    fg.addColorStop(0, 'rgba(226,185,112,0)'); fg.addColorStop(0.7, 'rgba(226,185,112,0.08)'); fg.addColorStop(0.82, 'rgba(247,228,180,0.16)'); fg.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, H * 0.66 - 1, W, 2);
  }

  function captionBand(t) {
    if (t >= 83) return;
    var c = caption(t); if (!c) return;
    var maxWidth = W - 100;
    ctx.fillStyle = '#f0e6d2'; ctx.font = '600 30px system-ui,sans-serif'; ctx.textAlign = 'center';
    if (ctx.measureText(c).width <= maxWidth) {
      ctx.fillStyle = 'rgba(5,8,13,0.72)'; ctx.fillRect(0, H * 0.86, W, H * 0.075);
      ctx.fillStyle = '#f0e6d2'; ctx.fillText(c, W / 2, H * 0.905); ctx.textAlign = 'left';
      return;
    }
    var fontSize = 30;
    function linesFor(text) {
      ctx.font = '600 ' + fontSize + 'px system-ui,sans-serif';
      var words = text.split(' '), lines = [''];
      for (var i = 0; i < words.length; i++) {
        var candidate = (lines[lines.length - 1] ? lines[lines.length - 1] + ' ' : '') + words[i];
        if (ctx.measureText(candidate).width > maxWidth && lines[lines.length - 1]) lines.push(words[i]);
        else lines[lines.length - 1] = candidate;
      }
      return lines;
    }
    var lines = linesFor(c);
    while (lines.length > 2 && fontSize > 22) { fontSize -= 1; lines = linesFor(c); }
    ctx.fillStyle = 'rgba(5,8,13,0.76)'; ctx.fillRect(0, H * 0.845, W, H * 0.10);
    ctx.fillStyle = '#f0e6d2'; ctx.font = '600 ' + fontSize + 'px system-ui,sans-serif';
    for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], W / 2, H * 0.88 + i * (fontSize + 5));
    ctx.textAlign = 'left';
  }

  function titles(t) {
    if (t < 9) {
      var a = seg(t, 0.6, 2.2) * (1 - seg(t, 7.6, 9));
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
      ctx.fillStyle = '#e2b970'; ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText('K A Y Y A M A N U   ·   W H Y ,   T W I C E .', W / 2, H * 0.30);
      ctx.fillStyle = '#f0e6d2'; ctx.font = '400 96px Georgia,serif';
      ctx.fillText('The Nested Sort', W / 2, H * 0.42);
      ctx.fillStyle = '#a3acb6'; ctx.font = '400 28px system-ui,sans-serif';
      ctx.fillText('finding hidden hierarchy by information', W / 2, H * 0.49);
      ctx.restore(); ctx.textAlign = 'left';
    }
    if (t >= 83) {
      var b = seg(t, 83.5, 85.5);
      ctx.save(); ctx.fillStyle = 'rgba(3,5,9,' + (0.86 * b) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = b; ctx.textAlign = 'center';
      ctx.fillStyle = '#f0e6d2'; ctx.font = '400 80px Georgia,serif';
      ctx.fillText('A real result, honestly bounded.', W / 2, H * 0.42);
      ctx.fillStyle = '#e2b970'; ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText('MS-IB \u00b7 CHARACTERIZED FINDING \u00b7 SYNTHETIC BENCHMARKS \u00b7 COMPUTATIONAL ONLY', W / 2, H * 0.50);
      ctx.fillStyle = '#a3acb6'; ctx.font = '400 26px system-ui,sans-serif';
      ctx.fillText('kayyamanu.com', W / 2, H * 0.58);
      ctx.restore(); ctx.textAlign = 'left';
    }
  }

  function render(t) {
    if (!ctx) return;
    t = clamp(t, 0, DURATION);
    var cam = camera(t);
    sky(t);
    var netAlpha = 0.9;
    var mode = 'gray';
    if (t >= 9 && t < 22) {
      // question: brief truth reveal, then hidden again
      var reveal = seg(t, 13, 15) * (1 - seg(t, 18, 20));
      mode = reveal > 0.5 ? 'truth' : 'gray';
      netAlpha = 0.55 + 0.45 * seg(t, 9, 11);
    } else if (t >= 22 && t < 42) { mode = 'merge'; netAlpha = 0.8; }
    else if (t >= 42 && t < 58) { mode = 'recovered'; }
    else if (t >= 58 && t < 72) { mode = 'flat'; }
    else if (t >= 72) { netAlpha = 0.35 * (1 - seg(t, 83, 85)); }
    if (t < 9) netAlpha = 0.30;
    drawNet(t, cam, mode, netAlpha);
    methodPanels(t); findingPanel(t); negativePanel(t); claimCard(t);
    grade(t); captionBand(t); titles(t);
  }

  window.__film = { duration: DURATION, render: render, ensure: ensure };
})();