#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const page = process.argv[2];
const outDir = process.argv[3];
if (!page || !outDir || !["fifth-corner.html", "msib.html"].includes(page)) {
  console.error("Usage: node scripts/verify-corrected-media.mjs fifth-corner.html|msib.html <output-directory>");
  process.exit(2);
}
fs.mkdirSync(outDir, { recursive: true });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".vtt": "text/vtt", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".b64": "text/plain" };

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "") || page;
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
  const wsUrl = await new Promise((resolve, reject) => {
    let output = "";
    const timeout = setTimeout(() => reject(new Error("Chrome timeout " + output)), 15000);
    proc.stderr.on("data", data => {
      output += data;
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
  });
  return { proc, wsUrl };
}
class CDP {
  constructor(url) { this.url = url; this.id = 1; this.pending = new Map(); }
  async connect() {
    this.ws = new WebSocket(this.url);
    await new Promise((resolve, reject) => { this.ws.addEventListener("open", resolve, { once: true }); this.ws.addEventListener("error", reject, { once: true }); });
    this.ws.addEventListener("message", event => {
      const message = JSON.parse(event.data.toString());
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        message.error ? reject(new Error(message.error.message)) : resolve(message.result);
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
}

async function main() {
  const local = await startServer();
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CDP(wsUrl);
  const results = { page, checks: [] };
  const check = (name, condition, evidence) => {
    results.checks.push({ name, status: condition ? "PASS" : "FAIL", evidence });
    if (!condition) throw new Error(`${name}: ${JSON.stringify(evidence)}`);
  };
  try {
    await cdp.connect();
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const send = (method, params = {}) => cdp.send(method, params, sessionId);
    await send("Page.enable"); await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: `http://127.0.0.1:${local.port}/${page}` });
    await sleep(1000);
    const ev = async expression => {
      const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    };
    check("video element exists", await ev("!!document.querySelector('#film-video')"), page);
    const loadPoint = await ev("(()=>{const r=document.querySelector('.cd-vload').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()");
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...loadPoint, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...loadPoint, button: "left", clickCount: 1 });
    let metadata = {};
    for (let attempt = 0; attempt < 60; attempt++) {
      metadata = await ev("(()=>{const v=document.querySelector('#film-video');return {readyState:v.readyState,duration:v.duration,src:v.currentSrc,width:v.videoWidth,height:v.videoHeight};})()");
      if (metadata.readyState >= 3 && metadata.duration === 90) break;
      await sleep(250);
    }
    check("decoded video metadata and duration", metadata.readyState >= 3 && metadata.duration === 90 && metadata.src.startsWith("blob:"), metadata);
    check("video dimensions", metadata.width === 1920 && metadata.height === 1080, metadata);
    const playback = await ev("(async()=>{const v=document.querySelector('#film-video');await v.play();await new Promise(r=>setTimeout(r,800));const x={time:v.currentTime,paused:v.paused,rate:v.playbackRate,decodedAudioBytes:v.webkitAudioDecodedByteCount};v.pause();return x;})()");
    check("actual playback advances", playback.time > 0.5 && playback.rate === 1, playback);
    check("narration audio decodes during playback", playback.decodedAudioBytes > 0, playback.decodedAudioBytes);
    const transcript = await ev("document.querySelector('#film-tr').textContent");
    const expected = page === "fifth-corner.html" ? ["aTo is signed turns per orbit", "seven intercalary months"] : ["no confirmation", "Earlier v7 and v8 raw outputs are incomplete"];
    for (const phrase of expected) check(`transcript contains: ${phrase}`, transcript.includes(phrase), phrase);
    const cueCount = await ev("document.querySelector('#film-video').textTracks[0].cues.length");
    check("caption cues loaded", cueCount > 0, cueCount);
    const screenshot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(outDir, `${page.replace('.html', '')}-playback.png`), Buffer.from(screenshot.data, "base64"));
    results.summary = { passed: results.checks.filter(check => check.status === "PASS").length, failed: results.checks.filter(check => check.status === "FAIL").length };
    fs.writeFileSync(path.join(outDir, "playback-verification.json"), JSON.stringify(results, null, 2) + "\n");
    console.log(JSON.stringify(results, null, 2));
  } finally {
    results.summary ||= { passed: results.checks.filter(check => check.status === "PASS").length, failed: results.checks.filter(check => check.status === "FAIL").length + 1 };
    fs.writeFileSync(path.join(outDir, "playback-verification.json"), JSON.stringify(results, null, 2) + "\n");
    proc.kill(); local.server.close();
  }
}
main().catch(error => { console.error(error); process.exit(1); });
