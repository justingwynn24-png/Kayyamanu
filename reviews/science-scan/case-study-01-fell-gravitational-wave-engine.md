# Science Scan — Case Study 01: Fell's Gravitational Engine (arXiv:2612.13617)

> **Review-Only Editorial Draft — Not Approved for Production.** Prepared for Justin's review under Issue #13. This is a **research connection / comparison, not validation** of Justin's hypothesis, and not a momentum law or a claim of proof. No scheduled scans are active or authorized.

| Field | Value |
|---|---|
| **Prepared by** | Hypatia — Kayyamanu research archivist and scientific editor (AI-assisted editorial draft) |
| **Date drafted** | 2026-12-18 (Pacific Time) |
| **Tracks** | Refs #13 |
| **Placement** | Belongs to the future momentum-first chapter, **after** Gear Theory and the actual contested planetary evidence audit (#5). See `reviews/science-scan/editorial-outline.md` §2. |
| **Evidence label** | **Research connection / comparison — NOT validation.** |
| **Revision** | 2026-12-18 (Pacific Time): founder correction on the origin framing added (§ "Founder correction — origin framing"); see revision log at the end. |

---

## Stage 1 — News / secondary trigger

| Item | Record |
|---|---|
| **Trigger** | Justin brought the ScienceAlert article at **~5:02 AM PT, 2026-12-18**, and at ~5:07 AM PT asked for a momentum-first comparison (as stated in #13). |
| **Article** | Michelle Starr, "A Physicist Has Designed a Theoretical Engine That Runs on Gravitational Waves", *ScienceAlert*. |
| **URL** | https://www.sciencealert.com/a-physicist-has-designed-a-theoretical-engine-that-runs-on-gravitational-waves |
| **Article date** | Page metadata: published 2026-12-18T12:00:00Z (= **04:00 AM PT**), modified 2026-12-18T12:56:39Z (= 04:56 AM PT). Displayed date: 18 December 2026. |
| **Link to primary source** | The article links `https://doi.org/10.48550/arXiv.2612.13617` (checked 2026-12-18 PT). |
| **Review note** | The article states the research "is yet to be peer-reviewed". |

**What the headline claims.** A physicist has "designed a theoretical engine that runs on gravitational waves." The word "theoretical" is in the headline; "runs on" can be read as *powered by* gravitational waves.

**What the article body describes.** Two theoretical engines that "generate steady thrust by emitting ripples in the fabric of spacetime", inspired by the recoil ("superkick") of merged black holes. The thrust comes from the engine **emitting** gravitational waves asymmetrically; the waves are the exhaust, not the fuel. The body also reports that the engineering requirements (stresses, power) are "staggering", and quotes Fell: "It's made of positive energy like everything else in the Universe … It's just spinning balls!"

## Stage 2 — Primary paper / preprint audit

Verified 2026-12-18 PT from the arXiv abstract page, the arXiv API record, and the v1 PDF (24 pages; PDF SHA-256 `6fe771d76b5eec62a1ddead73e0c325d20ed3b48f61881fc88378c82616c2710`).

| Item | Verified record |
|---|---|
| **Title** | *The Gravitational Engine: Generating Steady Thrust from Asymmetric Gravitational Wave Emission* |
| **Author** | Shaun David Brocus Fell (single author). Affiliation printed: Advanced Propulsion Laboratory at Applied Physics, 477 Madison Avenue, New York, 10022, U.S. |
| **Identifier / version** | arXiv:2612.13617**v1** — https://arxiv.org/abs/2612.13617 |
| **DOI** | 10.48550/arXiv.2612.13617 (arXiv-issued DOI via DataCite, marked "pending registration" on the abstract page) |
| **Submitted** | v1, Tue 8 Dec 2026, 18:08:32 UTC (= 10:08 AM PT, 8 Dec 2026) |
| **Categories** | gr-qc (primary); astro-ph.HE |
| **Comments** | "24 pages, 2 figures, submitted to CQG, welcome to comments" |
| **Status** | **Preprint.** "Submitted to CQG" means submitted for consideration, not accepted or peer-reviewed. No journal reference or journal DOI appears on the arXiv record. |

### What the preprint actually derives (author's terms)

1. **Premise.** "Gravitational waves carry linear momentum, so a source that radiates preferentially in one direction recoils in the other." In nature this recoil is transient, as in the superkicks of merging black holes.
2. **Engine 1 — "superkick" configuration held steady.** Two identical spheres on a fixed circular orbit, held by a rod, with equal and opposite spins kept tangent to their trajectories. Interference between their mass quadrupole and spin-induced current quadrupole radiation produces a constant thrust along the orbital axis. Computed to first post-Newtonian order, including the mass and stresses of the supporting rod. Leading-order recoil (Eq. 112): F_z = −(1024/15) G M² S R_orbit³ ω_orbit⁶ / c⁷ · cos Θ, where S is each sphere's spin and Θ the angle between the spins and the orbital tangent.
3. **Example.** Two 1.4 M_⊙ neutron stars of radius 11 km at an orbital radius of 30 km (60 km apart), orbital frequency 43.4 Hz and spin frequency 100 Hz: recoil force of order 10³¹ N and acceleration about 9.8 m s⁻² (≈ 1 g).
4. **Efficiency bound.** A bound on thrust-to-power ratio α for radiation with multipoles up to l_max, set by the largest zero of a Jacobi polynomial: αc ≤ 2/3 for a pure quadrupole, approaching the photon-rocket limit 1/c only as higher multipoles are added. For the neutron-star example of engine 1, αc is below 10⁻².
5. **Engine 2 — end-fire array.** Non-spinning, phase-locked orbiting pairs stacked along a common axis; each pair radiates symmetrically alone, and interference makes the array beam one way. Efficiency αc = 0.78 (N = 4), 0.92 (N = 16), 0.96 (N = 32). The 16-pair illustration: non-spinning 30 m spheres at neutron-star density, thrust 1.6 × 10¹¹ N from 5.1 × 10¹⁹ W.
6. **Conclusion as stated.** Both configurations "demand extreme power and structural strength, but establish that steady, collimated gravitational wave propulsion is permitted in principle."

### Assumptions and idealizations the author lists (Conclusion)

- Engine 1's thrust is constant only while the rod holds the spins tangent to the orbit and an external drive replaces radiated energy and angular momentum; tidal braking needs a further drive on the spins.
- The rod is treated as inextensible and attached as a pure couple. In the neutron-star example it must sustain a gyroscopic torque of 2.3 × 10⁴³ N m, and "no material is proposed for it."
- Tidal deformation and dissipation are estimated only in the adiabatic regime.
- The array is treated at leading order in linearized gravity, neglecting tides and radiation tails; any payload must be mechanically attached to the array.
- αc < 1 for any finite source, so such an engine "can at best approach a photon rocket of the same power."

**Framework.** The calculation is within general relativity (post-Newtonian and linearized gravity), using momentum conservation: the recoil force is "precisely equal and opposite to the linear momentum flux" radiated (around Eq. 25). It concerns **propulsion by emitted gravitational radiation**. It does not propose a mechanism for gravitational attraction.

### News vs. primary preprint

| News (ScienceAlert) | Primary preprint |
|---|---|
| Headline: engine "that runs on gravitational waves". | Title: "Generating Steady Thrust **from** Asymmetric Gravitational Wave **Emission**" — the engine emits the waves. |
| "designs", "theoretical engines" | Theoretical models; explicitly "permitted in principle"; extreme power and structural demands; no material proposed for the rod. |
| Reports the neutron-star example accelerating at about Earth's gravity, and 92.3% of photon-rocket thrust for 16 pairs. | Same figures appear in the preprint (abstract; Conclusion). |
| Says the work is yet to be peer-reviewed. | Preprint v1, "submitted to CQG". Consistent. |

The article body is broadly faithful to the preprint. The main caution is the headline phrase "runs on", which reverses the direction of the energy flow relative to the paper's own title.

## Stage 3 — Careful comparison with Justin's earlier work

### Justin's earlier work — record status

Only public, already-recorded statements are used here. Hypatia has not opened private source files.

| Record | What is publicly recorded | Status |
|---|---|---|
| March 23–24, 2025 | "ATo (axis-to-orbit gear ratio) as a measurement foundation; momentum-first physics and gravity/wave-convergence research discussed as conjectures." | As reported in #5 and restated in the merged review outline `reviews/planetary-gravity-momentum-audit-outline.md`. **Original statements not inspected; `unavailable / pending verified primary source`.** |
| 2026-12-18, ~5:07 AM PT | Justin asked for a momentum-first comparison with the article. | As stated in #13. |
| Follow-up "three-orbiting-pairs" and "black-hole momentum convergence" analyses | Named in #13 as follow-up work, to be shown only as approved, source-checked excerpts after review. | **`unavailable / pending verified primary source`** — not used in this draft. |
| Planetary relation under audit (#5) | Reported fit N = 2431.01 × (orbital distance)^1.0082; reconstructed check fails badly for Mercury, Venus, Earth and Mars and is closest for Saturn. | Review-only audit; original April inputs missing. |

### Founder correction — origin framing (added 2026-12-18 PT)

Source: [#13 founder correction comment](https://github.com/justingwynn24-png/Kayyamanu/issues/13#issuecomment-7859024604) (posted 2026-12-18, 6:10 PM PT; the same text is recorded on [#17](https://github.com/justingwynn24-png/Kayyamanu/issues/17#issuecomment-7859024410)). Quoted verbatim:

> **Founder correction — 2026-12-18 (Pacific)**: Replace the single-explosion analogy in the origin story with a *group of outward-expanding blast-wave fronts from multiple sources (suns/stars), meeting/converging between sources*. It is the geometry of interacting fronts that Justin used to visualize a possible gravity-as-compression mechanism, not a single explosion contracting toward its origin. This conceptual branch led, in his account, to Compression Theory, substrate questions, and simulation-theory exploration of a field of ones and zeroes. Keep these as historical hypotheses, not proven physics; distinguish a schematic of interacting fronts from a derived force law, and a binary simulation representation from a claim about physical reality. Design the graphic with several outward arrows and a clearly labeled convergence region. Preserve the prior failed Planck/time-removal attempts and their corrections. Cross-reference #4, #13, #17. Original dates and primary passages still need verification.

**How this draft applies the correction:**

- **Corrected framing, in founder language:** a *group of outward-expanding blast-wave fronts from multiple sources (suns/stars), meeting/converging between sources* — **not one single explosion**, and "not a single explosion contracting toward its origin." This draft contained no single-explosion wording before this revision; the correction is recorded here so that later edits and any graphic do not introduce it.
- **Conceptual branch, as Justin describes it:** interacting fronts → Compression Theory → substrate questions → simulation-theory exploration of "a field of ones and zeroes." These are kept as **historical hypotheses**.
- **Status label:** **open founder question / analogy — not validated physics and not a validated gravity mechanism.** A schematic of interacting fronts is not a derived force law, and a binary (ones-and-zeroes) simulation representation is not a claim about physical reality.
- **Graphic note (for later design, not produced here):** several outward arrows from multiple sources, with a clearly labeled convergence region between sources.
- **Prior failed attempts preserved:** the earlier failed Planck-constant and time-removal attempts and their corrections stay on record (tracked in #17); this correction does not replace or soften them.
- **Archival dates:** the original dates and primary passages of this framing are **archival dates pending verification** ("Original dates and primary passages still need verification").
- **Relation to this case study:** the correction concerns the origin-story framing of Justin's gravity-as-compression question. Fell's preprint (arXiv:2612.13617v1) is about thrust from asymmetric gravitational-wave **emission**; nothing verified in it addresses blast-wave fronts, compression, a substrate, or a simulation field. The correction does not change the evidence label below.

Because the original momentum-first and wave-convergence records are not verified here, the comparison below is limited to the **question** as publicly described in #5 and #13. It must be revisited when Justin approves specific source excerpts.

### Similarities and differences

| Similarities (shared topic, vocabulary, or question) | Differences (physics, mathematics, evidence, scope) |
|---|---|
| **Momentum is central.** Justin's earlier work includes "momentum-first physics" as a conjecture (#5, March 2025). Fell's paper is built on gravitational waves carrying linear momentum and the source recoiling. | **Different question.** Fell asks whether a source can emit gravitational waves asymmetrically to produce steady thrust, and how efficiently. Justin's recorded question asks whether momentum bears on gravity, planetary spin/orbit relations, and apparent attraction. Fell does not address the cause of gravitational attraction. |
| **Waves and gravity.** Justin's earlier conjectures include "gravity/wave-convergence" (#5). Fell's mechanism is gravitational-wave emission. | **"Emission / recoil" vs. "convergence".** In Fell, momentum leaves the source with the outgoing radiation, and the source recoils opposite to the net flux. Justin's corrected origin framing is a *group of outward-expanding blast-wave fronts from multiple sources (suns/stars), meeting/converging between sources* (see the founder correction above) — an open founder question / analogy, not validated physics. Fell's outward emission with source recoil and Justin's fronts meeting between sources are different pictures and different claims; the preprint does not analyse convergent momentum transfer. |
| **Orbiting pairs.** Justin's follow-up work reportedly includes a "three-orbiting-pairs" analysis (#13; content unavailable). Fell's second engine stacks phase-locked orbiting pairs. | **Different role of the pairs.** Fell's stacked pairs are phased radiators of gravitational waves; interference between them creates directional emission. Nothing verified here shows Justin's pairs analysis uses the same setup, purpose, or equations. Any resemblance is **pending verified primary source**. |
| **Black-hole recoil.** Justin's follow-up reportedly includes a "black-hole momentum convergence" analysis (#13; content unavailable). Fell starts from black-hole merger superkicks. | **Framework.** Fell works inside general relativity with standard gravitational-wave momentum flux. Whether Justin's analysis stays within GR or proposes an alternative is not established by any verified public record used here. |
| **Rotation and orbits.** Gear Theory and the planetary audit concern axial rotation and orbital motion. Fell's engine 1 uses orbital motion plus sphere spins. | **Different quantities.** The audit tracks ATo, solar-cycle counts, size and solar distance of planets. Fell tracks radiated power, linear momentum flux, recoil force and thrust-to-power efficiency of engineered sources. No equation in the verified preprint involves planetary spin/orbit ratios. |
| **Both are open to checking.** Fell invites comments; the planetary audit records failures and missing inputs. | **Evidence type.** Fell's results are theoretical derivations under stated idealizations, in a preprint not yet peer-reviewed. Justin's relation is a hypothesis under audit, with inner-planet failures recorded. Neither is an experimental demonstration of the other's claim. |

### What this suggests investigating next (questions, not findings)

- When the original March 2025 momentum-first records are available and approved, what exactly did "momentum-first" and "wave convergence" mean there? Which momentum — linear momentum flux, recoil, orbital or spin angular momentum?
- Does the follow-up pairs analysis concern directional emission, mutual forces, or something else? Compare only from approved excerpts.
- How does standard GR account for the momentum carried by gravitational waves in each case, before any alternative is considered?
- In Justin's corrected framing, the convergence region lies **between** multiple sources where outward-expanding fronts meet. How, if at all, does that relate to the "wave convergence" wording reported for March 23–24, 2025 in #5? Original passages are archival dates pending verification.
- Which published work **disagrees** with or limits Fell's proposal (e.g., structural, power, or theoretical constraints)? Not yet searched; no scan has been run.

## Stage 4 — Evidence label and non-validation boundary

> **Evidence label: Research connection / comparison — NOT validation.**

Why this is not validation:

1. **Different claim.** Fell shows, within GR and under stated idealizations, that steady thrust from asymmetric gravitational-wave **emission** is permitted in principle. #13 states the preprint "addresses directional gravitational radiation and source recoil within GR, not a proof that gravity itself is caused by convergent momentum transfer."
2. **Shared vocabulary is not shared physics.** "Momentum", "waves", "orbiting pairs" and "black holes" appear on both sides, but they refer to different quantities and roles until a verified comparison shows otherwise.
3. **Theoretical, not observed.** The engines are models; the author lists extreme power and structural demands and proposes no material for the rod. There is no working engine.
4. **Preprint status.** v1, submitted to CQG; not peer-reviewed.
5. **Founder records incomplete.** The original momentum-first and wave-convergence records, and the follow-up analyses, are not verified in this draft.
6. **Narrative order.** This comparison belongs after Gear Theory and the planetary evidence audit; it does not settle that audit.

No AI agreement is counted as evidence.

## Sources checked

- arXiv abstract page: https://arxiv.org/abs/2612.13617 (HTTP 200, 2026-12-18 PT)
- arXiv API: https://export.arxiv.org/api/query?id_list=2612.13617 (v1 metadata)
- arXiv PDF v1: https://arxiv.org/pdf/2612.13617v1 (abstract, §2.4, §2.9.2, Conclusion)
- ScienceAlert article (URL above; HTTP 200, 2026-12-18 PT)
- Issue #13 and Issue #5 text; `reviews/planetary-gravity-momentum-audit-outline.md` on `main` @ `7fcec709`
- Founder correction comments on #13 (issuecomment-7859024604) and #17 (issuecomment-7859024410), read 2026-12-18 PT

## Missing records flagged

- Original March 23–24, 2025 momentum-first / gravity-wave-convergence statements: **unavailable / pending verified primary source**.
- Follow-up "three-orbiting-pairs" analysis: **unavailable / pending verified primary source**.
- Follow-up "black-hole momentum convergence" analysis: **unavailable / pending verified primary source**.
- April 2025 original fit inputs for the planetary relation: missing, as recorded in #5.
- Original dates and primary passages of the multi-source blast-front / convergence / Compression Theory / substrate / simulation-field framing: **archival dates pending verification**.

## Revision log

| Date (PT) | Change |
|---|---|
| 2026-12-18 | Initial review-only draft. |
| 2026-12-18 | Added the founder correction on the origin framing (multi-source outward-expanding blast-wave fronts meeting/converging between sources; not one single explosion), labeled as an open founder question / analogy; revised the "convergence" comparison row to use the corrected framing; added a follow-up question and a missing-record flag. |

— Hypatia
