# The Nested Sort

**Multi-resolution information-bottleneck sorting (MS-IB) for hierarchical community structure:
a characterized computational finding, with its negative results.**

Justin Gwynn · Kayyamanu · 2026-12-29 · v1.1 (addendum v12)
Status: **characterized finding** (synthetic benchmarks, computational only). Not a general
superiority claim. Not empirical or physical validation.
**Addendum (v12, same day):** the pre-registered confirmation on real annotated networks did
**not** confirm the advantage; the nested result remains synthetic-only. See §9.

---

## Abstract

We ask whether an information-theoretic hierarchical sorter — multi-resolution
information-bottleneck agglomeration (MS-IB) — recovers nested community structure better than
standard variance-based agglomerative clustering (Ward linkage). Across a sequenced audit of five
experiments, the answer is **yes in a specific, characterized regime and no outside it**:

- On **nested/hierarchical** graphs, paired with a **spectral representation** that exposes the
  hierarchy, MS-IB significantly outperforms Ward: paired **t = 3.75** (n = 10) on hierarchical
  LFR-style graphs, and t = 2.71–3.15 (n = 16) on hierarchical stochastic block models.
- On **flat** community structure (the standard LFR benchmark), the advantage **does not confirm**
  (spectral t = −1.20; adjacency t = −2.02, n = 9). We report this negative plainly.
- The effect is **representation-dependent**: on raw adjacency rows of hierarchical LFR-style
  graphs the difference is not significant (t = 1.36).

The finding is modest in effect size (+0.07–0.08 mean AMI in the significant spectral settings),
synthetic in scope, and computational only. Its value is as a real, bounded observation with a
transparent evidence trail — including two failed confirmations and two method artifacts that were
caught and corrected rather than reported as results.

**Addendum (v12):** the real-network confirmation recommended below was run the same day,
pre-registered, and did **not** confirm the advantage (yeast PPI + GO hierarchy: spectral
t = −1.12, with a floor effect across all methods). The nested advantage therefore remains
demonstrated on synthetic constructions only. See §9.

## 1. The question

Hierarchical sorting is the operational core of the Kayyamanu / NHM research direction now framed
as hierarchical information theory (the ODLL → HMI line): given observations, recover the nested
levels of structure by preserving shared information rather than minimizing Euclidean variance.
The concrete, testable question:

> Does merging clusters by **least loss of shared information** across multiple resolutions
> recover planted hierarchical communities better than Ward's variance-minimizing linkage, when
> both see the same representation?

Ward is near-optimal for Gaussian blobs, so a fair test must use **relational** structure —
communities defined by connection patterns, not Euclidean proximity.

## 2. Method

**MS-IB.** Build several coarse-to-fine partition signals of the same representation with k-means
(k = 4, 8, 16, 32). Agglomerate clusters greedily: at each step merge the pair whose merge loses
the **least total Jensen–Shannon divergence of mutual information** across the resolution signals
(the information-bottleneck criterion, multi-resolution form). Snapshots of the merge tree at the
planted community counts are the predicted partitions. The implementation is vectorized over all
candidate pairs (`msib_fast`).

**Baselines.** Ward, average, and complete linkage on the **same** representation, with explicit
condensed Euclidean distances (`scipy.spatial.distance.pdist`) to avoid the square-matrix
ambiguity (see §6).

**Representations.** (a) *Spectral*: leading normalized-Laplacian eigenvectors, row-normalized.
(b) *Adjacency*: raw rows of the graph matrix.

**Metric.** Adjusted mutual information (AMI) against planted ground truth at each level; mean
across levels. **Significance:** paired t-test of (MS-IB − Ward) across seeds/settings.

**Graph families.**
1. *HSBM* (v9): nested stochastic block models, 2 shapes (4×4×4, 3×3×3), p_in = 0.7 > p_mid = 0.25
   > p_out = 0.05; 8 seeds each (n = 16 runs).
2. *Flat LFR* (v10): standard Lancichinetti–Fortunato–Radicchi benchmark, n = 250, τ₁ = 3,
   τ₂ = 1.5, average degree 5, community sizes 20–50, mixing μ ∈ {0.1, 0.3, 0.5}, 3 seeds (n = 9).
3. *Hierarchical LFR-style* (v11): degree-corrected hierarchical SBM with LFR-like features —
   power-law node activities (τ = 2.5), 4 coarse × 4 fine = 16 nested communities, average degree
   ≈ 10, mixing at both levels; easy (w_coarse = 0.3, w_out = 0.03) and hard (0.5, 0.12) settings,
   5 seeds each (n = 10). n = 300.

## 3. The evidence trail, in order

The sequence matters: each step was designed to falsify or bound the previous one.

| Step | Test | Outcome |
|---|---|---|
| v7 | Flat information-bottleneck sorting vs Ward (Gaussian planted hierarchy) | **Failed**: 0.646 vs 0.845. Flat IB never rewarded nesting. |
| v8 | Hierarchical MS-IB, same Gaussian data | **Matched**: 0.848 vs 0.845. Fixing the criterion removed the deficit; Ward is near-optimal here, so matching is the expected ceiling. |
| v9 | MS-IB on HSBM community hierarchies | **Positive**: spectral +0.075 AMI, t = 2.71; adjacency +0.030, t = 3.15 (n = 16). First genuine support, exactly where theory predicted (relational structure). |
| v10 | Confirmation on the **standard flat LFR** benchmark | **Not confirmed**: spectral −0.007, t = −1.20; adjacency −0.044, t = −2.02 (n = 9). The v9 advantage did not generalize to flat structure. Reported as a negative. |
| v11 | Hierarchical LFR-style graphs (realistic nested, sparse, power-law) | **Confirmed with scope**: spectral +0.077, **t = 3.75** (easy +0.083, hard +0.072); adjacency +0.048, t = 1.36, not significant (n = 10). |

### v11 result table (mean AMI over coarse + fine levels, 5 seeds per setting)

| Setting | Representation | MS-IB | Ward | average | complete |
|---|---|---|---|---|---|
| easy | spectral | **0.714** | 0.632 | 0.714 | 0.363 |
| hard | spectral | **0.393** | 0.322 | 0.341 | 0.196 |
| easy | adjacency | 0.593 | **0.605** | 0.004 | 0.395 |
| hard | adjacency | **0.331** | 0.225 | 0.000 | 0.036 |

Paired MS-IB − Ward: **spectral +0.077, t = 3.75 (n = 10)**; adjacency +0.048, t = 1.36 (n = 10,
not significant; easy −0.012, hard +0.107, high variance).

## 4. The characterized claim

> Hierarchical multi-resolution information sorting (MS-IB) outperforms variance-based linkage
> (Ward) on **nested/hierarchical** community structure when paired with a representation that
> exposes the hierarchy (spectral embedding): paired t ≈ 3.75 on hierarchical LFR-style graphs,
> t ≈ 2.7–3.2 on HSBM. It does **not** outperform on **flat** community structure (LFR). The effect
> is real, setting- and representation-dependent, and honestly bounded.
>
> **Bound added by the v12 addendum (§9):** "nested/hierarchical" here means the synthetic
> constructions tested (HSBM, hierarchical LFR-style). On the real annotated networks tested
> (yeast PPI + GO), the advantage did not confirm.

## 5. What this is not

- **Not a general superiority claim.** Flat LFR gave a negative; adjacency on hierarchical graphs
  was not significant. MS-IB exploits *hierarchy*, not community structure in general.
- **Not validated on real networks — now tested, not confirmed.** The v12 pre-registered
  confirmation on real annotated networks (yeast PPI + GO nested; email-Eu-core and ogbn-arxiv
  flat) found no advantage (§9). The nested result remains synthetic-only; the flat negative and
  the representation dependence now also have real-data support.
- **Not large in effect.** +0.07–0.08 AMI in the significant settings; absolute recovery remains
  moderate (AMI 0.39–0.71). Better, not solved.
- **Not empirical or physical.** Computational experiments only; no measurement, no physical
  validation, no claim about nature.
- **Not the esoteric track.** The φ/golden-ratio material was removed from the current research
  line before this study; it is preserved as labeled history, not invoked here.

## 6. Method integrity: artifacts caught, negatives kept

- **scipy square-matrix ambiguity (v9).** Linkage initially received the square adjacency matrix,
  which scipy can misread as a precomputed distance matrix. Fixed by passing explicit condensed
  distances (`pdist`); the corrected comparison is the one reported.
- **Vectorization (v9–v11).** The naive double-loop merge search timed out at scale; the
  vectorized `msib_fast` computes all pair costs at once. Results are from the corrected,
  tractable implementation.
- **The flat-LFR negative (v10) was reported, not defended away.** A positive result that fails
  standard-benchmark confirmation is downgraded to setting-specific until a scoped re-test
  (v11) earns a bounded claim back.
- This study sits inside a six-phase audit that also retracted earlier overclaims (Ark D_eff
  coupling as a general law; φ five-principles uniqueness; HMI-sorting superiority as a general
  result). The correction record is public and is part of the result.

## 7. Reproducibility

- Scripts (NHM repository, `modules/zero-theory-ark/replication/experiments/`):
  `run_msib_community_v9.py` (HSBM; also defines `msib_fast`, `linkage_snapshots`,
  `spectral_features`), `run_msib_lfr_v10.py` (flat LFR), `run_msib_hierarchical_lfr_v11.py`
  (hierarchical LFR-style).
- Result documents: `MSIB_COMMUNITY_RESULT.md`, `MSIB_LFR_RESULT.md`,
  `MSIB_HIERARCHICAL_LFR_RESULT.md`, with the audit context in `RESEARCH_AUDIT.md`.
- Data shipped with this paper: `msib-data/msib_{community,lfr,hlfr,real}_{runs,summary}.csv`
  (per-run AMI and per-setting summaries; seeds 0–4 / 0–7 / 0–9 as documented above).
- Figures: `assets/msib/fig_msib_community.webp`, `fig_msib_lfr.webp`, `fig_msib_hlfr.webp`,
  `fig_msib_real.webp`.
- v12 additionally: `PREREGISTRATION_REAL_NETWORKS.md`, `run_msib_real_networks_v12.py`,
  `MSIB_REAL_NETWORKS_RESULT.md` (NHM repository); inputs and log at
  `EW-MEDIA/qwen-work/real-networks/`.
- Environment: Python 3.14, numpy 2.5, scipy 1.18, scikit-learn 1.10, networkx 3.7, pandas 3.1,
  matplotlib 3.11 (isolated venv). Deterministic seeds; LFR generator parameters chosen by probing
  for reliable generation (6/6), documented in the v10 script.

## 8. Next steps

1. ~~Real annotated hierarchical networks, larger n.~~ **Done (v12, §9): not confirmed.** Next
   real nested attempts should use annotations whose community scale matches the link structure
   (e.g., protein complexes as the fine level, GO branch as coarse), with a baseline signal check
   before the superiority test.
2. Pre-registered thresholds and more seeds before any stronger claim. (v12 pre-registered; kept.)
3. Representation study: when does spectral exposure of hierarchy hold, and can it be predicted?
4. Keep the discipline: report nulls and negatives with the same prominence as positives.

## 9. Addendum (v12, 2026-12-29): real-network confirmation — not confirmed

**Pre-registered** (`PREREGISTRATION_REAL_NETWORKS.md`, written before analysis): H1 = advantage on
a real nested network; H2 = no advantage on real flat controls; rule identical to v9–v11
(mean diff > 0.02 AND paired t > 2.0); 10 seeds; single planned analysis; deviations logged before
outcomes were inspected.

**Datasets (real, published annotations).**
- *N (nested):* yeast protein–protein interaction (BioGRID 4.4.230, physical interactions) with the
  Gene Ontology biological-process hierarchy (is_a; depth-2 coarse, depth-4 fine). 3 coarse ×
  4 fine × 30 proteins = n=360 (only 3 depth-2 branches met eligibility); avg degree 3.5–7.0.
- *F1 (flat):* email-Eu-core, 16 departments × 25 = n=400; avg degree 11–14.
- *F2 (flat):* ogbn-arxiv, 16 CS categories × 30 = n=480, connected snowball sampling; avg degree ~4.

**Result (mean AMI, 10 seeds; paired MS-IB − Ward).**

| Dataset | Rep | MS-IB | Ward | average | complete | diff | t |
|---|---|---|---|---|---|---|---|
| N nested | spectral | 0.104 | 0.110 | 0.100 | 0.107 | −0.006 | −1.12 |
| N nested | adjacency | 0.071 | 0.084 | 0.008 | 0.037 | −0.013 | −2.23 |
| F1 flat | spectral | 0.497 | 0.499 | 0.354 | 0.399 | −0.002 | −0.36 |
| F1 flat | adjacency | 0.477 | 0.521 | 0.124 | 0.461 | −0.043 | −9.38 |
| F2 flat | spectral | 0.979 | 0.979 | 0.965 | 0.642 | +0.000 | +0.92 |
| F2 flat | adjacency | 0.555 | 0.592 | 0.037 | 0.231 | −0.038 | −2.16 |

**Verdict: not confirmed on every dataset/representation.** H1 fails; H2 holds.

**Reading the negative honestly.**
1. The nested advantage is **not demonstrated on real data**; it remains a synthetic-construction
   result. The claim in §4 is bounded accordingly.
2. **Floor effect on N:** all four methods recover the GO hierarchy poorly (AMI ≈ 0.10). The
   depth-2/4 GO cut is weakly expressed in the sampled physical links at n=360, so this test shows
   *no advantage* but is also *uninformative about equivalence* — it cannot rule out advantages on
   real hierarchies whose scale matches the link structure. Both facts are part of the result.
3. **Flat controls reproduce v10 on real data:** spectral matches Ward (F1 t=−0.36; F2 t=+0.92 at a
   near-ceiling 0.98); adjacency slightly underperforms (t=−9.38, −2.16). The representation
   dependence is now observed on real networks too, in the negative direction.
4. **Integrity:** five design deviations (Amazon metadata unavailable → yeast PPI+GO; ogbn-arxiv
   flat-only → control; arxiv snowball sampling; 3 GO coarse branches; BioGRID archive naming) and
   one implementation bug (late-binding closure made F1 edgeless) were logged **before outcomes
   were inspected**; the bug was caught by connectivity diagnostics, fixed, and the run restarted.
   Post-fix: zero convergence warnings, all subgraphs connected.

**Updated characterized claim.** MS-IB's information-maximizing sorting exploits nested block
structure in **synthetic** graphs when the representation exposes it (spectral); it shows **no
advantage on flat structure** (synthetic and real) and **no confirmed advantage on the real
annotated networks tested here**. Computational only; no empirical or physical validation.

---

*Evidence labels follow the Kayyamanu research register: this document is a **characterized
computational finding** — computationally reproduced within the documented scope, unresolved
beyond it. The operational MS-IB criterion, vectorized implementation, experiment sequence, and initial
presentation were derived and built by Qwen Code. Justin Gwynn supplied the research direction,
pivot decisions, provenance concerns, and acceptance of corrections. Qwen Code ran the experiments
and drafted the presentation. The accompanying review film includes AI-generated narration (ElevenLabs,
Nathaniel); captions and this text are authoritative.*