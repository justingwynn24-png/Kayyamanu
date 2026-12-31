#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import R from "../experiments/fifth-corner-film/relations.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checks = [];
function check(name, fn) {
  try {
    const evidence = fn();
    checks.push({ name, status: "PASS", evidence });
  } catch (error) {
    checks.push({ name, status: "FAIL", evidence: error.message });
  }
}
function near(actual, expected, tolerance = 1e-10) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected} within ${tolerance}`);
}
function text(relative) {
  return fs.readFileSync(path.join(root, relative), "utf8");
}
function closeArray(actual, expected, tolerance = 1e-10) {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, index) => near(value, expected[index], tolerance));
}

check("Gear chain 12:10:8 uses exact external-mesh rates", () => {
  closeArray(R.meshRates([12, 10, 8], 0.6), [0.6, -0.72, 0.9]);
  closeArray(R.meshRates([12, 10], 0.5), [0.5, -0.6]);
  return "12:10:8 => 0.6,-0.72,0.90; 12:10 => 0.5,-0.60";
});
check("Gear implementation rejects invalid tooth counts", () => {
  assert.throws(() => R.meshRates([12, 0, 8]), /Positive integer/);
  assert.throws(() => R.meshRates([]), /Positive integer/);
  return "invalid teeth rejected";
});
check("Film and page use shared mesh implementation", () => {
  const film = text("experiments/fifth-corner-film/fifth-corner-film.js");
  assert.ok(film.includes("REL.meshRates([12, 10, 8], 0.6)"));
  assert.ok(film.includes("REL.meshRates([12, 10], 0.5)"));
  assert.ok(!film.includes("t * 0.84"));
  return "production film calls relations.js for both gear scenes";
});
check("aTo and solar relation match symbolic definitions", () => {
  const mercury = R.solarRelation(R.planetPeriods[0]);
  near(mercury.A, 1.5, 4e-6);
  near(mercury.solarCyclesPerOrbit, 0.5, 4e-6);
  near(mercury.solarPeriodOverOrbit, 2, 2e-5);
  near(mercury.solarPeriodOverSpin, 3, 2e-5);
  const venus = R.solarRelation(R.planetPeriods[1]);
  assert.ok(venus.A < 0);
  near(venus.solarCyclesPerOrbit, 1.924600349758255, 1e-12);
  near(venus.solarPeriodOverOrbit * R.planetPeriods[1].orbit, 116.75203115713047, 1e-9);
  return { mercury, venus };
});
check("aTo and C/P are invariant under common period-unit rescaling", () => {
  const scales = [1, 24, 86400, 0.000123, 1e9];
  for (const periods of R.planetPeriods) {
    const baseline = R.solarRelation(periods);
    for (const scale of scales) {
      const scaled = R.solarRelation({ ...periods, orbit: periods.orbit * scale, spin: periods.spin * scale });
      near(scaled.A, baseline.A, 1e-10);
      near(scaled.solarPeriodOverOrbit, baseline.solarPeriodOverOrbit, 1e-10);
    }
  }
  return "4 planets × 5 scale factors pass";
});
check("Production phase rings implement orbit, signed spin, solar and declared counters", () => {
  for (const periods of R.planetPeriods) {
    const { A } = R.solarRelation(periods);
    const rates = R.phaseRates(A);
    assert.deepEqual(Object.keys(rates), ["orbit", "spin", "solar", "declared12", "declared60"]);
    near(rates.orbit, 1);
    near(rates.spin, A);
    near(rates.solar, 1 - A);
    near(rates.declared12, 12 * rates.solar);
    near(rates.declared60, 60 * rates.declared12);
  }
  const synchronous = R.phaseRates(1);
  near(synchronous.solar, 0);
  near(synchronous.declared12, 0);
  near(synchronous.declared60, 0);
  return "phase functions match production ring keys and synchronous closure";
});
check("Phase turns wrap into [0,1), including retrograde phases", () => {
  near(R.phaseTurns(1.5, 1 / 3), 0.5);
  near(R.phaseTurns(-0.25, 1), 0.75);
  near(R.phaseTurns(-1, 0.5), 0.5);
  assert.ok(R.phaseTurns(10504.2424, 1000) >= 0 && R.phaseTurns(10504.2424, 1000) < 1);
  return "prograde, retrograde, negative and high-turn phases wrapped";
});
check("Mercury perihelion solar reversal uses dimensionless eccentricity condition", () => {
  const factor = R.perihelionOrbitalRateFactor(0.205630);
  near(factor, 1.5508606314253799, 1e-12);
  assert.ok(factor > 1.5);
  return `F_peri=${factor} > aTo=1.5`;
});
check("Metonic model has 19 years, 235 slots, 228 ordinary and 7 intercalary months", () => {
  const model = R.metonic({ solarYear: 365.2422, lunarMonth: 29.53 });
  assert.equal(model.schedule.length, 235);
  assert.equal(model.intercalaryMonths, 7);
  assert.equal(model.schedule.filter(slot => !slot.intercalary).length, 228);
  assert.deepEqual(model.intercalaryYears, [2, 5, 8, 11, 14, 17, 19]);
  for (const year of model.intercalaryYears) {
    assert.equal(model.schedule.filter(slot => slot.year === year && slot.intercalary).length, 1);
  }
  near(model.residualMonths, 0.0017541483237266675, 1e-14);
  near(model.residualEarthDays, 0.051799999999648495, 1e-12);
  assert.equal(model.schedule.at(-1).year, 19);
  assert.equal(model.schedule.at(-1).month, 13);
  assert.equal(model.schedule.at(-1).intercalary, true);
  return { intercalaryMonths: model.intercalaryMonths, residualMonths: model.residualMonths, residualEarthDays: model.residualEarthDays };
});
check("Fifth Corner page distinguishes radians, phase relations and optional Earth translations", () => {
  const page = text("fifth-corner.html");
  assert.ok(page.includes("Radians are dimensionless angle conventions"));
  assert.ok(page.includes("Signed axial turns per orbit"));
  assert.ok(page.includes("optional translations"));
  assert.ok(!page.includes("relations and relativity (radians"));
  return "radians no longer classified as a physical non-cancelable relation";
});
check("Long film captions wrap instead of using a single unbounded fillText", () => {
  for (const relative of ["experiments/fifth-corner-film/fifth-corner-film.js", "experiments/msib-film/msib-film.js"]) {
    const film = text(relative);
    assert.ok(film.includes("function linesFor"));
    assert.ok(film.includes("while (lines.length > 2 && fontSize > 22)"));
    assert.ok(film.includes("maxWidth"));
  }
  return "both films wrap caption text and bound font size";
});
check("MS-IB public attribution explicitly includes Qwen derivation and Justin research direction", () => {
  for (const relative of ["papers/msib-white-paper.md", "papers/msib-white-paper.html"]) {
    const source = text(relative).replace(/\s+/g, " ");
    assert.ok(source.includes("operational MS-IB criterion, vectorized implementation, experiment sequence, and initial presentation were derived and built by Qwen Code"));
    assert.ok(source.includes("Justin Gwynn supplied the research direction, pivot decisions, provenance concerns, and acceptance of corrections"));
  }
  return "Markdown and HTML attribution agree";
});
check("MS-IB film and page carry v12 result and no stale next-test wording", () => {
  for (const relative of ["experiments/msib-film/msib-film.js", "experiments/msib-film/msib-film.vtt", "msib.html"]) {
    const source = text(relative).replace(/\s+/g, " ");
    assert.ok(source.includes("not confirm") || source.includes("not confirmed") || source.includes("no confirmation"));
    if (relative === "msib.html") {
      assert.ok(!source.includes("real annotated networks are the next test") || (source.includes("earlier pre-v12") && source.includes("superseded")));
    } else {
      assert.ok(!source.includes("real annotated networks are the next test"));
    }
  }
  return "v12 not-confirmed result present; stale next-test wording absent";
});
check("MS-IB evidence wording distinguishes public v9-v12 data from incomplete earlier raw outputs", () => {
  for (const relative of ["experiments/msib-film/msib-film.js", "experiments/msib-film/msib-film.vtt", "msib.html"]) {
    const source = text(relative).replace(/\s+/g, " ").toLowerCase();
    assert.ok(source.includes("earlier raw outputs") || source.includes("earlier v7 and v8 raw outputs") || source.includes("public v9–v12") || source.includes("public v9 to v12"));
    assert.ok(!source.includes("full evidence trail"));
  }
  return "no full-evidence-trail overstatement in corrected film/page";
});
check("Corrected films disclose ElevenLabs Nathaniel narration", () => {
  for (const relative of ["fifth-corner.html", "msib.html", "papers/msib-white-paper.md", "papers/msib-white-paper.html"]) {
    const source = text(relative).replace(/\s+/g, " ");
    assert.ok(source.includes("Nathaniel") && source.includes("ElevenLabs"));
    assert.ok(!source.includes("silent pending a new narration decision"));
  }
  return "narration provider and voice are disclosed consistently";
});
check("Corrected key art exists with 1920x1080 geometry", () => {
  const result = {};
  for (const relative of ["assets/fifth-corner/keyart-gears.webp", "assets/fifth-corner/keyart-planets.webp", "experiments/fifth-corner-film/fifth-corner-film-poster.webp"]) {
    const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "json", path.join(root, relative)], { encoding: "utf8" }));
    assert.equal(probe.streams[0].width, 1920);
    assert.equal(probe.streams[0].height, 1080);
    result[relative] = probe.streams[0];
  }
  return result;
});
check("Changed HTML has no duplicate IDs and basic tag balance", () => {
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  for (const relative of ["fifth-corner.html", "msib.html", "papers/msib-white-paper.html"]) {
    const source = text(relative).replace(/\s+/g, " ");
    const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${relative} has duplicate IDs`);
    const stack = [];
    for (const match of source.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9]*)(?:\s[^<>]*?)?>/g)) {
      const closing = match[1] === "/", tag = match[2].toLowerCase();
      if (voidTags.has(tag) || match[0].endsWith("/>")) continue;
      if (!closing) stack.push(tag);
      else assert.equal(stack.pop(), tag, `${relative} unbalanced ${match[0]}`);
    }
    assert.deepEqual(stack, [], `${relative} unclosed tags`);
  }
  return "fifth-corner.html, msib.html, and white paper HTML pass";
});

const summary = { passed: checks.filter(check => check.status === "PASS").length, failed: checks.filter(check => check.status === "FAIL").length };
const report = { command: "node scripts/verify-source-faithful-corrections.mjs", checks, summary };
const output = process.argv[2];
if (output) {
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(path.resolve(output), JSON.stringify(report, null, 2) + "\n");
}
console.log(JSON.stringify(report, null, 2));
if (summary.failed) process.exit(1);
