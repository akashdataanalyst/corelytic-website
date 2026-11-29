// =========================================================
// Corelytic Technologies — site script
// =========================================================

// Festival effects (assets/festive.js) + visitor analytics (assets/analytics.js)
(function () {
  ['assets/festive.js', 'assets/analytics.js', 'assets/lead-magnet.js'].forEach(file => {
    const s = document.createElement('script');
    s.src = new URL(file, document.currentScript.src).href;
    s.defer = true;
    document.head.appendChild(s);
  });
})();

// 1. Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  // On mobile, tapping a dropdown parent toggles its submenu instead of navigating
  document.querySelectorAll('.has-dropdown > a').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 980) {
        e.preventDefault();
        link.parentElement.classList.toggle('open');
      }
    });
  });

  // Close mobile nav after clicking a real link
  mainNav.querySelectorAll('.mega a, .mini-list a, .main-nav > ul > li:not(.has-dropdown) > a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// 2. Layered scroll: pinned hero gently fades / sinks as content slides over it
const pinned = document.querySelector('.hero .hero-inner, .page-hero .container');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (pinned && !reduceMotion) {
  let ticking = false;
  const update = () => {
    const h = pinned.parentElement.offsetHeight || 1;
    const p = Math.min(Math.max(window.scrollY / h, 0), 1);
    pinned.style.transform = `translateY(${p * -40}px) scale(${1 - p * 0.05})`;
    pinned.style.opacity = String(1 - p * 0.6);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
}

// 3. Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// 4. Contact form -> Google Apps Script -> Google Sheet
//    Deploy /google-apps-script/Code.gs as a Web App (see README.md) and paste the URL below.
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz05EYySBHhffLOV7Ehs19Hz8R-ymxAXdHS1yJusLsjlC_Xu_I0GItKswh4_BnI0UU/exec';
const CONTACT_EMAIL = 'gridcellsolutions@gmail.com';

const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  // Hidden "website" field (honeypot): people never see it, spam bots fill it in.
  const hpField = document.createElement('input');
  hpField.type = 'text'; hpField.name = 'website'; hpField.tabIndex = -1; hpField.autocomplete = 'off';
  hpField.setAttribute('aria-hidden', 'true');
  hpField.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
  form.appendChild(hpField);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('PASTE_YOUR')) {
      statusEl.textContent = 'Form is not connected yet — add your Google Apps Script URL in script.js.';
      statusEl.className = 'form-status error';
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    payload.submittedAt = new Date().toISOString();
    payload.page = location.pathname;
    payload.visitorId = window.CorelyticAnalytics ? window.CorelyticAnalytics.visitorId() : '';

    // Bot filled the hidden field: pretend it worked, send nothing.
    if (payload.website) {
      statusEl.textContent = 'Thanks! We\'ve received your query and will reply within one business day.';
      statusEl.className = 'form-status success';
      form.reset();
      return;
    }
    delete payload.website;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    try {
      // text/plain keeps this a "simple" request (no CORS preflight). Apps Script sends
      // CORS headers on its reply, so we can check the row was really saved.
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.result !== 'success') throw new Error(out.message || 'Save failed');
      statusEl.textContent = 'Thanks! We\'ve received your query and will reply within one business day.';
      statusEl.className = 'form-status success';
      form.reset();
      if (window.CorelyticFestive) window.CorelyticFestive.celebrate();
      if (window.CorelyticAnalytics) window.CorelyticAnalytics.track('form_submit', { label: payload.service || 'contact', page: payload.page });
    } catch (err) {
      statusEl.textContent = 'Something went wrong. Please email us directly at ' + CONTACT_EMAIL + '.';
      statusEl.className = 'form-status error';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Query';
    }
  });
}
