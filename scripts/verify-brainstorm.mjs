#!/usr/bin/env node
/**
 * Zero-dependency browser checks for Kayyamanu's shared-thinking prototype.
 * Usage: node scripts/verify-brainstorm.mjs [--dir <site-root>] [--screenshots]
 * Requires Node.js 22+ and google-chrome/chromium.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const index = args.indexOf(flag);
  return index !== -1 && args[index + 1] ? args[index + 1] : fallback;
}
const siteDir = path.resolve(getArg("--dir", process.cwd()));
const screenshots = args.includes("--screenshots");
const viewports = [
  { name: "desktop-1440", width: 1440, height: 1000 },
  { name: "mobile-390", width: 390, height: 844 },
];
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

function startServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const relative = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const filePath = path.resolve(rootDir, relative);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

function findChrome() {
  const candidates = [process.env.CHROME_BIN, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  const binary = candidates.find((candidate) => fs.existsSync(candidate));
  if (!binary) throw new Error("No Chrome/Chromium binary found. Set CHROME_BIN.");
  return binary;
}

async function launchChrome() {
  const proc = spawn(findChrome(), [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--remote-debugging-port=0",
    "about:blank",
  ], { stdio: ["ignore", "pipe", "pipe"] });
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
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.ws = new WebSocket(wsUrl);
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data.toString());
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message || JSON.stringify(message.error)));
        else resolve(message.result);
      } else if (message.method) {
        for (const fn of this.listeners.get(message.method) || []) fn(message.params);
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
    this.ws.close();
  }
}

function verifyStaticMarkup() {
  const source = fs.readFileSync(path.join(siteDir, "community.html"), "utf8").replace(/\s+/g, " ");
  const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const problems = [];
  if (new Set(ids).size !== ids.length) problems.push("duplicate element IDs");
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  const stack = [];
  for (const match of source.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)(?:\s[^<>]*?)?>/g)) {
    const closing = match[1] === "/";
    const tag = match[2].toLowerCase();
    if (voidTags.has(tag) || match[0].endsWith("/>")) continue;
    if (!closing) stack.push(tag);
    else if (stack.pop() !== tag) problems.push("unbalanced tag: " + match[0]);
  }
  if (stack.length) problems.push("unclosed tags: " + stack.join(","));
  if (source.includes("The Fifth Corner")) problems.push("stale community branding");
  return problems;
}

async function run() {
  const { server, port } = await startServer(siteDir);
  const { proc, wsUrl } = await launchChrome();
  const cdp = new CDPClient(wsUrl);
  let failures = verifyStaticMarkup().length;
  verifyStaticMarkup().forEach((problem) => console.error("[FAIL] static markup |", problem));
  if (!failures) console.log("[PASS] static markup | unique IDs, balanced tags, current branding");

  try {
    await cdp.connect();
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    await cdp.send("Page.enable", {}, sessionId);
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Network.enable", {}, sessionId);
    const consoleErrors = [];
    const googleRequests = [];
    cdp.on("Network.requestWillBeSent", (params) => {
      if (/google-analytics\.com|googletagmanager\.com|googleadservices\.com|doubleclick\.net|googlesyndication\.com/.test(params.request.url)) googleRequests.push(params.request.url);
    });
    cdp.on("Runtime.consoleAPICalled", (params) => {
      if (params.type === "error") consoleErrors.push(params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "));
    });
    cdp.on("Runtime.exceptionThrown", (params) => consoleErrors.push(params.exceptionDetails?.text || "Runtime exception"));
    cdp.on("Log.entryAdded", (params) => {
      if (params.entry?.level === "error") consoleErrors.push(params.entry.text);
    });

    for (const viewport of viewports) {
      consoleErrors.length = 0;
      googleRequests.length = 0;
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.width < 600,
      }, sessionId);
      const loaded = new Promise((resolve) => cdp.on("Page.loadEventFired", resolve));
      await cdp.send("Page.navigate", { url: "http://127.0.0.1:" + port + "/community.html" }, sessionId);
      await loaded;
      await new Promise((resolve) => setTimeout(resolve, 350));

      const browserCheck = async function () {
        const checks = [];
        const record = (name, pass, evidence) => checks.push({ name, pass: Boolean(pass), evidence: String(evidence ?? "") });
        const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        record("sample library contains 12 records", window.KAYYAMANU_DATA.sources.length === 12, window.KAYYAMANU_DATA.sources.length);
        const cards = () => Array.from(document.querySelectorAll(".kb-connection-card"));
        const mapNodes = () => document.querySelectorAll("#kb-web-svg .kb-map-node").length;

        record("eight science sections plus All Sciences", document.querySelectorAll("#kb-science-grid .kb-science-card").length === 9, document.querySelectorAll("#kb-science-grid .kb-science-card").length);
        record("example brief is visible", document.querySelector("#kb-brief h3")?.textContent.includes("nested propagation"), document.querySelector("#kb-brief h3")?.textContent);
        record("sample has on-site and off-site leads", cards().some((card) => card.classList.contains("inside")) && cards().some((card) => card.classList.contains("outside")), cards().length);
        record("initial web has center and three accepted threads", mapNodes() === 4, mapNodes());
        record("example marker visible", !document.getElementById("kb-example-banner").hidden, "banner");

        record("empty state is hidden after generation", getComputedStyle(document.getElementById("kb-results-empty")).display === "none", getComputedStyle(document.getElementById("kb-results-empty")).display);

        record("empty configuration shows no consent banner", !document.querySelector(".metrics-consent"), "banner absent");
        record("empty configuration loads no Google tags", document.querySelectorAll("script[data-kayyamanu-google-tag]").length === 0, document.querySelectorAll("script[data-kayyamanu-google-tag]").length);

        const initialToggle = document.querySelector(".kb-connection-card.added .btn");
        initialToggle?.click();
        record("removing a thread changes the web", mapNodes() === 3, mapNodes());
        const addToggle = Array.from(document.querySelectorAll(".kb-connection-card .btn")).find((button) => button.textContent === "Add thread");
        addToggle?.click();
        record("adding a thread restores the web", mapNodes() === 4, mapNodes());

        document.querySelector("[data-kb-filter='outside']").click();
        record("off-site filter only shows off-site cards", cards().length > 0 && cards().every((card) => card.classList.contains("outside")), cards().length);
        document.querySelector("[data-kb-filter='inside']").click();
        record("on-site filter only shows on-site cards", cards().length > 0 && cards().every((card) => card.classList.contains("inside")), cards().length);
        document.querySelector("[data-kb-filter='all']").click();

        document.querySelector("[data-kb-view='pyramid']").click();
        record("Pyramid View opens six structured layers", !document.getElementById("kb-pyramid-panel").hidden && document.querySelectorAll("#kb-pyramid .kb-pyramid-tier").length === 6, document.querySelectorAll("#kb-pyramid .kb-pyramid-tier").length);
        record("Web View hides when Pyramid View opens", document.getElementById("kb-web-panel").hidden, "panel state");
        document.querySelector("[data-kb-view='web']").click();

        document.getElementById("kb-title").value = "Voyager <img src=x onerror=alert(1)> measurement";
        document.getElementById("kb-idea").value = "How can two spacecraft trajectories constrain the global heliosphere boundary while accounting for measurement perspective and remote observation?";
        document.getElementById("kb-brainstorm-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        record("custom draft replaces example", document.querySelector("#kb-brief h3")?.textContent.startsWith("Voyager") && document.getElementById("kb-example-banner").hidden, document.querySelector("#kb-brief h3")?.textContent);
        record("user markup renders as text", document.querySelectorAll("#kb-brief img").length === 0 && document.querySelector("#kb-brief h3")?.textContent.includes("<img"), "textContent");

        const activationEvents = window.dataLayer.filter((item) => item[0] === "event" && item[1] === "brainstorm_generated");
        record("activation event excludes draft content", activationEvents.length > 0 && !JSON.stringify(activationEvents).includes("Voyager") && !JSON.stringify(activationEvents).includes("spacecraft trajectories"), JSON.stringify(activationEvents));

        let exportedBlob = null;
        const originalObjectURL = URL.createObjectURL;
        URL.createObjectURL = (blob) => {
          exportedBlob = blob;
          return originalObjectURL(blob);
        };
        document.getElementById("kb-download").click();
        const exported = JSON.parse(await exportedBlob.text());
        URL.createObjectURL = originalObjectURL;
        record("JSON export is local and unpublished", exported.transmitted_over_network === false && exported.published === false && exported.draft.title.startsWith("Voyager"), exported.draft.title);

        let copiedText = "";
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { copiedText = text; } } });
        document.getElementById("kb-copy").click();
        await sleep(0);
        record("copy brief includes draft and review boundary", copiedText.includes("Voyager") && copiedText.includes("not validation"), copiedText.length);

        document.getElementById("kb-clear-studio").click();
        document.getElementById("kb-brainstorm-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        record("empty draft shows validation", !document.getElementById("kb-form-error").hidden, document.getElementById("kb-form-error").textContent);

        document.getElementById("cr-title").value = "Boundary measurement test";
        document.getElementById("cr-abstract").value = "A controlled comparison of local measurement and global inference.";
        document.getElementById("cr-permission").checked = true;
        document.getElementById("cr-draft-form").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        record("existing research composer still works", !document.getElementById("cr-preview-box").hidden, document.getElementById("cr-preview-ack").textContent);
        record("research seed index loads", document.getElementById("cr-search-status").textContent.includes("4"), document.getElementById("cr-search-status").textContent);
        record("no horizontal overflow", document.documentElement.scrollWidth <= window.innerWidth, document.documentElement.scrollWidth + "/" + window.innerWidth);

        document.getElementById("kb-load-example").click();
        document.getElementById("brainstorm").scrollIntoView({ behavior: "instant" });
        await sleep(50);
        return { checks, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
      };

      const expression = "(" + browserCheck.toString() + ")()";
      const result = await cdp.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (result.exceptionDetails) {
        failures++;
        console.error("[FAIL]", viewport.name, result.exceptionDetails.text, result.exceptionDetails.exception?.description || "");
        continue;
      }
      const data = result.result.value;
      for (const check of data.checks) {
        if (!check.pass) failures++;
        console.log((check.pass ? "[PASS] " : "[FAIL] ") + viewport.name + " | " + check.name + (check.evidence ? " | " + check.evidence : ""));
      }
      if (googleRequests.length) {
        failures++;
        console.error("[FAIL]", viewport.name, "unexpected Google requests with empty configuration", googleRequests);
      } else {
        console.log("[PASS]", viewport.name, "zero Google requests with empty configuration");
      }
      if (consoleErrors.length) {
        failures++;
        console.error("[FAIL]", viewport.name, "console errors", consoleErrors);
      }

      if (screenshots) {
        const shot = await cdp.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false }, sessionId);
        const output = path.join(siteDir, "community-studio-" + viewport.name + ".png");
        fs.writeFileSync(output, Buffer.from(shot.data, "base64"));
        console.log("[SCREENSHOT]", output);
      }
    }
    await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
      source: "Object.defineProperty(window, 'KAYYAMANU_METRICS', { value: { measurementId: 'G-TEST123', conversions: { brainstorm_generated: 'AW-TEST456/activate', research_contribution_preview: 'AW-TEST456/research' } }, writable: false });"
    }, sessionId);
    await cdp.send("Network.setBlockedURLs", { urls: ["*googletagmanager.com/*"] }, sessionId);
    await cdp.send("Storage.clearDataForOrigin", { origin: "http://127.0.0.1:" + port, storageTypes: "local_storage" }, sessionId);
    const configuredLoaded = new Promise((resolve) => cdp.on("Page.loadEventFired", resolve));
    await cdp.send("Page.navigate", { url: "http://127.0.0.1:" + port + "/community.html" }, sessionId);
    await configuredLoaded;
    await new Promise((resolve) => setTimeout(resolve, 250));
    const configuredResult = await cdp.send("Runtime.evaluate", {
      expression: `(async () => {
        const checks = [];
        const record = (name, pass, evidence) => checks.push({ name, pass: Boolean(pass), evidence: String(evidence ?? '') });
        const tags = () => Array.from(document.querySelectorAll('script[data-kayyamanu-google-tag]')).map((script) => script.dataset.kayyamanuGoogleTag);
        record('configured banner requires a choice', !document.querySelector('.metrics-consent').hidden, 'visible');
        record('no Google tag before opt-in', tags().length === 0, tags().join(','));
        document.querySelector('[data-consent-analytics]').checked = true;
        document.querySelector('.metrics-consent-actions .btn').click();
        record('analytics opt-in loads only GA4', tags().includes('G-TEST123') && !tags().includes('AW-TEST456'), tags().join(','));
        record('analytics consent granted', window.KayyamanuMetrics.getConsent().analytics === true, JSON.stringify(window.KayyamanuMetrics.getConsent()));
        record('ads remain denied after analytics-only choice', window.KayyamanuMetrics.getConsent().marketing === false, JSON.stringify(window.KayyamanuMetrics.getConsent()));
        window.KayyamanuMetrics.openSettings();
        document.querySelector('[data-consent-marketing]').checked = true;
        document.querySelector('.metrics-consent-actions .btn').click();
        record('Ads opt-in loads conversion tag', tags().includes('AW-TEST456'), tags().join(','));
        document.getElementById('kb-title').value = 'Private activation title';
        document.getElementById('kb-idea').value = 'Private rough idea about DNA assembly and propagation that must never appear in measurement events.';
        document.getElementById('kb-brainstorm-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        const conversions = window.dataLayer.filter((item) => item[0] === 'event' && item[1] === 'brainstorm_generated' && item[2] && item[2].send_to === 'AW-TEST456/activate');
        record('conversion uses configured send_to', conversions.length === 1, conversions.length);
        record('conversion excludes private draft text', !JSON.stringify(conversions).includes('Private activation') && !JSON.stringify(conversions).includes('Private rough idea'), JSON.stringify(conversions));
        const consentCalls = window.dataLayer.filter((item) => item[0] === 'consent' && item[2]);
        record('personalized advertising always denied', consentCalls.every((item) => item[2].ad_personalization === 'denied'), consentCalls.length);
        window.KayyamanuMetrics.openSettings();
        document.querySelector('.metrics-consent-actions .btn.secondary').click();
        const finalConsent = window.KayyamanuMetrics.getConsent();
        record('reject all revokes analytics and Ads', finalConsent.analytics === false && finalConsent.marketing === false, JSON.stringify(finalConsent));
        const lastUpdate = window.dataLayer.filter((item) => item[0] === 'consent' && item[1] === 'update').at(-1);
        record('revocation propagates denied state', lastUpdate && lastUpdate[2].analytics_storage === 'denied' && lastUpdate[2].ad_storage === 'denied' && lastUpdate[2].ad_user_data === 'denied', JSON.stringify(lastUpdate));
        record('rejection offers immediate undo', !document.querySelector('.metrics-undo').hidden, 'undo visible');
        document.querySelector('[data-metrics-undo]').click();
        const restoredConsent = window.KayyamanuMetrics.getConsent();
        record('undo restores previous choices', restoredConsent.analytics === true && restoredConsent.marketing === true, JSON.stringify(restoredConsent));
        const restoredUpdate = window.dataLayer.filter((item) => item[0] === 'consent' && item[1] === 'update').at(-1);
        record('undo propagates restored consent', restoredUpdate && restoredUpdate[2].analytics_storage === 'granted' && restoredUpdate[2].ad_storage === 'granted', JSON.stringify(restoredUpdate));
        record('undo prompt closes after recovery', document.querySelector('.metrics-undo').hidden, 'undo hidden');
        return checks;
      })()`,
      awaitPromise: true,
      returnByValue: true
    }, sessionId);
    if (configuredResult.exceptionDetails) {
      failures++;
      console.error("[FAIL] configured consent browser", configuredResult.exceptionDetails.text, configuredResult.exceptionDetails.exception?.description || "");
    } else {
      for (const check of configuredResult.result.value) {
        if (!check.pass) failures++;
        console.log((check.pass ? "[PASS] " : "[FAIL] ") + "configured-consent | " + check.name + (check.evidence ? " | " + check.evidence : ""));
      }
    }
  } finally {
    cdp.close();
    proc.kill("SIGTERM");
    server.close();
  }
  process.exit(failures ? 1 : 0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
