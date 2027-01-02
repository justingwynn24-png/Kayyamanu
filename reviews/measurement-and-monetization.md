# Kayyamanu Measurement and Monetization Plan

**Status:** Implemented consent-gated infrastructure; account configuration required  
**Date:** January 1, 2027  
**Owner:** Justin Gwynn  
**Implementation:** Kimi

## 1. Recommended model

Use each Google product for a different job:

- **Google Analytics 4 (GA4):** Understand whether visitors generate ideas, find connections, use Web/Pyramid views, export their work, and move into formal research.
- **Google Ads:** Bring relevant people to the brainstorm studio and measure the cost of an activated visitor.
- **Memberships and facilitated collaboration:** Produce revenue from private notebooks, advanced thinking tools, group spaces, and facilitated sessions.
- **Google AdSense:** Optional third-party advertising shown on Kayyamanu. This is separate from Google Ads and remains disabled.

The recommended launch sequence is **measurement → activation baseline → small acquisition test → paid tools**. AdSense is a later decision, not a prerequisite for monetization.

## 2. What is implemented now

- `assets/metrics-config.js` holds public Google tag identifiers. Empty values disable all Google requests and consent prompts.
- `assets/metrics.js` defaults Consent Mode v2 to denied, offers independent GA4 and Google Ads choices, and loads tags only after the corresponding opt-in.
- Advertising personalization stays denied. Google Signals and ad-personalization signals are disabled in the site configuration, and ads-data redaction is enabled.
- Consent is stored only in the visitor's browser under `kayyamanu.metrics.consent.v1` and can be changed or revoked. An immediate **Undo rejection** action restores previous choices for 15 seconds.
- `privacy.html` explains local processing, optional measurement, event parameters, withdrawal, Google products, and membership boundaries.
- Product events contain no raw titles, rough ideas, revision notes, search queries, display names, contribution text, or exported-file contents.
- `scripts/verify-brainstorm.mjs` checks default zero-request behavior, independent opt-ins, conversion parameters, content exclusion, and revocation with blocked test IDs.

Google's implementation reference: [Set up consent mode on websites](https://developers.google.com/tag-platform/security/guides/consent?hl=en).

## 3. Event and funnel design

The current product funnel is:

**Landing → brainstorm generated → connection added → brief/map exported → research preview generated**

| Event | Parameters sent | Measurement purpose |
|---|---|---|
| `brainstorm_cta_clicked` | Landing path | Acquisition entry point |
| `science_section_selected` | Section ID | Interest and navigation |
| `brainstorm_generated` | Section, local method version | **Activated visitor / primary conversion** |
| `connection_thread_added` | On-site/off-site, public source type | Connection usefulness |
| `connection_thread_removed` | On-site/off-site, public source type | Editing and rejection behavior |
| `connection_filter_selected` | `all`, `inside`, or `outside` | Discovery preference |
| `brainstorm_view_changed` | `web` or `pyramid` | Visualization usefulness |
| `brainstorm_brief_copied` | `clipboard` | Work product leaving the studio |
| `brainstorm_exported` | `json` | Work product leaving the studio |
| `research_seed_search` | Result count, browse/query | Research discovery without query text |
| `research_contribution_preview` | Contribution type, evidence tier | **Formal-research progression / primary conversion** |

### Core dashboard metrics

1. **Activation rate:** `brainstorm_generated ÷ eligible landing sessions`.
2. **Connection rate:** `connection_thread_added ÷ brainstorm_generated`.
3. **Export rate:** `(brainstorm_exported + brainstorm_brief_copied) ÷ brainstorm_generated`.
4. **Research progression rate:** `research_contribution_preview ÷ brainstorm_generated`.
5. **Acquisition efficiency:** ad spend ÷ activated visitors and ad spend ÷ research previews.
6. **Revenue metrics after paid tools exist:** trials, paid conversion, monthly recurring revenue, churn, customer-acquisition cost, and acquisition-cost payback period.
7. **Retention after accounts exist:** returning contributors and ideas advanced per weekly active contributor. Current anonymous, consent-limited measurement should not be presented as a complete cross-device retention record.

The long-term north-star metric is **ideas advanced by another person**: explanation, useful connection, constructive challenge, test, or new branch. Page views and scrolling time are secondary.

## 4. GA4 account setup

1. Create a GA4 property and web data stream for `kayyamanu.com`.
2. Copy the public `G-XXXXXXXXXX` measurement ID into `assets/metrics-config.js`.
3. In GA4, mark `brainstorm_generated` and `research_contribution_preview` as key events after real events arrive. `connection_thread_added` and `brainstorm_exported` can remain secondary diagnostic events.
4. Set event-level retention to **two months** for the initial privacy-limited configuration.
5. Keep Google Signals disabled. Do not create custom dimensions containing idea text, search queries, display names, or contribution content.
6. Verify default, granted, and revoked behavior using GA4 DebugView and Google Tag Assistant after the identifiers are deployed.
7. Remember that consent choices and blockers affect measurement coverage. Reports describe measured visitors, not necessarily every visitor.

Official reference: [About key events](https://support.google.com/analytics/answer/9267568).

## 5. Google Ads conversion setup

The implementation supports direct `send_to` conversion events. It does not require an advertising tag while IDs are empty.

1. Link GA4 and Google Ads and enable Google Ads auto-tagging.
2. In Google Ads, create website conversion actions for:
   - `brainstorm_generated`
   - `research_contribution_preview`
3. Copy each `AW-XXXXXXXXX/conversion_label` value into `assets/metrics-config.js`:

```js
window.KAYYAMANU_METRICS = {
  measurementId: 'G-XXXXXXXXXX',
  conversions: {
    brainstorm_generated: 'AW-XXXXXXXXX/activated_label',
    research_contribution_preview: 'AW-XXXXXXXXX/research_label'
  }
};
```

4. Keep `brainstorm_generated` as the initial primary action and `research_contribution_preview` as a higher-intent secondary action until enough volume exists to compare bidding outcomes.
5. Use direct Google Ads conversions **or** GA4 imports for a given action. Do not count the same action twice through both routes.
6. Verify that rejected and revoked consent states do not produce granted conversion requests.
7. Do not assign speculative dollar values to conversions. Add values only after membership revenue supports an evidence-based estimate.

Public tag IDs and conversion labels are identifiers, not account passwords. Keep Google account credentials, API secrets, payment keys, and Netlify tokens out of the repository.

## 6. Initial Google Ads campaign

No campaign or advertising spend has been created by this implementation.

### Landing page

`https://kayyamanu.com/community.html#brainstorm`

Suggested measurement parameters:

```text
utm_source=google
utm_medium=cpc
utm_campaign=kayyamanu_shared_thinking
```

### Positioning

Lead with what works now:

> Bring an unfinished idea. Map its themes, discover connections across science and research, and build a web or pyramid of understanding. Try Kayyamanu’s interactive brainstorm studio.

Do not advertise live AI, public posting, collaboration with real members, or external research retrieval until those capabilities are live.

### Suggested tightly themed groups

- independent research and science collaboration;
- brainstorm and idea-mapping tools;
- visual thinking and research organization;
- cross-disciplinary science questions.

Start with a small, capped Search experiment only after the account setup and baseline activation reports are verified. A reasonable planning envelope is **$150–$300 total**, with daily caps and a predefined stop decision; Justin must approve the actual budget and launch separately.

Evaluate:

- activated-visitor rate and cost per activated visitor;
- connection rate;
- research-preview rate and cost per research preview;
- landing-page engagement by science section;
- whether visitors understand that the current tool is a local prototype.

Use later contributor and revenue metrics to decide whether to expand, change creative, or stop.

## 7. Membership and service monetization

These are pricing hypotheses to test, not current offerings:

| Level | Possible offer | Price hypothesis |
|---|---|---|
| Public community | Public ideas, conversations, basic maps, limited clarification | Free |
| Individual tools | Private notebooks, expanded AI usage, advanced maps, longer sessions, richer history | $8–$12/month |
| Groups | Private team/classroom spaces, moderation, summaries, exports | $15–$25 per member/month |
| Facilitated sessions | Scoped team brainstorm or research-mapping sprint | Quoted by scope |

Validate demand with a waitlist, user interviews, and working private-tool benefits before charging. Do not sell scientific validation, evidence tiers, reviews, placement, or popularity.

Track trial-to-paid conversion, recurring revenue, churn, support cost, and acquisition-cost payback. Keep public brainstorming accessible so acquisition does not undermine the community's purpose.

## 8. AdSense policy

AdSense is **not enabled** in the current deployment and is not recommended as the first revenue engine. Third-party ads could distract from idea development and make commercial placement appear related to scientific standing.

If reconsidered later:

1. Obtain AdSense approval and review Google's current privacy and consent requirements.
2. Use any required Google-certified consent-management solution for the relevant jurisdictions.
3. Prefer manual, reserved ad units over Auto ads inside the brainstorm studio.
4. Keep ads away from source citations, evidence labels, the contribution form, and Web/Pyramid interactions.
5. Add the correct publisher entry to `ads.txt` only after a real publisher ID exists.
6. Measure page performance, consent behavior, visitor trust, and revenue before expanding placements.
7. Keep advertising and idea validation/ranking fully separate.

Official starting point: [Google AdSense Help](https://support.google.com/adsense/).

## 9. Free acquisition and measurement channels

- Verify `kayyamanu.com` in Google Search Console and submit the existing `sitemap.xml`.
- Publish before/after examples showing a rough idea becoming a Web or Pyramid map.
- Use a weekly public science question to create repeatable, useful landing pages.
- Share connection maps with attribution rather than engagement-bait claims.
- Track referrals with distinct `utm_source`, `utm_medium`, and `utm_campaign` values.

## 10. Remaining human/account steps

- Create/configure GA4 and supply the public measurement ID.
- Create the two Google Ads conversion actions and supply their public conversion labels.
- Apply two-month GA4 retention and confirm Google Signals is off.
- Deploy the identifiers, then test consent and real conversion events in production.
- Decide whether to approve a capped acquisition test and its budget.
- Review a membership waitlist before building payment processing.
- Decide separately whether AdSense belongs on the site at all.

## 11. Verification command

```sh
node scripts/verify-brainstorm.mjs
```

The test suite blocks the test Google IDs and checks that no real configuration is required to verify consent behavior.
