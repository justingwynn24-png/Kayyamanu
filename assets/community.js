(function () {
  'use strict';

  const INDEX_URL = 'assets/community-index.sample.json';
  let seedRecords = [];
  let activeTopicId = null;

  /* ---------- Normalization & safe rendering helpers ---------- */

  function normalizeDoi(raw) {
    if (!raw) return '';
    let s = String(raw).trim().toLowerCase();
    s = s.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    s = s.replace(/^doi:\s*/i, '');
    s = s.replace(/[.,;\s]+$/g, '');
    return s;
  }

  function normalizeUrl(raw) {
    if (!raw) return '';
    const trimmed = String(raw).trim();
    if (!/^https?:\/\//i.test(trimmed)) return '';
    try {
      const u = new URL(trimmed);
      const host = u.hostname.toLowerCase().replace(/^www\./, '');
      const path = u.pathname.replace(/\/+$/, '') || '';
      return host + path.toLowerCase();
    } catch (_) {
      return '';
    }
  }

  function isSafeHttpUrl(raw) {
    if (!raw) return false;
    try {
      const u = new URL(String(raw).trim());
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function tierPillClass(tier) {
    const t = String(tier || '').toLowerCase();
    if (t.includes('established')) return 'cr-pill gold';
    if (t.includes('replication')) return 'cr-pill blue';
    if (t.includes('critique')) return 'cr-pill critique';
    return 'cr-pill open';
  }

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (attrs[k] !== undefined && attrs[k] !== null) {
          node.setAttribute(k, String(attrs[k]));
        }
      });
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  /* ---------- Search & match classification ---------- */

  function searchRecords(query) {
    const q = String(query || '').trim();
    if (!q) {
      return seedRecords.map((rec) => ({ record: rec, matchType: 'browse', reason: 'Seeded public reference' }));
    }

    const qLower = q.toLowerCase();
    const qDoi = normalizeDoi(q);
    const qUrl = normalizeUrl(q);
    const tokens = qLower.split(/\s+/).filter((t) => t.length >= 2);

    const results = [];

    for (const rec of seedRecords) {
      const recDoi = normalizeDoi(rec.doi);
      const recUrl = normalizeUrl(rec.url);

      if (qDoi && recDoi && qDoi === recDoi) {
        results.push({ record: rec, matchType: 'exact_source', reason: 'Exact normalized DOI match (' + rec.doi + ')' });
        continue;
      }
      if (qUrl && recUrl && qUrl === recUrl) {
        results.push({ record: rec, matchType: 'exact_source', reason: 'Exact normalized URL match' });
        continue;
      }

      const haystack = [
        rec.id,
        rec.title,
        rec.question,
        rec.doi,
        rec.url,
        rec.primary_source,
        (rec.topics || []).join(' '),
        rec.unresolved_disagreement
      ]
        .join(' ')
        .toLowerCase();

      const matchedTokens = tokens.filter((t) => haystack.includes(t));
      if (haystack.includes(qLower) || (tokens.length > 0 && matchedTokens.length >= Math.min(2, tokens.length))) {
        results.push({
          record: rec,
          matchType: 'related_topic',
          reason: matchedTokens.length ? 'Related topic / keyword match: ' + matchedTokens.join(', ') : 'Related topic match'
        });
      }
    }

    return results;
  }

  function prefillComposerFromRecord(rec) {
    const relatedInput = document.getElementById('cr-related-id');
    const sourceInput = document.getElementById('cr-source-ref');
    const titleInput = document.getElementById('cr-title');
    if (relatedInput) relatedInput.value = rec.id + ' — ' + rec.title;
    if (sourceInput && !sourceInput.value.trim()) {
      sourceInput.value = rec.doi ? 'https://doi.org/' + rec.doi : rec.url || '';
    }
    if (titleInput && !titleInput.value.trim()) {
      titleInput.value = 'Additional perspective on: ' + rec.title;
    }
    updateInlineSourceCheck();
    const formSection = document.getElementById('contribute');
    if (formSection) formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (titleInput) titleInput.focus({ preventScroll: true });
  }

  function renderSearchResults(query) {
    const container = document.getElementById('cr-search-results');
    const status = document.getElementById('cr-search-status');
    if (!container || !status) return;

    const hits = searchRecords(query);
    if (window.KayyamanuMetrics) {
      window.KayyamanuMetrics.track('research_seed_search', { result_count: hits.length, match_type: String(query || '').trim() ? 'query' : 'browse' });
    }
    container.textContent = '';

    if (!query || !query.trim()) {
      status.textContent = 'Showing all ' + hits.length + ' illustrative review-only seed records. Search a DOI, URL, or topic to test match behavior.';
    } else if (hits.length === 0) {
      status.textContent = 'No match in the ' + seedRecords.length + '-item review-only seed index for "' + query.trim() + '". (This prototype does not claim exhaustive prior-art coverage — you can draft a new topic below.)';
    } else {
      const exactCount = hits.filter((h) => h.matchType === 'exact_source').length;
      status.textContent = hits.length + ' match' + (hits.length === 1 ? '' : 'es') + ' in seed index (' + exactCount + ' exact source match' + (exactCount === 1 ? '' : 'es') + '). Matching an existing record invites a new perspective rather than blocking your contribution.';
    }

    if (hits.length === 0) {
      const emptyCard = el('div', { class: 'cr-card' });
      emptyCard.appendChild(el('h3', null, 'No seed record matched — start a new question or reference'));
      emptyCard.appendChild(el('p', null, 'Because this review-only index only holds a small set of public seed records, no match here does not mean the topic is absent from the broader literature. Use the moderated draft composer below to propose a new entry with source links.'));
      const startBtn = el('button', { type: 'button', class: 'btn secondary' }, 'Draft a new contribution below');
      startBtn.addEventListener('click', () => {
        const titleInput = document.getElementById('cr-title');
        const sourceInput = document.getElementById('cr-source-ref');
        if (sourceInput && (normalizeDoi(query) || isSafeHttpUrl(query))) {
          sourceInput.value = query.trim();
        } else if (titleInput && !titleInput.value.trim()) {
          titleInput.value = query.trim();
        }
        const formSection = document.getElementById('contribute');
        if (formSection) formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      emptyCard.appendChild(startBtn);
      container.appendChild(emptyCard);
      return;
    }

    for (const hit of hits) {
      const rec = hit.record;
      const isExact = hit.matchType === 'exact_source';
      const card = el('article', { class: 'cr-match-card' + (isExact ? ' exact' : '') });

      const head = el('div', { class: 'cr-match-head' });
      head.appendChild(el('h3', { class: 'cr-match-title' }, rec.title));

      const badges = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;' });
      if (hit.matchType === 'exact_source') {
        badges.appendChild(el('span', { class: 'cr-pill blue' }, 'Exact source match'));
      } else if (hit.matchType === 'related_topic') {
        badges.appendChild(el('span', { class: 'cr-pill gold' }, 'Related topic'));
      } else {
        badges.appendChild(el('span', { class: 'cr-pill' }, 'Seed example'));
      }
      badges.appendChild(el('span', { class: tierPillClass(rec.status_label) }, rec.status_label));
      head.appendChild(badges);
      card.appendChild(head);

      const metaParts = [rec.primary_source];
      if (rec.doi) metaParts.push('DOI: ' + rec.doi);
      metaParts.push(hit.reason);
      card.appendChild(el('p', { class: 'cr-match-meta' }, metaParts.join(' · ')));
      card.appendChild(el('p', null, rec.question));

      const invite = el('div', { class: 'cr-invite-bar' });
      invite.appendChild(
        el(
          'p',
          { class: 'cr-invite-copy' },
          isExact
            ? 'Already indexed — a different vantage still matters. Invite-not-suppress: add a new perspective, replication, or counter-evidence linked to this source.'
            : 'Related entry found — you may compare perspectives or link a new vantage to this topic without being blocked as a duplicate.'
        )
      );

      const actions = el('div', { class: 'btn-row' });
      const compareBtn = el('button', { type: 'button', class: 'btn secondary' }, 'Compare perspectives');
      compareBtn.addEventListener('click', () => {
        selectTopic(rec.id);
        const sec = document.getElementById('perspectives-compare');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      const addBtn = el('button', { type: 'button', class: 'btn' }, 'Add a new perspective');
      addBtn.addEventListener('click', () => prefillComposerFromRecord(rec));
      actions.appendChild(compareBtn);
      actions.appendChild(addBtn);
      invite.appendChild(actions);

      card.appendChild(invite);
      container.appendChild(card);
    }
  }

  /* ---------- Side-by-side differing views ---------- */

  function selectTopic(topicId) {
    activeTopicId = topicId;
    const tabs = document.querySelectorAll('[data-topic-tab]');
    tabs.forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.getAttribute('data-topic-tab') === topicId));
    });
    renderActiveTopic();
  }

  function renderTopicTabs() {
    const tabList = document.getElementById('cr-topic-tabs');
    if (!tabList) return;
    tabList.textContent = '';

    seedRecords.forEach((rec, idx) => {
      const btn = el(
        'button',
        {
          type: 'button',
          role: 'tab',
          class: 'cr-topic-tab',
          'data-topic-tab': rec.id,
          'aria-selected': String(rec.id === activeTopicId || (idx === 0 && !activeTopicId))
        },
        rec.title
      );
      btn.addEventListener('click', () => selectTopic(rec.id));
      tabList.appendChild(btn);
    });
  }

  function renderActiveTopic() {
    const panel = document.getElementById('cr-topic-panel');
    if (!panel) return;
    const rec = seedRecords.find((r) => r.id === activeTopicId) || seedRecords[0];
    if (!rec) return;

    panel.textContent = '';

    const header = el('div', { class: 'cr-topic-header' });
    const topRow = el('div', { class: 'cr-match-head' });
    topRow.appendChild(el('h3', null, rec.title));
    topRow.appendChild(el('span', { class: tierPillClass(rec.status_label) }, rec.status_label));
    header.appendChild(topRow);

    header.appendChild(el('p', null, rec.question));

    const srcLine = el('p', { class: 'cr-kv' });
    srcLine.appendChild(el('strong', null, 'Primary reference: '));
    srcLine.appendChild(document.createTextNode(rec.primary_source + ' '));
    if (isSafeHttpUrl(rec.url)) {
      const link = el('a', { href: rec.url, target: '_blank', rel: 'noopener noreferrer', class: 'link-arrow' }, 'Open source');
      srcLine.appendChild(link);
    }
    header.appendChild(srcLine);

    const verLine = el('p', { class: 'cr-kv', style: 'margin-top:6px;' });
    verLine.appendChild(el('strong', null, 'Record chronology: '));
    verLine.appendChild(document.createTextNode(rec.version_note));
    header.appendChild(verLine);

    const dis = el('div', { class: 'cr-disagreement' });
    dis.appendChild(el('strong', null, 'Unresolved disagreement: '));
    dis.appendChild(document.createTextNode(rec.unresolved_disagreement));
    header.appendChild(dis);

    panel.appendChild(header);

    const grid = el('div', { class: 'cr-perspectives-grid' });
    (rec.perspectives || []).forEach((p) => {
      const card = el('article', { class: 'cr-perspective-card' });
      const badgeRow = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;' });
      badgeRow.appendChild(el('span', { class: tierPillClass(p.evidence_tier) }, p.evidence_tier));
      badgeRow.appendChild(el('span', { class: 'cr-pill' }, p.contributor));
      card.appendChild(badgeRow);

      card.appendChild(el('h4', null, p.label));

      const frameP = el('p', { class: 'cr-kv' });
      frameP.appendChild(el('strong', null, 'Reference frame / context: '));
      frameP.appendChild(document.createTextNode(p.frame));
      card.appendChild(frameP);

      card.appendChild(el('p', { style: 'margin:0;color:#dce3ea;' }, p.claim));

      const limP = el('p', { class: 'cr-kv' });
      limP.appendChild(el('strong', null, 'Stated limitations: '));
      limP.appendChild(document.createTextNode(p.limitations));
      card.appendChild(limP);

      if (isSafeHttpUrl(p.source_url)) {
        const citation = el('p', { class: 'cr-kv' });
        citation.appendChild(el('strong', null, 'Citation: '));
        const a = el('a', { href: p.source_url, target: '_blank', rel: 'noopener noreferrer', style: 'color:var(--gold);text-decoration:underline;' }, p.source_label || p.source_url);
        citation.appendChild(a);
        card.appendChild(citation);
      }

      grid.appendChild(card);
    });
    panel.appendChild(grid);
  }

  /* ---------- Draft Composer (local-only, zero network POST) ---------- */

  function updateInlineSourceCheck() {
    const sourceInput = document.getElementById('cr-source-ref');
    const notice = document.getElementById('cr-inline-match');
    if (!sourceInput || !notice) return;

    const raw = sourceInput.value.trim();
    if (!raw) {
      notice.hidden = true;
      notice.textContent = '';
      return;
    }

    const hits = searchRecords(raw).filter((h) => h.matchType === 'exact_source');
    if (hits.length > 0) {
      const rec = hits[0].record;
      notice.hidden = false;
      notice.textContent =
        'Exact source match in seed index (' +
        rec.id +
        ': ' +
        rec.title +
        '). Your contribution is still welcome — linking it adds a new perspective, replication, or critique rather than being rejected as a duplicate.';
    } else {
      notice.hidden = true;
      notice.textContent = '';
    }
  }

  function buildPreviewBundle(data) {
    const mdLines = [
      '# Community Research Contribution Draft (Unmoderated Local Preview)',
      '',
      '- **Status:** Pending human moderation (NOT submitted or published)',
      '- **Generated (local browser):** ' + data.generated_at,
      '- **Title / Question:** ' + data.title,
      '- **Contribution Type:** ' + data.contribution_type,
      '- **Proposed Evidence Tier:** ' + data.evidence_tier,
      '- **Display Name:** ' + data.display_name,
      '- **Primary DOI / URL:** ' + (data.source_ref || 'None provided'),
      '- **Normalized DOI:** ' + (data.normalized_doi || 'N/A'),
      '- **Linked Topic:** ' + (data.related_topic || 'New topic'),
      '- **AI Assistance Disclosed:** ' + (data.ai_assisted ? 'Yes' + (data.ai_note ? ' — ' + data.ai_note : '') : 'No'),
      '- **Permission Declaration Accepted:** Yes',
      '',
      '## Abstract / Claim',
      data.abstract,
      '',
      '## Observer / Reference Frame & Context',
      data.frame || 'Not specified',
      '',
      '## Method, Data & Supporting Links',
      data.supporting_links || 'None provided',
      '',
      '## Limitations & Falsifiability',
      data.limitations || 'Not specified'
    ];
    return {
      json: JSON.stringify(data, null, 2),
      markdown: mdLines.join('\n')
    };
  }

  function initComposer() {
    const form = document.getElementById('cr-draft-form');
    const sourceInput = document.getElementById('cr-source-ref');
    const errorBox = document.getElementById('cr-form-error');
    const previewBox = document.getElementById('cr-preview-box');
    const previewPre = document.getElementById('cr-preview-pre');
    const previewAck = document.getElementById('cr-preview-ack');
    const toggleFormatBtn = document.getElementById('cr-toggle-format');
    const copyBtn = document.getElementById('cr-copy-preview');

    if (!form) return;

    let currentBundle = null;
    let showingFormat = 'markdown';

    if (sourceInput) {
      sourceInput.addEventListener('input', updateInlineSourceCheck);
    }

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = '';
      }

      const title = (document.getElementById('cr-title')?.value || '').trim();
      const contributionType = (document.getElementById('cr-type')?.value || '').trim();
      const evidenceTier = (document.getElementById('cr-tier')?.value || '').trim();
      const displayName = (document.getElementById('cr-display-name')?.value || '').trim() || 'Anonymous';
      const sourceRef = (document.getElementById('cr-source-ref')?.value || '').trim();
      const relatedTopic = (document.getElementById('cr-related-id')?.value || '').trim();
      const abstract = (document.getElementById('cr-abstract')?.value || '').trim();
      const frame = (document.getElementById('cr-frame')?.value || '').trim();
      const supportingLinks = (document.getElementById('cr-links')?.value || '').trim();
      const limitations = (document.getElementById('cr-limitations')?.value || '').trim();
      const aiAssisted = Boolean(document.getElementById('cr-ai-assisted')?.checked);
      const aiNote = (document.getElementById('cr-ai-note')?.value || '').trim();
      const permission = Boolean(document.getElementById('cr-permission')?.checked);

      const errors = [];
      if (title.length < 6) errors.push('Please enter a research question or title (at least 6 characters).');
      if (abstract.length < 20) errors.push('Please enter an abstract or claim summary (at least 20 characters).');
      if (!permission) errors.push('Please confirm the publication-permission and no-private-data declaration.');
      if (/@[a-z0-9.-]+\.[a-z]{2,}/i.test(displayName)) {
        errors.push('Please do not put an email address in the public display name field.');
      }
      if (sourceRef && /^https?:\/\//i.test(sourceRef) && !isSafeHttpUrl(sourceRef)) {
        errors.push('Source URL must be a valid http:// or https:// address.');
      }

      if (errors.length > 0) {
        if (errorBox) {
          errorBox.hidden = false;
          errorBox.textContent = errors.join(' ');
        }
        if (previewBox) previewBox.hidden = true;
        return;
      }

      const payload = {
        prototype_mode: 'local_preview_only',
        transmitted_over_network: false,
        moderation_status: 'not_submitted_local_draft',
        generated_at: new Date().toISOString(),
        title: title,
        contribution_type: contributionType,
        evidence_tier: evidenceTier,
        display_name: displayName,
        source_ref: sourceRef,
        normalized_doi: normalizeDoi(sourceRef).startsWith('10.') ? normalizeDoi(sourceRef) : '',
        normalized_url: normalizeUrl(sourceRef),
        related_topic: relatedTopic,
        abstract: abstract,
        frame: frame,
        supporting_links: supportingLinks,
        limitations: limitations,
        ai_assisted: aiAssisted,
        ai_note: aiNote,
        permission_declared: permission
      };

      currentBundle = buildPreviewBundle(payload);
      if (window.KayyamanuMetrics) {
        window.KayyamanuMetrics.track('research_contribution_preview', { contribution_type: contributionType, evidence_tier: evidenceTier });
      }
      showingFormat = 'markdown';

      if (previewAck) {
        previewAck.textContent =
          'Local draft preview generated — nothing was sent over the network or published. In production, this payload would enter a private human-moderated review queue before any public display.';
      }
      if (previewPre) {
        previewPre.textContent = currentBundle.markdown;
      }
      if (toggleFormatBtn) {
        toggleFormatBtn.textContent = 'View JSON payload';
      }
      if (previewBox) {
        previewBox.hidden = false;
        previewBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    if (toggleFormatBtn) {
      toggleFormatBtn.addEventListener('click', () => {
        if (!currentBundle || !previewPre) return;
        showingFormat = showingFormat === 'markdown' ? 'json' : 'markdown';
        previewPre.textContent = showingFormat === 'markdown' ? currentBundle.markdown : currentBundle.json;
        toggleFormatBtn.textContent = showingFormat === 'markdown' ? 'View JSON payload' : 'View Markdown bundle';
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!currentBundle) return;
        const text = showingFormat === 'markdown' ? currentBundle.markdown : currentBundle.json;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied preview';
            setTimeout(() => {
              copyBtn.textContent = 'Copy preview';
            }, 1800);
          }
        } catch (_) {
          copyBtn.textContent = 'Select text manually';
        }
      });
    }
  }

  /* ---------- Bootstrap ---------- */

  async function init() {
    const searchInput = document.getElementById('cr-search-input');
    const searchForm = document.getElementById('cr-search-form');
    const clearBtn = document.getElementById('cr-search-clear');

    try {
      const res = await fetch(INDEX_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      seedRecords = Array.isArray(data.records) ? data.records : [];
    } catch (err) {
      const status = document.getElementById('cr-search-status');
      if (status) {
        status.textContent = 'Could not load the review-only seed index (' + String(err.message || err) + ').';
      }
      seedRecords = [];
    }

    if (seedRecords.length > 0) {
      activeTopicId = seedRecords[0].id;
    }

    renderSearchResults('');
    renderTopicTabs();
    renderActiveTopic();
    initComposer();

    if (searchForm && searchInput) {
      searchForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        renderSearchResults(searchInput.value);
      });
      searchInput.addEventListener('input', () => {
        renderSearchResults(searchInput.value);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        renderSearchResults('');
        searchInput.focus();
      });
    }

    document.querySelectorAll('[data-search-example]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const example = btn.getAttribute('data-search-example') || '';
        if (searchInput) {
          searchInput.value = example;
          renderSearchResults(example);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
