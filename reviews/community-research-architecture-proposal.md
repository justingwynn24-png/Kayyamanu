# Kayyamanu Community — Shared Thinking, Storage, Moderation & Security Architecture Proposal

- **Status:** Review-Only Proposal (NOT deployed, no live endpoint active)
- **Date:** 2026-12-18 (America/Los_Angeles)
- **References:** GitHub Issue #11
- **Author:** Hypatia (website coordinator, review-only draft for Justin Gwynn)

## 2027-01-01 direction and prototype update

Justin has broadened the community direction from physics-only research discussion to a **shared thinking space for science and ideas**. Public-facing branding uses **Kayyamanu** and **Kayyamanu Community**.

The current `community.html` prototype now includes:

- eight science sections plus **All Sciences**, where cross-field ideas keep one shared conversation;
- an invitation for unfinished ideas with no academic-credential requirement;
- a local brainstorm studio with extractive summaries, section/theme suggestions, and editable Web/Pyramid views;
- on-site and off-site connection suggestions over **12 visible sample records**, with source links and explanations;
- local brief copying and JSON export without publication or network submission;
- a scope rule excluding partisan politics, religious debate, personal attacks, and general-purpose social posting;
- a sustainability principle allowing paid private/advanced tools without selling scientific validation or popularity placement;
- consent-gated GA4 and Google Ads conversion infrastructure, with no default Google requests and AdSense disabled, documented in `reviews/measurement-and-monetization.md` and `privacy.html`.

This version does **not** provide live AI, live external research retrieval, accounts, public posting, or automated validation. Those capabilities require the backend, privacy, source-verification, and moderation work described below. Live connection discovery must be permission-aware and must distinguish lexical/semantic similarity from scientific agreement.

---

## 1. Purpose & Guardrails

This document proposes a sustainable, low-cost storage and human-moderation architecture for **Kayyamanu Community** — the Kayyamanu Community Research section (`community.html`) compatible with the existing **GitHub + Netlify** stack.

### Founder purpose (Issue #11 correction, recorded 2026-12-18 Pacific)

- Recorded founder direction: “Justin describes Kayyamanu as a social research community for physics—an open place to share an idea, discover existing work, challenge it, collaborate, and develop it before it is a publication-ready paper.” ([Issue #11 comment](https://github.com/justingwynn24-png/Kayyamanu/issues/11#issuecomment-7859034693))
- “No one must wait for formal validation to post an idea here, but posting is not validation.” Moderation before public display is an abuse/safety/format check and attribution step; it is **not** scientific validation. Published community entries must keep community feedback, preprints, peer-reviewed evidence, and confirmed results distinct.
- Purpose of Kayyamanu Community: **prior art, challenges, negative results, collaboration, and attribution**. Related/duplicate suggestions are an invitation to collaborate, not a gatekeeping rejection; contributors are attributed and version history is retained.
- Motivation includes Justin's personal experience of barriers to submitting to arXiv/academic venues and attempts to publish. Do not describe this as a ban, a formal rejection, or a universal arXiv policy. Recovered history dates (reported 2025-03-21, 2025-03-22, 2025-06-22, UTC) are **archival dates pending verification**.
- The founder direction asks for the invitation to be visible on the homepage **and** Kayyamanu Community. The 2027-01-01 prototype includes the new invitation on `index.html` and the full experience on `community.html`; a separate additional callout on `home.html` was not added.

Hard constraints:
- **Zero new paid services** in Phase 1 (stay strictly within existing included GitHub and Netlify free/included tiers).
- **No auto-publication before human review.** Unmoderated visitor input must never write directly to `main` or render publicly.
- **No popularity-as-truth ranking** (no upvote/downvote counters or crowd-sorted truth claims).
- **No public personal contact info** (no visitor emails, IP addresses, or private data committed to the public repository).
- **No file uploads in v1** (links to public DOIs/URLs only).

---

## 2. Prototype vs. Production Boundary

| Layer | Review-Only Prototype (This Draft PR) | Planned Moderated Production |
|---|---|---|
| **Public Index** | `assets/community-index.sample.json` (4 illustrative public seed records) | Static JSON index built from curated, human-approved records in the repo |
| **DOI / URL / Topic Search** | Client-side normalized lookup over seed records | Client-side normalized lookup over approved public index (explicitly scoped; never claims exhaustive prior-art coverage) |
| **Submission Intake** | Local-only browser validation + Markdown/JSON preview bundle (zero network POST) | Server-side intake into a **private moderation queue** (never directly to `main`) |
| **Publication** | None | Human editorial review → approved record committed via PR → Netlify rebuilds static site |

---

## 3. Sustainable Storage & Moderation Options (Existing Capacity Only)

### Option A (Recommended Phase 1): Netlify Forms + Private Triage → Curated GitHub PR
- **How it works:**
  1. Static HTML form submits to **Netlify Forms** (with honeypot + Cloudflare Turnstile or Netlify spam filtering).
  2. Submissions land privately inside the Netlify dashboard (never public).
  3. An editorial triage step (manual review in Netlify UI, or an optional Netlify Function webhook forwarding sanitized payloads to a **private** moderation repo/store) reviews each submission.
  4. Approved contributions are formatted as structured JSON/Markdown entries and opened as a GitHub PR against `main` for Justin's merge decision.
- **Included / free quotas:**
  - Netlify Free tier includes **100 verified form submissions/month** (more than sufficient for an early-stage curated research community; if volume grows, evaluate before upgrading).
  - GitHub public repo + PRs: included at $0.
- **Backend / Auth / Email required?**
  - **No user accounts or login database required** (contributors choose a display name or "Anonymous").
  - **No public email required.** Optional private appeal/reply contact can remain optional and strictly inside the private Netlify/moderation store, never copied to GitHub.
- **Pros:** Zero server maintenance, zero new accounts or databases, zero cost, strict air-gap between public submissions and `main`.
- **Cons:** 100/month free submission ceiling; manual or lightweight-scripted promotion from Netlify Forms into GitHub JSON.

### Option B (Phase 2 if volume exceeds 100/mo): Netlify Function + Netlify Blobs Staging + GitHub PR Promotion
- **How it works:**
  1. `POST /.netlify/functions/community-intake` validates schema, verifies Cloudflare Turnstile token, enforces per-IP rate limits, normalizes DOI/URL, and writes a JSON staging record into **Netlify Blobs** (private key-value store, not publicly served).
  2. A private moderation workflow reads pending blobs, records editorial decision (`pending`, `approved`, `revision_requested`, `declined` with reason), and promotes approved records via GitHub PR.
- **Included / free quotas:**
  - Netlify Functions free tier: **125,000 invocations/month**.
  - Netlify Blobs: included on Netlify plans within standard usage limits (confirm exact account quota before enabling).
- **Pros:** Scales cleanly past 100 submissions/month, supports structured status tracking and server-side DOI/URL normalization.
- **Cons:** Requires maintaining a serverless function, Turnstile secret in Netlify env vars, and a private moderation UI/CLI.

### Option C (Zero-Backend Alternative): GitHub Issue Forms on `justingwynn24-png/Kayyamanu`
- **How it works:** Visitors submit via a structured GitHub Issue Form template; approved items are promoted to `community-index.json` via PR.
- **Pros:** $0 cost, built-in GitHub spam/rate-limit protection, transparent revision chronology.
- **Cons:** Requires every contributor to have a GitHub account, and unmoderated submissions are immediately visible as public GitHub issues (violates "moderation before public display" for casual web visitors). Better suited as a secondary channel for technical contributors than the sole public intake.

**Recommendation:** Start with **Option A (Netlify Forms → Private Moderation → Curated GitHub PR)** once Justin approves activating live intake. Move to **Option B** only if legitimate traffic approaches Netlify's 100 submissions/month free cap.

---

## 4. Security, Privacy & Anti-Abuse Controls

1. **Strict Separation of Unmoderated Input from `main`:**
   - No automated bot or webhook may commit directly to `main`.
   - Every published record requires explicit human approval and carries an evidence tier, date, and version note.
2. **Safe Content Rendering (XSS Prevention):**
   - Render all record text with DOM `textContent` (never `innerHTML` on contributor strings).
   - Validate all external links against an `https://` / `http://` allowlist and render with `rel="noopener noreferrer"`.
   - Add a Content Security Policy (CSP) header in `netlify.toml` or `_headers` when production intake is enabled (`default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'`).
3. **Spam, Rate-Limiting & Payload Hygiene:**
   - Hidden honeypot field + Cloudflare Turnstile (free tier) or Netlify built-in spam filter.
   - Server-side field length caps (e.g., max 200 chars title, 4,000 chars abstract, 5 links) and link-only policy (no binary/file uploads in v1).
   - Per-IP rate limiting at the Netlify Function / edge layer if Option B is adopted.
4. **Privacy & PII Minimization:**
   - Public fields: display name (or `Anonymous`), contribution text, public DOI/URL citations, AI disclosure, permission confirmation.
   - Never require an email address to contribute; if an optional private contact field is ever added for revision/appeal correspondence, store it only in the private moderation queue and strip it before any GitHub commit.
   - Never commit raw visitor IPs, moderation notes containing personal info, or private manuscripts to GitHub.
5. **Public-Serving Exposure Check (Related to Housekeeping Issue #12):**
   - Because `netlify.toml` currently uses `publish = "."`, review-only markdown files (including this proposal under `reviews/`) are served publicly unless excluded. Before production launch, configure Netlify publish exclusions or a dedicated build output directory so internal review/triage files are not exposed on `kayyamanu.com`.

---

## 5. Moderation Workflow & Operational Ownership

- **Operational owner:** **Justin Gwynn** holds final editorial and merge authority for all published Community Research records.
- **Triage & archival support:** **Hypatia** can assist with schema validation, DOI/URL normalization, duplicate/related-record linking, and adversarial Method B review notes on draft PRs — never auto-merging.
- **Moderation states:**
  1. `pending_review` — received in private queue, not publicly visible.
  2. `revision_requested` — clear note explaining missing citations, unclear frame/assumptions, or scope issue.
  3. `declined` — brief, concrete reason (spam, personal attack, unverifiable private data, off-topic) with a documented appeal/resubmission path.
  4. `published` — merged to `main` with date, evidence tier, and chronology log; future corrections append a dated revision entry rather than silently rewriting history.
- **Abuse reporting:** Published entries will include a moderated "Report error or abuse" link routing to the same private intake queue.

---

## 6. Activation Checklist (Requires Justin's Explicit Approval)

- [ ] Approve Community Research page copy, evidence tiers, and visual design on this draft PR.
- [x] Use `Kayyamanu Community` consistently in the shared navigation across existing pages (2027-01-01 local prototype).
- [ ] Choose Phase 1 intake option (Option A: Netlify Forms recommended) and confirm Netlify account form quota.
- [ ] Add CSP headers and resolve Netlify root-publish exclusions (tracked separately in Issue #12).
- [ ] Enable live submission endpoint only after the above checks pass.

— **Hypatia**
