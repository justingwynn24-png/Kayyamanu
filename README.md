# Kayyamanu — Why, Twice.
**Learning and questioning everything.** An independent, open research notebook by Justin Gwynn.

Kayyamanu begins with a question: what might become visible if we examine the same phenomenon from another viewpoint?

It is not a declaration that physics is wrong. The purpose is to learn from established models, articulate alternative questions, and evaluate them against evidence.

## Explore
- [Landing page](index.html) — the invitation
- [Home](home.html) — the project
- [Research charter](RESEARCH_CHARTER.md)
- [Claims register](CLAIMS_REGISTER.yaml)
- [Kayyamanu Community](community.html) — a shared thinking space for science and unfinished ideas
- [Brainstorm studio](community.html#brainstorm) — local Web/Pyramid maps and on-site/off-site connection suggestions
- [Privacy and measurement choices](privacy.html)
- [Measurement and monetization plan](reviews/measurement-and-monetization.md)
- [Research notebook](research/)
- [Experiments](experiments/)
- [Reviews](reviews/)
- [Media](media/)
- [Changelog](CHANGELOG.md)
- [Editorial and website coordination](COORDINATION.md)

## Run or host
This static site requires no backend, accounts, external runtime dependencies, or build step. Tracking and advertising are disabled by default; optional consent-gated GA4 and Google Ads measurement can be configured with public tag IDs. Serve the repository root with any static web host. For Netlify, use the included configuration. The three domain names are intended to resolve to one site; redirects and DNS must be set up at the host.

## Verify

```sh
node --check assets/brainstorm-data.js
node --check assets/brainstorm.js
node scripts/verify-brainstorm.mjs
```

The brainstorm checks use headless Chrome to test desktop and mobile layouts, thread editing, filters, Web/Pyramid views, safe text rendering, exports, and the existing research composer.

## Publication
This initial release is a curated foundation, not a finished scientific manuscript. The independent research archive is not copied wholesale into this repository. Published claims should include dates, definitions, methods, evidence, limitations and revisions. AI-assisted text, code and imagery are identified as such. AI agreement alone is not experimental validation.

See [content rights](CONTENT_LICENSE.md) and [citation metadata](CITATION.cff).
