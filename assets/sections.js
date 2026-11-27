// =========================================================
// Corelytic — Industry pages: live scene, counters, flow, before/after
// =========================================================
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n, dec) => n.toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec });

  // 1. KPI counters (count up when visible)
  function runCounters(root) {
    root.querySelectorAll('[data-to]').forEach(el => {
      const to = parseFloat(el.dataset.to);
      const dec = parseInt(el.dataset.dec || '0', 10);
      if (reduce) { el.textContent = fmt(to, dec); return; }
      const start = performance.now(), dur = 1800;
      const step = now => {
        const p = Math.min((now - start) / dur, 1);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * e, dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const t = en.target;
      if (t.classList.contains('scene-kpis')) { t.classList.add('in'); runCounters(t); }
      if (t.classList.contains('ba-row')) t.classList.add('in');
      io.unobserve(t);
    });
  }, { threshold: 0.25 }) : null;

  document.querySelectorAll('.scene-kpis, .ba-row').forEach((el, i) => {
    if (el.classList.contains('ba-row')) el.style.transitionDelay = (i % 6) * 0.09 + 's';
    if (io) io.observe(el); else { el.classList.add('in'); runCounters(el); }
  });

  // 2. Live tickers inside scenes (e.g. metres produced, stock left)
  document.querySelectorAll('[data-ticker]').forEach(el => {
    let v = parseFloat(el.dataset.start || '0');
    const stepV = parseFloat(el.dataset.step || '1');
    const min = parseFloat(el.dataset.min ?? '-Infinity');
    const max = parseFloat(el.dataset.max ?? 'Infinity');
    const reset = parseFloat(el.dataset.start || '0');
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const dec = parseInt(el.dataset.dec || '0', 10);
    const render = () => { el.textContent = pre + fmt(v, dec) + suf; };
    render();
    if (reduce) return;
    setInterval(() => {
      v += stepV;
      if (v > max || v < min) v = reset;
      render();
    }, parseInt(el.dataset.every || '900', 10));
  });

  // 3. Rotating ERP notifications over the scene
  document.querySelectorAll('.scene-toast[data-toasts]').forEach(toast => {
    let msgs = [];
    try { msgs = JSON.parse(toast.dataset.toasts); } catch (e) { return; }
    if (!msgs.length) return;
    const txt = toast.querySelector('span');
    let i = 1;
    if (reduce) return;
    setTimeout(() => toast.classList.remove('show'), 3600);
    setInterval(() => {
      txt.textContent = msgs[i % msgs.length];
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 3400);
      i++;
    }, 4200);
  });

  // 4. Interactive "How it works" flow
  document.querySelectorAll('[data-flow-root]').forEach(root => {
    const steps = [...root.querySelectorAll('.flow-step')];
    const panels = [...root.querySelectorAll('.flow-panel')];
    const bar = root.querySelector('.flow-progress');
    const playBtn = root.querySelector('[data-flow-play]');
    if (!steps.length) return;
    root.classList.add('flow-ready');
    let cur = 0, timer = null, playing = !reduce;

    const go = (n) => {
      cur = (n + steps.length) % steps.length;
      steps.forEach((s, i) => {
        s.classList.toggle('is-active', i === cur);
        s.classList.toggle('is-done', i < cur);
        s.setAttribute('aria-selected', i === cur ? 'true' : 'false');
      });
      panels.forEach((p, i) => p.classList.toggle('is-active', i === cur));
      if (bar) bar.style.width = (cur / (steps.length - 1)) * 88 + '%';
    };
    const play = () => { stop(); timer = setInterval(() => go(cur + 1), 4500); playing = true; if (playBtn) playBtn.textContent = '❚❚ Pause'; };
    const stop = () => { if (timer) clearInterval(timer); timer = null; playing = false; if (playBtn) playBtn.textContent = '▶ Play'; };

    steps.forEach((s, i) => s.addEventListener('click', () => { go(i); stop(); }));
    root.querySelector('[data-flow-prev]')?.addEventListener('click', () => { go(cur - 1); stop(); });
    root.querySelector('[data-flow-next]')?.addEventListener('click', () => { go(cur + 1); stop(); });
    playBtn?.addEventListener('click', () => (playing ? stop() : play()));

    go(0);
    // start auto-play only when the section is on screen
    if (!reduce && 'IntersectionObserver' in window) {
      const o = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !timer && playing) play();
        if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
      }), { threshold: 0.3 });
      o.observe(root);
    } else stop();
  });
})();
