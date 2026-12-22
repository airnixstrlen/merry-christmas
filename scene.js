(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  /* ---------- Canvas setup ---------- */

  const page = document.querySelector('.page');
  const scene = $('scene').getContext('2d');
  const sky = $('snow').getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  let W = 0, H = 0;
  let flakes = [], ledges = [], bulbs = [], chimney = null;
  let wind = 0, gust = 0, age = 0;
  const STORM = 9;                                // seconds of heavy snow when the site opens

  function seeded(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Landscape ---------- */

  const farHill = (x) => H * (0.735 + 0.028 * Math.sin(x / W * 5 + 1) + 0.012 * Math.sin(x / W * 13));
  const midHill = (x) => H * (0.815 + 0.026 * Math.sin(x / W * 4 + 3.4) + 0.008 * Math.sin(x / W * 11));
  const nearHill = (x) => H * (0.915 + 0.03 * Math.sin(x / W * 3.4 + 0.4));

  function hill(fn, top, bottom) {
    const g = scene.createLinearGradient(0, H * 0.7, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    scene.fillStyle = g;
    scene.beginPath();
    scene.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) scene.lineTo(x, fn(x));
    scene.lineTo(W + 8, H);
    scene.fill();
  }

  function drawScene() {
    const c = scene, rand = seeded(25);
    const g = c.createLinearGradient(0, 0, 0, H * 0.8);
    g.addColorStop(0, '#14253f');
    g.addColorStop(0.55, '#2c4a70');
    g.addColorStop(0.8, '#587699');
    g.addColorStop(1, '#e0b9a4');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    for (let i = 0; i < W / 14; i++) {
      c.fillStyle = `rgba(255,255,255,${0.15 + rand() * 0.45})`;
      c.beginPath();
      c.arc(rand() * W, rand() * H * 0.45, 0.4 + rand() * 0.8, 0, TAU);
      c.fill();
    }

    const unit = Math.min(H, W * 1.3);
    hill(farHill, '#a9bdd3', '#8fa8c4');
    for (let x = rand() * 20; x < W; x += unit * (0.02 + rand() * 0.045)) {
      Art.pine(scene, x, farHill(x) + 4, unit * (0.05 + rand() * 0.045), '#4b6a86', '#b9cbdd');
    }
    hill(midHill, '#d3dfea', '#adc2d8');

    const cx = W * (W < 700 ? 0.7 : 0.76);
    const size = unit * 0.125;
    for (let x = rand() * 30; x < W; x += unit * (0.05 + rand() * 0.08)) {
      if (Math.abs(x - cx) < size * 1.5) continue;
      Art.pine(scene, x, midHill(x) + 6, unit * (0.1 + rand() * 0.075), '#24485a', '#dfe9f2');
    }
    chimney = Art.cabin(scene, cx, midHill(cx) + size * 0.12, size);

    hill(nearHill, '#dfe8f1', '#eaf1f7');

    // The decorated tree, and a few big pines framing the edges
    const tx = W * (W < 700 ? 0.24 : 0.2), ty = nearHill(tx) + 10, th = unit * 0.27;
    Art.pine(scene, tx, ty, th, '#1c4a43', '#f3f7fb');
    if (W > 700) {
      Art.pine(scene, W * 0.035, nearHill(W * 0.035) + 24, unit * 0.36, '#16363f', '#eaf1f7');
      Art.pine(scene, W * 0.965, nearHill(W * 0.965) + 24, unit * 0.32, '#16363f', '#eaf1f7');
    }
    const colors = ['#ffd88c', '#ff6b6b', '#ffffff', '#ffb35c'];
    bulbs = [{ x: tx, y: ty - th * 1.03, r: th * 0.028, color: '#ffd88c', phase: 0 }];
    for (let i = 0; i < 4; i++) {
      const base = ty - th * (0.1 + i * 0.2), half = th * (0.21 - i * 0.043);
      const n = 6 - i;
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1) * 2 - 1;
        bulbs.push({
          x: tx + t * half,
          y: base + (1 - t * t) * th * 0.02,
          r: Math.max(1.4, th * 0.011),
          color: colors[(k + i) % 4],
          phase: rand() * TAU
        });
      }
    }
  }

  /* ---------- Snow that settles on the headline ---------- */

  function measureTitle() {
    const old = ledges;
    const origin = page.getBoundingClientRect();
    ledges = [...$('title').children].filter((s) => s.offsetWidth).map((span, index) => {
      const r = span.getBoundingClientRect();
      const css = getComputedStyle(span);
      const w = Math.ceil(r.width), h = Math.ceil(r.height), pad = Math.ceil(h * 0.3);
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h + pad * 2;
      const c = cv.getContext('2d', { willReadFrequently: true });
      c.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const m = c.measureText(span.textContent);
      const up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
      c.fillText(span.textContent, 0, pad + (r.height - up - down) / 2 + up);
      const px = c.getImageData(0, 0, w, cv.height).data;

      // First solid pixel in every column: the surface snow can land on
      const top = new Float32Array(w).fill(NaN);
      for (let x = 0; x < w; x++) {
        for (let y = 0; y < cv.height; y++) {
          if (px[(y * w + x) * 4 + 3] > 110) { top[x] = y - pad; break; }
        }
      }
      // How deep snow may get: nothing at edges, rounding up to a drift
      const deepest = Math.max(4, h * 0.11);
      const broken = (a, b) => !(Math.abs(top[a] - top[b]) < 3);
      const cap = new Float32Array(w);
      let run = 0;
      for (let x = 0; x < w; x++) {
        run = x === 0 || broken(x, x - 1) ? 0 : run + 1;
        cap[x] = run;
      }
      run = 0;
      for (let x = w - 1; x >= 0; x--) {
        run = x === w - 1 || broken(x, x + 1) ? 0 : run + 1;
        const d = Math.min(cap[x], run);
        cap[x] = deepest * (1 - Math.exp(-d / (deepest * 0.8)));
      }
      const kept = old[index] && old[index].depth.length === w ? old[index].depth : null;
      const depth = kept || cap.map((v) => v * (calm.matches ? 0.9 : 0.08));
      return { x: r.left - origin.left, y: r.top - origin.top, w, top, cap, depth, broken };
    });
  }

  function settle(f, prevY) {
    for (const l of ledges) {
      const i = Math.round(f.x - l.x);
      if (i < 0 || i >= l.w || Number.isNaN(l.top[i])) continue;
      const surface = l.y + l.top[i] - l.depth[i];
      if (prevY > surface || f.y < surface) continue;
      const reach = Math.ceil(f.r * 3);
      for (let k = Math.max(0, i - reach); k <= Math.min(l.w - 1, i + reach); k++) {
        const add = f.r * 0.45 * (1 - Math.abs(k - i) / (reach + 1));
        l.depth[k] = Math.min(l.cap[k], l.depth[k] + add);
      }
      return true;
    }
    return false;
  }

  function drawLedges() {
    sky.fillStyle = '#ffffff';
    for (const l of ledges) {
      let start = 0;
      for (let x = 1; x <= l.w; x++) {
        if (x < l.w && !l.broken(x, x - 1)) continue;
        if (x - start > 3) {
          sky.beginPath();
          for (let k = start; k < x; k++) sky.lineTo(l.x + k + 0.5, l.y + l.top[k] - l.depth[k]);
          for (let k = x - 1; k >= start; k--) sky.lineTo(l.x + k + 0.5, l.y + l.top[k] + l.depth[k] * 0.3);
          sky.fill();
        }
        start = x;
      }
    }
  }

  /* ---------- Falling snow ---------- */

  function newFlake(anywhere) {
    const near = Math.random() ** 2.4;            // most flakes are small and far away
    return {
      x: Math.random() * W * 1.2 - W * 0.1,
      y: anywhere ? Math.random() * H : -8,
      r: 0.8 + near * 3.2,
      v: 26 + near * 62,
      a: 0.5 + Math.random() * 0.5,
      sway: Math.random() * TAU,
      near,
      passes: Math.random() < 0.5                 // half fall in front of the letters
    };
  }

  function step(dt, t) {
    age += dt;
    const rush = 1 + 6 * Math.exp(-age / 2.5);
    gust *= Math.exp(-dt * 0.9);
    wind = Math.sin(t * 0.13) * 12 + gust;
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i], prevY = f.y;
      f.y += f.v * dt * (f.loose ? 1 : rush);
      f.x += (wind * (0.4 + f.near) + Math.sin(t * 0.9 + f.sway) * 9) * dt;
      if (f.x < -W * 0.12) f.x += W * 1.24;
      if (f.x > W * 1.12) f.x -= W * 1.24;
      if (f.y > H + 6 || (!f.loose && !f.passes && settle(f, prevY))) {
        if (f.loose || (f.storm && age > STORM)) flakes.splice(i, 1);
        else flakes[i] = Object.assign(newFlake(false), { storm: f.storm });
      }
    }
  }

  function draw(t) {
    sky.clearRect(0, 0, W, H);

    if (chimney) {
      for (let i = 0; i < 32; i++) {
        const k = ((t * 0.09 + i / 32) % 1);
        sky.fillStyle = `rgba(232,238,245,${0.075 * (1 - k) * Math.min(1, k * 6)})`;
        sky.beginPath();
        sky.arc(chimney.x + (wind * 0.02 + 0.25) * k * chimney.s + Math.sin(k * 7 - t * 0.6) * chimney.s * 0.05,
          chimney.y - k * chimney.s * 1.1, chimney.s * (0.04 + k * 0.14), 0, TAU);
        sky.fill();
      }
    }

    for (const b of bulbs) {
      const on = 0.6 + 0.4 * Math.sin(t * 1.6 + b.phase);
      sky.fillStyle = b.color;
      sky.globalAlpha = 0.22 * on;
      sky.beginPath(); sky.arc(b.x, b.y, b.r * 3.4, 0, TAU); sky.fill();
      sky.globalAlpha = 0.55 + 0.45 * on;
      sky.beginPath(); sky.arc(b.x, b.y, b.r, 0, TAU); sky.fill();
    }

    sky.fillStyle = '#ffffff';
    for (const f of flakes) {
      sky.globalAlpha = f.a;
      sky.beginPath();
      sky.arc(f.x, f.y, f.r, 0, TAU);
      sky.fill();
    }
    sky.globalAlpha = 1;
    drawLedges();
  }

  /* ---------- Pointer: moving stirs the wind, touching letters knocks snow off ---------- */

  let lastX = null;
  addEventListener('pointermove', (e) => {
    if (calm.matches) return;
    if (lastX !== null) gust = Math.max(-90, Math.min(90, gust + (e.clientX - lastX) * 0.12));
    lastX = e.clientX;
    const o = page.getBoundingClientRect();
    const mx = e.clientX - o.left, my = e.clientY - o.top;
    for (const l of ledges) {
      const i = Math.round(mx - l.x);
      if (i < 0 || i >= l.w || Number.isNaN(l.top[i]) || Math.abs(my - l.y - l.top[i]) > 26) continue;
      for (let k = Math.max(0, i - 16); k <= Math.min(l.w - 1, i + 16); k++) {
        if (l.depth[k] > 2 && k % 5 === 0 && flakes.length < 2400) {
          flakes.push({
            x: l.x + k, y: l.y + l.top[k], r: 1 + Math.random() * 1.8, v: 90 + Math.random() * 70,
            a: 0.95, sway: Math.random() * TAU, near: 0.4, loose: true
          });
        }
        l.depth[k] *= Math.min(1, Math.abs(k - i) / 16);
      }
    }
  }, { passive: true });

  /* ---------- Layout and loop ---------- */

  function layout() {
    const w = page.clientWidth, h = page.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resized = w !== W || h !== H;
    W = w; H = h;
    if (resized) {
      for (const c of [scene, sky]) {
        c.canvas.width = Math.round(W * dpr);
        c.canvas.height = Math.round(H * dpr);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawScene();
      if (!flakes.length) {
        const count = Math.round(Math.min(620, Math.max(200, W * H / 2100)));
        const total = calm.matches ? count : Math.round(count * 4.5);
        flakes = Array.from({ length: total }, (_, i) => {
          const f = newFlake(true);
          if (!calm.matches) f.y -= H * 0.7;       // most of it starts above the page, then falls
          f.storm = i >= count;
          return f;
        });
      }
    }
    measureTitle();
    if (calm.matches) draw(1);
  }

  let last = 0;
  function frame(now) {
    if (calm.matches) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (scrollY < H) {
      step(dt, now / 1000);
      draw(now / 1000);
    }
    requestAnimationFrame(frame);
  }

  layout();
  addEventListener('relayout', layout);
  new ResizeObserver(layout).observe(page);
  document.fonts.ready.then(layout);
  calm.addEventListener('change', () => { layout(); requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
