// =========================================================
// Corelytic Technologies — visitor analytics
// Microsoft Clarity (session recordings + heatmaps) and Google Analytics 4.
// Nothing is loaded until the visitor clicks "Accept" on the cookie banner.
// =========================================================

// STEP: paste your IDs here.
// Clarity: clarity.microsoft.com → your project → Settings → Project ID
// GA4: analytics.google.com → Admin → Data streams → Measurement ID (G-...)
const CLARITY_PROJECT_ID = 'zl9xf64tgj';   // e.g. 'k8x2abcd12'
const GA4_MEASUREMENT_ID = 'G-9PSQVZQXVY';   // e.g. 'G-ABC123XYZ9'

(function () {
  const CONSENT_KEY = 'corelytic_analytics_consent';     // 'yes' | 'no'
  const hasClarity = CLARITY_PROJECT_ID && !CLARITY_PROJECT_ID.startsWith('PASTE_');
  const hasGA = GA4_MEASUREMENT_ID && !GA4_MEASUREMENT_ID.startsWith('PASTE_');
  if (!hasClarity && !hasGA) return;                     // IDs not set yet: do nothing

  let loaded = false;
  const queue = [];                                      // events fired before consent

  function getConsent() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} }

  // A random id per browser, so Clarity recordings can be matched to rows in the Leads sheet.
  function visitorId() {
    let id = null;
    try { id = localStorage.getItem('corelytic_vid'); } catch (e) {}
    if (!id) {
      id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem('corelytic_vid', id); } catch (e) {}
    }
    return id;
  }

  function loadTrackers() {
    if (loaded) return;
    loaded = true;
    // Never record what people type in the contact form.
    document.querySelectorAll('#contactForm').forEach(f => f.setAttribute('data-clarity-mask', 'true'));
    const vid = visitorId();

    if (hasClarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CLARITY_PROJECT_ID);
      window.clarity('consent');
      window.clarity('identify', vid);
      window.clarity('set', 'visitor_id', vid);
    }

    if (hasGA) {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_MEASUREMENT_ID;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA4_MEASUREMENT_ID, { anonymize_ip: true });
    }

    queue.splice(0).forEach(([n, p]) => track(n, p));
  }

  // Send one event to both tools.
  function track(name, params) {
    params = params || {};
    if (!loaded) { if (getConsent() !== 'no') queue.push([name, params]); return; }
    if (hasGA && window.gtag) window.gtag('event', name, params);
    if (hasClarity && window.clarity) {
      window.clarity('event', name);
      if (params.label) window.clarity('set', name, String(params.label).slice(0, 100));
    }
  }

  window.CorelyticAnalytics = {
    track,
    visitorId: () => (getConsent() === 'yes' ? visitorId() : '')
  };

  // ---------- automatic tracking of what visitors click / tick ----------
  const page = location.pathname;
  const textOf = el => (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 80);

  document.addEventListener('click', e => {
    const a = e.target.closest('a, button');
    if (!a || a.hasAttribute('data-c')) return;          // skip cookie-banner buttons
    const href = a.getAttribute('href') || '';
    const label = textOf(a);
    if (/wa\.me|whatsapp/i.test(href)) track('whatsapp_click', { label, page });
    else if (href.startsWith('tel:')) track('phone_click', { label: href.slice(4), page });
    else if (href.startsWith('mailto:')) track('email_click', { label: href.slice(7), page });
    else if (/linkedin\.com/i.test(href)) track('linkedin_click', { label, page });
    else if (a.matches('.btn, button, [class*="cta"]') && a.type !== 'submit') track('button_click', { label, page });
    else if (/(^|\/)(services|industries)\//.test(href)) track('menu_click', { label, page });
  }, true);

  // Checkboxes, radio buttons and dropdowns (e.g. the "Service" select in the contact form).
  document.addEventListener('change', e => {
    const el = e.target;
    if (!el.matches('input[type="checkbox"], input[type="radio"], select')) return;
    const field = el.name || el.id || 'field';
    let value = el.value;
    if (el.type === 'checkbox') value = (el.checked ? 'ticked: ' : 'unticked: ') + (el.value || field);
    track('field_select', { label: field + ' = ' + value, field, value, page });
  }, true);

  // First time someone starts typing in the contact form.
  document.addEventListener('focusin', function once(e) {
    if (e.target.closest && e.target.closest('#contactForm')) {
      track('form_start', { page });
      document.removeEventListener('focusin', once, true);
    }
  }, true);

  // ---------- cookie banner ----------
  function showBanner() {
    const bar = document.createElement('div');
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookie consent');
    bar.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;' +
      'background:#0A2A5E;color:#fff;padding:14px 16px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);' +
      'font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
    bar.innerHTML =
      '<span style="flex:1;min-width:220px">We use cookies to understand how visitors use this site and improve it. ' +
      'Form fields you type are never recorded. <a href="/corelytic-website/privacy.html" style="color:#FFB366">Privacy policy</a></span>' +
      '<button type="button" data-c="no" style="background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);padding:8px 14px;border-radius:8px;cursor:pointer">Decline</button>' +
      '<button type="button" data-c="yes" style="background:#FF9933;color:#0A2A5E;border:0;padding:8px 16px;border-radius:8px;font-weight:600;cursor:pointer">Accept</button>';
    bar.addEventListener('click', e => {
      const v = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!v) return;
      setConsent(v);
      bar.remove();
      if (v === 'yes') loadTrackers(); else queue.length = 0;
    });
    document.body.appendChild(bar);
  }

  const c = getConsent();
  if (c === 'yes') loadTrackers();
  else if (c !== 'no') {
    if (document.body) showBanner(); else document.addEventListener('DOMContentLoaded', showBanner);
  }
})();
