// Festival effects (assets/festive.js) + visitor analytics (assets/analytics.js)
(function () {
  ['assets/festive.js', 'assets/analytics.js', 'assets/lead-magnet.js'].forEach(file => {
    const s = document.createElement('script');
    s.src = new URL(file, document.currentScript.src).href;
    s.defer = true;
    document.head.appendChild(s);
  });
})();

// =========================================================
// 1. Mobile nav toggle
// =========================================================
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

navToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);
});

// On mobile, tapping a "has-dropdown" link toggles its submenu instead of navigating
document.querySelectorAll('.has-dropdown > a').forEach(link => {
  link.addEventListener('click', (e) => {
    if (window.innerWidth <= 980) {
      e.preventDefault();
      link.parentElement.classList.toggle('open');
    }
  });
});

// Close mobile nav after clicking a real link
document.querySelectorAll('.main-nav a:not(.has-dropdown > a)').forEach(link => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// =========================================================
// 2. Hero AI stage — neural network canvas, eye tracking, live terminal
// =========================================================
(function () {
  const stage = document.getElementById('aiStage');
  if (!stage) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- neural network ---
  const canvas = document.getElementById('neuralNet');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, nodes = [], pulses = [];
  const COLORS = ['#7FE7FF', '#8FB3FF', '#FF9933', '#22C55E'];
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round((W * H) / 6500);
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.8 + .8
    }));
  }
  function spawnPulse() {
    const a = nodes[Math.floor(Math.random() * nodes.length)];
    let best = null, bd = 1e9;
    nodes.forEach(n => { const d = Math.hypot(n.x - a.x, n.y - a.y); if (n !== a && d < 120 && d < bd && Math.random() > .3) { bd = d; best = n; } });
    if (best) pulses.push({ a, b: best, t: 0, c: COLORS[Math.floor(Math.random() * COLORS.length)] });
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      for (let k = i + 1; k < nodes.length; k++) {
        const m = nodes[k], d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < 120) {
          ctx.strokeStyle = `rgba(143,179,255,${(1 - d / 120) * .22})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(191,233,255,.8)';
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    pulses = pulses.filter(p => p.t <= 1);
    pulses.forEach(p => {
      p.t += .02;
      const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t;
      ctx.shadowColor = p.c; ctx.shadowBlur = 12; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    });
    if (Math.random() < .18) spawnPulse();
    if (!reduce) requestAnimationFrame(draw);
  }
  resize(); draw();
  window.addEventListener('resize', resize);

  // --- eyes follow the cursor ---
  const eyes = document.getElementById('botEyes');
  window.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
    const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    eyes.setAttribute('transform', `translate(${Math.max(-1, Math.min(1, dx)) * 9} ${Math.max(-1, Math.min(1, dy)) * 5})`);
  }, { passive: true });

  // --- typing terminal ---
  const term = document.getElementById('aiTerm');
  const lines = [
    'Syncing ERPNext stock ledger…  ✓',
    'Generating GST e-invoices…  ✓',
    'Deploying app on AWS Mumbai…  ✓',
    'Auto-assigning 24 Zoho leads…  ✓',
    'Refreshing Power BI dashboard…  ✓',
    'Reconciling GST invoices…  ✓'
  ];
  let li = 0, ci = 0;
  (function type() {
    const line = lines[li];
    term.textContent = line.slice(0, ci);
    if (ci < line.length) { ci++; setTimeout(type, 38); }
    else { setTimeout(() => { ci = 0; li = (li + 1) % lines.length; type(); }, 1600); }
  })();
})();

// =========================================================
// 2b. Parallax backdrop — background layers scroll slower than the page
// =========================================================
(function () {
  const far = document.getElementById('pxFar'), near = document.getElementById('pxNear');
  if (!far || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  function update() {
    const y = window.scrollY;
    far.style.transform = `translate3d(0, ${-y * 0.15}px, 0)`;
    near.style.transform = `translate3d(0, ${-y * 0.35}px, 0)`;
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update();
})();

// =========================================================
// 3. Footer year
// =========================================================
document.getElementById('year').textContent = new Date().getFullYear();

// =========================================================
// 4. Contact form -> Google Apps Script -> Google Sheet
// =========================================================
// STEP 1: Deploy the Apps Script in /google-apps-script/Code.gs as a Web App
//         (see README.md for exact steps).
// STEP 2: Paste the deployment URL below.
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz05EYySBHhffLOV7Ehs19Hz8R-ymxAXdHS1yJusLsjlC_Xu_I0GItKswh4_BnI0UU/exec';

const form = document.getElementById('contactForm');
const statusEl = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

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

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());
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
    statusEl.textContent = 'Something went wrong. Please email us directly at gridcellsolutions@gmail.com.';
    statusEl.className = 'form-status error';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Query';
  }
});
