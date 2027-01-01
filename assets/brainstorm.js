(function () {
  'use strict';

  const DATA = window.KAYYAMANU_DATA || { sections: [], concepts: {}, sources: [] };
  const STOP_WORDS = new Set(('a an and are as at be been but by can could did do does for from had has have how i if in into is it its may might more most much must no not of on or our should so some such than that the their them then there these they this those through to under use used using very was we were what when where which while who why will with would you your').split(' '));
  const state = {
    draft: null,
    connections: [],
    accepted: new Set(),
    filter: 'all',
    view: 'web',
    example: true
  };

  const SAMPLE = {
    title: 'Can life be understood as nested propagation?',
    idea: 'What if DNA is only one level in a larger process of propagation? Chemical ingredients may need assembly into self-maintaining organization before evolution begins. Replication, variation, and environmental selection could then produce higher levels of individuality. Could the same framework help us think about memory consolidation and continual learning in AI without claiming that AI is alive?',
    section: 'life-evolution',
    need: 'Find related ideas and research',
    revision: 'The framework would need revision if ingredient inventories predicted persistence better than the assembly profile, or if collectives lacked reproductive coupling and heredity.'
  };

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((key) => {
        if (attrs[key] !== undefined && attrs[key] !== null) node.setAttribute(key, String(attrs[key]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function svgEl(tag, attrs, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) Object.keys(attrs).forEach((key) => node.setAttribute(key, String(attrs[key])));
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function isSafeHttpUrl(raw) {
    try {
      const url = new URL(String(raw || ''));
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/[’']/g, '');
  }

  function tokens(text) {
    const words = normalize(text).match(/[a-z0-9]+(?:-[a-z0-9]+)?/g) || [];
    return words.filter((word) => word.length > 2 && !STOP_WORDS.has(word));
  }

  function unique(items) {
    return Array.from(new Set(items));
  }

  function detectConcepts(text) {
    const haystack = normalize(text);
    return Object.entries(DATA.concepts || {})
      .filter((entry) => entry[1].some((keyword) => haystack.includes(normalize(keyword))))
      .map((entry) => entry[0]);
  }

  function sectionScores(text) {
    const haystack = normalize(text);
    return DATA.sections.map((section) => ({
      section: section,
      score: section.keywords.reduce((score, keyword) => score + (haystack.includes(normalize(keyword)) ? 1 : 0), 0)
    })).sort((a, b) => b.score - a.score);
  }

  function sectionById(id) {
    return DATA.sections.find((section) => section.id === id);
  }

  function sentenceSummary(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
    const summary = sentences.slice(0, 2).join(' ').trim();
    return summary.length > 520 ? summary.slice(0, 517).trim() + '…' : summary;
  }

  function firstSentence(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    const match = clean.match(/^.*?[.!?](?:\s|$)/);
    const sentence = match ? match[0].trim() : clean;
    return sentence.length > 340 ? sentence.slice(0, 337).trim() + '…' : sentence;
  }

  function sharedTags(source, rawText, tokenSet) {
    const haystack = normalize(rawText);
    return (source.tags || []).filter((tag) => {
      const normalizedTag = normalize(tag);
      if (normalizedTag.includes(' ')) return haystack.includes(normalizedTag);
      return tokenSet.has(normalizedTag);
    });
  }

  function findConnections(draft) {
    const rawText = draft.title + ' ' + draft.idea;
    const tokenSet = new Set(tokens(rawText));
    const concepts = detectConcepts(rawText);

    return DATA.sources.map((source) => {
      const conceptOverlap = (source.concepts || []).filter((concept) => concepts.includes(concept));
      const tagOverlap = sharedTags(source, rawText, tokenSet);
      const primaryBoost = (source.sectionIds || []).includes(draft.section) ? 0.75 : 0;
      const score = conceptOverlap.length * 4 + tagOverlap.length * 1.25 + primaryBoost;
      const reasons = [];
      if (conceptOverlap.length) reasons.push('Shared themes: ' + conceptOverlap.join(', '));
      if (tagOverlap.length) reasons.push('Overlapping terms: ' + tagOverlap.slice(0, 5).join(', '));
      if (!reasons.length && primaryBoost) reasons.push('This source also belongs to your selected science section');
      return { source: source, score: score, reason: reasons.join('. ') };
    }).filter((connection) => connection.score >= 3)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }

  function buildDraft() {
    const title = document.getElementById('kb-title').value.trim();
    const idea = document.getElementById('kb-idea').value.trim();
    const primarySection = document.getElementById('kb-section').value;
    const rawText = title + ' ' + idea;
    const rankedSections = sectionScores(rawText);
    const sectionIds = primarySection === 'all-sciences' ? [] : [primarySection];
    rankedSections.forEach((entry) => {
      if (entry.score > 0 && !sectionIds.includes(entry.section.id) && sectionIds.length < 3) sectionIds.push(entry.section.id);
    });
    if (!sectionIds.length && rankedSections[0]) sectionIds.push(rankedSections[0].section.id);

    return {
      title: title,
      idea: idea,
      section: primarySection,
      sectionIds: sectionIds,
      need: document.getElementById('kb-need').value,
      revision: document.getElementById('kb-revision').value.trim(),
      summary: sentenceSummary(idea),
      core: firstSentence(idea),
      concepts: detectConcepts(rawText).slice(0, 7),
      keywords: unique(tokens(rawText)).slice(0, 10)
    };
  }

  function renderBrief() {
    const container = document.getElementById('kb-brief');
    container.textContent = '';
    const top = el('div', { class: 'kb-brief-top' });
    const titleWrap = el('div');
    titleWrap.appendChild(el('div', { class: 'kb-label' }, state.example ? 'Example · what the site thinks you mean' : 'Your draft · what the site thinks you mean'));
    titleWrap.appendChild(el('h3', null, state.draft.title));
    top.appendChild(titleWrap);
    top.appendChild(el('span', { class: 'kb-kind' }, 'Local preview'));
    container.appendChild(top);
    container.appendChild(el('p', null, state.draft.summary));

    const tags = el('div', { class: 'kb-tag-list', 'aria-label': 'Suggested science sections and themes' });
    state.draft.sectionIds.forEach((id) => {
      const section = sectionById(id);
      if (section) tags.appendChild(el('span', { class: 'kb-tag section' }, section.name));
    });
    state.draft.concepts.forEach((concept) => tags.appendChild(el('span', { class: 'kb-tag' }, concept)));
    container.appendChild(tags);
    container.appendChild(el('p', { class: 'kb-form-privacy' }, 'Section and theme suggestions come from transparent keyword matching in this prototype. Edit your source text if the interpretation misses your meaning.'));
  }

  function connectionById(id) {
    return state.connections.find((connection) => connection.source.id === id);
  }

  function renderDetail(source, reason) {
    const detail = document.getElementById('kb-map-detail');
    detail.textContent = '';
    if (!source) {
      detail.appendChild(el('div', { class: 'kb-label' }, 'How to explore'));
      detail.appendChild(el('h3', null, 'Select a thread'));
      detail.appendChild(el('p', null, 'Choose a node or connection card to see why it may relate to your idea. Add or remove threads to reshape the web.'));
      return;
    }
    detail.appendChild(el('div', { class: 'kb-label' }, source.kind === 'inside' ? 'Inside Kayyamanu' : 'Beyond Kayyamanu'));
    detail.appendChild(el('h3', null, source.title));
    detail.appendChild(el('span', { class: 'kb-kind' }, source.type));
    detail.appendChild(el('p', { class: 'kb-reason' }, reason || 'Suggested connection'));
    detail.appendChild(el('p', null, source.summary));
    detail.appendChild(el('p', { class: 'kb-source' }, source.sourceLabel));
    if (isSafeHttpUrl(source.url)) {
      const link = el('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open original source ↗');
      detail.appendChild(link);
    }
  }

  function wrapSvgText(textNode, text, maxChars, maxLines) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    words.forEach((word) => {
      const candidate = line ? line + ' ' + word : word;
      if (candidate.length > maxChars && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
    const clipped = lines.slice(0, maxLines);
    if (lines.length > maxLines) clipped[maxLines - 1] = clipped[maxLines - 1].replace(/[.,;:]?$/, '') + '…';
    clipped.forEach((part, index) => {
      textNode.appendChild(svgEl('tspan', { x: textNode.getAttribute('x'), dy: index === 0 ? 0 : 15 }, part));
    });
  }

  function renderWeb() {
    const svg = document.getElementById('kb-web-svg');
    svg.textContent = '';
    svg.setAttribute('viewBox', '0 0 760 500');
    const accepted = state.connections.filter((connection) => state.accepted.has(connection.source.id));
    const center = { x: 380, y: 250 };

    accepted.forEach((connection, index) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * index) / Math.max(accepted.length, 1);
      const x = center.x + Math.cos(angle) * 255;
      const y = center.y + Math.sin(angle) * 174;
      connection.x = x;
      connection.y = y;
      svg.appendChild(svgEl('line', {
        x1: center.x,
        y1: center.y,
        x2: x,
        y2: y,
        class: 'kb-map-thread ' + connection.source.kind
      }));
    });

    const centerNode = svgEl('g', {
      class: 'kb-map-node center',
      tabindex: '0',
      role: 'button',
      'aria-label': 'Your idea: ' + state.draft.title
    });
    centerNode.appendChild(svgEl('circle', { cx: center.x, cy: center.y, r: 66 }));
    const centerText = svgEl('text', { x: center.x, y: center.y - 7 });
    wrapSvgText(centerText, state.draft.title, 15, 3);
    centerNode.appendChild(centerText);
    centerNode.addEventListener('click', () => renderDetail(null));
    svg.appendChild(centerNode);

    accepted.forEach((connection) => {
      const source = connection.source;
      const node = svgEl('g', {
        class: 'kb-map-node ' + source.kind,
        tabindex: '0',
        role: 'button',
        'aria-label': source.title + '. ' + connection.reason
      });
      node.appendChild(svgEl('circle', { cx: connection.x, cy: connection.y, r: 52 }));
      const label = svgEl('text', { x: connection.x, y: connection.y - 5 });
      wrapSvgText(label, source.title, 13, 3);
      node.appendChild(label);
      const activate = () => renderDetail(source, connection.reason);
      node.addEventListener('click', activate);
      node.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
      svg.appendChild(node);
    });

    if (!accepted.length) {
      const note = svgEl('text', { x: 380, y: 470, 'text-anchor': 'middle', fill: '#a3acb6', 'font-size': 13 }, 'Add a suggested thread below to grow your web.');
      svg.appendChild(note);
    }
  }

  function renderConnections() {
    const container = document.getElementById('kb-connection-list');
    const status = document.getElementById('kb-connection-status');
    container.textContent = '';
    const visible = state.connections.filter((connection) => state.filter === 'all' || connection.source.kind === state.filter);
    status.textContent = state.connections.length
      ? visible.length + ' suggested connection' + (visible.length === 1 ? '' : 's') + ' shown · ' + state.accepted.size + ' thread' + (state.accepted.size === 1 ? '' : 's') + ' in your web'
      : 'No strong connection in this small sample index. Try the example or add more specific scientific terms.';

    visible.forEach((connection) => {
      const source = connection.source;
      const added = state.accepted.has(source.id);
      const card = el('article', { class: 'kb-connection-card ' + source.kind + (added ? ' added' : '') });
      const meta = el('div', { class: 'kb-connection-meta' });
      meta.appendChild(el('span', { class: 'kb-kind' }, source.kind === 'inside' ? 'On site' : 'Off site'));
      meta.appendChild(el('span', { class: 'kb-kind' }, source.type));
      card.appendChild(meta);
      card.appendChild(el('h4', null, source.title));
      card.appendChild(el('p', { class: 'kb-reason' }, connection.reason + '. Review the source before treating the relationship as meaningful.'));
      card.appendChild(el('p', null, source.summary));
      card.appendChild(el('p', { class: 'kb-source' }, source.sourceLabel));
      const actions = el('div', { class: 'btn-row' });
      const toggle = el('button', { type: 'button', class: added ? 'btn secondary' : 'btn' }, added ? 'Remove thread' : 'Add thread');
      toggle.addEventListener('click', () => {
        if (window.KayyamanuMetrics) window.KayyamanuMetrics.track(added ? 'connection_thread_removed' : 'connection_thread_added', { source_kind: source.kind, source_type: source.type });
        if (added) state.accepted.delete(source.id);
        else state.accepted.add(source.id);
        renderConnections();
        renderWeb();
        renderPyramid();
      });
      const explain = el('button', { type: 'button', class: 'btn secondary' }, 'Explain');
      explain.addEventListener('click', () => {
        state.view = 'web';
        syncTabs();
        renderDetail(source, connection.reason);
        document.getElementById('kb-map-detail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      actions.appendChild(toggle);
      actions.appendChild(explain);
      if (isSafeHttpUrl(source.url)) {
        actions.appendChild(el('a', { class: 'btn secondary', href: source.url, target: '_blank', rel: 'noopener noreferrer' }, 'Source ↗'));
      }
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  function pyramidTier(label, content, titleClass) {
    const tier = el('section', { class: 'kb-pyramid-tier' });
    tier.appendChild(el('h3', null, label));
    if (typeof content === 'string') tier.appendChild(el('p', titleClass ? { class: titleClass } : null, content));
    else tier.appendChild(content);
    return tier;
  }

  function renderPyramid() {
    const container = document.getElementById('kb-pyramid');
    container.textContent = '';
    container.appendChild(pyramidTier('Your big question', state.draft.title, 'kb-pyramid-title'));
    container.appendChild(pyramidTier('Core idea', state.draft.core));

    const conceptList = el('ul');
    (state.draft.concepts.length ? state.draft.concepts : ['No clear theme detected yet']).forEach((concept) => conceptList.appendChild(el('li', null, concept)));
    container.appendChild(pyramidTier('Themes to examine', conceptList));

    const accepted = state.connections.filter((connection) => state.accepted.has(connection.source.id));
    const threadList = el('ul');
    if (accepted.length) {
      accepted.forEach((connection) => threadList.appendChild(el('li', null, connection.source.title + ' — ' + connection.source.type)));
    } else {
      threadList.appendChild(el('li', null, 'Add a suggested thread in Web View to build this layer.'));
    }
    container.appendChild(pyramidTier('Connections to test', threadList));
    container.appendChild(pyramidTier('What would revise it', state.draft.revision || 'Add an observation, counterexample, or result that would change your mind.'));
    container.appendChild(pyramidTier('Next step', state.draft.need + '. Review each suggested connection before using it as support.'));
  }

  function syncTabs() {
    document.querySelectorAll('[data-kb-view]').forEach((button) => {
      const selected = button.getAttribute('data-kb-view') === state.view;
      button.setAttribute('aria-selected', String(selected));
      button.setAttribute('tabindex', selected ? '0' : '-1');
    });
    document.getElementById('kb-web-panel').hidden = state.view !== 'web';
    document.getElementById('kb-pyramid-panel').hidden = state.view !== 'pyramid';
  }

  function renderOutput() {
    document.getElementById('kb-results-empty').hidden = true;
    document.getElementById('kb-results-content').hidden = false;
    document.getElementById('kb-example-banner').hidden = !state.example;
    renderBrief();
    renderDetail(null);
    renderConnections();
    renderWeb();
    renderPyramid();
    syncTabs();
  }

  function generate(example) {
    const title = document.getElementById('kb-title').value.trim();
    const idea = document.getElementById('kb-idea').value.trim();
    const error = document.getElementById('kb-form-error');
    error.hidden = true;
    if (title.length < 6 || idea.length < 20) {
      error.textContent = 'Give your idea a title of at least 6 characters and a rough description of at least 20 characters.';
      error.hidden = false;
      return;
    }
    state.example = Boolean(example);
    state.draft = buildDraft();
    state.connections = findConnections(state.draft);
    state.accepted = new Set(state.connections.slice(0, 3).map((connection) => connection.source.id));
    state.filter = 'all';
    state.view = 'web';
    document.querySelectorAll('[data-kb-filter]').forEach((button) => button.setAttribute('aria-pressed', String(button.getAttribute('data-kb-filter') === 'all')));
    renderOutput();
    if (!state.example && window.KayyamanuMetrics) {
      window.KayyamanuMetrics.track('brainstorm_generated', { section: state.draft.section, method: 'local_keyword_v1' });
    }
  }

  function loadSample() {
    document.getElementById('kb-title').value = SAMPLE.title;
    document.getElementById('kb-idea').value = SAMPLE.idea;
    document.getElementById('kb-section').value = SAMPLE.section;
    document.getElementById('kb-need').value = SAMPLE.need;
    document.getElementById('kb-revision').value = SAMPLE.revision;
    generate(true);
  }

  function clearStudio() {
    document.getElementById('kb-brainstorm-form').reset();
    document.getElementById('kb-form-error').hidden = true;
    document.getElementById('kb-results-empty').hidden = false;
    document.getElementById('kb-results-content').hidden = true;
    document.getElementById('kb-example-banner').hidden = true;
    state.draft = null;
    state.connections = [];
    state.accepted = new Set();
  }

  function exportData() {
    return {
      prototype: 'Kayyamanu local brainstorm preview',
      transmitted_over_network: false,
      published: false,
      generated_at: new Date().toISOString(),
      draft: state.draft,
      connections: state.connections.map((connection) => ({
        id: connection.source.id,
        title: connection.source.title,
        kind: connection.source.kind,
        type: connection.source.type,
        reason: connection.reason,
        url: connection.source.url,
        added_to_web: state.accepted.has(connection.source.id)
      }))
    };
  }

  function downloadMap() {
    if (!state.draft) return;
    const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kayyamanu-brainstorm.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    document.getElementById('kb-export-status').textContent = 'Downloaded a local JSON map. Nothing was published.';
    if (window.KayyamanuMetrics) window.KayyamanuMetrics.track('brainstorm_exported', { method: 'json' });
  }

  async function copyBrief() {
    if (!state.draft) return;
    const sections = state.draft.sectionIds.map((id) => (sectionById(id) || {}).name).filter(Boolean).join(', ');
    const accepted = state.connections.filter((connection) => state.accepted.has(connection.source.id));
    const lines = [
      '# ' + state.draft.title,
      '',
      state.draft.summary,
      '',
      'Science sections: ' + sections,
      'Themes: ' + (state.draft.concepts.join(', ') || 'None detected'),
      'Next step: ' + state.draft.need,
      'Revision condition: ' + (state.draft.revision || 'Not specified'),
      '',
      '## Threads to review',
      ...(accepted.length ? accepted.map((connection) => '- ' + connection.source.title + ' — ' + connection.source.url) : ['- No threads added']),
      '',
      'Created in Kayyamanu’s local prototype. Suggested connections are leads to review, not validation.'
    ];
    const status = document.getElementById('kb-export-status');
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      status.textContent = 'Copied a plain-text brainstorm brief.';
      if (window.KayyamanuMetrics) window.KayyamanuMetrics.track('brainstorm_brief_copied', { method: 'clipboard' });
    } catch (_) {
      status.textContent = 'Clipboard access is unavailable. Use Download JSON instead.';
    }
  }

  function initScienceSections() {
    const select = document.getElementById('kb-section');
    DATA.sections.forEach((section) => select.appendChild(el('option', { value: section.id }, section.name)));
    const grid = document.getElementById('kb-science-grid');
    DATA.sections.forEach((section, index) => {
      const button = el('button', { type: 'button', class: 'kb-science-card', 'data-section-id': section.id });
      button.appendChild(el('span', { class: 'kb-science-index' }, String(index + 1).padStart(2, '0')));
      button.appendChild(el('h3', null, section.name));
      button.appendChild(el('p', null, section.description));
      button.appendChild(el('span', { class: 'kb-card-action' }, 'Brainstorm here →'));
      button.addEventListener('click', () => {
        select.value = section.id;
        if (window.KayyamanuMetrics) window.KayyamanuMetrics.track('science_section_selected', { section: section.id });
        document.getElementById('brainstorm').scrollIntoView({ behavior: 'smooth', block: 'start' });
        document.getElementById('kb-title').focus({ preventScroll: true });
      });
      grid.appendChild(button);
    });

    const all = el('button', { type: 'button', class: 'kb-science-card kb-all-sciences', 'data-section-id': 'all-sciences' });
    const copy = el('div');
    copy.appendChild(el('span', { class: 'kb-science-index' }, 'ONE IDEA · MULTIPLE DOORWAYS'));
    copy.appendChild(el('h3', null, 'All Sciences · Where fields overlap'));
    copy.appendChild(el('p', null, 'Cross-disciplinary questions, community-wide brainstorms, unexpected connections, and ideas that do not fit neatly into one section. One idea keeps one shared conversation wherever it appears.'));
    copy.appendChild(el('span', { class: 'kb-card-action' }, 'Start across fields →'));
    all.appendChild(copy);
    const tags = el('div', { class: 'kb-overlap-tags', 'aria-hidden': 'true' });
    ['Life + AI', 'Matter + Mind', 'Math + Cosmos', 'Earth + Engineering'].forEach((label) => tags.appendChild(el('span', null, label)));
    all.appendChild(tags);
    all.addEventListener('click', () => {
      select.value = 'all-sciences';
      if (window.KayyamanuMetrics) window.KayyamanuMetrics.track('science_section_selected', { section: 'all-sciences' });
      document.getElementById('brainstorm').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('kb-title').focus({ preventScroll: true });
    });
    grid.appendChild(all);
  }

  function initControls() {
    document.getElementById('kb-brainstorm-form').addEventListener('submit', (event) => {
      event.preventDefault();
      generate(false);
    });
    document.getElementById('kb-load-example').addEventListener('click', loadSample);
    document.getElementById('kb-clear-studio').addEventListener('click', clearStudio);
    document.getElementById('kb-download').addEventListener('click', downloadMap);
    document.getElementById('kb-copy').addEventListener('click', copyBrief);

    document.querySelectorAll('[data-kb-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        state.filter = button.getAttribute('data-kb-filter');
        if (window.KayyamanuMetrics) window.KayyamanuMetrics.track('connection_filter_selected', { filter: state.filter });
        document.querySelectorAll('[data-kb-filter]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        renderConnections();
      });
    });

    const tabs = Array.from(document.querySelectorAll('[data-kb-view]'));
    tabs.forEach((button, index) => {
      button.addEventListener('click', () => {
        state.view = button.getAttribute('data-kb-view');
        if (window.KayyamanuMetrics) window.KayyamanuMetrics.track('brainstorm_view_changed', { view: state.view });
        syncTabs();
      });
      button.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(index + direction + tabs.length) % tabs.length];
        next.click();
        next.focus();
      });
    });
  }

  function init() {
    if (!document.getElementById('kb-brainstorm-form')) return;
    initScienceSections();
    initControls();
    loadSample();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
