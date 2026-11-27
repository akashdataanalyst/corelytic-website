// =========================================================
// Corelytic — festival effects + form-success celebration
// ---------------------------------------------------------
// • On festival days the site plays a short effect and shows a greeting:
//     Christmas (24–25 Dec) .......... falling snow
//     New Year (31 Dec – 1 Jan) ...... fireworks
//     Republic Day (26 Jan) .......... tricolour confetti
//     Holi (Holika Dahan + Holi) ..... flying gulal colours
//     Independence Day (15 Aug) ...... tricolour confetti
//     Diwali (2 days before → 1 after Lakshmi Puja) ... crackers
//   Every other day the site looks exactly as normal.
// • After a successful contact-form submit: crackers + confetti.
// • Preview any effect: add ?festival=diwali (or christmas, newyear,
//   holi, republic, independence) to any page URL.
// • Diwali / Holi move every year — add new years to the tables below.
// =========================================================
(function () {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Lakshmi Puja (main Diwali day) and Rangwali Holi, as YYYY: 'MM-DD'
  const DIWALI = { 2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26',
                   2031: '11-14', 2032: '11-02', 2033: '10-22', 2034: '11-10' };
  const HOLI = { 2027: '03-22', 2028: '03-11', 2029: '03-01', 2030: '03-20' };

  const FESTIVALS = {
    christmas:    { effect: 'snow',      text: '🎄 Merry Christmas from Corelytic!' },
    newyear:      { effect: 'fireworks', text: '🎉 Happy New Year from Corelytic!' },
    republic:     { effect: 'tricolour', text: '🇮🇳 Happy Republic Day!' },
    holi:         { effect: 'colours',   text: '🎨 Happy Holi from Corelytic!' },
    independence: { effect: 'tricolour', text: '🇮🇳 Happy Independence Day!' },
    diwali:       { effect: 'crackers',  text: '🪔 Happy Diwali from Corelytic!' }
  };

  const dayNum = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const fromMD = (y, md) => { const [m, d] = md.split('-').map(Number); return dayNum(new Date(y, m - 1, d)); };

  function festivalFor(date) {
    const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate(), today = dayNum(date);
    if (m === 12 && (d === 24 || d === 25)) return 'christmas';
    if ((m === 12 && d === 31) || (m === 1 && d === 1)) return 'newyear';
    if (m === 1 && d === 26) return 'republic';
    if (m === 8 && d === 15) return 'independence';
    if (DIWALI[y]) { const dw = fromMD(y, DIWALI[y]); if (today >= dw - 2 && today <= dw + 1) return 'diwali'; }
    if (HOLI[y]) { const h = fromMD(y, HOLI[y]); if (today >= h - 1 && today <= h) return 'holi'; }
    return null;
  }

  // ---------- canvas + particle engine ----------
  let canvas, ctx, W = 0, H = 0, dpr = 1, parts = [], running = false, until = 0, spawner = null;
  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const small = () => W < 700;

  function loop() {
    ctx.clearRect(0, 0, W, H);
    const now = performance.now();
    if (spawner && now < until) spawner(now);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.update(p);
      if (p.dead) { parts.splice(i, 1); continue; }
      p.draw(p);
    }
    if (parts.length || (spawner && now < until)) requestAnimationFrame(loop);
    else { running = false; spawner = null; ctx.clearRect(0, 0, W, H); }
  }
  function start(spawn, ms) {
    ensureCanvas();
    spawner = spawn; until = performance.now() + ms;
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  // ---------- effects ----------
  const CRACKER = ['#FFB703', '#FF6B00', '#EF476F', '#06D6A0', '#1D5FD6', '#F72585', '#8B5CF6'];
  function spark(x, y, color, speed) {
    const a = rand(0, Math.PI * 2), v = rand(speed * 0.35, speed);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: rand(0.012, 0.022), color, r: rand(1.8, 3.2),
      update(p) { p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.045; p.x += p.vx; p.y += p.vy; p.life -= p.decay; if (p.life <= 0) p.dead = true; },
      draw(p) { ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; } });
  }
  function burst(x, y, palette) {
    const n = small() ? 60 : 95, c1 = pick(palette), c2 = pick(palette);
    for (let i = 0; i < n; i++) spark(x, y, i % 3 ? c1 : c2, rand(4, 7));
  }
  function rocket(palette) {
    const x = rand(W * 0.15, W * 0.85), targetY = rand(H * 0.12, H * 0.45);
    parts.push({ x, y: H + 10, vy: -rand(9, 12.5), color: pick(palette),
      update(p) { p.y += p.vy; p.vy += 0.12; if (p.y <= targetY || p.vy >= -1.5) { p.dead = true; burst(p.x, p.y, palette); } },
      draw(p) { ctx.fillStyle = p.color; ctx.globalAlpha = 0.9; ctx.fillRect(p.x - 1.2, p.y, 2.4, 10); ctx.globalAlpha = 1; } });
  }
  function fireworks(ms, palette) {
    let next = 0;
    start(now => { if (now >= next) { rocket(palette); next = now + rand(260, 650); } }, ms);
  }

  function confettiPiece(x, y, vx, vy, color) {
    parts.push({ x, y, vx, vy, color, w: rand(6, 11), h: rand(3, 6), rot: rand(0, 6.28), vr: rand(-0.25, 0.25), life: 1,
      update(p) { p.vx *= 0.99; p.vy = p.vy * 0.99 + 0.12; p.x += p.vx + Math.sin(p.rot) * 0.6; p.y += p.vy; p.rot += p.vr;
        if (p.y > H + 20) p.dead = true; },
      draw(p) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2))); ctx.restore(); } });
  }
  function cannons(palette, count) {
    for (let i = 0; i < count; i++) {
      const left = i % 2 === 0, a = left ? rand(-1.35, -0.75) : rand(-2.4, -1.8), v = rand(11, 19);
      confettiPiece(left ? 0 : W, H * 0.85, Math.cos(a) * v, Math.sin(a) * v, pick(palette));
    }
  }
  function rainConfetti(ms, palette) {
    start(() => { for (let i = 0; i < (small() ? 1 : 2); i++) confettiPiece(rand(0, W), -10, rand(-1, 1), rand(1, 3), pick(palette)); }, ms);
  }

  function snow(ms) {
    const max = small() ? 70 : 130;
    start(() => {
      if (parts.length < max && Math.random() < 0.5) {
        parts.push({ x: rand(0, W), y: -8, r: rand(2, 5), vy: rand(0.6, 1.5), drift: rand(0, 6.28), a: rand(0.6, 1),
          update(p) { p.drift += 0.012; p.x += Math.sin(p.drift) * 0.5; p.y += p.vy; if (p.y > H + 10) p.dead = true; },
          draw(p) { ctx.globalAlpha = p.a; ctx.fillStyle = '#A9C6F5'; ctx.shadowColor = '#5B8DEF'; ctx.shadowBlur = 4;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; } });
      }
    }, ms);
  }

  const GULAL = ['#FF1F8E', '#FFD000', '#00C2FF', '#22C55E', '#FF7A00', '#8B5CF6'];
  function gulalCloud() {
    const x = rand(0, W), y = rand(H * 0.1, H * 0.9), color = pick(GULAL);
    parts.push({ x, y, r: 10, max: rand(90, small() ? 160 : 240), life: 1, color,
      update(p) { p.r += (p.max - p.r) * 0.05; p.life -= 0.009; if (p.life <= 0) p.dead = true; },
      draw(p) { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, p.color); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = Math.max(p.life, 0) * 0.65; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; } });
    for (let i = 0; i < 40; i++) {
      const a = rand(0, 6.28), v = rand(1, 5);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(2, 4.5), life: 1, color,
        update(p) { p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.03; p.x += p.vx; p.y += p.vy; p.life -= 0.012; if (p.life <= 0) p.dead = true; },
        draw(p) { ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1; } });
    }
  }
  function colours(ms) {
    let next = 0;
    start(now => { if (now >= next) { gulalCloud(); next = now + rand(150, 350); } }, ms);
  }

  const TRICOLOUR = ['#FF9933', '#FFFFFF', '#138808', '#000080'];
  const EFFECTS = {
    snow:      () => snow(20000),
    fireworks: () => fireworks(9000, CRACKER),
    crackers:  () => fireworks(9000, ['#FF6B00', '#FFB703', '#E63946', '#F72585', '#D97706', '#7B2CBF']),
    colours:   () => colours(8000),
    tricolour: () => { cannons(TRICOLOUR, small() ? 90 : 160); rainConfetti(5000, TRICOLOUR); }
  };

  // ---------- greeting pill ----------
  function greet(fest) {
    let hidden = false;
    try { hidden = sessionStorage.getItem('corelytic-greet-' + fest) === '1'; } catch (e) {}
    if (hidden) return;
    const pill = document.createElement('div');
    pill.setAttribute('role', 'status');
    pill.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;' +
      'background:#0A2A5E;color:#fff;font:600 14px/1.2 Inter,system-ui,sans-serif;padding:10px 12px 10px 18px;border-radius:999px;' +
      'box-shadow:0 10px 30px rgba(10,42,94,.35);max-width:calc(100% - 120px);';
    const label = document.createElement('button');
    label.type = 'button'; label.textContent = FESTIVALS[fest].text; label.title = 'Play again';
    label.style.cssText = 'all:unset;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    label.addEventListener('click', () => play(fest));
    const close = document.createElement('button');
    close.type = 'button'; close.textContent = '×'; close.setAttribute('aria-label', 'Close greeting');
    close.style.cssText = 'all:unset;cursor:pointer;width:24px;height:24px;border-radius:50%;text-align:center;line-height:24px;font-size:18px;background:rgba(255,255,255,.15);';
    close.addEventListener('click', () => { pill.remove(); try { sessionStorage.setItem('corelytic-greet-' + fest, '1'); } catch (e) {} });
    pill.append(label, close);
    document.body.appendChild(pill);
  }

  function play(fest) {
    if (reduce || !FESTIVALS[fest]) return;
    EFFECTS[FESTIVALS[fest].effect]();
  }

  // Form success: Diwali-style crackers + confetti from both corners
  function celebrate() {
    if (reduce) return;
    ensureCanvas();
    cannons(CRACKER, small() ? 110 : 200);
    fireworks(3500, CRACKER);
  }

  window.CorelyticFestive = { celebrate, play, festivalFor };

  function init() {
    let fest = null;
    try { fest = new URLSearchParams(location.search).get('festival'); } catch (e) {}
    if (!FESTIVALS[fest]) fest = festivalFor(new Date());
    if (!fest) return; // normal day: nothing changes
    greet(fest);
    setTimeout(() => play(fest), 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
