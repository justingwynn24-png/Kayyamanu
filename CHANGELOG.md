# Change log
## Unreleased (Review Draft — 2026-12-18 PT)
- Review pull request by Hypatia on branch `hypatia/fix-quad-css-and-stale-notes`. Not merged or published; awaiting Justin's approval.
- `assets/site.css`: removed `!important` from `.quad{display:none!important;...}` so `.intersection[data-state='combined'] .quad{display:block}` renders all four quadrant labels in the Combined teaching view while keeping them hidden in Corners 1–4.
- `scripts/verify-combined-quad.mjs`: added a zero-dependency headless Chrome (CDP) visual/computed-style regression check covering `.quad` visibility, bounding boxes, console errors, and horizontal overflow at 1440px and 390px.
- `media/storyboards/corner-1-to-gear-theory.md` & `CHANGELOG.md`: reconciled stale neutral-clothing and unmerged PR #6 notes to reflect that PRs #6, #7, and #8 merged into `main` on 2026-12-18 PT.

## Merged on main — 2026-12-18 (PT)
- Merged PR #6 (`hypatia/corner-1-landing-premise`, issues #2 and #3): landing page (`index.html`) now leads with the four-corners thought experiment as the foundational premise of Kayyamanu, includes the corrected interactive four-corner diagram with the Combined teaching view, and adds "Limits of Our Direct Vantage Point — Documented Facts, Not Proof", separating documented facts (with NASA sources), the seasonal analogy and the Corner 1 conjecture.
- Merged PR #6: updated the orthogonal four-color geometry (hat split black/white front to back; clothing split blue/orange front to back; Corner 1 Black + Blue, Corner 2 White + Blue, Corner 3 White + Orange, Corner 4 Black + Orange) across `perspectives.html`, `home.html`, `assets/site.css`, `assets/site.js`, `CLAIMS_REGISTER.yaml` (POV-001), `COORDINATION.md`, and `media/README.md`. No scientific validation is claimed.
- Merged PR #7: added the editorial review draft storyboard `media/storyboards/corner-1-to-gear-theory.md` (Refs #4; not approved for production).
- Merged PR #8: added the review-only evidence audit outline `reviews/planetary-gravity-momentum-audit-outline.md` (Refs #5).

## 0.1.1 — 2026-12-18
- Corrected the Fifth Perspective illustration after the founder clarified that only the hat is two-toned, divided lengthwise from front to back into black and white halves. Clothing is neutral and unchanged. Updated the home thumbnail, interaction, assumptions and claim record.
- Established a GitHub-based editorial handoff for Hypatia and the research council.

## 0.1.0 — 2026-12-18
- Established an initial static website, visual identity, research charter and claims register.
- Added educational thought experiments for observer perspective, nested relative motion and alternative measurement conventions.
- Identified additional source material for future curated publication; no private archive is included.
