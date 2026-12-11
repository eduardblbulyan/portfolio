/*
 * Page background: a faint isometric grid with light pulses travelling along
 * the grid lines like packets, briefly lighting the intersections they pass.
 * The grid brightens softly around the cursor and drifts a little on scroll.
 * Static grid only when the visitor prefers reduced motion.
 */
(() => {
  const canvas = document.getElementById("bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const S = 56;                       // lattice step (px)
  let W, H, dpr, off = 0;             // off: vertical drift from scrolling
  let iMin, iMax, jMin, jMax;
  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  // lattice -> screen
  const P = (i, j) => [(i - j) * S, (i + j) * S / 2 + off];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    range();
  }
  function range() {
    // screen -> lattice for the corners (with margin)
    const inv = (x, y) => [(x / S + (2 * (y - off)) / S) / 2, ((2 * (y - off)) / S - x / S) / 2];
    const c = [inv(-S, -2 * S), inv(W + S, -2 * S), inv(-S, H + 2 * S), inv(W + S, H + 2 * S)];
    iMin = Math.floor(Math.min(...c.map((p) => p[0]))); iMax = Math.ceil(Math.max(...c.map((p) => p[0])));
    jMin = Math.floor(Math.min(...c.map((p) => p[1]))); jMax = Math.ceil(Math.max(...c.map((p) => p[1])));
  }

  function gridPath() {
    ctx.beginPath();
    for (let i = iMin; i <= iMax; i++) { const a = P(i, jMin), b = P(i, jMax); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
    for (let j = jMin; j <= jMax; j++) { const a = P(iMin, j), b = P(iMax, j); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
  }

  // ---- pulses
  const pulses = [], nodes = [];
  const visible = (i, j) => { const [x, y] = P(i, j); return x > -S && x < W + S && y > -S && y < H + S; };
  function spawn() {
    for (let tries = 0; tries < 20; tries++) {
      const fam = Math.random() < 0.5 ? "i" : "j";
      const idx = Math.round(fam === "i" ? iMin + Math.random() * (iMax - iMin) : jMin + Math.random() * (jMax - jMin));
      const pos = Math.round(fam === "i" ? jMin + Math.random() * (jMax - jMin) : iMin + Math.random() * (iMax - iMin));
      const at = fam === "i" ? [idx, pos] : [pos, idx];
      if (!visible(at[0], at[1])) continue;
      pulses.push({
        fam, idx, pos, last: pos, dir: Math.random() < 0.5 ? 1 : -1,
        speed: 1.6 + Math.random() * 2.2,              // cells per second
        run: 4 + Math.random() * 9, life: 1,
      });
      return;
    }
  }
  const target = () => Math.round(Math.min(18, Math.max(5, (W * H) / 85000)));

  function step(dt) {
    mouse.x += (mouse.tx - mouse.x) * 0.12; mouse.y += (mouse.ty - mouse.y) * 0.12;
    while (pulses.length < target()) spawn();
    for (let k = pulses.length - 1; k >= 0; k--) {
      const p = pulses[k];
      p.pos += p.dir * p.speed * dt;
      p.run -= p.speed * dt;
      const cell = p.dir > 0 ? Math.floor(p.pos) : Math.ceil(p.pos);
      if (cell !== p.last) {                           // crossed an intersection
        p.last = cell;
        nodes.push(p.fam === "i" ? { i: p.idx, j: cell, a: 1 } : { i: cell, j: p.idx, a: 1 });
        if (Math.random() < 0.12) {                    // occasionally turn onto the other axis
          const here = p.fam === "i" ? [p.idx, cell] : [cell, p.idx];
          p.fam = p.fam === "i" ? "j" : "i";
          p.idx = p.fam === "i" ? here[0] : here[1];
          p.pos = p.last = p.fam === "i" ? here[1] : here[0];
          p.dir = Math.random() < 0.5 ? 1 : -1;
        }
      }
      if (p.run < 0) p.life -= dt * 1.5;
      if (p.life <= 0) pulses.splice(k, 1);
    }
    for (let k = nodes.length - 1; k >= 0; k--) { nodes[k].a -= dt * 0.9; if (nodes[k].a <= 0) nodes.splice(k, 1); }
  }

  const pt = (p, pos) => (p.fam === "i" ? P(p.idx, pos) : P(pos, p.idx));

  function render() {
    ctx.clearRect(0, 0, W, H);
    // base grid
    gridPath();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,255,255,0.032)";
    ctx.stroke();
    // cursor spotlight on the grid
    if (mouse.x > -999) {
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 280);
      g.addColorStop(0, "rgba(225,231,238,0.16)");
      g.addColorStop(1, "rgba(225,231,238,0)");
      ctx.strokeStyle = g; ctx.stroke();
    }
    // intersection flashes
    for (const n of nodes) {
      const [x, y] = P(n.i, n.j);
      ctx.fillStyle = `rgba(235,240,245,${n.a * 0.08})`;
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(240,244,248,${n.a * 0.55})`;
      ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 3); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill();
    }
    // pulses: a short fading trail along the line
    for (const p of pulses) {
      const head = pt(p, p.pos), tail = pt(p, p.pos - p.dir * 1.6);
      const g = ctx.createLinearGradient(tail[0], tail[1], head[0], head[1]);
      g.addColorStop(0, "rgba(230,236,242,0)");
      g.addColorStop(1, `rgba(236,241,246,${0.55 * p.life})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(tail[0], tail[1]); ctx.lineTo(head[0], head[1]); ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${0.85 * p.life})`;
      ctx.beginPath(); ctx.arc(head[0], head[1], 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---- wiring
  resize();
  window.addEventListener("resize", () => { resize(); if (reduce) render(); });
  if (reduce) { render(); return; }

  window.addEventListener("pointermove", (e) => { mouse.tx = e.clientX; mouse.ty = e.clientY; if (mouse.x < -999) { mouse.x = mouse.tx; mouse.y = mouse.ty; } }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = mouse.x = mouse.y = -9999; });
  window.addEventListener("scroll", () => { off = -window.scrollY * 0.2; range(); }, { passive: true });

  let prev = 0, running = !document.hidden;
  function loop(now) {
    if (!running) return;
    const t = now / 1000;
    if (!prev) prev = t;
    const dt = t - prev;
    if (dt >= 1 / 40) { prev = t; step(Math.min(dt, 0.1)); render(); }
    requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { prev = 0; requestAnimationFrame(loop); }
  });
  requestAnimationFrame(loop);
})();
