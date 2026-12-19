/* Kayyamanu review-only prototype. Refs #4.
   Established kinematics schematic and a perceptual-integration illustration.
   No new force law. Hypatia (via Grok Build coding worker). */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root && root.document) api.attach(root);
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  var SCH = {
    trackR: 2.02,
    hullA: 4.15,
    hullB: 3.45,
    carriageLen: 1.52,
    carriageWid: 0.72,
    carLen: 0.62,
    carWid: 0.34,
    shuttleAmp: 0.28,
    boxF: 0.3,
    boxO: 0.22,
    flyAx: 0.07,
    flyAy: 0.048,
    shoreY: 5.15,
    pier: 5.5,
    rollAmp: 8 * Math.PI / 180,
    pitchAmp: 7 * Math.PI / 180,
    rollW: 0.85,
    pitchW: 0.62,
    starThreshold: 2.2,
    starCount: 80
  };

  var FRAME_LABEL = {
    shore: "Shore",
    boat: "Boat",
    train: "Train",
    car: "RC car",
    box: "Glass box",
    fly: "Fly"
  };

  var VIEW_R = {
    shore: 8.5,
    boat: 6.9,
    train: 5.4,
    car: 2.05,
    box: 0.78,
    fly: 0.4
  };

  function defaultParams() {
    return {
      vBoat: 0.62,
      omegaTrain: 0.72,
      shuttleSpeed: 0.42,
      flyMotion: 0.7,
      roll: false,
      pitch: false,
      frame: "shore",
      traces: { shore: true, boat: true, train: true, car: false, box: false },
      vectors: true,
      helix: false,
      skyRate: 12,
      integrate: 0.05
    };
  }

  function add(a, b) { return { x: a.x + b.x, y: a.y + b.y }; }
  function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y }; }
  function mag(v) { return Math.hypot(v.x, v.y); }

  function omegaCross(omega, forward, outward, B) {
    return {
      x: omega * (-forward * B.rx + outward * B.tx),
      y: omega * (-forward * B.ry + outward * B.ty)
    };
  }

  function basisOf(theta) {
    var c = Math.cos(theta);
    var s = Math.sin(theta);
    return { tx: -s, ty: c, rx: c, ry: s };
  }

  function poseAt(t, p) {
    var theta = p.omegaTrain * t;
    var B = basisOf(theta);
    var amp = SCH.shuttleAmp;
    var omegaCar = p.shuttleSpeed / amp;
    var s = amp * Math.sin(omegaCar * t);
    var sDot = p.shuttleSpeed * Math.cos(omegaCar * t);
    var flyMotion = p.flyMotion;
    var w1 = 2.4 * flyMotion;
    var w2 = 3.7 * flyMotion;
    var ph = 0.7;
    var fx = SCH.flyAx * Math.sin(w1 * t);
    var fy = SCH.flyAy * Math.sin(w2 * t + ph);
    var fxDot = SCH.flyAx * w1 * Math.cos(w1 * t);
    var fyDot = SCH.flyAy * w2 * Math.cos(w2 * t + ph);
    var boat = { x: p.vBoat * t, y: 0 };
    var carriage = {
      x: boat.x + SCH.trackR * B.rx,
      y: boat.y + SCH.trackR * B.ry
    };
    var car = {
      x: carriage.x + s * B.tx,
      y: carriage.y + s * B.ty
    };
    var box = { x: car.x, y: car.y };
    var fly = {
      x: box.x + fx * B.tx + fy * B.rx,
      y: box.y + fx * B.ty + fy * B.ry
    };
    var vBoat = { x: p.vBoat, y: 0 };
    var vLoop = {
      x: SCH.trackR * p.omegaTrain * B.tx,
      y: SCH.trackR * p.omegaTrain * B.ty
    };
    var vCarriage = add(vBoat, vLoop);
    var vShuttleTrans = { x: sDot * B.tx, y: sDot * B.ty };
    var vFlyLocal = {
      x: fxDot * B.tx + fyDot * B.rx,
      y: fxDot * B.ty + fyDot * B.ry
    };
    var vShuttleRot = omegaCross(p.omegaTrain, s, 0, B);
    var vFlyRot = omegaCross(p.omegaTrain, fx, fy, B);
    var vCar = add(vCarriage, add(vShuttleTrans, vShuttleRot));
    var vFly = add(vCar, add(vFlyLocal, vFlyRot));
    var rollA = p.roll ? SCH.rollAmp : 0;
    var pitchA = p.pitch ? SCH.pitchAmp : 0;
    var rollAngle = rollA * Math.sin(SCH.rollW * t);
    var pitchAngle = pitchA * Math.sin(SCH.pitchW * t + 1.1);
    var omegaRoll = rollA * SCH.rollW * Math.cos(SCH.rollW * t);
    var omegaPitch = pitchA * SCH.pitchW * Math.cos(SCH.pitchW * t + 1.1);
    var flyBoat = { x: fly.x - boat.x, y: fly.y - boat.y };
    var vZ = omegaRoll * flyBoat.y - omegaPitch * flyBoat.x;
    return {
      t: t,
      theta: theta,
      B: B,
      s: s,
      sDot: sDot,
      fx: fx,
      fy: fy,
      fxDot: fxDot,
      fyDot: fyDot,
      omegaCar: omegaCar,
      boat: boat,
      carriage: carriage,
      car: car,
      box: box,
      fly: fly,
      flyBoat: flyBoat,
      rollAngle: rollAngle,
      pitchAngle: pitchAngle,
      omegaRoll: omegaRoll,
      omegaPitch: omegaPitch,
      vZ: vZ,
      vBoat: vBoat,
      vLoop: vLoop,
      vCarriage: vCarriage,
      vShuttleTrans: vShuttleTrans,
      vShuttleRot: vShuttleRot,
      vFlyLocal: vFlyLocal,
      vFlyRot: vFlyRot,
      vCar: vCar,
      vFly: vFly
    };
  }

  function frameVelocities(pose) {
    var vRelBoat = sub(pose.vFly, pose.vBoat);
    var trainVx = pose.sDot + pose.fxDot;
    var trainVy = pose.fyDot;
    var local = Math.hypot(pose.fxDot, pose.fyDot);
    return {
      shore: { vx: pose.vFly.x, vy: pose.vFly.y, speed: mag(pose.vFly), axes: "shore x, y" },
      boat: { vx: vRelBoat.x, vy: vRelBoat.y, speed: mag(vRelBoat), axes: "axes parallel to the shore (no yaw)" },
      train: { vx: trainVx, vy: trainVy, speed: Math.hypot(trainVx, trainVy), axes: "carriage forward, outward" },
      car: { vx: pose.fxDot, vy: pose.fyDot, speed: local, axes: "car forward, outward" },
      box: { vx: pose.fxDot, vy: pose.fyDot, speed: local, axes: "box forward, outward" },
      fly: { vx: 0, vy: 0, speed: 0, axes: "the fly frame" }
    };
  }

  function containmentOf(pose) {
    var issues = [];
    var B = pose.B;
    var halfL = SCH.carriageLen / 2;
    var halfW = SCH.carriageWid / 2;
    var corners = [[halfL, halfW], [halfL, -halfW], [-halfL, halfW], [-halfL, -halfW]];
    var worst = 0;
    var i;
    for (i = 0; i < corners.length; i++) {
      var f = corners[i][0];
      var o = corners[i][1];
      var x = f * B.tx + o * B.rx + (pose.carriage.x - pose.boat.x);
      var y = f * B.ty + o * B.ry + (pose.carriage.y - pose.boat.y);
      var rho = (x * x) / (SCH.hullA * SCH.hullA) + (y * y) / (SCH.hullB * SCH.hullB);
      if (rho > worst) worst = rho;
    }
    if (worst >= 1) issues.push("carriage corner outside the hull");
    if (Math.abs(pose.s) + SCH.carLen / 2 > halfL + 1e-9) issues.push("RC car extends past the carriage");
    if (SCH.carWid / 2 > halfW + 1e-9) issues.push("RC car wider than the carriage");
    if (Math.abs(pose.fx) > SCH.boxF / 2 + 1e-9 || Math.abs(pose.fy) > SCH.boxO / 2 + 1e-9) {
      issues.push("fly outside the glass box");
    }
    if (SCH.boxF > SCH.carLen + 1e-9 || SCH.boxO > SCH.carWid + 1e-9) issues.push("glass box larger than the RC car");
    var radial = Math.hypot(pose.carriage.x - pose.boat.x, pose.carriage.y - pose.boat.y);
    if (Math.abs(radial - SCH.trackR) > 1e-6) issues.push("carriage left the circular track");
    var cross = (pose.car.x - pose.carriage.x) * B.rx + (pose.car.y - pose.carriage.y) * B.ry;
    if (Math.abs(cross) > 1e-6) issues.push("RC car left the carriage centerline");
    return { ok: issues.length === 0, issues: issues, hullMargin: 1 - worst };
  }

  function report(t, p) {
    var pose = poseAt(t, p);
    var frames = frameVelocities(pose);
    var vRelBoat = sub(pose.vFly, pose.vBoat);
    var parts = [
      { id: "boat", label: "Boat translation", kind: "translating", v: pose.vBoat },
      { id: "loop", label: "Train loop Rω", kind: "rotating", v: pose.vLoop },
      { id: "shuttle", label: "RC shuttle along the carriage", kind: "along a rotating basis", v: pose.vShuttleTrans },
      { id: "shuttleRot", label: "ω × r of the shuttle offset", kind: "rotating", v: pose.vShuttleRot },
      { id: "fly", label: "Fly motion in the box", kind: "local", v: pose.vFlyLocal },
      { id: "flyRot", label: "ω × r of the fly offset", kind: "rotating", v: pose.vFlyRot }
    ];
    var naive = Math.abs(pose.vZ);
    var k;
    for (k = 0; k < parts.length; k++) naive += mag(parts[k].v);
    var vBody = {
      x: (pose.sDot + pose.fxDot) * pose.B.tx + pose.fyDot * pose.B.rx,
      y: (pose.sDot + pose.fxDot) * pose.B.ty + pose.fyDot * pose.B.ry
    };
    var vOm = omegaCross(p.omegaTrain, pose.s + pose.fx, pose.fy, pose.B);
    var identityResidual = mag(sub(pose.vFly, add(pose.vCarriage, add(vBody, vOm))));
    var translationResidual = mag(sub(pose.vFly, add(pose.vBoat, vRelBoat)));
    return {
      pose: pose,
      frames: frames,
      vRelBoat: vRelBoat,
      planSpeed: mag(pose.vFly),
      magSumTwo: mag(pose.vBoat) + mag(vRelBoat),
      parts: parts,
      naive: naive,
      vZ: pose.vZ,
      vBody: vBody,
      vOm: vOm,
      identityResidual: identityResidual,
      translationResidual: translationResidual,
      containment: containmentOf(pose)
    };
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var starCache = null;
  function getStars() {
    if (starCache) return starCache;
    var rand = mulberry32(20261218);
    var stars = [];
    var i;
    for (i = 0; i < SCH.starCount; i++) {
      stars.push({
        az: rand() * Math.PI * 2,
        rho: Math.sqrt(0.02 + rand() * 0.86),
        mag: 0.45 + rand() * 0.55,
        tint: rand()
      });
    }
    starCache = stars;
    return stars;
  }

  function appearance(rateDeg, intervalSec, rho, pixelRadius) {
    var omega = rateDeg * Math.PI / 180;
    var arc = Math.abs(rho) * pixelRadius * Math.abs(omega) * intervalSec;
    return arc < SCH.starThreshold ? "point" : "streak";
  }

  function fmt(n) {
    var v = Math.abs(n) < 5e-5 ? 0 : n;
    return v.toFixed(3);
  }

  function selfTest() {
    var results = [];
    function check(name, pass, detail) {
      results.push({ name: name, pass: !!pass, detail: detail == null ? "" : String(detail) });
    }
    var extremes = [
      {},
      { shuttleSpeed: 0.9, flyMotion: 1, omegaTrain: 1.4, vBoat: 1.2, roll: true, pitch: true },
      { shuttleSpeed: 0, flyMotion: 0, omegaTrain: 0, vBoat: 0 },
      { roll: true, pitch: false, omegaTrain: 0.4, shuttleSpeed: 0.2, flyMotion: 0.3 }
    ];
    var containOk = true;
    var containDetail = "";
    var ei, ti, pose, rep;
    for (ei = 0; ei < extremes.length; ei++) {
      for (ti = 0; ti <= 36; ti++) {
        pose = poseAt(ti * 0.22, Object.assign(defaultParams(), extremes[ei]));
        var c = containmentOf(pose);
        if (!c.ok) {
          containOk = false;
          containDetail = c.issues.join("; ") + " at case " + ei + " t " + (ti * 0.22).toFixed(2);
          break;
        }
      }
      if (!containOk) break;
    }
    check("containment across speeds, roll, and pitch", containOk, containDetail || "carriage in hull, car on carriage, fly in box");

    var p0 = defaultParams();
    var fdBad = 0;
    var fdWorst = 0;
    for (ti = 0; ti <= 8; ti++) {
      var t0 = 0.2 + ti * 0.37;
      var dt = 1e-4;
      var back = poseAt(t0 - dt, p0);
      var fore = poseAt(t0 + dt, p0);
      var mid = poseAt(t0, p0);
      var vx = (fore.fly.x - back.fly.x) / (2 * dt);
      var vy = (fore.fly.y - back.fly.y) / (2 * dt);
      var err = Math.hypot(vx - mid.vFly.x, vy - mid.vFly.y);
      if (err > fdWorst) fdWorst = err;
      if (err > 1e-3) fdBad++;
      var fBack = trainCoord(back);
      var fFore = trainCoord(fore);
      var fErr = Math.hypot((fFore.f - fBack.f) / (2 * dt) - (mid.sDot + mid.fxDot), (fFore.o - fBack.o) / (2 * dt) - mid.fyDot);
      if (fErr > fdWorst) fdWorst = fErr;
      if (fErr > 1e-3) fdBad++;
    }
    check("analytic velocity matches a central difference", fdBad === 0, "worst " + fdWorst.toExponential(2));

    var identBad = 0;
    var identWorst = 0;
    for (ti = 0; ti <= 20; ti++) {
      rep = report(ti * 0.31, p0);
      if (rep.identityResidual > identWorst) identWorst = rep.identityResidual;
      if (rep.translationResidual > identWorst) identWorst = rep.translationResidual;
      if (rep.identityResidual > 1e-8 || rep.translationResidual > 1e-8) identBad++;
    }
    check("vector-addition and ω × r identities", identBad === 0, "residual " + identWorst.toExponential(2));

    var foundExcess = null;
    for (ti = 0; ti <= 48; ti++) {
      rep = report(ti * 0.12, p0);
      var excess = rep.magSumTwo - rep.planSpeed;
      if (excess > 0.08) {
        foundExcess = { t: ti * 0.12, excess: excess, naive: rep.naive - rep.planSpeed };
        break;
      }
    }
    check("raw speed sum exceeds the vector magnitude", !!foundExcess, foundExcess ? ("t=" + foundExcess.t.toFixed(2) + " two-term excess " + foundExcess.excess.toFixed(3)) : "no sample");

    var still = poseAt(2, Object.assign(defaultParams(), { vBoat: 0, omegaTrain: 0, shuttleSpeed: 0, flyMotion: 0, roll: false, pitch: false }));
    check("a still nest has zero fly velocity", mag(still.vFly) < 1e-12 && still.vZ === 0, fmt(mag(still.vFly)));

    var carried = poseAt(2, Object.assign(defaultParams(), { vBoat: 0.5, omegaTrain: 0, shuttleSpeed: 0, flyMotion: 0, roll: false, pitch: false }));
    check("pure boat translation carries the fly at the boat velocity", Math.hypot(carried.vFly.x - 0.5, carried.vFly.y) < 1e-9, fmt(carried.vFly.x) + "," + fmt(carried.vFly.y));

    var rollMismatch = 0;
    var rollVz = 0;
    var pitchVz = 0;
    for (ti = 0; ti <= 24; ti++) {
      var tt = ti * 0.25;
      var plain = poseAt(tt, Object.assign(defaultParams(), { roll: false, pitch: false }));
      var rolled = poseAt(tt, Object.assign(defaultParams(), { roll: true, pitch: false }));
      var pitched = poseAt(tt, Object.assign(defaultParams(), { roll: false, pitch: true }));
      if (Math.hypot(plain.fly.x - rolled.fly.x, plain.fly.y - rolled.fly.y) > 1e-12) rollMismatch++;
      if (Math.hypot(plain.fly.x - pitched.fly.x, plain.fly.y - pitched.fly.y) > 1e-12) rollMismatch++;
      if (Math.abs(rolled.vZ) > rollVz) rollVz = Math.abs(rolled.vZ);
      if (Math.abs(pitched.vZ) > pitchVz) pitchVz = Math.abs(pitched.vZ);
      var expectRoll = SCH.rollAmp * Math.sin(SCH.rollW * tt);
      if (Math.abs(rolled.rollAngle - expectRoll) > 1e-12) rollMismatch++;
    }
    check("roll and pitch leave the plan coordinates unchanged", rollMismatch === 0, "mismatches " + rollMismatch);
    check("roll produces an out-of-plane velocity on some samples", rollVz > 1e-3, "peak |vz| " + rollVz.toFixed(4));
    check("pitch produces an out-of-plane velocity on some samples", pitchVz > 1e-3, "peak |vz| " + pitchVz.toFixed(4));

    var eq = report(1.2, p0);
    check("glass box and RC car report the same fly speed", Math.abs(eq.frames.car.speed - eq.frames.box.speed) < 1e-12, fmt(eq.frames.box.speed));
    check("fly-frame speed is zero", eq.frames.fly.speed === 0, "0");

    check("zero apparent rate stays points at a long interval", appearance(0, 8, 0.9, 180) === "point", appearance(0, 8, 0.9, 180));
    check("a short interval stays points at a high rate", appearance(30, 0.01, 1, 180) === "point", appearance(30, 0.01, 1, 180));
    check("a longer interval at the same rate draws a streak", appearance(30, 3, 0.7, 180) === "streak", appearance(30, 3, 0.7, 180));
    var stars = getStars();
    check("synthetic starfield is seeded and fixed", stars.length === 80 && stars[0].rho === getStars()[0].rho, "count " + stars.length);

    var failed = results.filter(function (r) { return !r.pass; }).length;
    return { passed: results.length - failed, failed: failed, total: results.length, results: results };
  }

  function trainCoord(pose) {
    var dx = pose.fly.x - pose.carriage.x;
    var dy = pose.fly.y - pose.carriage.y;
    return {
      f: dx * pose.B.tx + dy * pose.B.ty,
      o: dx * pose.B.rx + dy * pose.B.ry
    };
  }

  function attach(win) {
    win.__kayyamanuPrototype = api;
    var doc = win.document;
    function boot() {
      var state = defaultParams();
      state.paused = false;
      var t = 0.6;
      var history = [];
      var nextSample = t;
      var lastNow = 0;
      var looping = false;
      var lastStatus = 0;
      var reduced = false;
      try {
        reduced = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
      } catch (err) {
        reduced = false;
      }
      if (reduced) state.paused = true;

      var boatCanvas = doc.getElementById("boat-canvas");
      var attitudeCanvas = doc.getElementById("attitude-canvas");
      var helixCanvas = doc.getElementById("helix-canvas");
      var addCanvas = doc.getElementById("add-canvas");
      var starCanvas = doc.getElementById("star-canvas");

      function prep(canvas) {
        var rect = canvas.getBoundingClientRect();
        var dpr = Math.min(win.devicePixelRatio || 1, 2);
        var cssW = Math.max(1, rect.width);
        var cssH = Math.max(1, rect.height);
        var bw = Math.max(1, Math.round(cssW * dpr));
        var bh = Math.max(1, Math.round(cssH * dpr));
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        var ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cssW, cssH);
        return { ctx: ctx, w: cssW, h: cssH };
      }

      function cameraFor(pose) {
        var frame = state.frame;
        if (frame === "shore") {
          var pier = Math.round(pose.boat.x / SCH.pier) * SCH.pier;
          return {
            origin: { x: pier, y: 0.55 },
            ux: 1, uy: 0, vx: 0, vy: 1,
            note: "Screen +x is shore +x, the translation direction. The window recenters on fixed piers."
          };
        }
        if (frame === "boat") {
          return {
            origin: { x: pose.boat.x, y: 0.55 },
            ux: 1, uy: 0, vx: 0, vy: 1,
            note: "Screen axes stay parallel to the shore. The hull is held in place."
          };
        }
        var origin = pose.carriage;
        if (frame === "car") origin = pose.car;
        if (frame === "box") origin = pose.box;
        if (frame === "fly") origin = pose.fly;
        return {
          origin: origin,
          ux: pose.B.tx, uy: pose.B.ty,
          vx: pose.B.rx, vy: pose.B.ry,
          note: "Screen +x is carriage forward. Screen +y is outward on the track. The basis is rotating."
        };
      }

      function mapper(cam, scale, cx, cy) {
        return function (pt) {
          var dx = pt.x - cam.origin.x;
          var dy = pt.y - cam.origin.y;
          return {
            x: cx + (dx * cam.ux + dy * cam.uy) * scale,
            y: cy - (dx * cam.vx + dy * cam.vy) * scale
          };
        };
      }

      function ellipsePoints(cx, cy, a, b, n) {
        var pts = [];
        var i;
        for (i = 0; i <= n; i++) {
          var ang = (i / n) * Math.PI * 2;
          pts.push({ x: cx + a * Math.cos(ang), y: cy + b * Math.sin(ang) });
        }
        return pts;
      }

      function circlePoints(cx, cy, r, n) {
        return ellipsePoints(cx, cy, r, r, n);
      }

      function strokeWorld(ctx, map, pts, color, width, dash) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash || []);
        ctx.beginPath();
        var i;
        for (i = 0; i < pts.length; i++) {
          var s = map(pts[i]);
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      function fillWorld(ctx, map, pts, color) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        var i;
        for (i = 0; i < pts.length; i++) {
          var s = map(pts[i]);
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      function rectCorners(origin, B, f0, f1, o0, o1) {
        return [
          { x: origin.x + f0 * B.tx + o0 * B.rx, y: origin.y + f0 * B.ty + o0 * B.ry },
          { x: origin.x + f1 * B.tx + o0 * B.rx, y: origin.y + f1 * B.ty + o0 * B.ry },
          { x: origin.x + f1 * B.tx + o1 * B.rx, y: origin.y + f1 * B.ty + o1 * B.ry },
          { x: origin.x + f0 * B.tx + o1 * B.rx, y: origin.y + f0 * B.ty + o1 * B.ry }
        ];
      }

      function pill(ctx, x, y, text) {
        ctx.save();
        ctx.font = "11px system-ui, Segoe UI, sans-serif";
        var w = ctx.measureText(text).width + 10;
        var left = Math.max(4, Math.min(x, ctx.canvas.clientWidth - w - 4));
        ctx.fillStyle = "rgba(10, 17, 25, 0.84)";
        ctx.fillRect(left, y - 12, w, 16);
        ctx.strokeStyle = "rgba(226, 185, 112, 0.45)";
        ctx.strokeRect(left, y - 12, w, 16);
        ctx.fillStyle = "#e9e7e0";
        ctx.fillText(text, left + 5, y);
        ctx.restore();
      }

      function drawArrow(ctx, x0, y0, x1, y1, color, dash, width) {
        var dx = x1 - x0;
        var dy = y1 - y0;
        var len = Math.hypot(dx, dy);
        if (len < 2) return;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = width || 1.7;
        ctx.setLineDash(dash || []);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.setLineDash([]);
        var ux = dx / len;
        var uy = dy / len;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - 9 * ux + 4.2 * uy, y1 - 9 * uy - 4.2 * ux);
        ctx.lineTo(x1 - 9 * ux - 4.2 * uy, y1 - 9 * uy + 4.2 * ux);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      function traceShorePoint(sample, kind, pose) {
        var B = pose.B;
        if (kind === "shore") return sample.fly;
        if (kind === "boat") {
          return { x: pose.boat.x + sample.relBoat.x, y: pose.boat.y + sample.relBoat.y };
        }
        if (kind === "train") {
          return {
            x: pose.carriage.x + sample.relTrain.f * B.tx + sample.relTrain.o * B.rx,
            y: pose.carriage.y + sample.relTrain.f * B.ty + sample.relTrain.o * B.ry
          };
        }
        var origin = kind === "box" ? pose.box : pose.car;
        return {
          x: origin.x + sample.relCar.f * B.tx + sample.relCar.o * B.rx,
          y: origin.y + sample.relCar.f * B.ty + sample.relCar.o * B.ry
        };
      }

      function drawPlan(rep) {
        var view = prep(boatCanvas);
        var ctx = view.ctx;
        var pose = rep.pose;
        var cam = cameraFor(pose);
        var scale = (Math.min(view.w, view.h) * 0.46) / VIEW_R[state.frame];
        var map = mapper(cam, scale, view.w / 2, view.h / 2);
        var placedLabels = [];
        function safePill(x, y, text) {
          if (y < 58 || y > view.h - 36 || x < 4 || x > view.w - 12) return;
          var n;
          for (n = 0; n < placedLabels.length; n++) {
            if (Math.hypot(placedLabels[n].x - x, placedLabels[n].y - y) < 26) return;
          }
          placedLabels.push({ x: x, y: y });
          pill(ctx, x, y, text);
        }
        ctx.fillStyle = "#102838";
        ctx.fillRect(0, 0, view.w, view.h);
        var land = [
          { x: pose.boat.x - 40, y: SCH.shoreY },
          { x: pose.boat.x + 40, y: SCH.shoreY },
          { x: pose.boat.x + 40, y: SCH.shoreY + 30 },
          { x: pose.boat.x - 40, y: SCH.shoreY + 30 }
        ];
        fillWorld(ctx, map, land, "#1a2420");
        strokeWorld(ctx, map, [land[0], land[1]], "#e2b970", 1.4, []);
        var pierIndex = Math.round(pose.boat.x / SCH.pier);
        var pi;
        for (pi = pierIndex - 3; pi <= pierIndex + 3; pi++) {
          var px = pi * SCH.pier;
          fillWorld(ctx, map, [
            { x: px - 0.18, y: SCH.shoreY },
            { x: px + 0.18, y: SCH.shoreY },
            { x: px + 0.18, y: SCH.shoreY - 1.25 },
            { x: px - 0.18, y: SCH.shoreY - 1.25 }
          ], "#6d6248");
        }
        var hull = ellipsePoints(pose.boat.x, pose.boat.y, SCH.hullA, SCH.hullB, 72);
        fillWorld(ctx, map, hull, "rgba(70, 96, 112, 0.72)");
        strokeWorld(ctx, map, hull, "#d5e2ea", 2, []);
        var floor = ellipsePoints(pose.boat.x, pose.boat.y, SCH.hullA - 0.28, SCH.hullB - 0.28, 64);
        strokeWorld(ctx, map, floor, "rgba(213, 226, 234, 0.35)", 1, [5, 4]);
        strokeWorld(ctx, map, circlePoints(pose.boat.x, pose.boat.y, SCH.trackR - 0.16, 80), "rgba(142, 181, 207, 0.85)", 1.4, []);
        strokeWorld(ctx, map, circlePoints(pose.boat.x, pose.boat.y, SCH.trackR + 0.16, 80), "rgba(226, 185, 112, 0.8)", 1.4, []);

        var styles = {
          shore: { color: "#e2b970", dash: [], label: "Shore frame" },
          boat: { color: "#8eb5cf", dash: [9, 6], label: "Boat frame" },
          train: { color: "#e9e7e0", dash: [1.4, 4.2], label: "Train frame" },
          car: { color: "#d7c4a2", dash: [11, 4, 2, 4], label: "RC car frame" },
          box: { color: "#d7edff", dash: [], label: "Glass box frame" }
        };
        var order = ["shore", "boat", "train", "car", "box"];
        var activeTraces = [];
        var oi;
        for (oi = 0; oi < order.length; oi++) {
          var kind = order[oi];
          if (!state.traces[kind] || history.length < 2) continue;
          activeTraces.push(kind);
          var style = styles[kind];
          ctx.save();
          ctx.strokeStyle = style.color;
          ctx.fillStyle = style.color;
          ctx.lineWidth = 1.6;
          ctx.setLineDash(style.dash);
          ctx.beginPath();
          var started = false;
          var hi;
          for (hi = 0; hi < history.length; hi++) {
            var sp = map(traceShorePoint(history[hi], kind, pose));
            if (kind === "box") {
              if (hi % 4 === 0) {
                ctx.moveTo(sp.x + 3.2, sp.y);
                ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
              }
            } else if (!started) {
              ctx.moveTo(sp.x, sp.y);
              started = true;
            } else ctx.lineTo(sp.x, sp.y);
          }
          if (kind === "box") ctx.stroke();
          else if (started) ctx.stroke();
          ctx.restore();
        }

        var halfL = SCH.carriageLen / 2;
        var halfW = SCH.carriageWid / 2;
        var carriageRect = rectCorners(pose.carriage, pose.B, -halfL, halfL, -halfW, halfW);
        fillWorld(ctx, map, carriageRect, "#9aafbc");
        strokeWorld(ctx, map, carriageRect.concat([carriageRect[0]]), "#e7eef3", 1.5, []);
        var wheelF = [-(halfL - 0.16), halfL - 0.16];
        var wheelO = [-0.16, 0.16];
        var wf, wo;
        for (wf = 0; wf < wheelF.length; wf++) {
          for (wo = 0; wo < wheelO.length; wo++) {
            var wheel = map({
              x: pose.carriage.x + wheelF[wf] * pose.B.tx + wheelO[wo] * pose.B.rx,
              y: pose.carriage.y + wheelF[wf] * pose.B.ty + wheelO[wo] * pose.B.ry
            });
            ctx.beginPath();
            ctx.fillStyle = "#1b2832";
            ctx.arc(wheel.x, wheel.y, Math.max(1.6, 0.07 * scale), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        var carRect = rectCorners(pose.car, pose.B, -SCH.carLen / 2, SCH.carLen / 2, -SCH.carWid / 2, SCH.carWid / 2);
        fillWorld(ctx, map, carRect, "#b08c60");
        strokeWorld(ctx, map, carRect.concat([carRect[0]]), "#e2b970", 1.4, []);
        var boxRect = rectCorners(pose.box, pose.B, -SCH.boxF / 2, SCH.boxF / 2, -SCH.boxO / 2, SCH.boxO / 2);
        fillWorld(ctx, map, boxRect, "rgba(142, 181, 207, 0.22)");
        strokeWorld(ctx, map, boxRect.concat([boxRect[0]]), "#d7edff", 1.6, []);

        var flyS = map(pose.fly);
        var flyAhead = map({
          x: pose.fly.x + pose.B.tx * 0.08,
          y: pose.fly.y + pose.B.ty * 0.08
        });
        var flyAng = Math.atan2(flyAhead.y - flyS.y, flyAhead.x - flyS.x);
        ctx.save();
        ctx.translate(flyS.x, flyS.y);
        ctx.fillStyle = "#e2b970";
        var bodyRx = 0.032 * scale;
        var bodyRy = 0.02 * scale;
        ctx.beginPath();
        if (bodyRx < 1.4) ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
        else ctx.ellipse(0, 0, bodyRx, bodyRy, flyAng, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (state.vectors) {
          var fr = rep.frames[state.frame];
          var shoreV;
          if (state.frame === "shore" || state.frame === "boat") shoreV = { x: fr.vx, y: fr.vy };
          else if (state.frame === "fly") {
            shoreV = {
              x: -(pose.fxDot * pose.B.tx + pose.fyDot * pose.B.rx),
              y: -(pose.fxDot * pose.B.ty + pose.fyDot * pose.B.ry)
            };
          } else {
            shoreV = {
              x: fr.vx * pose.B.tx + fr.vy * pose.B.rx,
              y: fr.vx * pose.B.ty + fr.vy * pose.B.ry
            };
          }
          var pxPer = 26;
          var ax = shoreV.x * pxPer;
          var ay = -shoreV.y * pxPer;
          var alen = Math.hypot(ax, ay);
          if (alen > 88) {
            ax *= 88 / alen;
            ay *= 88 / alen;
          }
          var arrowColor = state.frame === "fly" ? "#d7edff" : "#e2b970";
          var arrowDash = state.frame === "fly" ? [2, 3] : [];
          drawArrow(ctx, flyS.x, flyS.y, flyS.x + ax, flyS.y + ay, arrowColor, arrowDash, 1.8);
          if (alen >= 2) {
            safePill(flyS.x + ax + 8, flyS.y + ay - 10, state.frame === "fly" ? "Box relative to the fly" : ("Fly vs " + FRAME_LABEL[state.frame]));
          }
        }

        var shoreLabel = map({ x: pose.boat.x - 0.2, y: SCH.shoreY + 0.55 });
        safePill(shoreLabel.x, shoreLabel.y, "Shore");
        var waterLabel = map({ x: pose.boat.x + 1.6, y: (SCH.shoreY + SCH.hullB) * 0.5 });
        safePill(waterLabel.x, waterLabel.y, "Water");
        var hullLabel = map({ x: pose.boat.x - SCH.hullA + 0.35, y: pose.boat.y - 0.55 });
        safePill(hullLabel.x, hullLabel.y, "Cutaway hull");
        var carriageLabel = map({
          x: pose.carriage.x + pose.B.rx * (halfW + 0.45),
          y: pose.carriage.y + pose.B.ry * (halfW + 0.45)
        });
        safePill(carriageLabel.x, carriageLabel.y, "Train carriage");
        if (scale > 48) {
          safePill(map(pose.car).x + 10, map(pose.car).y - 16, "RC car");
          safePill(map(pose.box).x + 10, map(pose.box).y + 18, "Glass box");
          safePill(flyS.x + 12, flyS.y + 6, "Fly");
        }

        var legendW = 132;
        var legendH = 10 + Math.max(1, activeTraces.length) * 16;
        var legendX = view.w - legendW - 8;
        var legendY = 8;
        if (activeTraces.length) {
          ctx.save();
          ctx.fillStyle = "rgba(10, 17, 25, 0.88)";
          ctx.fillRect(legendX, legendY, legendW, legendH);
          ctx.strokeStyle = "rgba(226, 185, 112, 0.45)";
          ctx.strokeRect(legendX, legendY, legendW, legendH);
          ctx.font = "11px system-ui, Segoe UI, sans-serif";
          var li;
          for (li = 0; li < activeTraces.length; li++) {
            var st = styles[activeTraces[li]];
            var ly = legendY + 14 + li * 16;
            ctx.save();
            ctx.strokeStyle = st.color;
            ctx.fillStyle = st.color;
            ctx.lineWidth = 1.6;
            ctx.setLineDash(st.dash);
            if (activeTraces[li] === "box") {
              ctx.setLineDash([]);
              ctx.beginPath();
              ctx.arc(legendX + 10, ly - 3, 2.4, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.moveTo(legendX + 6, ly - 3);
              ctx.lineTo(legendX + 28, ly - 3);
              ctx.stroke();
            }
            ctx.restore();
            ctx.fillStyle = "#e9e7e0";
            ctx.fillText(st.label, legendX + 34, ly);
          }
          ctx.restore();
        }

        ctx.fillStyle = "#e9e7e0";
        ctx.font = "12px system-ui, Segoe UI, sans-serif";
        ctx.fillText("Frame: " + FRAME_LABEL[state.frame], 10, 18);
        ctx.font = "11px system-ui, Segoe UI, sans-serif";
        ctx.fillStyle = "#a3acb6";
        var noteW = Math.max(96, view.w - legendW - 28);
        wrapText(ctx, cam.note, 10, 34, noteW, 14);

        var barSu = 0.1;
        var barChoices = [0.1, 0.2, 0.5, 1, 2];
        var bi;
        for (bi = 0; bi < barChoices.length; bi++) {
          if (barChoices[bi] * scale <= Math.min(110, view.w * 0.26)) barSu = barChoices[bi];
        }
        var barPx = barSu * scale;
        var sentence = view.w < 520
          ? "Nest: fly, box, RC car, carriage, hull"
          : "Fly in the box · box on the RC car · car on the carriage · train in the hull";
        ctx.font = "11px system-ui, Segoe UI, sans-serif";
        var sentenceMax = view.w - barPx - 28;
        while (sentence.length > 18 && ctx.measureText(sentence).width > sentenceMax) sentence = sentence.slice(0, -2);
        if (sentence.charAt(sentence.length - 1) !== "." && sentence.indexOf("hull") === -1) sentence += "…";
        ctx.fillStyle = "#c5d0d8";
        ctx.fillText(sentence, 10, view.h - 12);
        var barX = view.w - barPx - 10;
        ctx.strokeStyle = "#e2b970";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(barX, view.h - 16);
        ctx.lineTo(barX + barPx, view.h - 16);
        ctx.stroke();
        ctx.fillStyle = "#e2b970";
        ctx.fillText(barSu + " su", barX, view.h - 22);
      }

      function wrapText(ctx, text, x, y, maxW, lineH) {
        var words = text.split(" ");
        var line = "";
        var i;
        for (i = 0; i < words.length; i++) {
          var trial = line ? line + " " + words[i] : words[i];
          if (ctx.measureText(trial).width > maxW && line) {
            ctx.fillText(line, x, y);
            line = words[i];
            y += lineH;
          } else line = trial;
        }
        if (line) ctx.fillText(line, x, y);
      }

      function drawAttitude(pose) {
        var view = prep(attitudeCanvas);
        var ctx = view.ctx;
        ctx.fillStyle = "#101a24";
        ctx.fillRect(0, 0, view.w, view.h);
        var stacked = view.w < 520;
        if (stacked) {
          drawRear(ctx, 0, 0, view.w, view.h / 2, pose);
          drawSide(ctx, 0, view.h / 2, view.w, view.h / 2, pose);
        } else {
          drawRear(ctx, 0, 0, view.w / 2, view.h, pose);
          ctx.strokeStyle = "#31404c";
          ctx.beginPath();
          ctx.moveTo(view.w / 2, 8);
          ctx.lineTo(view.w / 2, view.h - 8);
          ctx.stroke();
          drawSide(ctx, view.w / 2, 0, view.w / 2, view.h, pose);
        }
      }

      function localBoat(ctx, cx, cy, scale, angle, profile, interior) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-angle);
        ctx.scale(scale, scale);
        ctx.beginPath();
        var i;
        for (i = 0; i < profile.length; i++) {
          if (i === 0) ctx.moveTo(profile[i][0], profile[i][1]);
          else ctx.lineTo(profile[i][0], profile[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(89, 116, 132, 0.9)";
        ctx.fill();
        ctx.strokeStyle = "#d5e2ea";
        ctx.lineWidth = 1.4 / scale;
        ctx.stroke();
        interior(ctx);
        ctx.restore();
      }

      function drawInteriorCue(ctx) {
        ctx.strokeStyle = "#e2b970";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-28, 2);
        ctx.lineTo(28, 2);
        ctx.stroke();
        ctx.fillStyle = "#9aafbc";
        ctx.fillRect(-8, -3, 16, 8);
        ctx.fillStyle = "#b08c60";
        ctx.fillRect(-4, -1, 8, 5);
        ctx.strokeStyle = "#d7edff";
        ctx.strokeRect(-2, 0, 4, 3);
        ctx.fillStyle = "#e2b970";
        ctx.beginPath();
        ctx.arc(0, 1.2, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      function drawRear(ctx, x, y, w, h, pose) {
        var base = y + h * 0.72;
        var cx = x + w / 2;
        ctx.fillStyle = "#102838";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#1a2420";
        ctx.fillRect(x, base, w, h - (base - y));
        ctx.strokeStyle = "#e2b970";
        ctx.beginPath();
        ctx.moveTo(x + 8, base);
        ctx.lineTo(x + w - 8, base);
        ctx.stroke();
        var profile = [];
        var a;
        for (a = 0; a <= 24; a++) {
          var ang = Math.PI + (a / 24) * Math.PI;
          profile.push([Math.cos(ang) * 46, 16 + Math.sin(ang) * 26]);
        }
        profile.push([46, 16], [-46, 16]);
        localBoat(ctx, cx, base - 18, 1, pose.rollAngle, profile, drawInteriorCue);
        ctx.fillStyle = "#e9e7e0";
        ctx.font = "12px system-ui, Segoe UI, sans-serif";
        ctx.fillText("Rear cue — optional roll", x + 10, y + 16);
        ctx.fillStyle = "#a3acb6";
        ctx.fillText("roll " + (pose.rollAngle * 180 / Math.PI).toFixed(1) + "°", x + 10, y + 32);
      }

      function drawSide(ctx, x, y, w, h, pose) {
        var base = y + h * 0.72;
        var cx = x + w / 2;
        ctx.fillStyle = "#102838";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#1a2420";
        ctx.fillRect(x, base, w, Math.max(0, y + h - base));
        ctx.strokeStyle = "#e2b970";
        ctx.beginPath();
        ctx.moveTo(x + 8, base);
        ctx.lineTo(x + w - 8, base);
        ctx.stroke();
        var profile = [[-58, 6], [34, 6], [62, -2], [40, -18], [-50, -18], [-62, -4]];
        localBoat(ctx, cx, base - 16, 1, pose.pitchAngle, profile, function (c) {
          drawInteriorCue(c);
        });
        ctx.fillStyle = "#e9e7e0";
        ctx.font = "12px system-ui, Segoe UI, sans-serif";
        ctx.fillText("Side cue — optional pitch", x + 10, y + 16);
        ctx.fillStyle = "#a3acb6";
        ctx.fillText("pitch " + (pose.pitchAngle * 180 / Math.PI).toFixed(1) + "°  ·  waterline fixed", x + 10, y + 32);
      }

      function drawHelix() {
        var panel = doc.getElementById("helix-panel");
        if (!panel || panel.hidden) return;
        var view = prep(helixCanvas);
        if (view.w < 4 || view.h < 4) return;
        var ctx = view.ctx;
        ctx.fillStyle = "#0d1722";
        ctx.fillRect(0, 0, view.w, view.h);
        var s = Math.min(view.w, view.h) * 0.16;
        var originX = view.w * 0.42;
        var originY = view.h * 0.62;
        function proj(x, y, z) {
          return {
            x: originX + (x + z * 0.55) * s,
            y: originY - (y * 0.42 - z * 0.62) * s
          };
        }
        ctx.strokeStyle = "#a3acb6";
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        var z0 = proj(0, 0, -0.4);
        var z1 = proj(0, 0, 7.2);
        ctx.moveTo(z0.x, z0.y);
        ctx.lineTo(z1.x, z1.y);
        ctx.stroke();
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = "#8eb5cf";
        ctx.beginPath();
        var k;
        for (k = 0; k <= 64; k++) {
          var a = (k / 64) * Math.PI * 2;
          var p = proj(Math.cos(a), Math.sin(a), 0);
          if (k === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#e2b970";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        for (k = 0; k <= 180; k++) {
          var u = (k / 180) * Math.PI * 6;
          var h = proj(Math.cos(u), Math.sin(u), u * 0.28);
          if (k === 0) ctx.moveTo(h.x, h.y);
          else ctx.lineTo(h.x, h.y);
        }
        ctx.stroke();
        var uNow = (t * 1.3) % (Math.PI * 6);
        var dot = proj(Math.cos(uNow), Math.sin(uNow), uNow * 0.28);
        ctx.fillStyle = "#e2b970";
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e9e7e0";
        ctx.font = "12px system-ui, Segoe UI, sans-serif";
        ctx.fillText("Helix — established kinematics", 10, 18);
        ctx.fillStyle = "#a3acb6";
        ctx.fillText("Dashed circle: path in the plane. Dotted axis: the normal.", 10, 36);
        pill(ctx, z1.x + 6, z1.y, "Normal");
      }

      function drawAddition(rep) {
        var view = prep(addCanvas);
        var ctx = view.ctx;
        ctx.fillStyle = "#0d1722";
        ctx.fillRect(0, 0, view.w, view.h);
        var mid = view.w * 0.52;
        ctx.strokeStyle = "#31404c";
        ctx.beginPath();
        ctx.moveTo(mid, 10);
        ctx.lineTo(mid, view.h - 10);
        ctx.stroke();
        ctx.font = "12px system-ui, Segoe UI, sans-serif";
        ctx.fillStyle = "#e9e7e0";
        ctx.fillText("Vector addition", 10, 16);
        ctx.fillText("Raw speeds end to end", mid + 10, 16);
        var v1 = rep.pose.vBoat;
        var v2 = rep.vRelBoat;
        var span = Math.max(mag(v1), mag(v2), mag(rep.pose.vFly), 0.001);
        var room = Math.min(mid - 36, view.h - 58);
        var sc = room / (span * 2.3);
        var ox = 28;
        var oy = view.h * 0.62;
        function tip(fromx, fromy, v) {
          return { x: fromx + v.x * sc, y: fromy - v.y * sc };
        }
        var p1 = tip(ox, oy, v1);
        var p2 = tip(p1.x, p1.y, v2);
        drawArrow(ctx, ox, oy, p1.x, p1.y, "#8eb5cf", [], 1.7);
        drawArrow(ctx, p1.x, p1.y, p2.x, p2.y, "#e2b970", [6, 4], 1.7);
        drawArrow(ctx, ox, oy, p2.x, p2.y, "#e9e7e0", [], 1.3);
        ctx.fillStyle = "#8eb5cf";
        ctx.fillText("boat", p1.x + 4, p1.y);
        ctx.fillStyle = "#e2b970";
        ctx.fillText("fly vs boat", Math.min(p2.x + 4, mid - 78), p2.y);
        ctx.fillStyle = "#e9e7e0";
        ctx.fillText("shore", ox, oy + 16);

        var usable = view.w - mid - 24;
        var magSum = mag(v1) + mag(v2);
        var trueMag = mag(rep.pose.vFly);
        var unit = usable / Math.max(magSum, 0.001);
        var yBar = 58;
        ctx.fillStyle = "#8eb5cf";
        ctx.fillRect(mid + 12, yBar, Math.max(0, mag(v1) * unit), 14);
        ctx.fillStyle = "#e2b970";
        ctx.fillRect(mid + 12 + mag(v1) * unit, yBar, Math.max(0, mag(v2) * unit), 14);
        ctx.strokeStyle = "#e7c68b";
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(mid + 12, yBar, Math.max(0, magSum * unit), 14);
        ctx.setLineDash([]);
        ctx.fillStyle = "#a3acb6";
        ctx.fillText("|" + "boat| + |fly vs boat|  (not a velocity)", mid + 12, yBar - 8);
        ctx.fillStyle = "#e9e7e0";
        ctx.fillRect(mid + 12, yBar + 42, Math.max(0, trueMag * unit), 14);
        ctx.fillStyle = "#e9e7e0";
        ctx.fillText("true plan speed  " + fmt(trueMag) + " su/s", mid + 12, yBar + 72);
        ctx.fillStyle = "#e7c68b";
        ctx.fillText("magnitude sum  " + fmt(magSum) + " su/s", mid + 12, yBar + 28);
      }

      function drawStars() {
        var view = prep(starCanvas);
        var ctx = view.ctx;
        var g = ctx.createRadialGradient(view.w * 0.5, view.h * 0.45, 20, view.w * 0.5, view.h * 0.5, Math.max(view.w, view.h) * 0.7);
        g.addColorStop(0, "#1a2c3c");
        g.addColorStop(1, "#070d14");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, view.w, view.h);
        var cx = view.w / 2;
        var cy = view.h / 2 + 6;
        var pixelRadius = Math.min(view.w, view.h) * 0.44;
        var rate = state.skyRate;
        var interval = state.integrate;
        var omega = rate * Math.PI / 180;
        var stars = getStars();
        var counts = { point: 0, streak: 0 };
        var hi = 0;
        var best = 1e9;
        var i;
        for (i = 0; i < stars.length; i++) {
          if (Math.abs(stars[i].rho - 0.68) < best) {
            best = Math.abs(stars[i].rho - 0.68);
            hi = i;
          }
        }
        for (i = 0; i < stars.length; i++) {
          var star = stars[i];
          var kind = appearance(rate, interval, star.rho, pixelRadius);
          counts[kind]++;
          var color = star.tint < 0.33 ? "#e9e7e0" : (star.tint < 0.66 ? "#d9c7a2" : "#9fb8d1");
          var highlight = i === hi;
          if (kind === "point") {
            var az = star.az + omega * t;
            var x = cx + Math.cos(az) * star.rho * pixelRadius;
            var y = cy + Math.sin(az) * star.rho * pixelRadius;
            ctx.fillStyle = highlight ? "#e2b970" : color;
            ctx.beginPath();
            ctx.arc(x, y, (highlight ? 3.4 : 1.3) + star.mag, 0, Math.PI * 2);
            ctx.fill();
          } else {
            var az1 = star.az + omega * t;
            var az0 = star.az + omega * (t - interval);
            var swept = Math.abs(az1 - az0);
            var n = Math.max(2, Math.min(140, Math.ceil(swept / (Math.PI / 48))));
            ctx.beginPath();
            var s;
            for (s = 0; s <= n; s++) {
              var azs = az0 + (az1 - az0) * (s / n);
              var xs = cx + Math.cos(azs) * star.rho * pixelRadius;
              var ys = cy + Math.sin(azs) * star.rho * pixelRadius;
              if (s === 0) ctx.moveTo(xs, ys);
              else ctx.lineTo(xs, ys);
            }
            ctx.strokeStyle = highlight ? "#e2b970" : color;
            ctx.lineWidth = highlight ? 2.2 : 1.15;
            ctx.lineCap = "round";
            ctx.stroke();
          }
        }
        ctx.strokeStyle = "#e2b970";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy);
        ctx.lineTo(cx + 8, cy);
        ctx.moveTo(cx, cy - 8);
        ctx.lineTo(cx, cy + 8);
        ctx.stroke();
        pill(ctx, cx + 10, cy - 10, "Apparent pole");
        ctx.fillStyle = "#e9e7e0";
        ctx.font = "12px system-ui, Segoe UI, sans-serif";
        ctx.fillText("Synthetic starfield — perceptual integration", 10, 18);
        var mode;
        if (counts.streak === 0) mode = "Discrete points";
        else if (counts.point === 0) mode = "Curved streaks / lines";
        else mode = "Mixed: points near the pole, curved streaks farther out";
        return { counts: counts, mode: mode, pixelRadius: pixelRadius };
      }

      function clearHistory() {
        history = [];
        nextSample = t;
      }

      function sample(pose) {
        if (t + 1e-9 < nextSample && history.length) return;
        nextSample = t + 0.05;
        history.push({
          t: t,
          fly: { x: pose.fly.x, y: pose.fly.y },
          relBoat: { x: pose.flyBoat.x, y: pose.flyBoat.y },
          relTrain: { f: pose.s + pose.fx, o: pose.fy },
          relCar: { f: pose.fx, o: pose.fy }
        });
        if (history.length > 280) history.shift();
      }

      function updateOutputs(rep) {
        doc.getElementById("out-boat").textContent = fmt(state.vBoat) + " su/s";
        doc.getElementById("out-train").textContent = fmt(state.omegaTrain) + " rad/s · Rω " + fmt(SCH.trackR * state.omegaTrain) + " su/s";
        doc.getElementById("out-car").textContent = fmt(state.shuttleSpeed) + " su/s peak";
        var localNow = rep.frames.box.speed;
        doc.getElementById("out-fly").textContent = fmt(state.flyMotion) + " · now " + fmt(localNow) + " su/s";
        doc.getElementById("out-sky").textContent = fmt(state.skyRate) + " °/s";
        doc.getElementById("out-integrate").textContent = fmt(state.integrate) + " s";
      }

      function updateReadout(rep, starInfo) {
        var frame = state.frame;
        var fr = rep.frames[frame];
        var names = ["shore", "boat", "train", "car", "box", "fly"];
        var i;
        for (i = 0; i < names.length; i++) {
          var li = doc.getElementById("speed-" + names[i]);
          li.setAttribute("aria-current", names[i] === frame ? "true" : "false");
          li.querySelector("output").textContent = fmt(rep.frames[names[i]].speed) + " su/s";
        }
        doc.getElementById("readout-frame").textContent =
          "View locked to the " + FRAME_LABEL[frame] + ". Fly velocity relative to the " +
          FRAME_LABEL[frame] + ": " + fmt(fr.speed) + " su/s (" + fr.axes + "). Components (" +
          fmt(fr.vx) + ", " + fmt(fr.vy) + "). All local motions are still running.";
        doc.getElementById("readout-vectors").textContent =
          "v_boat = (" + fmt(rep.pose.vBoat.x) + ", " + fmt(rep.pose.vBoat.y) + ")   |v_boat| = " + fmt(mag(rep.pose.vBoat)) + "\n" +
          "v_fly|boat = (" + fmt(rep.vRelBoat.x) + ", " + fmt(rep.vRelBoat.y) + ")   |v_fly|boat| = " + fmt(mag(rep.vRelBoat)) + "\n" +
          "v_shore = v_boat + v_fly|boat = (" + fmt(rep.pose.vFly.x) + ", " + fmt(rep.pose.vFly.y) + ")   |v_shore| = " + fmt(rep.planSpeed) + "\n" +
          "|v_boat| + |v_fly|boat| = " + fmt(rep.magSumTwo) + "   (magnitude sum)";
        doc.getElementById("readout-rotate").textContent =
          "Train-frame measurement (forward, outward) = (" + fmt(rep.pose.sDot + rep.pose.fxDot) + ", " + fmt(rep.pose.fyDot) + ") su/s\n" +
          "ω × r in shore components = (" + fmt(rep.vOm.x) + ", " + fmt(rep.vOm.y) + ") su/s\n" +
          "v_shore = v_carriage + v_measured in the train + ω × r\n" +
          "Identity residual " + rep.identityResidual.toExponential(2) + " su/s. Translation residual " + rep.translationResidual.toExponential(2) + " su/s.";
        var vz = doc.getElementById("readout-vz");
        if (state.roll || state.pitch) {
          vz.textContent = "Roll and pitch are on (roll " + (rep.pose.rollAngle * 180 / Math.PI).toFixed(1) +
            "°, pitch " + (rep.pose.pitchAngle * 180 / Math.PI).toFixed(1) +
            "°). Vertical velocity vz = ω_roll · y − ω_pitch · x = " + fmt(rep.vZ) +
            " su/s at the fly. The plan drawing uses the small-angle model, so plan coordinates stay put. vz is a rotating-frame term and is kept out of the plan speed.";
        } else {
          vz.textContent = "Roll and pitch are off. With no yaw, the boat frame is a purely translating frame in this schematic. Plan velocity vectors add. vz = 0.";
        }
        var excess = rep.naive - rep.planSpeed;
        var special = excess < 0.02 ? " At this instant the pieces are nearly parallel, so the magnitudes nearly add. That alignment is a special case." : " The excess is how far the raw-speed sum overstates the plan speed.";
        doc.getElementById("readout-compare").textContent =
          "Correct shore plan speed |v_fly| = " + fmt(rep.planSpeed) + " su/s\n" +
          "Indiscriminate sum of the component magnitudes, including |vz| = " + fmt(rep.naive) + " su/s\n" +
          "Excess " + fmt(excess) + " su/s." + special;
        var cEl = doc.getElementById("containment");
        if (rep.containment.ok) {
          cEl.dataset.state = "pass";
          cEl.textContent = "Containment check: pass. Carriage corners are inside the cutaway hull (margin " +
            rep.containment.hullMargin.toFixed(2) + "), the RC car is on the carriage, and the fly is inside the glass box.";
        } else {
          cEl.dataset.state = "fail";
          cEl.textContent = "Containment check: fail. " + rep.containment.issues.join("; ") + ".";
        }
        var swept = state.skyRate * state.integrate;
        doc.getElementById("star-product").textContent =
          "Apparent rate " + fmt(state.skyRate) + " °/s. Integration interval " + fmt(state.integrate) +
          " s. Swept angle " + fmt(swept) + "°. The two inputs stay separate.";
        if (starInfo) {
          doc.getElementById("star-mode").textContent = starInfo.mode;
          doc.getElementById("star-canvas-desc").dataset.points = String(starInfo.counts.point);
          doc.getElementById("star-canvas-desc").dataset.streaks = String(starInfo.counts.streak);
        }
        var nowMs = (win.performance && win.performance.now) ? win.performance.now() : 0;
        if (nowMs - lastStatus > 800) {
          lastStatus = nowMs;
          doc.getElementById("boat-status").textContent =
            FRAME_LABEL[frame] + " frame. Fly relative speed " + fmt(fr.speed) +
            " schematic units per second. Shore plan speed " + fmt(rep.planSpeed) +
            ". Magnitude sum " + fmt(rep.naive) + ". " +
            (rep.containment.ok ? "Containment passes." : "Containment fails.");
          if (starInfo) {
            doc.getElementById("star-status").textContent =
              starInfo.mode + ". " + starInfo.counts.point + " points and " + starInfo.counts.streak +
              " streaks. Sky rate " + fmt(state.skyRate) + " degrees per second. Integration " +
              fmt(state.integrate) + " seconds.";
          }
        }
      }

      function render(forceDom) {
        var rep = report(t, state);
        sample(rep.pose);
        drawPlan(rep);
        drawAttitude(rep.pose);
        drawHelix();
        drawAddition(rep);
        var starInfo = drawStars();
        if (forceDom) updateOutputs(rep);
        updateReadout(rep, starInfo);
        if (forceDom) updateOutputs(rep);
        return rep;
      }

      function loop(now) {
        if (!lastNow) lastNow = now;
        if (!state.paused) {
          var dt = Math.min(0.05, (now - lastNow) / 1000);
          t += dt;
        }
        lastNow = now;
        render(false);
        if (!state.paused) win.requestAnimationFrame(loop);
        else looping = false;
      }

      function ensureLoop() {
        updatePauseButton();
        if (state.paused) {
          render(true);
          return;
        }
        if (looping) return;
        looping = true;
        lastNow = 0;
        win.requestAnimationFrame(loop);
      }

      function updatePauseButton() {
        var btn = doc.getElementById("btn-pause");
        btn.textContent = state.paused ? "Play" : "Pause";
        btn.setAttribute("aria-pressed", state.paused ? "true" : "false");
      }

      function onFrame() {
        var selected = doc.querySelector("input[name='frame']:checked");
        if (!selected) return;
        state.frame = selected.value;
        render(true);
      }

      doc.querySelectorAll("input[name='frame']").forEach(function (el) {
        el.addEventListener("change", onFrame);
      });

      function bindTrace(id, key) {
        doc.getElementById(id).addEventListener("change", function (ev) {
          state.traces[key] = ev.target.checked;
          render(true);
        });
      }
      bindTrace("trace-shore", "shore");
      bindTrace("trace-boat", "boat");
      bindTrace("trace-train", "train");
      bindTrace("trace-car", "car");
      bindTrace("trace-box", "box");

      function bindRange(id, key, clear) {
        var el = doc.getElementById(id);
        el.addEventListener("input", function () {
          state[key] = Number(el.value);
          if (clear) clearHistory();
          render(true);
        });
      }
      bindRange("slider-boat", "vBoat", true);
      bindRange("slider-train", "omegaTrain", true);
      bindRange("slider-car", "shuttleSpeed", true);
      bindRange("slider-fly", "flyMotion", true);
      bindRange("slider-sky", "skyRate", false);
      bindRange("slider-integrate", "integrate", false);

      doc.getElementById("toggle-roll").addEventListener("change", function (ev) {
        state.roll = ev.target.checked;
        render(true);
      });
      doc.getElementById("toggle-pitch").addEventListener("change", function (ev) {
        state.pitch = ev.target.checked;
        render(true);
      });
      doc.getElementById("toggle-vectors").addEventListener("change", function (ev) {
        state.vectors = ev.target.checked;
        render(true);
      });
      doc.getElementById("toggle-helix").addEventListener("change", function (ev) {
        state.helix = ev.target.checked;
        doc.getElementById("helix-panel").hidden = !state.helix;
        render(true);
      });
      doc.getElementById("btn-pause").addEventListener("click", function () {
        state.paused = !state.paused;
        ensureLoop();
      });
      doc.getElementById("btn-clear").addEventListener("click", function () {
        clearHistory();
        render(true);
      });
      doc.getElementById("btn-points").addEventListener("click", function () {
        state.integrate = 0.04;
        doc.getElementById("slider-integrate").value = "0.04";
        render(true);
      });
      doc.getElementById("btn-streaks").addEventListener("click", function () {
        state.integrate = 3.2;
        doc.getElementById("slider-integrate").value = "3.2";
        render(true);
      });

      doc.addEventListener("keydown", function (ev) {
        if (ev.altKey || ev.metaKey || ev.ctrlKey) return;
        var tag = ev.target && ev.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return;
        var map = { "1": "shore", "2": "boat", "3": "train", "4": "car", "5": "box", "6": "fly" };
        var id = map[ev.key];
        if (!id) return;
        var input = doc.getElementById("frame-" + id);
        input.checked = true;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });

      if (typeof win.ResizeObserver === "function") {
        var ro = new win.ResizeObserver(function () { render(false); });
        ro.observe(boatCanvas);
        ro.observe(attitudeCanvas);
        ro.observe(starCanvas);
        ro.observe(addCanvas);
      } else {
        win.addEventListener("resize", function () { render(true); });
      }

      var note = doc.getElementById("reduced-note");
      if (reduced) note.hidden = false;

      api.ready = true;
      api.seek = function (time) {
        t = time;
        nextSample = time;
        return render(true);
      };
      api.getState = function () {
        return {
          t: t,
          paused: state.paused,
          frame: state.frame,
          helix: state.helix,
          roll: state.roll,
          pitch: state.pitch,
          vectors: state.vectors,
          skyRate: state.skyRate,
          integrate: state.integrate,
          vBoat: state.vBoat,
          omegaTrain: state.omegaTrain,
          shuttleSpeed: state.shuttleSpeed,
          flyMotion: state.flyMotion,
          traces: {
            shore: state.traces.shore,
            boat: state.traces.boat,
            train: state.traces.train,
            car: state.traces.car,
            box: state.traces.box
          }
        };
      };
      ensureLoop();
    }

    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  var api = {
    SCH: SCH,
    poseAt: poseAt,
    report: report,
    appearance: appearance,
    defaultParams: defaultParams,
    selfTest: selfTest,
    attach: attach,
    ready: false
  };
  return api;
});
