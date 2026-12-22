/* Everything drawn on a card. Each design is a function that paints 1200 x 1600. */
const Art = (() => {
  'use strict';
  const TAU = Math.PI * 2;

  function seeded(seed) {
    return () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  function pine(c, x, y, h, green, snow) {
    c.fillStyle = '#3a2c2a';
    c.fillRect(x - h * 0.025, y - h * 0.1, h * 0.05, h * 0.09);
    for (let i = 0; i < 4; i++) {
      const base = y - h * (0.08 + i * 0.2);
      const half = h * (0.25 - i * 0.045);
      const tip = base - h * 0.34;
      c.fillStyle = green;
      c.beginPath();
      c.moveTo(x, tip);
      c.quadraticCurveTo(x + half * 0.3, base - h * 0.08, x + half, base);
      c.quadraticCurveTo(x, base + h * 0.05, x - half, base);
      c.quadraticCurveTo(x - half * 0.3, base - h * 0.08, x, tip);
      c.fill();
      c.fillStyle = snow;
      c.beginPath();
      c.moveTo(x, tip);
      c.quadraticCurveTo(x - half * 0.3, base - h * 0.08, x - half, base);
      c.quadraticCurveTo(x - half * 0.45, base - h * 0.02, x - half * 0.3, base - h * 0.07);
      c.quadraticCurveTo(x - half * 0.05, base - h * 0.13, x, tip);
      c.fill();
    }
  }

  function cabin(c, x, y, s) {
    const glow = c.createRadialGradient(x, y - s * 0.2, 0, x, y - s * 0.2, s * 1.7);
    glow.addColorStop(0, 'rgba(255,205,120,.5)');
    glow.addColorStop(1, 'rgba(255,205,120,0)');
    c.fillStyle = glow;
    c.fillRect(x - s * 2, y - s * 2, s * 4, s * 4);

    c.fillStyle = '#4b2f2b';
    c.fillRect(x + s * 0.24, y - s * 1.06, s * 0.15, s * 0.45);
    c.fillStyle = '#f3f7fb';
    c.fillRect(x + s * 0.22, y - s * 1.1, s * 0.19, s * 0.07);
    c.fillStyle = '#5d3a32';
    c.fillRect(x - s * 0.55, y - s * 0.52, s * 1.1, s * 0.6);
    c.beginPath();
    c.moveTo(x - s * 0.55, y - s * 0.51);
    c.lineTo(x, y - s * 0.95);
    c.lineTo(x + s * 0.55, y - s * 0.51);
    c.fill();
    c.strokeStyle = 'rgba(30,16,16,.35)';
    c.lineWidth = Math.max(1, s * 0.012);
    for (let i = 1; i < 6; i++) {
      c.beginPath();
      c.moveTo(x - s * 0.55, y - s * 0.52 + i * s * 0.1);
      c.lineTo(x + s * 0.55, y - s * 0.52 + i * s * 0.1);
      c.stroke();
    }
    c.fillStyle = '#b01f33';
    c.fillRect(x - s * 0.1, y - s * 0.34, s * 0.2, s * 0.42);
    for (const wx of [-0.42, 0.2]) {
      c.fillStyle = '#ffd88c';
      c.fillRect(x + s * wx, y - s * 0.38, s * 0.22, s * 0.22);
      c.fillStyle = '#5d3a32';
      c.fillRect(x + s * (wx + 0.1), y - s * 0.38, s * 0.02, s * 0.22);
      c.fillRect(x + s * wx, y - s * 0.28, s * 0.22, s * 0.02);
      c.fillStyle = '#f3f7fb';
      c.fillRect(x + s * (wx - 0.02), y - s * 0.17, s * 0.26, s * 0.035);
    }
    c.strokeStyle = '#f3f7fb';
    c.lineWidth = s * 0.13;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x - s * 0.68, y - s * 0.44);
    c.lineTo(x, y - s * 0.98);
    c.lineTo(x + s * 0.68, y - s * 0.44);
    c.stroke();
    return { x: x + s * 0.315, y: y - s * 1.12, s };
  }

  function fill(c, stops) {
    const g = c.createLinearGradient(0, 0, 0, 1600);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    c.fillStyle = g;
    c.fillRect(0, 0, 1200, 1600);
  }

  function land(c, color, fn) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 1600);
    for (let x = 0; x <= 1200; x += 10) c.lineTo(x, fn(x));
    c.lineTo(1200, 1600);
    c.fill();
  }

  function flecks(c, n, seed, maxY) {
    const rand = seeded(seed);
    for (let i = 0; i < n; i++) {
      c.fillStyle = `rgba(255,255,255,${0.35 + rand() * 0.6})`;
      c.beginPath();
      c.arc(rand() * 1200, rand() * maxY, 1.5 + rand() ** 3 * 5, 0, TAU);
      c.fill();
    }
  }

  function snowflake(c, x, y, r, turn) {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.rotate(TAU / 6);
      c.moveTo(0, 0); c.lineTo(0, -r);
      for (const at of [0.45, 0.72]) {
        c.moveTo(-r * 0.2, -r * (at + 0.18)); c.lineTo(0, -r * at); c.lineTo(r * 0.2, -r * (at + 0.18));
      }
    }
    c.stroke();
    c.restore();
  }

  function bauble(c, x, y, r, color, mark, style) {
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - r - 22); c.stroke();
    c.fillStyle = '#e9c987';
    c.fillRect(x - r * 0.2, y - r - 22, r * 0.4, 30);
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    c.fillStyle = color;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.fillStyle = c.strokeStyle = mark;
    if (style === 'bands') {
      c.fillRect(x - r, y - r * 0.32, r * 2, r * 0.14);
      c.fillRect(x - r, y + r * 0.18, r * 2, r * 0.14);
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(x + i * r * 0.3, y, r * 0.07, 0, TAU); c.fill(); }
    } else if (style === 'flake') {
      c.lineWidth = r * 0.07;
      c.lineCap = 'round';
      snowflake(c, x, y, r * 0.62, 0);
    } else {
      c.lineWidth = r * 0.12;
      for (let k = -1; k <= 1; k++) {
        c.beginPath();
        for (let i = 0; i <= 8; i++) c.lineTo(x - r + i * r / 4, y + k * r * 0.45 + (i % 2 ? -1 : 1) * r * 0.12);
        c.stroke();
      }
    }
    c.fillStyle = 'rgba(0,0,0,.14)';
    c.beginPath(); c.rect(x - r, y - r, r * 2, r * 2); c.arc(x - r * 0.2, y - r * 0.2, r * 1.05, 0, TAU, true); c.fill();
    c.restore();
  }

  function lights(c, y, sag, n, offset) {
    const colors = ['#ffd88c', '#ff7a6b', '#f3f7fb', '#8fd0e8'];
    const at = (t) => y + Math.sin(t * Math.PI) * sag;
    c.strokeStyle = '#07211d';
    c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i <= 60; i++) c.lineTo(i * 20, at(i / 60));
    c.stroke();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = t * 1200, by = at(t) + 34, color = colors[(i + offset) % 4];
      const g = c.createRadialGradient(x, by, 0, x, by, 95);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.globalAlpha = 0.32; c.fillStyle = g; c.fillRect(x - 95, by - 95, 190, 190);
      c.globalAlpha = 1;
      c.fillStyle = '#07211d'; c.fillRect(x - 9, by - 36, 18, 20);
      c.fillStyle = color;
      c.beginPath(); c.ellipse(x, by + 6, 15, 24, 0, 0, TAU); c.fill();
    }
  }

  function bow(c, x, y, s) {
    c.fillStyle = '#8f1427';
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + d * s * 0.3, y + s * 0.5, x + d * s * 0.42, y + s * 1.05);
      c.lineTo(x + d * s * 0.6, y + s * 0.86);
      c.lineTo(x + d * s * 0.82, y + s * 0.94);
      c.quadraticCurveTo(x + d * s * 0.6, y + s * 0.3, x, y);
      c.fill();
    }
    for (const d of [-1, 1]) {
      c.fillStyle = '#c22a40';
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + d * s * 0.3, y - s * 0.75, x + d * s * 1.15, y - s * 0.65, x + d * s * 1.02, y);
      c.bezierCurveTo(x + d * s * 0.95, y + s * 0.42, x + d * s * 0.4, y + s * 0.3, x, y);
      c.fill();
      c.fillStyle = '#8f1427';
      c.beginPath();
      c.moveTo(x + d * s * 0.2, y);
      c.bezierCurveTo(x + d * s * 0.45, y - s * 0.4, x + d * s * 0.85, y - s * 0.4, x + d * s * 0.82, y - s * 0.04);
      c.bezierCurveTo(x + d * s * 0.75, y + s * 0.18, x + d * s * 0.45, y + s * 0.14, x + d * s * 0.2, y);
      c.fill();
    }
    c.fillStyle = '#b01f33';
    c.beginPath(); c.ellipse(x, y, s * 0.2, s * 0.24, 0, 0, TAU); c.fill();
  }

  /* ---------- Designs ---------- */

  const designs = {
    cabin: {
      name: 'Lit cabin',
      text: { x: 600, y: 90, w: 940, h: 900, align: 'center', title: '#ffd88c', body: '#f3f7fb' },
      paint(c) {
        fill(c, [[0, '#14253f'], [0.5, '#2c4a70'], [0.68, '#587699'], [0.78, '#e0b9a4']]);
        flecks(c, 120, 11, 1500);
        const rand = seeded(5);
        const far = (x) => 1190 + Math.sin(x / 210) * 28;
        const near = (x) => 1370 + Math.sin(x / 260 + 2) * 40;
        land(c, '#a9bdd3', far);
        for (let x = 20; x < 1200; x += 45 + rand() * 60) pine(c, x, far(x) + 6, 110 + rand() * 80, '#4b6a86', '#b9cbdd');
        land(c, '#c9d8e6', (x) => 1290 + Math.sin(x / 240 + 4) * 24);
        cabin(c, 780, 1345, 250);
        land(c, '#f3f7fb', near);
        pine(c, 200, 1470, 430, '#1c4a43', '#f3f7fb');
        pine(c, 390, 1450, 260, '#24485a', '#f3f7fb');
        pine(c, 1120, 1500, 400, '#16363f', '#f3f7fb');
      }
    },
    forest: {
      name: 'Snowy forest',
      text: { x: 600, y: 90, w: 940, h: 930, align: 'center', title: '#a51c30', body: '#1b2a41' },
      paint(c) {
        fill(c, [[0, '#f6f9fc'], [0.6, '#dbe7f0'], [1, '#c3d5e4']]);
        const rand = seeded(9);
        for (let x = -10; x < 1230; x += 48 + rand() * 30) pine(c, x, 1330, 190 + rand() * 110, '#a7bfd1', '#dfe9f1');
        land(c, '#e6eef5', (x) => 1300 + Math.sin(x / 200) * 18);
        for (let x = 0; x < 1230; x += 85 + rand() * 50) pine(c, x, 1440, 260 + rand() * 120, '#5f8796', '#e6eef5');
        land(c, '#f0f5f9', (x) => 1415 + Math.sin(x / 180 + 2) * 20);
        for (const [x, h] of [[70, 520], [265, 380], [930, 400], [1130, 560]]) pine(c, x, 1560, h, '#1c4a4c', '#ffffff');
        land(c, '#ffffff', (x) => 1535 + Math.sin(x / 230 + 1) * 16);
      }
    },
    baubles: {
      name: 'Baubles',
      text: { x: 600, y: 500, w: 920, h: 1000, align: 'center', title: '#ffffff', body: '#ffeceb' },
      paint(c) {
        fill(c, [[0, '#a51c30'], [1, '#8a1326']]);
        bauble(c, 150, 330, 96, '#f3f7fb', '#a51c30', 'flake');
        bauble(c, 390, 175, 72, '#ffd88c', '#a51c30', 'zigzag');
        bauble(c, 620, 330, 110, '#17473f', '#ffd88c', 'bands');
        bauble(c, 850, 160, 66, '#f3f7fb', '#17473f', 'zigzag');
        bauble(c, 1055, 320, 92, '#ffd88c', '#8a1326', 'flake');
      }
    },
    lights: {
      name: 'String lights',
      text: { x: 600, y: 440, w: 920, h: 880, align: 'center', title: '#ffd88c', body: '#eef6f3' },
      paint(c) {
        fill(c, [[0, '#0f342f'], [1, '#17483f']]);
        lights(c, 30, 120, 11, 0);
        lights(c, 130, 190, 10, 2);
        lights(c, 1370, 110, 11, 1);
      }
    },
    ribbon: {
      name: 'Ribbon',
      text: { x: 380, y: 480, w: 740, h: 1040, align: 'left', title: '#8f1427', body: '#1b2a41' },
      paint(c) {
        fill(c, [[0, '#c5dae8'], [1, '#b3cddf']]);
        const rand = seeded(3);
        c.strokeStyle = 'rgba(255,255,255,.5)';
        c.lineWidth = 5;
        c.lineCap = 'round';
        for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) {
          snowflake(c, x * 230 + (y % 2) * 115, y * 200 + 20, 34 + rand() * 24, rand());
        }
        c.fillStyle = '#b01f33';
        c.fillRect(155, 0, 100, 1600);
        c.fillRect(0, 195, 1200, 100);
        c.fillStyle = 'rgba(255,255,255,.22)';
        for (const o of [12, 82]) { c.fillRect(155 + o, 0, 6, 1600); c.fillRect(0, 195 + o, 1200, 6); }
        bow(c, 205, 245, 185);
      }
    }
  };

  /* ---------- Lettering ---------- */

  function wrap(c, text, width) {
    const lines = [];
    for (const paragraph of text.split('\n')) {
      let line = '';
      for (let word of paragraph.split(/\s+/)) {
        const joined = line ? `${line} ${word}` : word;
        if (c.measureText(joined).width <= width) { line = joined; continue; }
        if (line) lines.push(line);
        while (c.measureText(word).width > width) {
          let n = word.length - 1;
          while (n > 1 && c.measureText(word.slice(0, n)).width > width) n--;
          lines.push(word.slice(0, n));
          word = word.slice(n);
        }
        line = word;
      }
      lines.push(line);
    }
    return lines;
  }

  function letter(c, card, t) {
    const DISPLAY = '"Yeseva One", Georgia, serif', TEXT = '"Alegreya Sans", "Segoe UI", sans-serif';
    let rows, total;
    for (let s = 1; s >= 0.4; s -= 0.04) {
      rows = [];
      total = 0;
      const add = (text, font, size, lead, gap, color) => {
        if (!text) return;
        c.font = `${font[0]} ${size * s}px ${font[1]}`;
        wrap(c, text, t.w).forEach((line, i) => {
          total += (i || !rows.length ? 0 : gap * s) + size * s * lead;
          rows.push({ line, font: c.font, y: total - size * s * (lead - 1) / 2 - size * s * 0.22, color });
        });
      };
      add(card.to && `Dear ${card.to},`, [700, TEXT], 54, 1.2, 0, t.body);
      add(card.title, [400, DISPLAY], 136, 1.04, 26, t.title);
      add(card.msg, [500, TEXT], 54, 1.32, 40, t.body);
      add(card.when, [700, TEXT], 54, 1.25, 40, t.title);
      add(card.where, [700, TEXT], 54, 1.25, 4, t.title);
      add(card.from && card.sign, [500, TEXT], 48, 1.2, 44, t.body);
      add(card.from, [400, DISPLAY], 62, 1.2, 4, t.body);
      if (total <= t.h) break;
    }
    const top = t.y + Math.max(0, t.h - total) / 2;
    c.textAlign = t.align;
    for (const r of rows) {
      c.font = r.font;
      c.fillStyle = r.color;
      c.fillText(r.line, t.x, top + r.y);
    }
  }

  function draw(canvas, art, card) {
    const design = Object.hasOwn(designs, art) ? designs[art] : designs.cabin;
    const c = canvas.getContext('2d');
    c.setTransform(canvas.width / 1200, 0, 0, canvas.height / 1600, 0, 0);
    design.paint(c);
    if (card) letter(c, card, design.text);
  }

  return { pine, cabin, designs, draw };
})();
