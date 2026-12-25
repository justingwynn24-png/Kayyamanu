#!/usr/bin/env node
/* Renders the three video clips from the demo animations (no network, no dependencies except Chrome and ffmpeg).
   Usage: node experiments/clearer-demos/make-videos.mjs [--out /path/for/mp4s]
   It drives the same canvases deterministically (requestAnimationFrame is disabled; each frame is advanced by 1/20 s),
   screenshots a 1280x720 composition, then encodes H.264 MP4. It also writes WebVTT captions and the base64 text files
   (experiments/clearer-demos/videos/*.mp4.b64) that the page decodes, because the review workflow cannot upload binary files. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const args = process.argv.slice(2);
const arg = (f, d) => { const i = args.indexOf(f); return i !== -1 && args[i + 1] ? args[i + 1] : d; };
const outDir = arg("--out", "/tmp/kayyamanu-videos");
const only = arg("--only", "");
const FPS = 30, W = 1920, H = 1080;
const SCALE = W / 1280; // overlay design space stays 1280x720; SCALE expands it to the output size
fs.mkdirSync(outDir, { recursive: true }); fs.mkdirSync(path.join(here, "videos"), { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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


const VIDEOS = [
  { id: "fly-in-box", dsf: 2, title: "Video 1 \u00b7 The fly in the box, four observer frames", canvas: "fly-canvas", demo: "__flyDemo", setup: "d.state.playing = true; d.state.speed = 1; d.setTau(0);",
    label: "Illustration \u00b7 example speeds 3, 30, 80, 40 km/h",
    scenes: [
      { sec: 8, obs: 0, cap: "Frame 1, the box: the fly moves +3 km/h. The shore streams past at \u2212150 km/h." },
      { sec: 8, obs: 1, cap: "Frame 2, the train: +3 (fly in box) +30 (car on train) = +33 km/h." },
      { sec: 8, obs: 2, cap: "Frame 3, the ship: +3 +30 +80 (train on ship) = +113 km/h." },
      { sec: 8, obs: 3, cap: "Frame 4, the shore: +3 +30 +80 +40 (ship on shore) = +153 km/h. Same fly, same motion. The number depends on the observer." } ] },
  { id: "two-trains", dsf: 2, title: "Video 2 \u00b7 Two trains and the observers (example setup)", canvas: "train-canvas", demo: "__trainDemo", setup: "d.state.playing = true; d.state.speed = 1; d.setTau(0);",
    label: "Example speeds: Train 1 +60, Train 2 +80, Man B \u221215 km/h",
    scenes: [
      { sec: 8, obs: 0, cap: "Passenger on Train 1 (at rest in this view): Train 2 moves +20 km/h, Man A on the ground \u221260, Man B \u221275." },
      { sec: 8, obs: 1, cap: "Passenger on Train 2: Train 1 moves \u221220 km/h, Man A \u221280, Man B \u221295." },
      { sec: 8, obs: 2, cap: "Man A on the ground: Train 1 moves +60 km/h, Train 2 +80, Man B \u221215." },
      { sec: 8, obs: 3, cap: "Man B, another man: Train 1 moves +75 km/h, Train 2 +95, Man A +15. Each view is relative to the observer." } ] },
  { id: "gears-and-belts", title: "Video 3 \u00b7 From a gear and belt to the bicycle chain", canvas: "gear-canvas", demo: "__gearDemo", setup: "", dsf: 2,
    label: "Teaching analogy \u00b7 planets are not meshed",
    scenes: [
      { sec: 8, stage: 1, cap: "Step 1: gear A (size 16) drives gear B (size 32) by a belt. One belt speed, so the bigger gear turns half as often: 0.5 turns per turn of A." },
      { sec: 9, stage: 2, cap: "Step 2: X drives S by one belt; a second pulley on S drives E by another. Ratios multiply: 0.5 \u00d7 0.333 = 0.167 turns of E per turn of X." },
      { sec: 7, stage: 3, cap: "Step 3: the same arithmetic with a bicycle chain and teeth: 16 and 32 teeth give 0.5 turns of B per turn of A." },
      { sec: 8, stage: 4, cap: "Step 4: chained ratios compose, R(X to E) = R(X to S) \u00d7 R(S to E) = 2 \u00d7 3 = 6. X turns 6 times for each turn of E." },
      { sec: 7, stage: 5, cap: "Step 5: Gear Theory (conjecture GEAR-001) draws planetary cycles as gears. That is a metaphor. Planets are not mechanically meshed." } ] }
];
function vttTime(s) { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60, r = ms % 1000; return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(ss).padStart(2, "0") + "." + String(r).padStart(3, "0"); }

async function main() {
  const local = await startServer();
  const base = "http://127.0.0.1:" + local.port + "/experiments/clearer-demos/index.html";
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CDP(wsUrl);
  try {
    await cdp.connect();
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const S = (m, p) => cdp.send(m, p, sessionId);
    await S("Page.enable"); await S("Runtime.enable");
    await S("Page.addScriptToEvaluateOnNewDocument", { source: "window.requestAnimationFrame = function () { return 0; };" });
    await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
    const ev = async (fn, ...a) => { const r = await S("Runtime.evaluate", { returnByValue: true, awaitPromise: true, expression: "(" + fn.toString() + ")(" + a.map((x) => JSON.stringify(x)).join(",") + ")" }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "eval failed"); return r.result.value; };
    for (const V of VIDEOS) {
      if (only && only !== V.id) continue;
      const K = V.dsf || 1, VW = Math.ceil(W / K), VH = Math.ceil(H / K);
      await S("Emulation.setDeviceMetricsOverride", { width: VW, height: VH, deviceScaleFactor: K, mobile: false });
      await S("Page.navigate", { url: base });
      for (let i = 0; i < 100; i++) { await sleep(100); const st = await ev(() => location.href + "|" + document.readyState).catch(() => ""); if (st.startsWith(base) && st.endsWith("|complete")) break; }
      await sleep(400);
      await ev((V, VW, VH, K, S) => {
        var px = function (n) { return Math.round(n * S / K * 100) / 100 + "px"; };
        var css = "html,body{overflow:hidden!important}#vid-ov{position:fixed;left:0;top:0;width:" + px(1280) + ";height:" + px(720) + ";background:#0c151e;z-index:99990;font-family:system-ui,sans-serif}" +
          "#vid-ov .t{position:absolute;left:0;right:0;top:0;height:" + px(50) + ";display:flex;align-items:center;justify-content:space-between;padding:0 " + px(24) + ";font:700 " + px(22) + " system-ui,sans-serif;color:#e2b970;box-sizing:border-box}" +
          "#vid-ov .t small{font:500 " + px(14) + " system-ui,sans-serif;color:#a3acb6;text-align:right}" +
          "#vid-ov .c{position:absolute;left:0;right:0;top:" + px(630) + ";height:" + px(90) + ";padding:" + px(6) + " " + px(24) + ";font:600 " + px(26) + "/1.25 system-ui,sans-serif;color:#fff;background:#0a121a;border-top:1px solid #31404c;box-sizing:border-box;display:flex;align-items:center}" +
          "#" + V.canvas + "{position:fixed!important;left:0!important;top:" + px(50) + "!important;width:" + px(1280) + "!important;height:" + px(580) + "!important;max-width:none!important;aspect-ratio:auto!important;z-index:99991!important;margin:0!important;display:block!important}";
        var s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
        var ov = document.createElement("div"); ov.id = "vid-ov"; ov.innerHTML = '<div class="t"><span></span><small></small></div><div class="c"></div>'; document.body.appendChild(ov);
        ov.querySelector(".t span").textContent = V.title; ov.querySelector(".t small").innerHTML = V.label.replace(/&/g, "&amp;");
        var w = document.getElementById("gear-canvas-wrap"); if (w) { w.hidden = false; }
        window.dispatchEvent(new Event("resize"));
      }, V, W / K, H / K, K, SCALE);
      await ev((V) => { var d = window[V.demo]; (new Function("d", V.setup))(d); }, V);
      const frames = path.join("/tmp/hyp18-frames", V.id); fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames, { recursive: true });
      let n = 0, t0 = 0; const vtt = ["WEBVTT", ""];
      for (const [si, sc0] of V.scenes.entries()) {
        const sc = Object.assign({}, sc0, { si });
        await ev((V, sc) => { var d = window[V.demo]; if (sc.stage) { d.setStage(sc.stage, false); d.state.clock = 0; d.state.playing = false; } else { d.setObs(sc.obs); } document.querySelector("#vid-ov .c").textContent = sc.cap; document.querySelector("#vid-ov .t span").textContent = V.title + "  \u00b7  scene " + (sc.si + 1) + " of " + V.scenes.length; }, V, sc);
        const frameCount = Math.round(sc.sec * FPS);
        for (let i = 0; i < frameCount; i++) {
          await ev((V, sc, dt) => { var d = window[V.demo]; if (sc.stage) { d.state.clock += dt * (d.state.speed || 1); d.draw(); } else { d.advance(dt); } }, V, sc, 1 / FPS);
          const r = await S("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W / K, height: H / K, scale: 1 } });
          fs.writeFileSync(path.join(frames, "f" + String(n++).padStart(5, "0") + ".png"), Buffer.from(r.data, "base64"));
        }
        vtt.push(vttTime(t0) + " --> " + vttTime(t0 + sc.sec), sc.cap, ""); t0 += sc.sec;
      }
      const mp4 = path.join(outDir, V.id + ".mp4");
      const ff = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frames, "f%05d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "25", "-preset", "slow", "-movflags", "+faststart", "-an", mp4], { encoding: "utf8" });
      if (ff.status !== 0) throw new Error("ffmpeg failed: " + ff.stderr);
      fs.writeFileSync(path.join(here, "videos", V.id + ".vtt"), vtt.join("\n"));
      const b64 = fs.readFileSync(mp4).toString("base64");
      fs.writeFileSync(path.join(here, "videos", V.id + ".mp4.b64"), b64.replace(/(.{76})/g, "$1\n") + "\n");
      console.log(V.id + ": " + n + " frames, " + (n / FPS) + " s, mp4 " + fs.statSync(mp4).size + " bytes, base64 " + b64.length + " chars");
    }
  } finally { proc.kill(); local.server.close(); }
}
main().catch((e) => { console.error("ERROR", e); process.exit(2); });
