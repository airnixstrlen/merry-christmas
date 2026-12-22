/* Card maker: choose, write, preview, save as an image. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const KINDS = {
    wishes: {
      name: 'Christmas wishes', title: 'Merry Christmas', sign: 'With love,',
      ideas: [
        'Wishing you fresh snow, a warm house and everyone you love under one roof.',
        'May your lights all work the first time and your kitchen smell of cinnamon until New Year.',
        'I hope this week brings you long breakfasts, good company and nowhere you need to be.'
      ]
    },
    thanks: {
      name: 'Thank you', title: 'Thank you', sign: 'Gratefully,',
      ideas: [
        'You made this year easier in more ways than you know. I wanted to say so before it ends.',
        'For the lifts, the late calls and the leftovers: thank you. Have a wonderful Christmas.',
        'Your gift was perfect, and so was the thought behind it. Merry Christmas.'
      ]
    },
    invite: {
      name: 'Party invitation', title: 'You’re invited', sign: 'Your host,',
      ideas: [
        'Come over for mulled wine, too much food and a very competitive round of charades.',
        'We’re lighting the fire and opening the good bottle. We’d love to have you there.',
        'Christmas dinner at ours. Bring an appetite and your worst jumper.'
      ]
    },
    love: {
      name: 'For my love', title: 'To the one I love', sign: 'Always yours,',
      ideas: [
        'Every Christmas is better since you. I can’t wait to spend this one next to you.',
        'You are my favourite person to do nothing with. Let’s do plenty of it this week.',
        'Of everything under the tree this year, you’re still the best thing in the room.'
      ]
    },
    away: {
      name: 'Missing you', title: 'Missing you this Christmas', sign: 'Thinking of you,',
      ideas: [
        'There’s a chair here with your name on it. Until you’re back in it, this comes with a hug.',
        'It’s the same songs and the same recipes, and it isn’t the same without you.',
        'We’ll save you a slice and call you before pudding. Keep your phone close.'
      ]
    },
    work: {
      name: 'Clients and colleagues', title: 'Season’s greetings', sign: 'Warm regards,',
      ideas: [
        'Thank you for your trust and good company this year. Wishing you a restful break.',
        'It has been a pleasure working with you. We look forward to picking up again in January.',
        'Wishing you and your team a peaceful holiday and a strong start to the new year.'
      ]
    },
    funny: {
      name: 'Something funny', title: 'Santa saw everything', sign: 'No further comment,',
      ideas: [
        'I put in a good word for you. He laughed for quite a long time. Merry Christmas anyway.',
        'Your present is this card. Please act surprised, and then please act grateful.',
        'Calories don’t count until January. I checked, and I will not be taking questions.'
      ]
    }
  };

  const LIMITS = { to: 40, from: 40, msg: 240, where: 80 };
  const form = $('maker');
  let idea = 0, edited = false;

  /* ---------- Reading and describing cards ---------- */

  function clean(raw) {
    const kind = Object.hasOwn(KINDS, raw.kind || '') ? raw.kind : 'wishes';
    const card = { kind, art: Object.hasOwn(Art.designs, raw.art || '') ? raw.art : 'cabin' };
    for (const key in LIMITS) card[key] = String(raw[key] || '').trim().slice(0, LIMITS[key]);
    const date = raw.when ? new Date(raw.when) : null;
    card.date = kind === 'invite' && date && !Number.isNaN(+date) ? date : null;
    if (kind !== 'invite') card.where = '';
    return card;
  }

  function lettering(card) {
    const { title, sign, ideas } = KINDS[card.kind];
    return {
      title, sign, to: card.to, from: card.from, where: card.where,
      msg: card.msg || ideas[0],
      when: card.date && card.date.toLocaleString('en', {
        weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit'
      })
    };
  }

  function paint(canvas, card) {
    const text = lettering(card);
    Art.draw(canvas, card.art, text);
    canvas.setAttribute('aria-label', [
      text.to && `Dear ${text.to},`, `${text.title}.`, text.msg, text.when, text.where,
      text.from && `${text.sign} ${text.from}`
    ].filter(Boolean).join(' '));
  }

  function save(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }

  function saveImage(card) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1600;
    paint(canvas, card);
    canvas.toBlob((blob) => save(blob, 'christmas-card.png'), 'image/png');
  }

  /* ---------- Card maker ---------- */

  function radios(box, name, entries, content) {
    entries.forEach(([value, item], i) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      Object.assign(input, { type: 'radio', name, value, checked: i === 0 });
      label.append(input, ...content(value, item));
      box.append(label);
    });
  }

  radios($('kinds'), 'kind', Object.entries(KINDS), (_, kind) => {
    const span = document.createElement('span');
    span.textContent = kind.name;
    return [span];
  });
  radios($('designs'), 'art', Object.entries(Art.designs), (value, design) => {
    const canvas = document.createElement('canvas');
    canvas.width = 210;
    canvas.height = 280;
    canvas.setAttribute('aria-hidden', 'true');
    Art.draw(canvas, value);
    const span = document.createElement('span');
    span.textContent = design.name;
    return [canvas, span];
  });

  const values = () => Object.fromEntries(new FormData(form));
  const refresh = () => {
    paint($('preview'), clean(values()));
    $('status').textContent = '';
  };

  function suggest() {
    const { ideas } = KINDS[values().kind];
    form.msg.value = ideas[idea % ideas.length];
    edited = false;
  }

  form.addEventListener('input', (e) => {
    if (e.target === form.msg) edited = form.msg.value.trim() !== '';
    if (e.target.name === 'kind') {
      const invite = e.target.value === 'invite';
      $('event').hidden = !invite;
      form.when.disabled = form.where.disabled = !invite;
      if (!edited) { idea = 0; suggest(); }
    }
    refresh();
  });
  $('idea').addEventListener('click', () => { idea++; suggest(); refresh(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    saveImage(clean(values()));
    $('status').textContent = 'Your card is saved as an image.';
  });

  /* ---------- Countdown ---------- */

  function tick() {
    const now = new Date(), year = now.getFullYear();
    const isToday = now.getMonth() === 11 && now.getDate() === 25;
    let left = new Date(year, 11, 25) - now;
    if (left < 0) left = new Date(year + 1, 11, 25) - now;
    const s = Math.floor(left / 1000), p = (n) => String(n).padStart(2, '0');
    $('clock').textContent = isToday ? 'Merry Christmas'
      : `${Math.floor(s / 86400)}d ${p(Math.floor(s / 3600) % 24)}h ${p(Math.floor(s / 60) % 60)}m ${p(s % 60)}s`;
    $('clock-label').textContent = isToday ? 'It’s today' : 'until Christmas';
  }

  /* ---------- Start ---------- */

  form.when.value = `${new Date().getFullYear()}-12-24T19:00`;
  suggest();
  refresh();
  tick();
  setInterval(tick, 1000);
  Promise.all(['400 40px "Yeseva One"', '500 40px "Alegreya Sans"', '700 40px "Alegreya Sans"']
    .map((f) => document.fonts.load(f))).then(refresh).catch(() => {});
})();
