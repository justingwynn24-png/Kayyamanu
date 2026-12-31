# Source-faithful corrections — 2026-12-30

Branch: `kimi/source-faithful-corrections-2026-12-30`
Base: `a95648f0075549b93b024f04a53d96d4716e591b` (`main`)

This record documents evidence-backed corrections prepared for review. The original remains in Git history. The website has not been deployed.

## Attribution and provenance

### MS-IB derivation and implementation credit

**What appeared.** The white paper named Justin Gwynn and said Qwen Code ran experiments and drafted the presentation.

**What changed.** The attribution now states that Qwen Code derived and built the operational criterion, vectorized implementation, experiment sequence, and initial presentation. Justin's research direction, pivot decisions, provenance concerns, and acceptance of corrections are preserved explicitly.

**Why it was misleading.** Qwen's recorded authorship statement assigned those operational components to itself. The earlier public text omitted that role. This correction concerns AI-introduced material; it does not transfer Justin's originating research direction to Qwen.

**Evidence.** Justin's recorded concern that he had not derived MS-IB and Qwen's explicit derivation/implementation statement in the source conversation reviewed for the audit.

**Verification.** Markdown and HTML attribution now contain the same complete attribution, and the scientific test harness checks both.

## MS-IB film and evidence availability

**What appeared.** The film said real annotated networks were the next test and described the full evidence trail as public.

**What changed.** The film and captions now report the v12 real-network non-confirmation, nested H1 failure, and flat-control result. Evidence wording now distinguishes public v9–v12 run data and corrections from incomplete earlier raw outputs.

**Why it was wrong or misleading.** v12 had already been completed, and v7/v8 raw runs plus several document-named outputs are not publicly available. The v12 result and flat/negative distinctions remain intact.

**Evidence.** Public v9–v12 per-run CSVs independently reproduce the reported paired statistics and summary means. Public v7/v8 per-run data were not found during the audit.

**Verification.** The corrected scene shows the v12 outcome, no current next-test wording remains, and the evidence-availability statement is checked in JavaScript, VTT, and `msib.html`.

## Fifth Corner mathematical and visual corrections

These changes correct Qwen-authored page/film implementations and AI-generated artwork. Justin's aTo formulation, relational viewpoint, and Fifth Corner stance remain intact.

### Gear constraints

**What appeared.** Tooth counts `12, 10, 8` were paired with rates `0.6, -0.84, 1.2`.

**What changed.** The rates now derive from `u_j/u_i = -Z_i/Z_j`: `0.6, -0.72, 0.90`. The second gear scene uses `0.5, -0.60` for tooth counts `12, 10`.

**Why it was wrong.** The displayed rates did not satisfy external-mesh constraints.

**Verification.** A shared `relations.js` function is used by the film and by exact numeric tests, including rejection of invalid tooth counts.

### aTo and planetary phases

**What appeared.** Every planet shared the same decorative bases `[12,7,24,60,60]`, while ring rates were independent of those bases and of aTo.

**What changed.** Production code now derives signed `A = σP_orbit/P_spin`, `N = |A−1|`, `C/P = 1/N`, and phase rates for orbit, spin, solar phase, and two explicitly declared counter levels. Earth-day translations are labeled optional and appear after the phase values.

**Why it was wrong or misleading.** Decorative rings did not implement the stated relational model or distinguish physical phase relations from observer-chosen counter conventions.

**Verification.** The same production phase functions pass prograde, retrograde, synchronous, high-turn, and common-unit-rescaling tests. All four planets were inspected at full visibility.

### Metonic accumulation

**What appeared.** Two rows of 12 ticks accompanied `19 y ≈ 235 months`.

**What changed.** The film now renders all 19 years and 235 month slots, with seven intercalary months at declared illustrative positions `2, 5, 8, 11, 14, 17, 19`. It displays `I=7`, residual `δ=19r−235`, and the optional Earth-day translation separately.

**Why it was misleading.** The static ticks did not show the accumulation or intercalation described by the caption.

**Verification.** The model has 228 ordinary and 7 intercalary slots, exactly one insertion per declared intercalary year, and independently recomputed residuals `0.0017541483237266675` months and `0.051799999999648495` Earth days.

### Radians and unit wording

**What appeared.** Radians were listed among non-cancelable physical relations, and every degree/hour was described as carrying the same Earth relation.

**What changed.** Radians are identified as dimensionless angle conventions. The page now distinguishes measurement conventions and genealogy from spin/orbit phase relations and proper clock-rate relations.

**Why it was misleading.** `1 degree = π/180 radian` changes a unit label without changing physical law content. Historical genealogy and physical clock relations are separate judgments.

**Verification.** Source checks confirm the revised distinction and the absence of the old radians classification.

### Key art and captions

**What appeared.** Gear key art duplicated `SUN` and omitted a legible `EARTH` label. Long corrected captions initially exceeded frame width.

**What changed.** Gear and planetary plates are now code-rendered from the corrected film scenes. Alt text describes their actual content. Captions wrap and reduce font size within bounds.

**Why it was wrong or misleading.** The labels and presentation obscured the declared relations.

**Verification.** All three corrected WebP assets are 1920×1080 and were visually inspected. Full-visibility gear, aTo, and Metonic frames were also inspected.

## Narration decision

The corrected review films are silent pending a new narration decision. Previous narration is withheld so stale attribution, evidence, or v12 wording cannot remain in audio while the text is corrected. Captions and transcripts remain available and are the authoritative text.

**Approval question:** should new narration be generated, and if so, with which voice and production method? This remains open for Justin. It does not block silent review films or their playback verification.

## Linked NHM corrections not applied in this website branch

The remediation manifest also lists corrections in the separate public NHM repository. They are not silently applied to this Kayyamanu branch:

1. `DEEP_ANALYSIS_TIME_METROLOGY.md`: `ħ/E = 1/f` should be `ħ/E = 1/(2πf)`.
2. `ZeroTheory_Ark_Instrument_CURRENT.md`: the saved logistic-map run diverged at lambda zero and does not demonstrate the trigger.
3. `DEEP_ANALYSIS_GEARS_PLANETS.md`: `~4.35` is not a fixed positional radix.
4. Qwen's NBRAI substrate assertion and broad EBSD test-status implication require correction while preserving Qwen's original documents on a separate branch.

These require a separate NHM correction branch and Justin's approval for repository scope. They are explicitly outside this website branch's changes.

## Verification record

The following scripts are included for reproducibility:

```bash
node scripts/verify-source-faithful-corrections.mjs <output.json>
node experiments/fifth-corner-film/render-film.mjs --test --out <output-directory>
node experiments/fifth-corner-film/render-film.mjs --out <output-directory>
node experiments/msib-film/render-film.mjs --test --out <output-directory>
node experiments/msib-film/render-film.mjs --out <output-directory>
node experiments/clearer-demos/check-demos.mjs
node --check experiments/interactive-prototype/prototype.js
node experiments/interactive-prototype/check-prototype.mjs
node scripts/verify-combined-quad.mjs
node scripts/verify-corrected-media.mjs fifth-corner.html <output-directory>
node scripts/verify-corrected-media.mjs msib.html <output-directory>
```

The geometry/source harness checks 17 groups covering gear rates, aTo and unit invariance, phase behavior, eccentric solar reversal, Metonic accumulation, attribution, stale text, evidence availability, silent-film disclosure, corrected key-art dimensions, duplicate IDs, and basic tag balance.

Final local results: 17/17 geometry/source checks; 147/147 clearer-demo checks; 15 kinematic and 46/46 prototype browser checks; 4/4 combined-quad layout checks; and 20 HTML files, 564 references, six VTT files, and 35 cues with zero local-link, fragment, or caption errors. Each film passed 7/7 in-page playback checks. Both MP4s are 90 seconds, 1920×1080, 30 fps, H.264, with 2,700 frames and no audio stream. The embedded base64 videos match the verified encodes byte-for-byte. Representative full-render gear, planetary-phase, Metonic, and MS-IB v12 frames were visually inspected. Machine-readable outputs and screenshots are saved in the correction-goal evidence directory accompanying this branch.

## Boundaries

No novelty claim, theory ranking, canonical spine interpretation, or unrelated redesign was added. Unresolved interpretations were not converted into negative verdicts. Failed work remains in history, and no private paths, hidden logs, credentials, or personal information are included in this record.
