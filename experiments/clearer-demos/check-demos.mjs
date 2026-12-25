#!/usr/bin/env node
/* Zero-dependency checks for experiments/clearer-demos .
   Usage: node experiments/clearer-demos/check-demos.mjs [--url https://host/experiments/clearer-demos/index.html] [--shots /tmp/dir]
   Needs Node 22+ (built-in WebSocket) and google-chrome / chromium. Without --url it serves the repo root on a local port. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const arg = (f, d) => { const i = args.indexOf(f); return i !== -1 && args[i + 1] ? args[i + 1] : d; };
const remoteUrl = arg("--url", "");
const shots = arg("--shots", "/tmp/hyp18-shots");
fs.mkdirSync(shots, { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain", ".vtt": "text/vtt; charset=utf-8", ".b64": "text/plain; charset=utf-8", ".mp4": "video/mp4" };
let pass = 0, fail = 0;
const log = (ok, name, detail) => { ok ? pass++ : fail++; console.log((ok ? "PASS  " : "FAIL  ") + name + (detail ? " \u2014 " + detail : "")); };

// 1. Pure-math self tests (no browser).
for (const [label, file] of [["fly", "./fly-in-box.js"], ["trains", "./two-trains.js"], ["gear", "./gear-mechanism.js"]]) {
  for (const t of require(file).selfTest()) log(t.pass, "selftest " + label + ": " + t.name, t.detail);
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "index.html";
      const fp = path.resolve(root, rel);
      if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end("Not Found"); return; }
      res.writeHead(200, { "Content-Type": MIME[path.extname(fp).toLowerCase()] || "application/octet-stream" });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}
async function launchChrome() {
  const bin = [process.env.CHROME_BIN, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find((b) => fs.existsSync(b));
  if (!bin) throw new Error("No Chrome found; set CHROME_BIN");
  const proc = spawn(bin, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  const wsUrl = await new Promise((resolve, reject) => {
    let err = ""; const t = setTimeout(() => reject(new Error("Chrome start timeout " + err)), 15000);
    proc.stderr.on("data", (d) => { err += d; const m = err.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); resolve(m[1]); } });
  });
  return { proc, wsUrl };
}
class CDP {
  constructor(u) { this.u = u; this.id = 1; this.p = new Map(); this.l = new Map(); }
  async connect() {
    this.ws = new WebSocket(this.u);
    await new Promise((res, rej) => { this.ws.addEventListener("open", res, { once: true }); this.ws.addEventListener("error", rej, { once: true }); });
    this.ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data.toString()); if (m.id && this.p.has(m.id)) { const { res, rej } = this.p.get(m.id); this.p.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } else if (m.method) (this.l.get(m.method) || []).forEach((f) => f(m.params)); });
  }
  send(method, params = {}, sessionId) { const id = this.id++; return new Promise((res, rej) => { this.p.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params, sessionId })); }); }
  on(m, f) { if (!this.l.has(m)) this.l.set(m, []); this.l.get(m).push(f); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const local = remoteUrl ? null : await startServer();
  const base = remoteUrl || ("http://127.0.0.1:" + local.port + "/experiments/clearer-demos/index.html");
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CDP(wsUrl);
  try {
    await cdp.connect();
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const S = (m, p) => cdp.send(m, p, sessionId);
    await S("Page.enable"); await S("Runtime.enable"); await S("Log.enable"); await S("Network.enable");
    const errors = [], badNet = [];
    cdp.on("Runtime.consoleAPICalled", (p) => { if (p.type === "error" || p.type === "assert") errors.push("console." + p.type + ": " + p.args.map((a) => a.value ?? a.description ?? "").join(" ")); });
    cdp.on("Runtime.exceptionThrown", (p) => errors.push("exception: " + (p.exceptionDetails?.exception?.description || p.exceptionDetails?.text)));
    cdp.on("Log.entryAdded", (p) => { if (p.entry?.level === "error") errors.push("log: " + p.entry.text + " " + (p.entry.url || "")); });
    cdp.on("Network.responseReceived", (p) => { if (p.response.status >= 400) badNet.push(p.response.status + " " + p.response.url); });
    cdp.on("Network.loadingFailed", (p) => { if (!p.canceled) badNet.push("failed " + p.errorText + " " + p.requestId); });
    const ev = async (fn, ...a) => { const r = await S("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression: "(" + fn.toString() + ")(" + a.map((x) => JSON.stringify(x)).join(",") + ")" }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "eval failed"); return r.result.value; };
    const load = async (vp, reduce) => {
      errors.length = 0; badNet.length = 0;
      await S("Emulation.setDeviceMetricsOverride", { width: vp.w, height: vp.h, deviceScaleFactor: 1, mobile: vp.w < 600 });
      await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }] });
      await S("Page.navigate", { url: base });
      for (let i = 0; i < 100; i++) { await sleep(100); const st = await ev(() => location.href + "|" + document.readyState).catch(() => ""); if (st.startsWith(base.split("#")[0]) && st.endsWith("|complete")) break; }
      await sleep(500);
    };
    const shot = async (name, sel) => { if (sel) { await ev((sel) => { const e = document.querySelector(sel); window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 70); }, sel); await sleep(250); } const r = await S("Page.captureScreenshot", { format: "png", captureBeyondViewport: false }); fs.writeFileSync(path.join(shots, name + ".png"), Buffer.from(r.data, "base64")); };
    const ink = (id) => ev((id) => { const c = document.getElementById(id); if (!c) throw new Error("no element [" + id + "]" + " at " + location.href + " title=" + document.title + " canvases=" + document.querySelectorAll("canvas").length + " ids=" + [...document.querySelectorAll("canvas")].map(e=>e.id).join(",") + " state=" + document.readyState + " main=" + document.querySelectorAll("main section").length + " bodylen=" + document.body.innerHTML.length + " flylab=" + !!document.getElementById("fly-lab") + " flytitle=" + !!document.getElementById("fly-title") + " htmlLen=" + document.documentElement.outerHTML.length + " heads=" + [...document.querySelectorAll("h2")].map(h=>h.textContent.slice(0,20)).join("|")); const x = c.getContext("2d"), d = x.getImageData(0, 0, c.width, c.height).data; let n = 0, first = d[0] + "," + d[1] + "," + d[2]; for (let i = 0; i < d.length; i += 16) { if ((d[i] + "," + d[i + 1] + "," + d[i + 2]) !== first) n++; } return n; }, id);

    for (const vp of [{ n: "1440", w: 1440, h: 900 }, { n: "390", w: 390, h: 844 }]) {
      const T = "[" + vp.n + "] ";
      await load(vp, false);
      log(errors.length === 0, T + "no console errors or exceptions on load", errors.join(" | "));
      log(badNet.length === 0, T + "no failed or 4xx/5xx requests on load", badNet.join(" | "));
      const geo = await ev(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, wide: [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 1) && !e.closest(".formula,.nav-links,.cd-sr") ; }).map((e) => e.tagName + "." + e.className).slice(0, 5) }));
      log(geo.sw <= geo.iw, T + "no horizontal overflow", "scrollWidth " + geo.sw + " <= innerWidth " + geo.iw + (geo.wide.length ? " wide:" + geo.wide.join(",") : ""));
      log(geo.wide.length === 0, T + "no element extends past the right edge", geo.wide.join(","));
      await S("Emulation.setScriptExecutionDisabled", { value: false });

      // Fly demo.
      log((await ink("fly-canvas")) > 500, T + "fly canvas draws content");
      log((await ink("ladder-canvas")) > 100 && (await ink("paths-canvas")) > 100, T + "ladder and path canvases draw content");
      await shot("fly-" + vp.n + "-obs0", ".cd-toolbar");
      const expectTotals = [3, 33, 113, 153];
      for (let F = 0; F < 4; F++) {
        const r = await ev((F) => { document.querySelector('.cd-obs[data-obs="' + F + '"]').click(); return { pressed: [...document.querySelectorAll(".cd-obs")].map((b) => b.getAttribute("aria-pressed")), explain: document.getElementById("fly-explain").textContent, step: document.getElementById("fly-step").textContent, active: document.querySelector(".cd-active")?.dataset.card, tot: [0, 1, 2, 3].map((i) => document.getElementById("fly-t" + i).textContent) }; }, F);
        const ok = r.pressed.filter((p) => p === "true").length === 1 && r.pressed[F] === "true" && r.explain.includes("= +" + expectTotals[F] + " km/h") && r.active === String(F) && r.tot.join() === "+3,+33,+113,+153";
        log(ok, T + "observer " + F + ": one frame pressed, explanation ends in +" + expectTotals[F] + " km/h, cards unchanged", r.step);
        await sleep(900); await shot("fly-" + vp.n + "-obs" + F, ".cd-toolbar");
        log((await ink("fly-canvas")) > 500, T + "fly canvas still draws in observer " + F);
      }
      const nav = await ev(() => { document.getElementById("fly-out").click(); const a = document.getElementById("fly-out").disabled; document.getElementById("fly-in").click(); document.getElementById("fly-in").click(); document.getElementById("fly-in").click(); document.getElementById("fly-in").click(); return { atEndDisabled: a, startDisabled: document.getElementById("fly-in").disabled, step: document.getElementById("fly-step").textContent }; });
      log(nav.atEndDisabled && nav.startDisabled && nav.step === "Level 1 of 4", T + "zoom in / pull back buttons step through levels and disable at the ends", JSON.stringify(nav));
      const sl = await ev(() => { const s = document.getElementById("fly-v3"); s.value = 0; s.dispatchEvent(new Event("input", { bubbles: true })); const a = [0, 1, 2, 3].map((i) => document.getElementById("fly-t" + i).textContent).join(); const m = document.getElementById("fly-o3").textContent; document.getElementById("fly-example").click(); const b = [0, 1, 2, 3].map((i) => document.getElementById("fly-t" + i).textContent).join(); return { a, m, b }; });
      log(sl.a === "+3,+33,+113,+113" && sl.b === "+3,+33,+113,+153", T + "sliders change totals; restore example resets them", JSON.stringify(sl));
      const loc = await ev(() => { document.getElementById("fly-stop-local").click(); const t = [0, 1, 2, 3].map((i) => document.getElementById("fly-t" + i).textContent).join(); const msg = document.getElementById("fly-local").textContent; document.getElementById("fly-example").click(); return { t, msg: msg.slice(0, 60) }; });
      log(loc.t === "0,+30,+110,+150" && /Stopping locally is not stopping globally/.test((await ev(() => { document.getElementById("fly-stop-local").click(); const m = document.getElementById("fly-local").textContent; document.getElementById("fly-example").click(); return m; }))), T + "stop-locally button leaves the shore-frame velocity nonzero", JSON.stringify(loc));
      const pl = await ev(async () => { const b = document.getElementById("fly-play"), sc = document.getElementById("fly-scrub"); const t0 = sc.value; await new Promise((r) => setTimeout(r, 700)); const t1 = sc.value; b.click(); const paused = b.getAttribute("aria-pressed"); const t2 = sc.value; await new Promise((r) => setTimeout(r, 500)); const t3 = sc.value; b.click(); return { moved: t0 !== t1, paused, still: t2 === t3, label: b.textContent }; });
      log(pl.moved && pl.paused === "false" && pl.still && pl.label === "Pause", T + "play/pause: time advances, pauses, resumes", JSON.stringify(pl));
      const sc = await ev(() => { const s = document.getElementById("fly-scrub"); s.value = 7.5; s.dispatchEvent(new Event("input", { bubbles: true })); return { out: document.getElementById("fly-scrub-out").textContent, play: document.getElementById("fly-play").getAttribute("aria-pressed") }; });
      log(sc.out === "7.5 s" && sc.play === "false", T + "scrubber sets time and pauses", JSON.stringify(sc));
      await ev(() => document.getElementById("fly-play").click());

      // Two trains demo.
      log((await ink("train-canvas")) > 500, T + "two-trains canvas draws content");
      await shot("trains-" + vp.n + "-obs0", "#trains .cd-toolbar");
      const tmat = [];
      for (let O = 0; O < 4; O++) {
        const r = await ev((O) => { document.querySelector('.cd-tobs[data-tobs="' + O + '"]').click(); return { pressed: [...document.querySelectorAll(".cd-tobs")].map((b) => b.getAttribute("aria-pressed")), explain: document.getElementById("train-explain").textContent, rows: [...document.querySelectorAll("#train-table-body tr")].map((tr) => tr.textContent.replace(/\s+/g, " ").trim()), active: [...document.querySelectorAll("#train-table-body tr")].map((tr) => tr.classList.contains("cd-active-row")), desc: document.getElementById("train-desc").textContent }; }, O);
        tmat.push(r);
        log(r.pressed.filter((p) => p === "true").length === 1 && r.pressed[O] === "true" && r.active[O] === true && r.active.filter(Boolean).length === 1 && r.explain.length > 40 && r.desc.length > 40, T + "trains observer " + O + ": one pressed, matching table row highlighted, text and canvas description present", r.explain.slice(0, 90));
        await sleep(500); await shot("trains-" + vp.n + "-obs" + O, "#trains .cd-toolbar");
        log((await ink("train-canvas")) > 500, T + "trains canvas draws content for observer " + O);
        const lay = await ev(() => window.__trainDemo.layout());
        const hits = [];
        for (let i = 0; i < lay.boxes.length; i++) for (let j = i + 1; j < lay.boxes.length; j++) { const p = lay.boxes[i], q = lay.boxes[j]; if (p.kind !== "label" && q.kind !== "label") continue; if (p.id.split("-")[0] === q.id.split("-")[0] && (p.kind === "shape" || q.kind === "shape") && /-body$/.test(p.id + q.id)) continue; if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) hits.push(p.id + " x " + q.id); }
        log(lay.boxes.length >= 8 && hits.length === 0, T + "trains observer " + O + ": no label overlaps another label, figure or train", hits.join("; ") || (lay.boxes.length + " boxes, canvas " + Math.round(lay.w) + "x" + Math.round(lay.h)));
      }
      log(tmat[0].rows.length === 4 && /Train 2 \+20/.test(tmat[0].rows[0].replace(/\s+/g, " ")) || /\+20/.test(tmat[0].rows[0]), T + "table: passenger on Train 1 sees Train 2 at +20 km/h (80 - 60)", tmat[0].rows[0]);
      log(/−60|-60/.test(tmat[0].rows[0]) && /\+60/.test(tmat[2].rows[2]) , T + "antisymmetry: Train 1 passenger sees ground at -60, ground sees Train 1 at +60", tmat[0].rows[0] + " || " + tmat[2].rows[2]);
      const tsl = await ev(() => { const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }; set("train-v2", 60); set("train-vb", 0); document.querySelector('.cd-tobs[data-tobs="0"]').click(); const a = [...document.querySelectorAll("#train-table-body tr")].map((tr) => tr.textContent.replace(/\s+/g, " ").trim()); const o = [document.getElementById("train-o-v2").textContent, document.getElementById("train-o-vb").textContent]; document.getElementById("train-opposite").click(); const b = document.getElementById("train-o-v2").textContent; document.getElementById("train-example").click(); const c = [document.getElementById("train-o-v1").textContent, document.getElementById("train-o-v2").textContent, document.getElementById("train-o-vb").textContent]; return { a: a[0], o, b, c }; });
      log(/\)0.60.60/.test(tsl.a) && /[\u2212-]60/.test(tsl.b) && tsl.c.join("|").replace(/\u2212/g, "-") === "+60 km/h|+80 km/h|-15 km/h", T + "train sliders: equal speeds show 0 relative, opposite button flips Train 2, restore returns example", JSON.stringify(tsl));
      const tpl = await ev(async () => { const b = document.getElementById("train-play"), sc = document.getElementById("train-scrub"); if (b.getAttribute("aria-pressed") === "false") b.click(); const t0 = sc.value; await new Promise((r) => setTimeout(r, 700)); const t1 = sc.value; b.click(); const t2 = sc.value; await new Promise((r) => setTimeout(r, 400)); const t3 = sc.value; sc.value = 6.5; sc.dispatchEvent(new Event("input", { bubbles: true })); const out = document.getElementById("train-scrub-out").textContent; document.getElementById("train-restart").click(); return { moved: t0 !== t1, still: t2 === t3, out, afterRestart: sc.value }; });
      log(tpl.moved && tpl.still && tpl.out === "6.5 s" && Number(tpl.afterRestart) < 1, T + "trains play/pause/scrub/restart work", JSON.stringify(tpl));
      await ev(() => { const b = document.getElementById("train-play"); if (b.getAttribute("aria-pressed") === "false") b.click(); });


      // Videos (base64 text decoded in page), captions and transcripts.
      const vids = [["vid-fly", 32], ["vid-trains", 32], ["vid-gears", 39]];
      for (const [id, secs] of vids) {
        const r = await ev(async (id) => { const b = document.querySelector('.cd-vload[data-video="' + id + '"]'); const v = document.getElementById(id); const hiddenBefore = v.hidden; b.click(); for (let i = 0; i < 100 && !(v.readyState >= 2); i++) await new Promise((r) => setTimeout(r, 100)); const tr = document.getElementById(id + "-tr").textContent; let adv = false; if (v.readyState >= 2) { v.muted = true; try { await v.play(); } catch (e) {} const t0 = v.currentTime; await new Promise((r) => setTimeout(r, 800)); adv = v.currentTime > t0; v.pause(); } return { hiddenBefore, hiddenAfter: v.hidden, ready: v.readyState, dur: v.duration, w: v.videoWidth, h: v.videoHeight, err: v.error ? v.error.code : null, adv, tr: tr.slice(0, 60), trLen: tr.length, tracks: v.querySelectorAll("track").length }; }, id);
        log(r.hiddenBefore && !r.hiddenAfter && r.ready >= 2 && Math.abs(r.dur - secs) < 1 && r.w === 1920 && r.h === 1080 && !r.err && r.adv, T + "video " + id + " decodes from base64, plays (" + secs + " s, 1920x1080) and time advances", JSON.stringify(r));
        log(r.trLen > 100 && !/could not be loaded|Loading/.test(r.tr) && r.tracks === 1, T + "video " + id + " has a caption track and a transcript loaded from the WebVTT file", r.tr);
      }
      // Gear demo.
      const gear = [];
      for (let n = 1; n <= 7; n++) {
        const r = await ev((n) => { document.querySelector('.cd-stage[data-stage="' + n + '"]').click(); return { vis: [...document.querySelectorAll(".cd-stage-panel")].map((p) => !p.hidden), cur: [...document.querySelectorAll(".cd-stage")].map((b) => b.getAttribute("aria-current")), ann: document.getElementById("gear-announce").textContent, canvasHidden: document.getElementById("gear-canvas-wrap").hidden }; }, n);
        const okv = r.vis.filter(Boolean).length === 1 && r.vis[n - 1] && r.cur[n - 1] === "step" && r.ann.startsWith("Step " + n + " of 7") && (n === 7 ? r.canvasHidden : !r.canvasHidden);
        log(okv, T + "gear step " + n + " shows only its panel, marks aria-current, announces", r.ann);
        await sleep(400);
        if (n < 7) log((await ink("gear-canvas")) > 300, T + "gear step " + n + " canvas draws content");
        await shot("gear-" + vp.n + "-step" + n, "#gear-stages");
      }
      const nx = await ev(() => { document.querySelector('.cd-stage[data-stage="1"]').click(); const p = document.getElementById("gear-prev").disabled; for (let i = 0; i < 6; i++) document.getElementById("gear-next").click(); const n = document.getElementById("gear-next").disabled; return { p, n, ann: document.getElementById("gear-announce").textContent.slice(0, 20) }; });
      log(nx.p && nx.n && nx.ann.startsWith("Step 7 of 7"), T + "previous / next step buttons work and disable at the ends", JSON.stringify(nx));
      const sr = await ev(() => { const out = {}; const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); };
        document.querySelector('.cd-stage[data-stage="1"]').click(); set("gb1-a", 16); set("gb1-b", 32); out.b1 = document.getElementById("gb1-read").textContent;
        document.querySelector('.cd-stage[data-stage="2"]').click(); set("gb2-a", 12); set("gb2-b", 24); set("gb2-c", 10); set("gb2-d", 30); out.b2 = document.getElementById("gb2-read").textContent;
        document.querySelector('.cd-stage[data-stage="3"]').click(); set("g1-a", 16); set("g1-b", 32); out.s1 = document.getElementById("g1-read").textContent;
        document.querySelector('.cd-stage[data-stage="4"]').click(); set("g2-a", 12); set("g2-b", 24); set("g2-c", 10); set("g2-d", 30); out.s2 = document.getElementById("g2-read").textContent;
        document.querySelector('.cd-stage[data-stage="5"]').click(); set("g3-ato", -8); out.s3 = document.getElementById("g3-read").textContent; set("g3-ato", 8);
        document.querySelector('.cd-stage[data-stage="6"]').click(); set("g4-ae", 8); set("g4-as", 5); set("g4-p", 3); out.s4 = document.getElementById("g4-read").textContent; return out; });
      log(/0\.5 times/.test(sr.b1) && /same belt speed|one belt speed/.test(sr.b1) && /smaller gear turns faster/.test(sr.b1), T + "belt step 1 readout: one belt speed, B turns 0.5 times per turn of A", sr.b1.slice(0, 100));
      log(/S turns 12 . 24 = 0\.5 times/.test(sr.b2) && /X turns 6 times per turn of E/.test(sr.b2) && /ratios multiply/.test(sr.b2), T + "belt step 2 readout: two belts compose (0.5 x 0.333 = 0.167, so X turns 6 per E)", sr.b2.slice(0, 140));
      log(/0\.5 times/.test(sr.s1) && /A has made 2 turns and B has made 1/.test(sr.s1), T + "step 3 (chain) readout: 16/32 = 0.5, repeats at 2 and 1");
      log(/R x,S = f_x . f_S = 24 . 12 = 2\./.test(sr.s2) && /Product = 6/.test(sr.s2) && /= 6\./.test(sr.s2), T + "step 6 readout: R x,S = 2, R S,E = 3, product 6 = R x,E", sr.s2.slice(0, 120));
      log(/retrograde/.test(sr.s3) && /= -9/.test(sr.s3), T + "step 5 readout: ATo -8 is retrograde, solar-day count -9");
      log(/1\.6/.test(sr.s4) && /24 axial turns/.test(sr.s4) && /4\.8/.test(sr.s4) && /does not give the shared conversion/.test(sr.s4), T + "step 4 readout: ATo ratio 1.6, spin-frequency ratio 4.8, 24 turns", sr.s4.slice(0, 140));
      const gp = await ev(async () => { document.querySelector('.cd-stage[data-stage="4"]').click(); const b = document.getElementById("gear-play"); const was = b.getAttribute("aria-pressed"); const cnt = () => document.getElementById("gear-counters").textContent; if (was === "false") b.click(); const c0 = cnt(); await new Promise((r) => setTimeout(r, 700)); const c1 = cnt(); b.click(); const c2 = cnt(); await new Promise((r) => setTimeout(r, 400)); const c3 = cnt(); document.getElementById("gear-step").click(); const c4 = cnt(); document.getElementById("gear-reset").click(); const c5 = cnt(); return { moved: c0 !== c1, still: c2 === c3, stepped: c3 !== c4, reset: /X made 0 turns while E made 0/.test(c5) }; });
      log(gp.moved && gp.still && gp.stepped && gp.reset, T + "gear play/pause, advance and reset counters work", JSON.stringify(gp));
      const tabs = await ev(() => { const els = [...document.querySelectorAll("button,input,select,summary,a[href]")].filter((e) => e.offsetParent !== null); const small = els.filter((e) => { const r = e.getBoundingClientRect(); return !e.closest("nav,footer,.notice,.cd-details,.cd-dl,.cd-src,.data-note,.intro-grid") && e.tagName !== "INPUT" && (r.height < 40 || r.width < 40); }).map((e) => (e.textContent || e.id).trim().slice(0, 20) + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height)); return small; });
      log(tabs.length === 0, T + "visible buttons and selects are at least 40 px in both directions", tabs.join("; "));
      log(errors.length === 0, T + "no console errors after interacting with every control", errors.join(" | "));
      await shot("combined-" + vp.n, ".cd-two");
    }

    // Reduced motion: nothing animates until asked.
    await load({ n: "390", w: 390, h: 844 }, true);
    const rm = await ev(async () => { const a = document.getElementById("fly-scrub").value, b = document.getElementById("fly-play").getAttribute("aria-pressed"), g = document.getElementById("gear-play").getAttribute("aria-pressed"); const gc = document.getElementById("gear-counters").textContent; await new Promise((r) => setTimeout(r, 900)); return { still: a === document.getElementById("fly-scrub").value, flyPlaying: b, gearPlaying: g, gearStill: gc === document.getElementById("gear-counters").textContent, mq: matchMedia("(prefers-reduced-motion: reduce)").matches }; });
    log(rm.mq && rm.still && rm.flyPlaying === "false" && rm.gearPlaying === "false" && rm.gearStill, "[reduced-motion] both demos start paused and stay still; scrubber and advance buttons remain", JSON.stringify(rm));
    log(errors.length === 0, "[reduced-motion] no console errors", errors.join(" | "));
    await shot("reduced-390");

    // Links: every href/src on the page resolves; in-page anchors exist; external links reported by status.
    await load({ n: "1440", w: 1440, h: 900 }, false);
    const links = await ev(() => { const out = []; document.querySelectorAll("a[href],link[href],script[src],img[src]").forEach((e) => { const u = e.getAttribute("href") || e.getAttribute("src"); if (u && !u.startsWith("data:") && !u.startsWith("mailto:")) out.push({ tag: e.tagName, u, abs: e.href || e.src, hash: u.startsWith("#") }); }); return out; });
    const anchors = await ev(() => [...document.querySelectorAll("[id]")].map((e) => e.id));
    const seen = new Set(); let internal = 0, external = 0; const broken = [];
    for (const l of links) {
      if (seen.has(l.abs)) continue; seen.add(l.abs);
      if (l.hash) { internal++; if (!anchors.includes(l.u.slice(1))) broken.push("missing anchor " + l.u); continue; }
      const isExt = !l.abs.startsWith(new URL(base).origin);
      const url = l.abs.split("#")[0];
      try { const r = await fetch(url, { method: "GET", redirect: "follow" }); if (isExt) external++; else internal++; if (r.status >= 400) broken.push(r.status + " " + l.abs); } catch (e) { broken.push("error " + l.abs + " " + e.message); }
    }
    log(broken.length === 0, "[links] " + internal + " internal and " + external + " external links, scripts and styles resolve", broken.join(" | "));
    const sourceTexts = await ev(() => { const t = document.body.innerText; return { formula: /v\s*fly\/shore\s*=\s*v\s*fly\/box\s*\+\s*v\s*car\/train\s*\+\s*v\s*train\/ship\s*\+\s*v\s*ship\/shore/.test(document.querySelector(".formula").textContent.replace(/\s+/g, " ")), gear001: t.includes("GEAR-001") && t.includes("conjecture"), planets: t.includes("Planets are not mechanically meshed"), noDraftLabels: !/review draft|not approved for publication/i.test(document.documentElement.outerHTML) && !document.querySelector('meta[name="robots"][content*="noindex" i]') && !/noindex/i.test(document.documentElement.outerHTML) }; });
    log(sourceTexts.formula && sourceTexts.gear001 && sourceTexts.planets && sourceTexts.noDraftLabels, "[text] site formula unchanged, GEAR-001 conjecture label, not-meshed warning, no noindex and no review-draft or not-approved labels", JSON.stringify(sourceTexts));
  } finally {
    proc.kill(); if (local) local.server.close();
  }
  console.log("\nSUMMARY " + pass + " passed, " + fail + " failed. Screenshots in " + shots);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error("ERROR", e); process.exit(2); });
