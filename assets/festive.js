// =========================================================
// Corelytic — festival effects + form-success celebration
// ---------------------------------------------------------
// • On festival days the site shows a greeting and its own effect:
//     Christmas (24–25 Dec) ...... string of twinkling lights + falling ❄ flakes
//     New Year (31 Dec – 1 Jan) .. multicolour fireworks + gold confetti rain
//     Republic Day (26 Jan) ...... tricolour confetti
//     Holi (Holika Dahan + Holi) . gulal powder thrown across the page
//     Independence Day (15 Aug) .. tricolour confetti
//     Diwali (2 days before → 1 after Lakshmi Puja) ... row of diyas + crackers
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
  const HOLI = { 2027: '03-22', 2028: '03-11', 2029: '03-01', 2030: '03-20',
                 2031: '03-10', 2032: '03-27', 2033: '03-16', 2034: '03-05' };

  const nextYear = () => { const d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); };
  const FESTIVALS = {
    christmas:    { effect: 'christmas', text: () => '🎄 Merry Christmas from Corelytic!' },
    newyear:      { effect: 'newyear',   text: () => '🎉 Happy New Year ' + nextYear() + ' from Corelytic!' },
    republic:     { effect: 'tricolour', text: () => '🎊 Happy Republic Day from Corelytic!' },
    holi:         { effect: 'holi',      text: () => '🎨 Happy Holi from Corelytic!' },
    independence: { effect: 'tricolour', text: () => '🎊 Happy Independence Day from Corelytic!' },
    diwali:       { effect: 'diwali',    text: () => '🪔 Happy Diwali from Corelytic!' }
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

  // ---------- canvas + engine ----------
  // parts:  short-lived particles (update/draw, removed when dead)
  // decor:  longer-lived drawings (lights, diyas) drawn every frame until their end time
  // spawners: functions called every frame until their own end time
  let canvas, ctx, W = 0, H = 0, dpr = 1, running = false;
  let parts = [], decor = [], spawners = [];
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

  function loop(now) {
    ctx.clearRect(0, 0, W, H);
    spawners = spawners.filter(s => now < s.until);
    spawners.forEach(s => s.fn(now));
    decor = decor.filter(d => now < d.until);
    decor.forEach(d => {
      const fadeIn = Math.min((now - d.from) / 600, 1), fadeOut = Math.min((d.until - now) / 1000, 1);
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut)); d.draw(now); ctx.restore();
    });
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.update(p);
      if (p.dead) { parts.splice(i, 1); continue; }
      ctx.save(); p.draw(p); ctx.restore();
    }
    if (parts.length || decor.length || spawners.length) requestAnimationFrame(loop);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }
  function kick() { ensureCanvas(); if (!running) { running = true; requestAnimationFrame(loop); } }
  function spawn(fn, ms) { ensureCanvas(); spawners.push({ fn, until: performance.now() + ms }); kick(); }
  function addDecor(draw, ms) { ensureCanvas(); const now = performance.now(); decor.push({ draw, from: now, until: now + ms }); kick(); }

  // ---------- fireworks (Diwali, New Year, form success) ----------
  const CRACKER = ['#FFB703', '#FF6B00', '#EF476F', '#06D6A0', '#1D5FD6', '#F72585', '#8B5CF6'];
  function spark(x, y, color, speed) {
    const a = rand(0, Math.PI * 2), v = rand(speed * 0.35, speed);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, decay: rand(0.012, 0.022), color, r: rand(1.8, 3.2),
      update(p) { p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.045; p.x += p.vx; p.y += p.vy; p.life -= p.decay; if (p.life <= 0) p.dead = true; },
      draw(p) { ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); } });
  }
  function burst(x, y, palette) {
    const n = small() ? 60 : 95, c1 = pick(palette), c2 = pick(palette);
    for (let i = 0; i < n; i++) spark(x, y, i % 3 ? c1 : c2, rand(4, 7));
  }
  function rocket(palette, maxY) {
    const x = rand(W * 0.15, W * 0.85), targetY = rand(H * 0.12, H * (maxY || 0.45));
    parts.push({ x, y: H + 10, vy: -rand(9, 12.5), color: pick(palette),
      update(p) { p.y += p.vy; p.vy += 0.12; if (p.y <= targetY || p.vy >= -1.5) { p.dead = true; burst(p.x, p.y, palette); } },
      draw(p) { ctx.fillStyle = p.color; ctx.globalAlpha = 0.9; ctx.fillRect(p.x - 1.2, p.y, 2.4, 10); } });
  }
  function fireworks(ms, palette, maxY) {
    let next = 0;
    spawn(now => { if (now >= next) { rocket(palette, maxY); next = now + rand(260, 650); } }, ms);
  }

  // ---------- confetti ----------
  function confettiPiece(x, y, vx, vy, color, shine) {
    parts.push({ x, y, vx, vy, color, shine, w: rand(6, 11), h: rand(3, 6), rot: rand(0, 6.28), vr: rand(-0.25, 0.25),
      update(p) { p.vx *= 0.99; p.vy = p.vy * 0.99 + 0.12; if (p.vy > 3.2) p.vy = 3.2;
        p.x += p.vx + Math.sin(p.rot) * 0.6; p.y += p.vy; p.rot += p.vr; if (p.y > H + 20) p.dead = true; },
      draw(p) { ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
        if (p.shine) { ctx.shadowColor = '#FFE08A'; ctx.shadowBlur = 6; }
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2))); } });
  }
  function cannons(palette, count) {
    for (let i = 0; i < count; i++) {
      const left = i % 2 === 0, a = left ? rand(-1.35, -0.75) : rand(-2.4, -1.8), v = rand(11, 19);
      confettiPiece(left ? 0 : W, H * 0.85, Math.cos(a) * v, Math.sin(a) * v, pick(palette));
    }
  }
  function rainConfetti(ms, palette, shine) {
    spawn(() => { for (let i = 0; i < (small() ? 1 : 2); i++) confettiPiece(rand(0, W), -10, rand(-1, 1), rand(1, 3), pick(palette), shine); }, ms);
  }

  // ---------- Christmas: twinkling light string + ❄ snowflakes ----------
  const BULBS = ['#E11D48', '#16A34A', '#F59E0B', '#2563EB', '#DB2777'];
  function lightString(ms) {
    addDecor(now => {
      const span = small() ? 140 : 220, sag = small() ? 16 : 22, top = 2;
      ctx.lineWidth = 2; ctx.strokeStyle = '#1F3B2D';
      let idx = 0;
      for (let x0 = -20; x0 < W + span; x0 += span) {
        const x1 = x0 + span;
        ctx.beginPath(); ctx.moveTo(x0, top); ctx.quadraticCurveTo((x0 + x1) / 2, top + sag * 2, x1, top); ctx.stroke();
        for (let t = 0.1; t < 1; t += 0.2) {
          const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
          const by = (1 - t) * (1 - t) * top + 2 * (1 - t) * t * (top + sag * 2) + t * t * top;
          const color = BULBS[idx % BULBS.length];
          const on = 0.55 + 0.45 * Math.sin(now / 260 + idx * 1.7);
          ctx.fillStyle = '#3F4B3B'; ctx.fillRect(bx - 2.5, by, 5, 4);
          ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * on; ctx.shadowColor = color; ctx.shadowBlur = 16 * on; ctx.fillStyle = color;
          ctx.beginPath(); ctx.ellipse(bx, by + 10, 5, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          idx++;
        }
      }
    }, ms);
  }
  function drawFlake(x, y, r, rot) {
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = '#5B8DEF'; ctx.lineWidth = Math.max(1.2, r / 6); ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.28, -r * 0.8);
      ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.28, -r * 0.8);
      ctx.stroke();
    }
  }
  function snowflakes(ms) {
    const max = small() ? 40 : 75;
    spawn(() => {
      if (parts.length < max && Math.random() < 0.3) {
        parts.push({ x: rand(0, W), y: -16, r: rand(5, 13), vy: rand(0.6, 1.4), drift: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-0.02, 0.02), a: rand(0.55, 0.95),
          update(p) { p.drift += 0.012; p.x += Math.sin(p.drift) * 0.6; p.y += p.vy; p.rot += p.vr; if (p.y > H + 20) p.dead = true; },
          draw(p) { ctx.globalAlpha = p.a; drawFlake(p.x, p.y, p.r, p.rot); } });
      }
    }, ms);
  }

  // ---------- Diwali: row of glowing diyas ----------
  function diyas(ms) {
    const gap = small() ? 70 : 95;
    addDecor(now => {
      const n = Math.floor(W / gap), off = (W - (n - 1) * gap) / 2, y = H - 18;
      for (let i = 0; i < n; i++) {
        const x = off + i * gap;
        if (x > W - 90 && y > H - 110) continue; // keep the WhatsApp button clear
        const fl = 1 + 0.12 * Math.sin(now / 90 + i * 2.3) + 0.06 * Math.sin(now / 37 + i);
        const glow = ctx.createRadialGradient(x, y - 22, 0, x, y - 22, 46);
        glow.addColorStop(0, 'rgba(255,190,60,.55)'); glow.addColorStop(1, 'rgba(255,190,60,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 22, 46, 0, Math.PI * 2); ctx.fill();
        // clay bowl
        ctx.fillStyle = '#B45309';
        ctx.beginPath(); ctx.moveTo(x - 22, y - 10); ctx.quadraticCurveTo(x, y + 14, x + 22, y - 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#F59E0B'; ctx.fillRect(x - 22, y - 12, 44, 3);
        ctx.fillStyle = '#7C2D12'; ctx.beginPath(); ctx.arc(x - 10, y - 4, 1.6, 0, 6.28); ctx.arc(x, y - 2, 1.6, 0, 6.28); ctx.arc(x + 10, y - 4, 1.6, 0, 6.28); ctx.fill();
        // flame
        const fh = 18 * fl;
        const fg = ctx.createLinearGradient(x, y - 12 - fh, x, y - 12);
        fg.addColorStop(0, '#FFF7AE'); fg.addColorStop(0.5, '#FFB703'); fg.addColorStop(1, '#FF6B00');
        ctx.fillStyle = fg; ctx.shadowColor = '#FFB703'; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(x, y - 12 - fh);
        ctx.quadraticCurveTo(x + 7, y - 16, x, y - 12); ctx.quadraticCurveTo(x - 7, y - 16, x, y - 12 - fh); ctx.fill();
        ctx.shadowBlur = 0;
      }
    }, ms);
  }

  // ---------- Holi: gulal powder thrown across the page ----------
  const GULAL = ['#FF1F8E', '#FFC300', '#00B4F0', '#16C47F', '#FF6B00', '#9B5DE5', '#E0115F'];
  function gulalThrow() {
    // thrown in from a random edge towards the middle of the page
    const side = Math.floor(rand(0, 4));
    const x = side === 0 ? rand(-20, 20) : side === 1 ? rand(W - 20, W + 20) : rand(0, W);
    const y = side === 2 ? rand(-20, 20) : side === 3 ? rand(H - 20, H + 20) : rand(0, H);
    const ang = Math.atan2(H * rand(0.3, 0.7) - y, W * rand(0.3, 0.7) - x);
    const color = pick(GULAL), n = small() ? 140 : 240;
    for (let i = 0; i < n; i++) {
      const a = ang + rand(-0.55, 0.55), v = rand(2, 16) * Math.pow(Math.random(), 0.6);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(2, 9), life: 1, decay: rand(0.004, 0.009), color,
        update(p) { p.vx *= 0.93; p.vy = p.vy * 0.93 + 0.01; p.x += p.vx; p.y += p.vy; p.r += 0.05; p.life -= p.decay; if (p.life <= 0) p.dead = true; },
        draw(p) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.max(p.life, 0) * 0.35; ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); } });
    }
    // soft powder cloud where it lands
    const cx = x + Math.cos(ang) * rand(120, 260), cy = y + Math.sin(ang) * rand(120, 260);
    parts.push({ x: cx, y: cy, r: 20, max: rand(110, small() ? 170 : 260), life: 1, color,
      update(p) { p.r += (p.max - p.r) * 0.04; p.life -= 0.006; if (p.life <= 0) p.dead = true; },
      draw(p) { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, p.color); g.addColorStop(0.6, p.color + '66'); g.addColorStop(1, p.color + '00');
        ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.max(p.life, 0) * 0.4; ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); } });
  }
  function holi(ms) {
    let next = 0;
    spawn(now => { if (now >= next) { gulalThrow(); next = now + rand(380, 750); } }, ms);
  }

  // ---------- effect per festival ----------
  const TRICOLOUR = ['#FF9933', '#FFFFFF', '#138808', '#000080'];
  const GOLD = ['#F5C542', '#E6B422', '#FFD966', '#C0C0C0', '#FFFFFF'];
  const EFFECTS = {
    christmas: () => { lightString(10 * 60 * 1000); snowflakes(25000); },
    newyear:   () => { fireworks(9000, CRACKER); rainConfetti(9000, GOLD, true); },
    diwali:    () => { diyas(15000); fireworks(10000, ['#FF6B00', '#FFB703', '#E63946', '#F72585', '#D97706', '#7B2CBF'], 0.4); },
    holi:      () => holi(9000),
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
    if (fest === 'diwali') pill.style.bottom = '78px'; // sit above the row of diyas
    const label = document.createElement('button');
    label.type = 'button'; label.textContent = FESTIVALS[fest].text(); label.title = 'Play again';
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
