# Contested Planetary Gravity & Momentum — Evidence Audit Outline

| Field | Value |
|---|---|
| **Author / Auditor** | Hypatia — Kayyamanu website and specialist-bot coordinator (AI-assisted editorial audit outline, prepared from the founder direction in #5) |
| **Date** | 2026-12-18 (Pacific Time) |
| **Status** | Review-Only Evidence Audit Outline — Not for Public Publication |
| **Provenance** | Refs #5 (next chapter after #4 — evidence audit, not a published scientific conclusion). Separate from the #4 master storyboard draft (`media/storyboards/corner-1-to-gear-theory.md`, branch `hypatia/master-storyboard-draft`). |
| **File path** | `reviews/planetary-gravity-momentum-audit-outline.md` |

> **Scope note.** This is an outline for an evidence-led audit. It recovers and organises what #5 reports; it does not add new research, refit anything, repair the historical relation, or reach a conclusion. Nothing here claims that gravity has been disproved, and nothing here is a published scientific conclusion. Agreement between AI assistants is not evidence. Hypatia has **not** opened the private source files named in #5 for this outline; every historical statement below is as reported in #5 and is marked accordingly.

---

## 1. Scope & Method B Audit Rules

**Founder direction (#5, 18 December 2026, Pacific Time), restated:** Recover the previous investigation of planetary axial rotations per orbit versus physical size and distance from the Sun, the proposed slowing-down relationship and mass independence, and its connection to momentum. Do not invent or replace the original work, silently normalize the question into a conventional explanation, or claim gravity has been disproved. The objective is to audit the mathematical trail before turning it into public-facing animations or articles.

Audit rules applied in this outline and required of the audit itself:

1. **Recover and audit before any public claims or animations.** No public article, landing-page text or animation of this chapter until the audit is complete and Justin approves.
2. **Preserve Justin's exact intended question** before attempting to correct it (research protocol; August 11, 2025 record of unsupported repetition).
3. **No refitting to a desired answer.** Report the recovered reconstruction as recovered. Any new fit is a separate, predeclared test.
4. **No silent normalization.** Do not silently change units, definitions (ATo versus solar-day count), distance measures (semimajor axis versus instantaneous radius), or the form of the relation.
5. **No claim that gravity is disproved.** The proposed mass-independent relation is a hypothesis to be examined, not a settled conclusion.
6. **Show failures as prominently as matches.** Inner-planet failures are reported with the same prominence as Saturn's favourable error.
7. **Distinguish** established physics, mathematical derivations under assumptions, analogies, conjectures, computational results, replication, observational evidence and unresolved questions.
8. **Separate source record from reconstruction.** Recorded evidence and later reconstructions are labelled differently; missing artifacts are flagged, never invented or presented as found.
9. **Keep this chapter out of the #4 sequence** except for the closing open question/teaser.

Status labels for items below: **Recovered (as reported in #5)** · **Reconstructed (later check)** · **Missing / unrecovered** · **Open question**.

---

## 2. Recovered Chronology

All entries are **as reported in #5**; original records have not been independently inspected by Hypatia for this outline.

| Date (as reported) | Recovered record | Status / flags |
|---|---|---|
| March 23–24, 2025 | ATo (axis-to-orbit gear ratio) as a measurement foundation; momentum-first physics and gravity/wave-convergence research discussed as conjectures. | Recovered (as reported in #5). Underlying statements not inspected here. |
| April 9, 2025, 18:50 UTC (11:50 AM PDT) | Founder specified **solar days per orbit** as the graph x-axis. | Recovered (as reported). **Original April graph not recovered.** |
| April 9, 2025, 19:03 UTC (12:03 PM PDT) | Assistant reported a fitted relation: **N = 2431.01 × (orbital distance)^1.0082**. A later assistant described inverting it for orbital distance, near agreement for some outer planets and poor inner-planet predictions. | Recovered (as reported). **Original fit table, transformations, residuals, code, weights and exact distance units not recovered.** |
| April 17, 2025 | Founder framed orbital placement as position/radius-based rather than mass-based; proposed relation to orbital/axial motion and a possible Earth–Mars crossing. | Recovered (as reported). **Original numerical construction and significance missing.** |
| August 11, 2025 | Founder specifically asked for the proximity/rotation-speed data and challenged unsupported repetition. | Recovered (as reported). Instruction: do not repeat that failure. |
| March 12, 2026 | Founder described inner planets rotating more slowly and outer planets more rapidly, and questioned whether solar distance rather than mass explains a relationship. An earlier geometric version compared equatorial circumference to orbital circumference (planet radius / orbital semimajor axis). A size/spin prediction was reported to conflict with raw data. | Recovered (as reported). **Exact original table and derivation missing.** |
| November 2, 2026 | **ATo is axial rotations per one orbital revolution**, not Earth days to Earth days. Solar-day count is a separate observable. | Recovered (as reported). Definition control for the audit. |
| December 2, 2026 | Recovered earlier relation Tᵢⱼ = (Rⱼ vᵢ)/(Rᵢ vⱼ) = ωᵢ/ωⱼ, when v and R describe the same circular motion. | Recovered (as reported). Kinematic identity; see §3 caveat. |
| December 18, 2026 | Later research report and Python test script independently preserve the reconstruction data. | Reconstructed (later check). **April original inputs still missing.** |
| December 18, 2026 | Founder direction in #5: audit the mathematical trail before public-facing animations or articles. | Current instruction. |

---

## 3. Historical Claim & Recovered Equations

**Historical claim (as reported, to be audited, not endorsed):** a relation between a planet's solar-cycle count per orbit and its orbital distance, with suggestions that solar distance rather than mass might explain a relationship, that inner planets rotate more slowly and outer planets more rapidly, and a possible connection to momentum. Each part is a hypothesis under audit.

**Recovered equations (as reported in #5):**

- Reported April 9, 2025 fit: **N = 2431.01 × (orbital distance)^1.0082**. Distance units in the original are **not recovered**.
- Reconstructed interpretation of the old fit (September 5 reconstruction): **N = 2431.01 × (a/AU)^1.0082**.
- Inverse: **a_est/AU = (N/2431.01)^(1/1.0082)**.
- **A** = signed sidereal axial turns per solar orbit (signed sidereal ATo).
- **N = |A − 1|** = the simple mean solar-cycle count, including retrograde rotation via sign.
- **Tᵢⱼ = (Rⱼ vᵢ)/(Rᵢ vⱼ) = ωᵢ/ωⱼ**, when v and R describe the same circular motion.

**Caveats to carry through the audit:**

- Definition control (November 2, 2026): ATo is axial rotations per one orbital revolution, not Earth days to Earth days; solar-day count is a separate observable. Whether the April 9 graph's "solar days per orbit" corresponds to N as reconstructed must be checked against the original graph, not assumed.
- The reconstructed interpretation writes the distance as a/AU; the original distance units are unrecovered, so this interpretation is itself an assumption to test.
- **Omitting mass in a kinematic identity does not establish mass-independent dynamics.** Tᵢⱼ does not explicitly contain mass or a clock unit, but that does not show the dynamics are mass-independent.
- The historical AU objection is not fully recovered (see §4 and §7).

---

## 4. Reconstructed Mathematical Check (September 5 / JPL Public Reference Data)

Source: the recovered September 5 reconstruction, rechecked September 7 and carried forward to December 18, as reported in #5. Values were recomputed from the archived script's JPL data and are **not claimed to be the missing original April table**.

| Planet | reference a (AU) | signed ATo | mean solar cycles/orbit N | old inverse a (AU) | error |
|---|---:|---:|---:|---:|---:|
| Mercury | 0.3871 | 1.500 | 0.500 | 0.000220 | -99.943% |
| Venus | 0.7233 | -0.925 | 1.925 | 0.000839 | -99.884% |
| Earth | 1.0000 | 366.256 | 365.256 | 0.152583 | -84.742% |
| Mars | 1.5237 | 669.599 | 668.599 | 0.277932 | -81.760% |
| Jupiter | 5.2029 | 10477.391 | 10476.391 | 4.258582 | -18.150% |
| Saturn | 9.5367 | 24224.001 | 24223.001 | 9.779588 | 2.547% |
| Uranus | 19.1892 | -42720.133 | 42721.133 | 17.168455 | -10.530% |
| Neptune | 30.0699 | 89668.573 | 89667.573 | 35.818303 | 19.117% |

**Reported fit statistics:** raw-count fit R² ≈ 0.963; inverse-distance MAPE ≈ 52.08%.

**Reading of the check (audit, not conclusion):**

- **Failures, shown prominently:** Mercury **−99.943%**, Venus **−99.884%**, Earth **−84.742%**, Mars **−81.760%**. Under this convention the inverse relation fails badly for all four inner planets.
- **Matches:** Saturn **2.547%** is the most favourable; Uranus −10.530%, Jupiter −18.150%, Neptune 19.117%. Saturn's favourable error is **not** a general planetary law.
- A high raw-count R² is **not** evidence of precise orbital prediction.

**Arithmetic recheck by Hypatia (2026-12-18, arithmetic only):** recomputing N = |A − 1|, a_est/AU = (N/2431.01)^(1/1.0082), the percentage errors and their mean absolute value from the table reproduces every N, every listed a_est to six decimals, the listed errors within rounding of 0.001 percentage point (Mars −81.759%, Uranus −10.531% unrounded), and MAPE ≈ 52.08%. This confirms internal arithmetic consistency of the reported table only. It does **not** verify the JPL inputs, the archived script, the September 5 reconstruction, R² ≈ 0.963 (the underlying raw-count fit was not recomputed), or the historical April fit.

**Caveats:**

- **ATo inputs already contain orbit information**, so an informative test must distinguish genuine independent prediction from inferred/reused orbital data.
- **Do not silently equate semimajor axis with instantaneous radial position.**
- **Historical AU objection not fully recovered.** The September audit checked that converting the length unit consistently rescales the coefficient and preserves predictions; that cannot by itself resolve whether the original fit mixed units or a particular crossing depended on normalization.

**Public reference data (the archived check uses these, as reported in #5):**

- https://ssd.jpl.nasa.gov/planets/phys_par.html
- https://ssd.jpl.nasa.gov/planets/approx_pos.html
- https://ssd.jpl.nasa.gov/astro_par.html

---

## 5. Separated Physical Quantities Ledger

Record distinct columns before testing. Do not substitute one quantity for another. Values are intentionally left blank: this outline does not insert data that has not been recovered or sourced.

| Planet | Physical equatorial radius (size) | Mass | Semimajor axis (orbit size) | Instantaneous heliocentric radius (where measured) | Sidereal orbital frequency | Signed sidereal spin frequency | Equatorial surface speed | Mean orbital speed | ATo | Mean solar-cycle count | Source & version per column |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Mercury | — | — | — | — | — | — | — | — | — | — | — |
| Venus | — | — | — | — | — | — | — | — | — | — | — |
| Earth | — | — | — | — | — | — | — | — | — | — | — |
| Mars | — | — | — | — | — | — | — | — | — | — | — |
| Jupiter | — | — | — | — | — | — | — | — | — | — | — |
| Saturn | — | — | — | — | — | — | — | — | — | — | — |
| Uranus | — | — | — | — | — | — | — | — | — | — | — |
| Neptune | — | — | — | — | — | — | — | — | — | — | — |

**Ledger notes (as reported in #5):**

- In the planet sequence, mean orbital angular rates decrease with solar distance, while spin rates and ATo are different quantities and not one monotonic law across all eight planets.
- The phrase **"they all slow down" needs the original graph and quantity definition** before it can be tested.
- Treat the proposed mass-independent relation as a hypothesis to be examined, not as a settled conclusion.
- Sign conventions (retrograde rotation) and units must be declared per column.

---

## 6. Fair Comparison with Established Orbital Mechanics & Momentum Distinctions

**Established orbital mechanics (comparison baseline):**

- In the small-body approximation, the orbit about the same Sun has circular speed **v ≈ √(GM_sun/r)**, so the orbiting body's own mass cancels from the acceleration in that approximation; the **central mass remains**.
- Exact two-body dynamics use the **total mass**.
- Therefore, omitting a planet's mass from one expression is **not** new evidence against gravity.
- A size-to-distance geometry relation **R_planet/a** is dimensionless but does not determine spin in general.
- **The original size-distance model is not replaced with another model without approval.** A standard-physics explanation is sought before any extension is proposed.

**Momentum distinctions (bridge to momentum, after source recovery):**

Recovered Gear Theory aims to follow the reference-dependent description of motion into velocity, acceleration, momentum and force. Keep distinct:

| Quantity | Symbol | Note for the audit |
|---|---|---|
| Linear momentum | p = m v | Contains mass. |
| Spin angular momentum | L_spin = I ω_spin | Depends on moment of inertia and spin rate. |
| Orbital angular momentum | L_orb | Distinct from spin angular momentum. |
| Specific angular momentum | h = r v_t | Per unit mass; mass-free by construction. |

A mass-free ratio or specific angular momentum **h = r v_t** does **not** establish mass-free linear momentum or force.

**December 18 contrast (as reported in #5):**

- Measured projected binary-stars branch: **25 withheld Sirius/Procyon separation values reconstructed with 0.708% MAPE**, using changing angular rates, projected areal-rate conservation and scale calibrations.
- The underlying relation is an established consequence of areal-rate conservation, conditional on a stable reference and geometry.
- **It does not** independently establish a new gravitational cause, forecast future epochs, or recover full three-dimensional distances.
- It is useful later as the **tested** contrast to the disputed old planetary fit.
- The later same-report synthetic central-force profile control used four prescribed laws and demonstrated conditional inference of force shape, **not** a physical discovery.
- Hypatia has not re-run either test for this outline.

---

## 7. Source Provenance Inventory & Missing Artifacts Register (Flagged, Never Invented)

### 7a. Private provenance names (editorial provenance only — not published, not uploaded)

These names identify private sources as #5 does. Listing them is not permission to publish the underlying private files, source chats or datasets. Access status: not opened by Hypatia for this outline; specifically approved extracts should be requested if needed.

| Source (as named in #5) | Role in the audit | Access for this outline |
|---|---|---|
| Gear Theory Recovery Checkpoint (Sept 5) | Recovered September 5 reconstruction | Not opened |
| Sept 7 research checkpoint | Recheck of the reconstruction | Not opened |
| Dec 14 research checkpoint | Research checkpoint | Not opened |
| Document 0–9 | Existing Gear Theory framework | Not opened |
| Dec 18 NHM Gear Theory Restart report | Later report preserving reconstruction data; binary-star branch; synthetic control | Not opened |
| `NHM_Gear_Tests.py` | Python test script preserving reconstruction data | Not opened |

### 7b. Missing / unrecovered artifacts register

| # | Artifact | Status | Why it matters |
|---|---|---|---|
| M-1 | Original April 9, 2025 fit table | Missing / unrecovered | Needed to know which planets and values were fitted. |
| M-2 | Original transformations | Missing / unrecovered | Needed to know whether counts or distances were transformed before fitting. |
| M-3 | Original residuals | Missing / unrecovered | Needed to see the original failures. |
| M-4 | Original code | Missing / unrecovered | Needed for reproducibility. |
| M-5 | Original weights | Missing / unrecovered | Needed to know whether points were weighted. |
| M-6 | Exact distance units of the original fit | Missing / unrecovered | Needed to test the a/AU interpretation and the AU objection. |
| M-7 | Original April graph with x-axis solar days per orbit | Missing / unrecovered | Needed to confirm which quantity was plotted and to define "slowing down". |
| M-8 | Original dataset, possibly `ATo_Ratios.csv` | Not verified located | Candidate only; do not treat as found. |
| M-9 | April 17, 2025 Earth–Mars crossing derivation (original numerical construction and significance) | Missing / unrecovered | Needed to evaluate the proposed crossing. |
| M-10 | March 12, 2026 size/spin table and graph | Missing / unrecovered | Needed to evaluate the reported conflict with raw data. |
| M-11 | Exact historical AU objection | Not fully recovered | Needed to know what was objected to and whether normalization mattered. |
| M-12 | August 11, 2025 proximity/rotation-speed data request | Data as requested not identified in #5 | Needed to answer the founder's original request without unsupported repetition. |

No missing artifact is claimed to have been found.

---

## 8. Next Reproducible Audit Tests & Review-Only Future Animation Outline

All items await **Justin's approval** and any **specifically approved private source extracts**. Nothing below is authorized to run as a new simulation or to be published.

### 8a. Proposed next reproducible audit tests (for approval)

1. **Locate or confirm absence** of M-1 to M-12, recording where each search was made and the result, without substituting reconstructions for originals.
2. **Reproduce the September 5 reconstruction** from `NHM_Gear_Tests.py` and the cited JPL public reference pages, recording exact data versions, retrieval dates, units and sign conventions; recompute R² ≈ 0.963 and MAPE ≈ 52.08% and report any discrepancy.
3. **Fill the §5 ledger** from cited public reference data, one source and version per column, keeping semimajor axis and instantaneous heliocentric radius separate.
4. **Define "they all slow down"** only from the original graph and quantity definition if recovered; otherwise record it as undefined.
5. **Independence test:** check whether the inputs to the relation already encode orbital information, to separate genuine prediction from reused orbital data.
6. **Unit/normalization audit:** examine the historical AU objection once recovered; distinguish consistent unit conversion from mixed units or normalization-dependent crossings.
7. **Trend comparison:** compare spin rate, ATo, solar-cycle count, surface speed and orbital speed separately across the eight planets, reporting monotonicity and exceptions.
8. **Momentum bridge:** map any proposed relation onto p, L_spin, L_orb and h without conflating them.
9. **Contrast:** document the tested December 18 binary-star branch as a contrast, stating its limits.
10. **Report failures as prominently as matches**, with negative results preserved.

### 8b. Review-only future animation outline (from #5; not approved)

1. Planet montage.
2. Compare separate rotation / orbit / size / distance quantities.
3. Reveal measured versus inferred distance plot, **including failed planets**.
4. Explain what a mass-free ratio does and does not imply.
5. Momentum.

This chapter stays **review-only** pending Justin's approval. No new simulations or publication without an approved plan. The #4 sequence refers to it only through its closing open question.

---

## Open questions for Justin

- Q-1. Which private extracts, if any, may be provided for the audit (and in what minimal form)?
- Q-2. Is `ATo_Ratios.csv` the original April dataset, and where is it?
- Q-3. What exactly was the historical AU objection?
- Q-4. Which quantity did "they all slow down" refer to?
- Q-5. Should the April 9, 2025 "solar days per orbit" be treated as N = |A − 1|, or did it use a different count?
- Q-6. Should any claims-register entry be created for this chapter? None is proposed in this outline.

## Guardrails observed

Review-only outline. No merge, no publication, no production change, no new simulation, no private-source upload, no bot creation, no spending. No claim that gravity is disproved. No AI agreement counted as evidence.
