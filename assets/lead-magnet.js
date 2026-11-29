// =========================================================
// Corelytic Technologies — free checklist download (lead magnet)
// "Continue with Google" (official Google Identity Services button) or email,
// saves the lead to the Leads sheet, then downloads the PDF.
// =========================================================
(function () {
  const GOOGLE_CLIENT_ID = '565283614974-a27ecrqlnpr646jo9thlvojqq6ffm3ec.apps.googleusercontent.com';
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz05EYySBHhffLOV7Ehs19Hz8R-ymxAXdHS1yJusLsjlC_Xu_I0GItKswh4_BnI0UU/exec';
  // One free PDF per page type. Pages not listed here show no download box.
  const PDFS = {
    erp: {
      file: 'erp-crm-guide.b64.txt', name: 'ERP-CRM-Selection-Guide-Corelytic.pdf',
      title: 'How to Choose the Right ERP or CRM', thumb: 'ERP / CRM<br>Guide', call: 'your ERP or CRM plan',
      desc: 'ERPNext, Odoo, Zoho and Salesforce compared side by side — licence model, hosting, GST support and best fit — plus the 6 questions to answer before you choose. 2-page PDF.'
    },
    erpnext: {
      file: 'erpnext-checklist.b64.txt', name: 'ERPNext-Implementation-Checklist-Corelytic.pdf',
      title: 'ERPNext Implementation Checklist', thumb: 'ERPNext<br>Checklist', call: 'your ERPNext plan',
      desc: '6 stages and 32 checkpoints to plan an ERPNext rollout \u2014 scoping, GST setup, data migration, testing and go-live \u2014 plus the common mistakes that delay projects. 2-page PDF.'
    },
    zoho: {
      file: 'zoho-checklist.b64.txt', name: 'Zoho-Implementation-Checklist-Corelytic.pdf',
      title: 'Zoho Implementation Checklist', thumb: 'Zoho<br>Checklist', call: 'your Zoho setup',
      desc: '6 stages and 26 checkpoints to set up Zoho CRM, Zoho Books and Zoho One \u2014 data centre, GST and e-invoicing, CRM\u2013Books sync, data migration and training. 2-page PDF.'
    }
  };
  const path = location.pathname;
  const key = /\/services\/erpnext\.html$/.test(path) ? 'erpnext'
            : /\/services\/zoho\.html$/.test(path) ? 'zoho'
            : /\/corelytic-website\/?$|\/index\.html$|\/industries\//.test(path) ? 'erp'
            : null;
  const contact = document.getElementById('contact');
  if (!key || !contact) return;
  const PDF = PDFS[key];
  const PDF_NAME = PDF.name;
  const PDF_TITLE = PDF.title;

  const base = new URL('.', document.currentScript ? document.currentScript.src : location.href).href; // .../assets/
  const pdfDataUrl = base + PDF.file;
  const privacyUrl = new URL('../privacy.html', base).href;

  // ---------- styles ----------
  const css = document.createElement('style');
  css.textContent = `
  .lm-wrap{padding:70px 0 10px}
  .lm-card{max-width:980px;margin:0 auto;display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:center;
    background:#fff;border:1px solid #E3E9F2;border-radius:20px;padding:30px 34px;box-shadow:0 10px 30px rgba(10,42,94,.07)}
  .lm-doc{width:96px;height:124px;border-radius:10px;background:linear-gradient(160deg,#0A2A5E,#1D5FD6);position:relative;
    box-shadow:0 8px 20px rgba(10,42,94,.25);color:#fff;font:700 11px/1.25 'Space Grotesk',Inter,sans-serif;padding:14px 11px;box-sizing:border-box}
  .lm-doc:after{content:'PDF';position:absolute;right:-8px;bottom:12px;background:#FF9933;color:#0A2A5E;font:700 11px Inter,sans-serif;
    padding:3px 7px;border-radius:6px}
  .lm-doc i{display:block;height:4px;border-radius:2px;background:rgba(255,255,255,.35);margin-top:7px}
  .lm-eyebrow{display:inline-block;font:600 12px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#B45309;
    background:#FFF4E6;border-radius:999px;padding:4px 10px;margin-bottom:8px}
  .lm-card h3{font-family:'Space Grotesk',Inter,sans-serif;color:#0A2A5E;font-size:24px;line-height:1.25;margin:0 0 6px}
  .lm-card p{color:#4B5563;margin:0 0 16px;font-size:15px;line-height:1.55}
  .lm-actions{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}
  .lm-alt{background:none;border:0;color:#1D5FD6;font:500 14px Inter,sans-serif;text-decoration:underline;cursor:pointer;padding:0}
  .lm-email{display:none;gap:8px;margin-top:12px;flex-wrap:wrap}
  .lm-email.open{display:flex}
  .lm-email input{flex:1;min-width:220px;padding:11px 14px;border:1px solid #CBD5E1;border-radius:10px;font:15px Inter,sans-serif}
  .lm-email button{padding:11px 18px;border:0;border-radius:10px;background:#0A2A5E;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer}
  .lm-note{font-size:12.5px !important;color:#6B7280 !important;margin:12px 0 0 !important}
  .lm-msg{font:500 14px Inter,sans-serif;margin-top:10px;color:#047857}
  .lm-msg.err{color:#B91C1C}
  .lm-call{display:none;margin-top:14px;padding:16px 18px;border:1px solid #BFDBFE;background:#EFF6FF;border-radius:14px}
  .lm-call.open{display:block}
  .lm-call b{display:block;color:#0A2A5E;font:600 16px 'Space Grotesk',Inter,sans-serif;margin-bottom:4px}
  .lm-call span{display:block;color:#4B5563;font-size:13.5px;margin-bottom:10px}
  .lm-call form{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .lm-call input{flex:1;min-width:200px;padding:11px 14px;border:1px solid #CBD5E1;border-radius:10px;font:15px Inter,sans-serif;background:#fff}
  .lm-call button[type=submit]{padding:11px 18px;border:0;border-radius:10px;background:#16A34A;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer}
  .lm-call .lm-skip{background:none;border:0;color:#6B7280;font:500 13.5px Inter,sans-serif;text-decoration:underline;cursor:pointer;padding:0 4px}
  @media (max-width:640px){.lm-card{grid-template-columns:1fr;padding:24px 20px;text-align:left}.lm-doc{width:76px;height:98px}}
  `;
  document.head.appendChild(css);

  // ---------- markup ----------
  const sec = document.createElement('section');
  sec.className = 'lm-wrap';
  sec.id = 'free-checklist';
  sec.innerHTML = `
  <div class="container">
    <div class="lm-card">
      <div class="lm-doc" aria-hidden="true">${PDF.thumb}<i></i><i style="width:70%"></i><i style="width:85%"></i><i style="width:60%"></i></div>
      <div>
        <span class="lm-eyebrow">Free download</span>
        <h3>${PDF_TITLE}</h3>
        <p>${PDF.desc}</p>
        <div class="lm-actions">
          <div id="lmGoogleBtn"></div>
          <button type="button" class="lm-alt" id="lmAlt">or get it with your email</button>
        </div>
        <form class="lm-email" id="lmEmailForm" novalidate>
          <input type="email" name="email" placeholder="you@company.com" autocomplete="email" required aria-label="Email address">
          <button type="submit">Download PDF</button>
        </form>
        <div class="lm-msg" id="lmMsg" role="status"></div>
        <div class="lm-call" id="lmCall">
          <b>Want a free 15-minute call to discuss ${PDF.call}?</b>
          <span>Optional. Share your WhatsApp number and our team will call you within one business day.</span>
          <form id="lmCallForm" novalidate>
            <input type="tel" name="phone" placeholder="10-digit WhatsApp number" autocomplete="tel" inputmode="tel" aria-label="WhatsApp number">
            <button type="submit">Yes, call me</button>
            <button type="button" class="lm-skip" id="lmSkip">No thanks</button>
          </form>
        </div>
        <p class="lm-note">We use your name and email to send this PDF and occasional updates about our services. No spam. See our <a href="${privacyUrl}">privacy policy</a>.</p>
      </div>
    </div>
  </div>`;
  contact.parentNode.insertBefore(sec, contact);

  const msg = sec.querySelector('#lmMsg');
  const setMsg = (t, err) => { msg.textContent = t; msg.className = 'lm-msg' + (err ? ' err' : ''); };

  // ---------- save lead + download ----------
  async function downloadPdf() {
    const b64 = (await fetch(pdfDataUrl).then(r => { if (!r.ok) throw new Error('pdf'); return r.text(); })).replace(/\s+/g, '');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url; a.download = PDF_NAME;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  function saveLead(lead) {
    const payload = Object.assign({
      leadType: 'pdf',
      service: 'PDF: ' + PDF_TITLE,
      submittedAt: new Date().toISOString(),
      page: location.pathname,
      visitorId: window.CorelyticAnalytics ? window.CorelyticAnalytics.visitorId() : ''
    }, lead);
    return fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }

  let lastLead = null, lastSave = Promise.resolve();

  async function complete(lead, how) {
    setMsg('Preparing your PDF…');
    lastLead = lead;
    lastSave = saveLead(lead);                        // don't make the visitor wait for the sheet
    if (window.CorelyticAnalytics) window.CorelyticAnalytics.track('pdf_download', { label: how, page: location.pathname });
    try {
      await downloadPdf();
      setMsg('Thanks' + (lead.name ? ', ' + lead.name.split(' ')[0] : '') + '! Your PDF is downloading.');
      sec.querySelector('#lmEmailForm').classList.remove('open');
      sec.querySelector('.lm-actions').style.display = 'none';
      sec.querySelector('#lmCall').classList.add('open');
    } catch (e) {
      setMsg('Download failed — please email gridcellsolutions@gmail.com and we will send it to you.', true);
    }
  }

  // ---------- Continue with Google ----------
  function decodeJwt(token) {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(atob(part).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
    return JSON.parse(json);
  }

  function onGoogle(resp) {
    try {
      const p = decodeJwt(resp.credential);
      complete({ name: p.name || '', email: p.email || '', message: 'Downloaded via Google sign-in', source: 'google' }, 'google');
    } catch (e) { setMsg('Something went wrong. Please try the email option.', true); }
  }

  function showEmail() {
    sec.querySelector('#lmEmailForm').classList.add('open');
    sec.querySelector('#lmAlt').style.display = 'none';
  }

  if (GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.startsWith('PASTE_')) {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true; s.defer = true;
    s.onerror = showEmail;                          // Google blocked or offline: fall back to email
    s.onload = () => {
      if (!window.google || !google.accounts || !google.accounts.id) { showEmail(); return; }
      google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: onGoogle, ux_mode: 'popup', auto_select: false });
      google.accounts.id.renderButton(document.getElementById('lmGoogleBtn'),
        { type: 'standard', theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', logo_alignment: 'left' });
    };
    document.head.appendChild(s);
  } else {
    showEmail();
  }

  // ---------- email option ----------
  sec.querySelector('#lmAlt').addEventListener('click', () => {
    sec.querySelector('#lmEmailForm').classList.toggle('open');
    sec.querySelector('#lmEmailForm input').focus();
  });
  sec.querySelector('#lmEmailForm').addEventListener('submit', e => {
    e.preventDefault();
    const email = e.target.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setMsg('Please enter a valid email address.', true); return; }
    complete({ name: '', email, message: 'Downloaded via email form', source: 'email' }, 'email');
  });

  // ---------- optional call-back request ----------
  const call = sec.querySelector('#lmCall');
  sec.querySelector('#lmSkip').addEventListener('click', () => call.classList.remove('open'));
  sec.querySelector('#lmCallForm').addEventListener('submit', async e => {
    e.preventDefault();
    let d = e.target.phone.value.replace(/\D/g, '');
    if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
    if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    if (!/^[6-9]\d{9}$/.test(d)) { setMsg('Please enter a valid 10-digit mobile number.', true); return; }
    const phone = '+91' + d;
    const btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      await lastSave;                                 // make sure the download row exists first
      const res = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          leadType: 'callback', email: lastLead ? lastLead.email : '', name: lastLead ? lastLead.name : '',
          phone, service: 'PDF: ' + PDF_TITLE, page: location.pathname, submittedAt: new Date().toISOString(),
          visitorId: window.CorelyticAnalytics ? window.CorelyticAnalytics.visitorId() : ''
        })
      });
      const out = await res.json().catch(() => ({}));
      if (out.result !== 'success') throw new Error(out.message || 'failed');
      call.classList.remove('open');
      setMsg('Thank you! We will call you on ' + phone + ' within one business day.');
      if (window.CorelyticAnalytics) window.CorelyticAnalytics.track('callback_request', { label: PDF_TITLE, page: location.pathname });
    } catch (err) {
      setMsg('Could not send your number. Please WhatsApp us at +91 73009 63326.', true);
      btn.disabled = false; btn.textContent = 'Yes, call me';
    }
  });
})();
