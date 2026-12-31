#!/usr/bin/env node
/* Renders the Fifth Corner cinematic animation to MP4 via headless Chrome + ffmpeg.
   --test renders key frames for inspection. --audio mixes a 90-second narration track.
   Frames go to a disk-backed directory
   (default EW-MEDIA/qwen-work/fifth-corner-film), never to RAM-backed /tmp. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30, W = 1920, H = 1080, DUR = 90;
const TEST = process.argv.includes("--test");
const outDir = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/run/media/justdef1/EW-MEDIA/qwen-work/fifth-corner-film";
const audioPath = process.argv.includes("--audio") ? path.resolve(process.argv[process.argv.indexOf("--audio") + 1]) : null;
const frames = path.join(outDir, "frames");
fs.mkdirSync(frames, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css" };

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || "render.html";
      const fp = path.resolve(here, rel);
      if (!fp.startsWith(here) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "Content-Type": MIME[path.extname(fp)] || "application/octet-stream" });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}
async function launchChrome() {
  const proc = spawn("/usr/bin/google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--remote-debugging-port=0", "about:blank"], { stdio: ["ignore", "pipe", "pipe"] });
  const wsUrl = await new Promise((resolve, reject) => { let e = ""; const t = setTimeout(() => reject(new Error("Chrome timeout " + e)), 15000); proc.stderr.on("data", (d) => { e += d; const m = e.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(t); resolve(m[1]); } }); });
  return { proc, wsUrl };
}
class CDP {
  constructor(u) { this.u = u; this.id = 1; this.p = new Map(); }
  async connect() { this.ws = new WebSocket(this.u); await new Promise((res, rej) => { this.ws.addEventListener("open", res, { once: true }); this.ws.addEventListener("error", rej, { once: true }); }); this.ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data.toString()); if (m.id && this.p.has(m.id)) { const { res, rej } = this.p.get(m.id); this.p.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } }); }
  send(method, params = {}, sessionId) { const id = this.id++; return new Promise((res, rej) => { this.p.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params, sessionId })); }); }
}

async function main() {
  const local = await startServer();
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CDP(wsUrl);
  try {
    await cdp.connect();
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const S = (m, p) => cdp.send(m, p, sessionId);
    await S("Page.enable"); await S("Runtime.enable");
    await S("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await S("Page.navigate", { url: `http://127.0.0.1:${local.port}/render.html` });
    await sleep(1200);
    const ev = async (expr) => { const r = await S("Runtime.evaluate", { returnByValue: true, expression: expr }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "eval"); return r.result.value; };
    const ready = await ev("!!window.__film"); if (!ready) throw new Error("__film not ready");
    async function grab(t, file) {
      await ev(`window.__film.render(${t})`);
      const r = await S("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
      fs.writeFileSync(file, Buffer.from(r.data, "base64"));
    }
    if (TEST) {
      for (const t of [3, 14, 19, 26, 36, 40, 44, 52, 62, 66, 77, 87]) { await grab(t, path.join(outDir, `test-${t}.png`)); console.log("test frame", t); }
    } else {
      const n = Math.round(DUR * FPS);
      for (let i = 0; i < n; i++) { await grab(i / FPS, path.join(frames, `f${String(i).padStart(5, "0")}.png`)); if (i % 300 === 0) console.log("frame", i, "/", n); }
      const mp4 = path.join(outDir, "fifth-corner-film.mp4");
      const ffArgs = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(frames, "f%05d.png")];
      if (audioPath) ffArgs.push("-i", audioPath);
      ffArgs.push("-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-preset", "slow", "-movflags", "+faststart");
      if (audioPath) ffArgs.push("-c:a", "aac", "-b:a", "160k", "-t", String(DUR));
      else ffArgs.push("-an");
      ffArgs.push(mp4);
      const ff = spawnSync("ffmpeg", ffArgs, { encoding: "utf8" });
      if (ff.status !== 0) throw new Error("ffmpeg: " + ff.stderr);
      console.log("fifth-corner-film.mp4", fs.statSync(mp4).size, "bytes,", n, "frames");
    }
  } finally { proc.kill(); local.server.close(); }
}
main().catch((e) => { console.error("ERROR", e); process.exit(2); });