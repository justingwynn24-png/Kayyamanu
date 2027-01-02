(function () {
  'use strict';

  const config = window.KAYYAMANU_METRICS || { measurementId: '', conversions: {} };
  const STORAGE_KEY = 'kayyamanu.metrics.consent.v1';
  const loadedTags = new Set();
  const SAFE_KEYS = new Set(['section', 'source_kind', 'source_type', 'view', 'filter', 'method', 'location', 'example', 'result_count', 'match_type', 'contribution_type', 'evidence_tier', 'send_to', 'value', 'currency']);
  let consent = { analytics: false, marketing: false };
  let banner = null;
  let undoBanner = null;
  let previousChoice = null;
  let undoTimer = null;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  });
  gtag('set', 'ads_data_redaction', true);

  function configuredConversions() {
    return Object.entries(config.conversions || {}).filter((entry) => /^AW-[A-Z0-9]+\/.+$/i.test(entry[1] || ''));
  }

  function analyticsConfigured() {
    return /^G-[A-Z0-9]+$/i.test(config.measurementId || '');
  }

  function anyConfigured() {
    return analyticsConfigured() || configuredConversions().length > 0;
  }

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved.analytics === 'boolean' && typeof saved.marketing === 'boolean') {
        consent = { analytics: saved.analytics, marketing: saved.marketing };
        return true;
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  function saveConsent() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    } catch (_) {
      return;
    }
  }

  function applyConsent() {
    gtag('consent', 'update', {
      analytics_storage: consent.analytics ? 'granted' : 'denied',
      ad_storage: consent.marketing ? 'granted' : 'denied',
      ad_user_data: consent.marketing ? 'granted' : 'denied',
      ad_personalization: 'denied'
    });
  }

  function loadTag(id) {
    if (loadedTags.has(id)) return;
    loadedTags.add(id);
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    script.dataset.kayyamanuGoogleTag = id;
    document.head.appendChild(script);
  }

  function activateConsentedServices() {
    if (consent.analytics && analyticsConfigured()) {
      loadTag(config.measurementId);
      gtag('js', new Date());
      gtag('config', config.measurementId, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
      });
    }
    const conversions = configuredConversions();
    if (consent.marketing && conversions.length) {
      const adsId = conversions[0][1].split('/')[0];
      loadTag(adsId);
      gtag('js', new Date());
      gtag('config', adsId, { allow_ad_personalization_signals: false });
    }
  }

  function track(name, parameters) {
    const safe = {};
    Object.entries(parameters || {}).forEach((entry) => {
      const key = entry[0];
      const value = entry[1];
      if (!SAFE_KEYS.has(key)) return;
      if (typeof value === 'string') safe[key] = value.slice(0, 100);
      else if (typeof value === 'boolean') safe[key] = value;
      else if (typeof value === 'number' && Number.isFinite(value)) safe[key] = value;
    });
    gtag('event', String(name).replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40), safe);

    const conversion = (config.conversions || {})[name];
    if (consent.marketing && /^AW-[A-Z0-9]+\/.+$/i.test(conversion || '')) {
      gtag('event', String(name).replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40), Object.assign({}, safe, { send_to: conversion }));
    }
  }

  function make(tag, attrs, text) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach((entry) => node.setAttribute(entry[0], String(entry[1])));
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function hideUndo() {
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = null;
    if (undoBanner) undoBanner.hidden = true;
  }

  function showUndo(choice) {
    previousChoice = choice;
    if (!undoBanner) return;
    undoBanner.hidden = false;
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = setTimeout(hideUndo, 15000);
  }

  function buildUndoBanner() {
    undoBanner = make('aside', { class: 'metrics-undo', role: 'status', 'aria-live': 'polite', hidden: '' });
    undoBanner.appendChild(make('span', null, 'Measurement is off. Was that a mistake?'));
    const undo = make('button', { type: 'button', class: 'btn', 'data-metrics-undo': '' }, 'Undo rejection');
    undo.addEventListener('click', () => {
      consent = previousChoice ? Object.assign({}, previousChoice) : { analytics: false, marketing: false };
      saveConsent();
      hideUndo();
      applyConsent();
      activateConsentedServices();
      hideUndo();
      if (!consent.analytics && !consent.marketing) openSettings();
    });
    const dismiss = make('button', { type: 'button', class: 'btn secondary' }, 'Dismiss');
    dismiss.addEventListener('click', hideUndo);
    undoBanner.appendChild(undo);
    undoBanner.appendChild(dismiss);
    document.body.appendChild(undoBanner);
  }

  function openSettings() {
    hideUndo();
    if (!banner) return;
    banner.hidden = false;
    const first = banner.querySelector('input');
    if (first) first.focus();
  }

  function closeSettings() {
    if (banner) banner.hidden = true;
  }

  function buildBanner() {
    banner = make('aside', { class: 'metrics-consent', role: 'region', 'aria-label': 'Measurement privacy choices', hidden: '' });
    const body = make('div', { class: 'metrics-consent-body' });
    body.appendChild(make('strong', null, 'Your thinking stays yours.'));
    body.appendChild(make('p', null, 'Optional measurement is off unless you allow it. Events never include idea text, search queries, display names, or contribution contents.'));
    const choices = make('div', { class: 'metrics-consent-choices' });

    if (analyticsConfigured()) {
      const label = make('label');
      const input = make('input', { type: 'checkbox', 'data-consent-analytics': '' });
      input.checked = consent.analytics;
      label.appendChild(input);
      label.appendChild(document.createTextNode(' Allow privacy-limited GA4 analytics'));
      choices.appendChild(label);
    }
    if (configuredConversions().length) {
      const label = make('label');
      const input = make('input', { type: 'checkbox', 'data-consent-marketing': '' });
      input.checked = consent.marketing;
      label.appendChild(input);
      label.appendChild(document.createTextNode(' Allow Google Ads conversion measurement (personalized ads remain off)'));
      choices.appendChild(label);
    }
    body.appendChild(choices);
    body.appendChild(make('p', { class: 'metrics-consent-links' }, 'Your choice is stored only in this browser. You can change it any time from Privacy.'));

    const actions = make('div', { class: 'metrics-consent-actions' });
    const save = make('button', { type: 'button', class: 'btn' }, 'Save choices');
    save.addEventListener('click', () => {
      const analyticsInput = banner.querySelector('[data-consent-analytics]');
      const marketingInput = banner.querySelector('[data-consent-marketing]');
      consent = {
        analytics: analyticsInput ? analyticsInput.checked : false,
        marketing: marketingInput ? marketingInput.checked : false
      };
      saveConsent();
      hideUndo();
      applyConsent();
      activateConsentedServices();
      closeSettings();
    });
    const reject = make('button', { type: 'button', class: 'btn secondary' }, 'Reject all');
    reject.addEventListener('click', () => {
      const previous = Object.assign({}, consent);
      consent = { analytics: false, marketing: false };
      saveConsent();
      hideUndo();
      applyConsent();
      showUndo(previous);
      closeSettings();
    });
    const privacy = make('a', { class: 'btn secondary', href: 'privacy.html' }, 'Privacy details');
    actions.appendChild(save);
    actions.appendChild(reject);
    actions.appendChild(privacy);
    banner.appendChild(body);
    banner.appendChild(actions);
    document.body.appendChild(banner);
  }

  function init() {
    if (!anyConfigured()) return;
    buildBanner();
    buildUndoBanner();
    const hadSavedChoice = readConsent();
    applyConsent();
    activateConsentedServices();
    if (!hadSavedChoice) banner.hidden = false;
    document.querySelectorAll('[data-metrics-settings]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.preventDefault();
        openSettings();
      });
    });
    document.querySelectorAll('a[href*="community.html#brainstorm"], a[href="#brainstorm"]').forEach((link) => {
      link.addEventListener('click', () => track('brainstorm_cta_clicked', { location: window.location.pathname }));
    });
  }

  window.KayyamanuMetrics = {
    track: track,
    openSettings: openSettings,
    getConsent: function () { return Object.assign({}, consent); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
