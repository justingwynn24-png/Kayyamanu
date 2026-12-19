#!/usr/bin/env node
/**
 * Zero-dependency visual/computed-style regression check for the four-corner
 * interactive diagram (.quad labels across states 1..4 and combined) and
 * responsive layout health (console errors + horizontal overflow).
 *
 * Usage:
 *   node scripts/verify-combined-quad.mjs [--dir <site-root>] [--pages index.html,perspectives.html] [--mode quad|layout]
 *
 * Requirements: Node.js 22+ (built-in WebSocket) and google-chrome / chromium.
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const siteDir = path.resolve(getArg("--dir", process.cwd()));
const pages = getArg("--pages", "index.html,perspectives.html").split(",").map((s) => s.trim()).filter(Boolean);
const mode = getArg("--mode", "quad");
const viewports = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "mobile-390", width: 390, height: 844 },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json",
};

function startServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const filePath = path.resolve(rootDir, rel);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const bin of candidates) {
    if (fs.existsSync(bin)) return bin;
  }
  throw new Error("No Chrome/Chromium binary found. Set CHROME_BIN.");
}

async function launchChrome() {
  const chromeBin = findChrome();
  const proc = spawn(
    chromeBin,
    [
      "--headless=new",
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = "";
    const timer = setTimeout(() => reject(new Error("Timed out starting Chrome: " + stderr)), 15000);
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error("Chrome exited early with code " + code + ": " + stderr));
    });
  });

  return { proc, wsUrl };
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        const fns = this.listeners.get(msg.method) || [];
        for (const fn of fns) fn(msg.params);
      }
    });
  }
  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  close() {
    if (this.ws) this.ws.close();
  }
}

async function run() {
  const { server, port } = await startServer(siteDir);
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CDPClient(wsUrl);
  let failures = 0;

  try {
    await cdp.connect();
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Log.enable", {}, sessionId);

    const consoleErrors = [];
    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? "").join(" "));
    });
    cdp.on("Runtime.exceptionThrown", (p) => {
      consoleErrors.push(p.exceptionDetails?.text || "Runtime exception");
    });
    cdp.on("Log.entryAdded", (p) => {
      if (p.entry?.level === "error") consoleErrors.push(p.entry.text);
    });

    for (const page of pages) {
      for (const vp of viewports) {
        consoleErrors.length = 0;
        await cdp.send("Emulation.setDeviceMetricsOverride", {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.width < 600,
        }, sessionId);

        const loadPromise = new Promise((resolve) => {
          cdp.on("Page.loadEventFired", () => resolve());
        });
        await cdp.send("Page.navigate", { url: "http://127.0.0.1:" + port + "/" + page }, sessionId);
        await loadPromise;
        await new Promise((r) => setTimeout(r, 150));

        const browserCheck = function (checkMode) {
          const overflow = document.documentElement.scrollWidth > window.innerWidth;
          const metrics = { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, overflow };
          if (checkMode !== "quad") return { metrics, states: [] };
          const lab = document.querySelector("[data-pov-lab]");
          if (!lab) return { metrics, error: "No [data-pov-lab] found", states: [] };
          const states = [];
          for (const obs of [1, 2, 3, 4, 5]) {
            const btn = lab.querySelector("[data-observer='" + obs + "']");
            if (!btn) { states.push({ obs, error: "Missing button" }); continue; }
            btn.click();
            const scene = lab.querySelector(".intersection");
            const state = scene ? scene.dataset.state : null;
            const quads = [...lab.querySelectorAll(".quad")].map((el) => {
              const cs = getComputedStyle(el);
              const r = el.getBoundingClientRect();
              return {
                text: el.textContent.trim().replace(/\s+/g, " "),
                display: cs.display,
                width: Math.round(r.width * 10) / 10,
                height: Math.round(r.height * 10) / 10,
              };
            });
            states.push({ obs, state, quads });
          }
          return { metrics, states };
        };
        const evalExpr = "(" + browserCheck.toString() + ")(" + JSON.stringify(mode) + ")";
        const evalRes = await cdp.send("Runtime.evaluate", { returnByValue: true, expression: evalExpr }, sessionId);
        const data = evalRes.result.value;
        let pageOk = true;

        if (consoleErrors.length > 0) {
          pageOk = false;
          console.error("[FAIL]", page, vp.name, "console errors:", consoleErrors);
        }
        if (data.metrics.overflow) {
          pageOk = false;
          console.error("[FAIL]", page, vp.name, "horizontal overflow:", data.metrics);
        }
        if (data.error) {
          pageOk = false;
          console.error("[FAIL]", page, vp.name, data.error);
        }

        const stateSummary = [];
        for (const s of data.states) {
          const expectedDisplay = s.obs === 5 ? "block" : "none";
          const expectedState = s.obs === 5 ? "combined" : "c" + s.obs;
          const displays = [...new Set(s.quads.map((q) => q.display))];
          const allBoxesNonZero = s.quads.length === 4 && s.quads.every((q) => q.width > 0 && q.height > 0);
          const ok =
            s.state === expectedState &&
            s.quads.length === 4 &&
            s.quads.every((q) => q.display === expectedDisplay) &&
            (s.obs === 5 ? allBoxesNonZero : true);
          if (!ok) pageOk = false;
          const boxInfo = s.obs === 5 ? "(boxes=" + s.quads.map((q) => q.width + "x" + q.height).join("|") + ")" : "";
          stateSummary.push(s.state + ":display=" + displays.join(",") + boxInfo + (ok ? "" : "[MISMATCH]"));
        }

        if (!pageOk) failures++;
        console.log(
          (pageOk ? "[PASS] " : "[FAIL] ") + page + " @ " + vp.name +
          " | overflow=" + data.metrics.overflow + " (" + data.metrics.scrollWidth + "/" + data.metrics.innerWidth + ")" +
          " | consoleErrors=" + consoleErrors.length +
          (stateSummary.length ? " | " + stateSummary.join(" ; ") : "")
        );
      }
    }
  } finally {
    cdp.close();
    proc.kill("SIGTERM");
    server.close();
  }

  process.exit(failures > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
