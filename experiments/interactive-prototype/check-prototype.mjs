/* Headless checks for the review-only nested-motion prototype.
   Prints kinematic self-test results, then drives headless Chrome. */
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const proto = require("./prototype.js");
const PORT = 9334;
const PAGE = "file://" + path.join(here, "index.html");
const outDir = "/tmp/kayya-proto-shots";
fs.mkdirSync(outDir, { recursive: true });

function line(status, name, detail) {
  const extra = detail ? " — " + detail : "";
  console.log(status + "  " + name + extra);
}

const kin = proto.selfTest();
console.log("KINEMATIC");
for (const item of kin.results) line(item.pass ? "PASS" : "FAIL", item.name, item.detail);
console.log("KINEMATIC SUMMARY " + kin.passed + "/" + kin.total + " failed " + kin.failed);

const browserLines = [];
function blog(status, name, detail) {
  browserLines.push({ status, name, detail });
  line(status, name, detail);
}

function cdpConnect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const events = [];
  const ready = new Promise((resolve, reject) => {
    ws.addEventListener("open", () => resolve());
    ws.addEventListener("error", () => reject(new Error("websocket error")));
  });
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const slot = pending.get(msg.id);
      pending.delete(msg.id);
      clearTimeout(slot.timer);
      if (msg.error) slot.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else slot.resolve(msg.result);
    } else if (msg.method) events.push(msg);
  });
  return {
    ready,
    events,
    async send(method, params = {}) {
      await ready;
      const msgId = ++id;
      ws.send(JSON.stringify({ id: msgId, method, params }));
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("timeout " + method)), 20000);
        pending.set(msgId, { resolve, reject, timer });
      });
    },
    close() { ws.close(); }
  };
}

async function waitForPage() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch("http://127.0.0.1:" + PORT + "/json/list");
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === "page");
        if (page && page.webSocketDebuggerUrl) return page;
      }
    } catch { /* chrome still booting */ }
    await delay(200);
  }
  throw new Error("Chrome debug port did not expose a page");
}

const userData = "/tmp/kayya-proto-chrome";
fs.rmSync(userData, { recursive: true, force: true });
const chrome = spawn("google-chrome", [
  "--headless=new",
  "--no-sandbox",
  "--disable-gpu",
  "--disable-dev-shm-usage",
  "--no-first-run",
  "--disable-background-networking",
  "--disable-background-timer-throttling",
  "--disable-renderer-backgrounding",
  "--user-data-dir=" + userData,
  "--remote-debugging-port=" + PORT,
  "--window-size=1280,900",
  "about:blank"
], { stdio: ["ignore", "pipe", "pipe"] });
let chromeLog = "";
chrome.stderr.on("data", (buf) => { chromeLog += buf.toString(); });

const pageScript = `
(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const out = [];
  const add = (name, pass, detail) => out.push({ name, pass: !!pass, detail: detail == null ? "" : String(detail) });
  const api = window.__kayyamanuPrototype;
  add("prototype api ready", !!(api && api.ready), String(!!(api && api.ready)));
  const text = document.body.innerText;
  add("label Established Kinematics", text.includes("Established Kinematics"), "");
  add("label Perceptual Integration Model", text.includes("Perceptual Integration Model"), "");
  add("label Open Founder Question", text.includes("Open Founder Question — Not Validated Physics"), "");
  add("warning against summing raw speeds", text.includes("must not be summed indiscriminately"), "");
  add("NASA astrophotography link", !!document.querySelector("a[href*='Astrophotography_Guide.pdf']"), "");
  add("Venus and Saturn caveat", text.includes("does not claim that Venus or Saturn observers necessarily see lines"), "");
  add("helical path labeled established kinematics", text.includes("not a new force law"), "");
  const boat = document.getElementById("boat-canvas");
  const stars = document.getElementById("star-canvas");
  add("boat canvas has size", boat.width > 100 && boat.height > 100, boat.width + "x" + boat.height);
  add("star canvas has size", stars.width > 100 && stars.height > 100, stars.width + "x" + stars.height);
  function variance(canvas) {
    const ctx = canvas.getContext("2d");
    const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let n = 0, mean = 0, m2 = 0;
    for (let i = 0; i < sample.length; i += 16 * 4) {
      const lum = sample[i] + sample[i + 1] + sample[i + 2];
      n++;
      const d = lum - mean;
      mean += d / n;
      m2 += d * (lum - mean);
    }
    return m2 / Math.max(1, n);
  }
  add("boat canvas is not blank", variance(boat) > 20, variance(boat).toFixed(1));
  add("star canvas is not blank", variance(stars) > 5, variance(stars).toFixed(1));
  const frames = [
    ["frame-shore", "Shore"],
    ["frame-boat", "Boat"],
    ["frame-train", "Train"],
    ["frame-car", "RC car"],
    ["frame-box", "Glass box"],
    ["frame-fly", "Fly"]
  ];
  for (const [id, label] of frames) {
    document.getElementById(id).click();
    await sleep(30);
    const readout = document.getElementById("readout-frame").textContent;
    add("frame " + label, document.getElementById(id).checked && readout.includes(label), readout.slice(0, 90));
  }
  const a = api.poseAt(0.3, api.getState());
  const b = api.poseAt(1.1, api.getState());
  add("local motions stay defined in the train frame",
    Math.abs(a.theta - b.theta) > 0.05 && Math.abs(a.s - b.s) > 0.01 && Math.abs(a.fx - b.fx) > 0.005,
    "dTheta " + (b.theta - a.theta).toFixed(3));
  add("containment status pass", document.getElementById("containment").dataset.state === "pass",
    document.getElementById("containment").textContent.slice(0, 80));
  const skyBefore = document.getElementById("out-sky").textContent;
  const integBefore = document.getElementById("slider-integrate").value;
  document.getElementById("slider-boat").value = "0.20";
  document.getElementById("slider-boat").dispatchEvent(new Event("input", { bubbles: true }));
  add("boat slider updates", document.getElementById("out-boat").textContent.indexOf("0.200") === 0,
    document.getElementById("out-boat").textContent);
  add("boat slider leaves sky rate", document.getElementById("out-sky").textContent === skyBefore, document.getElementById("out-sky").textContent);
  document.getElementById("slider-train").value = "1.10";
  document.getElementById("slider-train").dispatchEvent(new Event("input", { bubbles: true }));
  add("train slider updates", document.getElementById("out-train").textContent.indexOf("1.100") === 0,
    document.getElementById("out-train").textContent);
  document.getElementById("slider-car").value = "0.15";
  document.getElementById("slider-car").dispatchEvent(new Event("input", { bubbles: true }));
  add("shuttle slider updates", document.getElementById("out-car").textContent.indexOf("0.150") === 0,
    document.getElementById("out-car").textContent);
  document.getElementById("slider-fly").value = "0.25";
  document.getElementById("slider-fly").dispatchEvent(new Event("input", { bubbles: true }));
  add("fly slider updates", document.getElementById("out-fly").textContent.indexOf("0.250") === 0,
    document.getElementById("out-fly").textContent);
  add("integration interval unchanged by motion sliders", document.getElementById("slider-integrate").value === integBefore,
    document.getElementById("out-integrate").textContent);
  document.getElementById("slider-sky").value = "25";
  document.getElementById("slider-sky").dispatchEvent(new Event("input", { bubbles: true }));
  const integAfterSky = document.getElementById("slider-integrate").value;
  add("sky slider updates", document.getElementById("out-sky").textContent.indexOf("25.000") === 0, document.getElementById("out-sky").textContent);
  add("sky slider leaves integration interval", integAfterSky === integBefore, integAfterSky);
  document.getElementById("slider-sky").value = "8";
  document.getElementById("slider-sky").dispatchEvent(new Event("input", { bubbles: true }));
  const rateNow = document.getElementById("slider-sky").value;
  document.getElementById("btn-points").click();
  add("points preset sets a short interval", document.getElementById("slider-integrate").value === "0.04", document.getElementById("out-integrate").textContent);
  add("points preset leaves sky rate", document.getElementById("slider-sky").value === rateNow, "");
  add("short interval draws every star as a point", document.getElementById("star-canvas-desc").dataset.streaks === "0",
    document.getElementById("star-mode").textContent + " streaks " + document.getElementById("star-canvas-desc").dataset.streaks);
  document.getElementById("btn-streaks").click();
  await sleep(40);
  add("streak preset sets a longer interval", document.getElementById("slider-integrate").value === "3.2", document.getElementById("out-integrate").textContent);
  add("streak preset leaves sky rate", document.getElementById("slider-sky").value === rateNow, "");
  add("longer interval draws every star as a streak", document.getElementById("star-canvas-desc").dataset.points === "0",
    document.getElementById("star-mode").textContent + " points " + document.getElementById("star-canvas-desc").dataset.points);
  document.getElementById("trace-car").click();
  document.getElementById("trace-box").click();
  const traces = api.getState().traces;
  add("trace toggles", traces.car === true && traces.box === true && traces.shore === true, JSON.stringify(traces));
  const poseBeforeHelix = api.poseAt(1.2, api.getState());
  document.getElementById("toggle-helix").click();
  await sleep(30);
  const poseAfterHelix = api.poseAt(1.2, api.getState());
  add("helix panel opens", document.getElementById("helix-panel").hidden === false, "");
  add("helix toggle leaves the boat kinematics",
    poseBeforeHelix.fly.x === poseAfterHelix.fly.x && poseBeforeHelix.fly.y === poseAfterHelix.fly.y, "");
  document.getElementById("toggle-roll").click();
  document.getElementById("toggle-pitch").click();
  const vz = document.getElementById("readout-vz").textContent;
  add("roll and pitch labeled as vertical rotating-frame velocity",
    vz.includes("vz") && vz.includes("rotating-frame"), vz.slice(0, 140));
  add("containment still passes with roll and pitch", document.getElementById("containment").dataset.state === "pass", "");
  const t0 = api.getState().t;
  await sleep(280);
  const t1 = api.getState().t;
  add("simulation time advances while playing", t1 > t0 + 0.05, t0.toFixed(3) + " -> " + t1.toFixed(3));
  document.getElementById("btn-pause").click();
  const t2 = api.getState().t;
  await sleep(180);
  const t3 = api.getState().t;
  add("pause holds simulation time", Math.abs(t3 - t2) < 1e-9, t2.toFixed(3) + " -> " + t3.toFixed(3));
  function overflowReport() {
    const docEl = document.documentElement;
    const wide = [];
    document.querySelectorAll("body *").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.width > docEl.clientWidth + 2 && rect.right - rect.left > docEl.clientWidth + 2) {
        const id = el.id ? "#" + el.id : el.tagName.toLowerCase();
        if (wide.length < 6) wide.push(id + " " + Math.round(rect.width));
      }
    });
    return {
      scroll: docEl.scrollWidth,
      client: docEl.clientWidth,
      overflow: docEl.scrollWidth > docEl.clientWidth + 1,
      wide
    };
  }
  add("desktop document overflow", true, JSON.stringify(overflowReport()));
  return out;
})()
`;

try {
  const page = await waitForPage();
  const client = cdpConnect(page.webSocketDebuggerUrl);
  await client.ready;
  await client.send("Runtime.enable");
  await client.send("Page.enable");
  await client.send("Log.enable");
  await client.send("Page.navigate", { url: PAGE });
  const started = Date.now();
  while (!client.events.some((ev) => ev.method === "Page.loadEventFired")) {
    if (Date.now() - started > 10000) throw new Error("page load timeout");
    await delay(50);
  }
  await delay(400);
  console.log("BROWSER");
  const evaluated = await client.send("Runtime.evaluate", {
    expression: pageScript,
    awaitPromise: true,
    returnByValue: true
  });
  if (evaluated.exceptionDetails) {
    blog("FAIL", "page script", JSON.stringify(evaluated.exceptionDetails).slice(0, 500));
  } else {
    const rows = evaluated.result.value;
    for (const row of rows) {
      if (row.name === "desktop document overflow") {
        const info = JSON.parse(row.detail);
        blog(info.overflow ? "FAIL" : "PASS", "desktop 1280 has no horizontal overflow", row.detail);
      } else blog(row.pass ? "PASS" : "FAIL", row.name, row.detail);
    }
  }
  const errors = client.events.filter((ev) => {
    if (ev.method === "Runtime.exceptionThrown") return true;
    if (ev.method === "Runtime.consoleAPICalled" && ev.params && ev.params.type === "error") return true;
    if (ev.method === "Log.entryAdded" && ev.params && ev.params.entry && ev.params.entry.level === "error") return true;
    return false;
  });
  blog(errors.length === 0 ? "PASS" : "FAIL", "zero page console errors", errors.length ? JSON.stringify(errors.slice(0, 3)).slice(0, 400) : "0");

  async function shot(name) {
    const pic = await client.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(outDir, name + ".png"), Buffer.from(pic.data, "base64"));
  }
  await client.send("Runtime.evaluate", {
    expression: `document.getElementById('frame-shore').click(); document.getElementById('btn-pause').click();`,
    returnByValue: true
  });
  await delay(900);
  await shot("desktop-shore");
  await client.send("Runtime.evaluate", {
    expression: `document.getElementById('frame-train').click();`,
    returnByValue: true
  });
  await delay(200);
  await shot("desktop-train");
  await client.send("Runtime.evaluate", {
    expression: `document.getElementById('points-lines').scrollIntoView(); document.getElementById('btn-streaks').click();`,
    returnByValue: true
  });
  await delay(200);
  await shot("desktop-streaks");

  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await delay(300);
  const mobile = await client.send("Runtime.evaluate", {
    expression: `(() => {
      const docEl = document.documentElement;
      document.getElementById('nested-motion').scrollIntoView();
      const wide = [];
      document.querySelectorAll('body *').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width > docEl.clientWidth + 2) {
          const id = el.id ? '#' + el.id : (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ').slice(0, 2).join('.') : el.tagName.toLowerCase());
          if (wide.length < 8) wide.push(id + ' ' + Math.round(rect.width));
        }
      });
      const boat = document.getElementById('boat-canvas').getBoundingClientRect();
      return {
        scroll: docEl.scrollWidth,
        client: docEl.clientWidth,
        overflow: docEl.scrollWidth > docEl.clientWidth + 1,
        wide,
        boat: Math.round(boat.width)
      };
    })()`,
    returnByValue: true
  });
  const mobileInfo = mobile.result.value;
  blog(mobileInfo.overflow ? "FAIL" : "PASS", "mobile 390 has no horizontal overflow", JSON.stringify(mobileInfo));
  await shot("mobile-390");

  await client.send("Runtime.evaluate", {
    expression: `document.getElementById('frame-shore').focus();`,
    returnByValue: true
  });
  await client.send("Input.dispatchKeyEvent", {
    type: "keyDown", key: "ArrowRight", code: "ArrowRight",
    windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39
  });
  await client.send("Input.dispatchKeyEvent", {
    type: "keyUp", key: "ArrowRight", code: "ArrowRight",
    windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39
  });
  await delay(80);
  const keyFrame = await client.send("Runtime.evaluate", {
    expression: `document.querySelector("input[name=frame]:checked").value`,
    returnByValue: true
  });
  blog(keyFrame.result.value === "boat" ? "PASS" : "FAIL", "arrow key moves the frame radio from Shore to Boat", String(keyFrame.result.value));

  await client.send("Runtime.evaluate", {
    expression: `document.getElementById('slider-boat').focus();`,
    returnByValue: true
  });
  const beforeKey = await client.send("Runtime.evaluate", {
    expression: `document.getElementById('slider-boat').value`,
    returnByValue: true
  });
  await client.send("Input.dispatchKeyEvent", {
    type: "keyDown", key: "ArrowRight", code: "ArrowRight",
    windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39
  });
  await client.send("Input.dispatchKeyEvent", {
    type: "keyUp", key: "ArrowRight", code: "ArrowRight",
    windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39
  });
  await delay(80);
  const afterKey = await client.send("Runtime.evaluate", {
    expression: `document.getElementById('slider-boat').value`,
    returnByValue: true
  });
  const rose = Number(afterKey.result.value) > Number(beforeKey.result.value);
  blog(rose ? "PASS" : "FAIL", "arrow key changes the focused boat-speed slider", beforeKey.result.value + " -> " + afterKey.result.value);

  client.close();
} catch (err) {
  blog("FAIL", "browser harness", err && err.stack ? err.stack : String(err));
} finally {
  chrome.kill("SIGTERM");
}

const browserFailed = browserLines.filter((row) => row.status === "FAIL").length;
console.log("BROWSER SUMMARY " + (browserLines.length - browserFailed) + "/" + browserLines.length + " failed " + browserFailed);
if (kin.failed || browserFailed) {
  if (chromeLog.trim()) console.log("CHROME STDERR (tail)\\n" + chromeLog.slice(-1500));
  process.exit(1);
}
