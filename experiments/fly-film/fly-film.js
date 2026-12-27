/* The Fly in the Box — a cinematic short. Presentation only; the physics is the
   established one-dimensional Galilean model from fly-in-box.js:
   v_fly/shore = v_fly/box + v_car/train + v_train/ship + v_ship/shore = 3+30+80+40 = 153 km/h.
   Deterministic render(t) so frames are reproducible. Stylized cinematic animation, not footage. */
(function () {
  'use strict';
  var W = 1920, H = 1080;
  var DURATION = 84;
  var K = 2.0; // world px per (km/h * s)

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return smooth((t - a) / (b - a)); }

  // ---- world motion (shore frame) ----
  var SHIP0 = -1400, TRAIN_REL = 260, CAR_REL = 200;
  function shipX(t) { return SHIP0 + 40 * K * t; }
  function trainX(t) { return shipX(t) + TRAIN_REL + 80 * K * t; }
  function carX(t) { return trainX(t) + CAR_REL + 30 * K * t; }
  function boxX(t) { return carX(t); }
  var BOX_CY = -300, BOX_HW = 95, BOX_HH = 80; // box half-width/height, centre y

  // fly local position relative to box centre (scripted)
  function flyLocal(t) {
    if (t < 20) return { x: 18 * Math.sin(t * 0.9), y: 14 * Math.sin(t * 1.7 + 1), rot: 0, out: 0 };
    if (t < 24) { var u = seg(t, 20, 24); return { x: lerp(0, BOX_HW + 40, u), y: -6 * u, rot: 0, out: u }; }
    if (t < 34) { var v = seg(t, 24, 34); return { x: BOX_HW + 40 - 260 * v, y: -6 + 70 * v + 18 * Math.sin(t * 9), rot: v * 5.5, out: 1, shear: 1 }; }
    if (t < 66) return { x: 0, y: 0, rot: 0, out: 0, hidden: 1 };
    var w = seg(t, 66, 70); return { x: 16 * Math.sin(t * 0.8) * w, y: 12 * Math.sin(t * 1.5) * w, rot: 0, out: 0 };
  }

  // ---- camera keyframes: [t, lock(0 shore /1 box), zoom, yFocus] ----
  var KEYS = [
    [0, 0.8, -430], [6, 0.95, -430], [8.5, 3.1, BOX_CY],
    [20, 3.1, BOX_CY], [22.5, 2.45, BOX_CY - 10], [34, 2.45, BOX_CY - 10],
    [38.5, 0.6, -200], [52, 0.6, -200], [66, 0.62, -210],
    [70.5, 3.0, BOX_CY], [84, 3.0, BOX_CY]
  ];
  function camera(t) {
    var i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    var a = KEYS[i], b = KEYS[i + 1], u = seg(t, a[0], b[0]);
    return { x: boxX(t), y: lerp(a[2], b[2], u), z: lerp(a[1], b[1], u) };
  }

  // ---- captions (burned in) ----
  var CAPS = [
    [0, 6, "One fly. One motion. Seen from many frames."],
    [6, 20, "Inside the box, the air rides along. The fly flies at +3 km/h, undisturbed."],
    [20, 34, "It leaves the box — and meets the still outside air as a 150 km/h wind. Wind shear."],
    [34, 52, "Zoom out: the ship, the train, the car. Each carries the one inside it."],
    [52, 66, "Velocities add: 3 + 30 + 80 + 40 = 153 km/h. The larger frames dominate."],
    [66, 78, "Zoom in: the enclosed air shares the box's motion. That is why the fly can fly inside."],
    [78, 84, "One motion. Many frames. — Established physics: Galilean relativity."]
  ];
  function caption(t) { for (var i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0] && t < CAPS[i][1]) return CAPS[i][2]; return ""; }

  // ---- deterministic pseudo-random ----
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  var canvas, ctx;
  function ensure(c) { canvas = c; ctx = c.getContext('2d'); }

  function sky(t) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#05070d'); g.addColorStop(0.45, '#0a1622'); g.addColorStop(0.72, '#1c2a30'); g.addColorStop(0.86, '#3a3320'); g.addColorStop(1, '#0a1119');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // low sun glow
    var sx = W * 0.80, sy = H * 0.66;
    var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 420);
    sg.addColorStop(0, 'rgba(255,224,160,0.85)'); sg.addColorStop(0.18, 'rgba(226,185,112,0.35)'); sg.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,240,205,0.95)'; ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 7); ctx.fill();
    // stars (fade with altitude)
    for (var i = 0; i < 130; i++) {
      var x = (rnd(i) * W * 1.4 - (camera(t).x * camera(t).z * 0.08) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
      var y = rnd(i + 500) * H * 0.5;
      var a = 0.25 + 0.5 * rnd(i + 900) * (0.6 + 0.4 * Math.sin(t * (0.5 + rnd(i)) + i));
      ctx.fillStyle = 'rgba(220,232,245,' + a.toFixed(3) + ')';
      ctx.fillRect(x, y, 1.6, 1.6);
    }
  }

  function mountains(t, cam) {
    function ridge(p, base, amp, col, seed) {
      var off = cam.x * cam.z * p;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 24) {
        var wx = x + off;
        var y = base - amp * (0.5 + 0.5 * Math.sin(wx * 0.004 + seed)) * (0.6 + 0.4 * Math.sin(wx * 0.011 + seed * 2));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    }
    ridge(0.22, H * 0.60, 120, '#0c161e', 1.3);
    ridge(0.45, H * 0.665, 90, '#0a1219', 4.1);
  }

  function sea(cam) {
    var y0 = H / 2 + (0 - cam.y) * cam.z;
    if (y0 > H) return;
    var g = ctx.createLinearGradient(0, y0, 0, H);
    g.addColorStop(0, '#16303a'); g.addColorStop(1, '#0a161e');
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
    ctx.strokeStyle = 'rgba(226,185,112,0.18)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.stroke();
    // shimmer
    ctx.strokeStyle = 'rgba(226,185,112,0.10)';
    for (var i = 0; i < 14; i++) {
      var yy = y0 + 14 + i * 16; if (yy > H) break;
      var off = (cam.x * cam.z * 0.9 + i * 90) % 240;
      ctx.beginPath();
      for (var x = -off; x < W; x += 240) { ctx.moveTo(x, yy); ctx.lineTo(x + 90, yy); }
      ctx.stroke();
    }
  }

  function world(cam, t, fn) {
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y); fn(); ctx.restore();
  }

  function convoy(t) {
    var sx = shipX(t), tx = trainX(t), cx = carX(t);
    // ship hull
    ctx.fillStyle = '#101c26'; ctx.strokeStyle = 'rgba(226,185,112,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx - 1500, -40); ctx.lineTo(sx + 1500, -40); ctx.lineTo(sx + 1380, 30); ctx.lineTo(sx - 1380, 30); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // deck lights
    ctx.fillStyle = 'rgba(226,185,112,0.5)';
    for (var i = -1400; i <= 1400; i += 120) ctx.fillRect(sx + i, -52, 6, 6);
    // train carriage
    ctx.fillStyle = '#15222e'; ctx.strokeStyle = 'rgba(142,181,207,0.7)'; ctx.lineWidth = 3;
    roundRect(tx - 360, -150, 720, 110, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(226,185,112,0.65)';
    for (var w = -320; w <= 300; w += 80) roundRect(tx + w, -128, 46, 40, 6), ctx.fill();
    // wheels
    ctx.fillStyle = '#0a1119'; ctx.strokeStyle = 'rgba(142,181,207,0.6)';
    [-280, 280].forEach(function (dx) { ctx.beginPath(); ctx.arc(tx + dx, -36, 22, 0, 7); ctx.fill(); ctx.stroke(); });
    // car
    ctx.fillStyle = '#2a2416'; ctx.strokeStyle = 'rgba(226,185,112,0.85)'; ctx.lineWidth = 3;
    roundRect(cx - 150, -222, 300, 72, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0a1119'; ctx.strokeStyle = 'rgba(226,185,112,0.7)';
    [-100, 100].forEach(function (dx) { ctx.beginPath(); ctx.arc(cx + dx, -148, 18, 0, 7); ctx.fill(); ctx.stroke(); });
    // glass box
    var bx = boxX(t);
    var bg = ctx.createLinearGradient(bx - BOX_HW, BOX_CY - BOX_HH, bx + BOX_HW, BOX_CY + BOX_HH);
    bg.addColorStop(0, 'rgba(120,170,200,0.10)'); bg.addColorStop(1, 'rgba(226,185,112,0.06)');
    ctx.fillStyle = bg; ctx.strokeStyle = 'rgba(233,205,150,0.9)'; ctx.lineWidth = 3.5;
    roundRect(bx - BOX_HW, BOX_CY - BOX_HH, BOX_HW * 2, BOX_HH * 2, 8); ctx.fill(); ctx.stroke();
    // interior glow
    var ig = ctx.createRadialGradient(bx, BOX_CY, 0, bx, BOX_CY, BOX_HW * 1.4);
    ig.addColorStop(0, 'rgba(226,185,112,0.12)'); ig.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = ig; ctx.fillRect(bx - BOX_HW, BOX_CY - BOX_HH, BOX_HW * 2, BOX_HH * 2);
  }


  function convoyWide(t) {
    var bx = boxX(t);
    var shipC = bx - 300 - 50 * Math.sin(t * 0.25);
    var trainC = bx - 150 - 25 * Math.sin(t * 0.4 + 1);
    ctx.fillStyle = '#101c26'; ctx.strokeStyle = 'rgba(226,185,112,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(shipC - 760, -40); ctx.lineTo(shipC + 760, -40); ctx.lineTo(shipC + 680, 40); ctx.lineTo(shipC - 680, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(226,185,112,0.5)'; for (var i = -700; i <= 700; i += 90) ctx.fillRect(shipC + i, -54, 7, 7);
    ctx.fillStyle = '#15222e'; ctx.strokeStyle = 'rgba(142,181,207,0.75)'; ctx.lineWidth = 4;
    roundRect(trainC - 300, -160, 600, 120, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(226,185,112,0.65)'; for (var w = -260; w <= 240; w += 70) { roundRect(trainC + w, -138, 44, 44, 6); ctx.fill(); }
    ctx.fillStyle = '#2a2416'; ctx.strokeStyle = 'rgba(226,185,112,0.85)'; ctx.lineWidth = 4;
    roundRect(bx - 150, -232, 300, 80, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(233,205,150,0.9)'; ctx.lineWidth = 4;
    roundRect(bx - BOX_HW, BOX_CY - BOX_HH, BOX_HW * 2, BOX_HH * 2, 8); ctx.stroke();
    if (t < 34 || t >= 52) return;
    ctx.font = '600 30px system-ui,sans-serif';
    ctx.fillStyle = '#c3a6e8'; ctx.fillText('ship \u00b7 40 km/h', shipC - 700, 96);
    ctx.fillStyle = '#8eb5cf'; ctx.fillText('train \u00b7 80 km/h', trainC - 280, -184);
    ctx.fillStyle = '#d8bd8c'; ctx.fillText('car \u00b7 30 km/h', bx - 140, -252);
    ctx.fillStyle = '#e2b970'; ctx.fillText('box + fly', bx - 70, BOX_CY - BOX_HH - 18);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function airMotes(t, cam) {
    // enclosed air rides with the box (nearly still in box frame); outside air streaks past
    var bx = boxX(t);
    ctx.save();
    for (var i = 0; i < 26; i++) {
      var lx = (rnd(i + 40) * 2 - 1) * (BOX_HW - 14);
      var ly = (rnd(i + 80) * 2 - 1) * (BOX_HH - 14);
      var dx = 5 * Math.sin(t * 0.6 + i);
      ctx.fillStyle = 'rgba(180,210,235,0.35)';
      ctx.beginPath(); ctx.arc(bx + lx + dx, BOX_CY + ly + 4 * Math.cos(t * 0.5 + i), 2.4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function fly(t) {
    var f = flyLocal(t); if (f.hidden) return;
    var bx = boxX(t) + f.x, by = BOX_CY + f.y;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(f.rot);
    var flap = Math.sin(t * 40) * 0.6;
    // glow
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 40);
    g.addColorStop(0, 'rgba(247,228,180,0.5)'); g.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill();
    // wings
    ctx.fillStyle = 'rgba(210,230,245,0.55)';
    ctx.save(); ctx.rotate(-0.5 + flap); ctx.beginPath(); ctx.ellipse(-9, -8, 16, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.rotate(0.5 - flap); ctx.beginPath(); ctx.ellipse(9, -8, 16, 6, 0, 0, 7); ctx.fill(); ctx.restore();
    // body
    ctx.fillStyle = '#e2b970'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0a1119'; ctx.beginPath(); ctx.arc(0, -10, 4.5, 0, 7); ctx.fill();
    ctx.restore();
    // wind shear streaks when outside
    if (f.shear) {
      ctx.strokeStyle = 'rgba(220,235,250,0.5)'; ctx.lineWidth = 2;
      for (var i = 0; i < 22; i++) {
        var yy = by - 90 + i * 9 + 6 * Math.sin(t * 7 + i);
        var len = 120 + 160 * rnd(i + 200);
        var xx = bx + 60 + ((t * 900 + i * 130) % 500);
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
      }
    }
  }

  function vectors(t) {
    var u = seg(t, 52, 58); if (u <= 0) return;
    var fade = t > 64 ? 1 - seg(t, 64, 66) : 1;
    ctx.save(); ctx.globalAlpha = fade;
    var x0 = W * 0.13, y0 = H * 0.24, rowH = 62, scale = 5.0, bx = x0 + 380;
    var parts = [["fly (inside the box)", 3, '#e2b970'], ["car (on the train)", 30, '#d8bd8c'], ["train (on the ship)", 80, '#8eb5cf'], ["ship (on the shore)", 40, '#c3a6e8']];
    ctx.font = '600 26px system-ui,sans-serif';
    parts.forEach(function (p, i) {
      var yy = y0 + i * rowH;
      ctx.fillStyle = '#cbd2d7'; ctx.fillText(p[0], x0, yy + 22);
      ctx.fillStyle = p[2]; ctx.fillRect(bx, yy, p[1] * scale * u, 30);
      ctx.fillStyle = '#e9e7e0'; ctx.fillText(p[1] + " km/h", bx + p[1] * scale * u + 16, yy + 22);
    });
    var ty = y0 + 4 * rowH + 24;
    ctx.strokeStyle = 'rgba(226,185,112,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, ty - 16); ctx.lineTo(x0 + 1240, ty - 16); ctx.stroke();
    ctx.fillStyle = '#e2b970'; ctx.font = '700 32px Georgia,serif'; ctx.fillText("fly relative to shore", x0, ty + 26);
    ctx.fillRect(bx, ty + 2, 153 * scale * u, 34);
    ctx.fillStyle = '#f0e6d2'; ctx.fillText("= " + Math.round(153 * u) + " km/h", bx + 153 * scale * u + 16, ty + 30);
    ctx.restore();
  }

  function nestedRings(t) {
    var u = seg(t, 66, 70); if (u <= 0) return;
    var fade = t > 77 ? 1 - seg(t, 77, 79) : 1;
    ctx.save(); ctx.globalAlpha = u * fade;
    var bx = boxX(t), labels = [["shore", 520, '#59b5a4'], ["ship", 430, '#c3a6e8'], ["train", 340, '#8eb5cf'], ["car", 250, '#d8bd8c'], ["box", 160, '#e2b970']];
    ctx.lineWidth = 2;
    labels.forEach(function (L, i) {
      ctx.strokeStyle = L[2]; ctx.globalAlpha = u * fade * (0.35 + 0.13 * i);
      roundRect(bx - L[1], BOX_CY - L[1] * 0.62, L[1] * 2, L[1] * 1.24, 18); ctx.stroke();
    });
    ctx.globalAlpha = u * fade; ctx.fillStyle = '#e2b970'; ctx.font = '600 26px system-ui,sans-serif';
    ctx.fillText("the enclosed air shares the box's motion", bx - 250, BOX_CY + 200);
    ctx.restore();
  }

  function grade(t) {
    // vignette
    var v = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,8,0.72)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // grain
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    var seed = Math.floor(t * 30);
    for (var i = 0; i < 900; i++) { var x = rnd(i + seed * 13) * W, y = rnd(i + seed * 7 + 50) * H; ctx.fillRect(x, y, 1.4, 1.4); }
    // letterbox
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H * 0.065); ctx.fillRect(0, H * 0.935, W, H * 0.065);
    // anamorphic flare
    var fg = ctx.createLinearGradient(0, 0, W, 0);
    fg.addColorStop(0, 'rgba(226,185,112,0)'); fg.addColorStop(0.7, 'rgba(226,185,112,0.10)'); fg.addColorStop(0.82, 'rgba(247,228,180,0.22)'); fg.addColorStop(1, 'rgba(226,185,112,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, H * 0.66 - 1, W, 2);
  }

  function captionBand(t) {
    if (t >= 78) return;
    var c = caption(t); if (!c) return;
    ctx.fillStyle = 'rgba(5,8,13,0.72)'; ctx.fillRect(0, H * 0.86, W, H * 0.075);
    ctx.fillStyle = '#f0e6d2'; ctx.font = '600 30px system-ui,sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c, W / 2, H * 0.905); ctx.textAlign = 'left';
  }

  function titles(t) {
    if (t < 6) {
      var a = seg(t, 0.6, 2.2) * (1 - seg(t, 5, 6));
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
      ctx.fillStyle = '#e2b970'; ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText('K A Y Y A M A N U   ·   W H Y ,   T W I C E .', W / 2, H * 0.34);
      ctx.fillStyle = '#f0e6d2'; ctx.font = '400 92px Georgia,serif';
      ctx.fillText('The Fly in the Box', W / 2, H * 0.45);
      ctx.fillStyle = '#a3acb6'; ctx.font = '400 28px system-ui,sans-serif';
      ctx.fillText('a cinematic explanation of nested motion', W / 2, H * 0.52);
      ctx.restore(); ctx.textAlign = 'left';
    }
    if (t >= 78) {
      var b = seg(t, 78.5, 80.5);
      ctx.save(); ctx.fillStyle = 'rgba(3,5,9,' + (0.82 * b) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = b; ctx.textAlign = 'center';
      ctx.fillStyle = '#f0e6d2'; ctx.font = '400 76px Georgia,serif';
      ctx.fillText('One motion. Many frames.', W / 2, H * 0.44);
      ctx.fillStyle = '#e2b970'; ctx.font = '600 26px system-ui,sans-serif';
      ctx.fillText('ESTABLISHED PHYSICS · GALILEAN RELATIVITY · FRAME DEPENDENCE', W / 2, H * 0.52);
      ctx.fillStyle = '#a3acb6'; ctx.font = '400 26px system-ui,sans-serif';
      ctx.fillText('kayyamanu.com', W / 2, H * 0.60);
      ctx.restore(); ctx.textAlign = 'left';
    }
  }

  function render(t) {
    if (!ctx) return;
    t = clamp(t, 0, DURATION);
    var cam = camera(t);
    sky(t); mountains(t, cam); sea(cam);
    world(cam, t, function () { if (cam.z < 1.2) { if (!(t >= 52 && t < 66)) convoyWide(t); } else convoy(t); airMotes(t, cam); fly(t); nestedRings(t); });
    vectors(t);
    grade(t); captionBand(t); titles(t);
  }

  window.__film = { duration: DURATION, render: render, ensure: ensure };
})();