/* Home hero intro: chic to look at, cute in how it moves. One continuous gesture, about a second long, no dead frames.
   1. "Hi, I'm Lydia" hops in large and wobbles like jelly.
   2. A short wind-up, then it springs down to its place, bringing the rest of its line along: the words stay pressed
      against its right edge, so when it squashes they get bumped too.
   3. While it is still wobbling, the other lines hop in word by word, one tight wave in reading order; the little
      pictures pop out squishy.
   All movement is spring physics plus volume-keeping squash and stretch, sampled into keyframes (no CSS linear()).
   No blur, no rotation. Once per visit; index.html's head script decides and hides the copy until this starts */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('intro-pending')) return;          /* already seen, reduced motion, or loaded too late */
  const h1 = document.querySelector('.hero__headline'), sub = document.querySelector('.hero__sub');
  const person = h1 && h1.querySelector('.hero__emoji--wave');
  if (!person || !sub) { root.classList.remove('intro-pending'); return; }

  const SIZE = 1.6;               /* how large the greeting starts */
  const RELEASE = 320;            /* ms: the greeting lets go of its large size */
  const FLOW = 420, STEP = 28;    /* ms: the next lines start, and the gap from one word to the next */

  /* 0 → 1 on a damped spring: w = speed, z = damping (lower = bouncier), v = starting velocity (negative = wind-up) */
  const spring = (w, z, v = 0) => {
    const wd = w * Math.sqrt(1 - z * z), b = (v - z * w) / wd;
    return ms => { if (ms <= 0) return 0; const t = ms / 1000; return 1 + Math.exp(-z * w * t) * (-Math.cos(wd * t) + b * Math.sin(wd * t)); };
  };
  /* jelly: a wobble that starts at 0 when something lands, goes one way, back the other, and dies out.
     Used as a stretch factor: one side grows by it while the other shrinks. Words widen only a little, so neighbours never touch */
  const jelly = (amount, period, decay) => ms => ms <= 0 ? 0 : amount * Math.exp(-ms / decay) * Math.sin(2 * Math.PI * ms / period);

  const HOP = spring(27, .56);                /* greeting hops in */
  const SHRINK = spring(20, .6, -2.6);        /* wind up, drop, spring back once */
  const WORD = spring(26, .58);               /* words land with a visible little bounce */
  const POP = spring(24, .48);                /* the pictures are the bounciest */
  const HOP_J = jelly(-.075, 230, 115);       /* tall while rising, then squashes on landing */
  const LAND_J = jelly(.065, 220, 105);       /* wide and flat as it hits its final size */
  const WORD_J = jelly(-.1, 210, 95);
  const POP_J = jelly(.16, 220, 120);

  const mix = (a, b, k) => a + (b - a) * k;
  const fade = (ms, over) => Math.min(1, Math.max(0, ms / over));

  /* sample a motion once per frame; starts at `delay`, and ends exactly on the element's resting style */
  const animate = (el, delay, length, at) => {
    const n = Math.ceil(length / (1000 / 60)), frames = [];
    for (let i = 0; i < n; i++) frames.push({ offset: i / n, ...at(i / n * length) });
    frames.push({ offset: 1, ...at(1e5) });
    return el.animate(frames, { delay, duration: length, easing: 'linear', fill: 'backwards' });
  };

  const play = () => {
    if (!root.classList.contains('intro-pending')) return;        /* the safety timer already showed the page */
    if (window.scrollY > 10) { root.classList.remove('intro-pending'); return; }

    /* the greeting = everything up to and including the waving person; every later word and picture is its own piece */
    const hi = document.createElement('span');
    hi.className = 'hi';
    while (h1.firstChild !== person) hi.appendChild(h1.firstChild);
    hi.appendChild(person);
    h1.insertBefore(hi, h1.firstChild);
    hi.firstChild.textContent = hi.firstChild.textContent.replace(/^\s+/, '');
    const rest = [];
    [...h1.childNodes].forEach(node => {
      if (node === hi) return;
      if (node.nodeType === 3) {
        const pieces = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { pieces.appendChild(document.createTextNode(' ')); return; }
          const word = document.createElement('span');
          word.className = 'hi-w';
          word.textContent = part;
          pieces.appendChild(word);
          rest.push(word);
        });
        node.replaceWith(pieces);
      } else if (node.nodeName === 'IMG') rest.push(node);
    });

    /* which pieces share the greeting's line on this screen */
    const middle = el => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    const half = parseFloat(getComputedStyle(h1).lineHeight) / 2;
    const level = middle(hi);
    const beside = rest.filter(el => Math.abs(middle(el) - level) < half);
    const below = rest.filter(el => !beside.includes(el));
    const width = hi.offsetWidth;

    root.classList.add('intro-playing');
    root.classList.remove('intro-pending');
    try { sessionStorage.setItem('heroIntro', '1'); } catch (e) {}

    /* never wider than the column, so a phone starts smaller */
    const big = Math.max(1, Math.min(SIZE, h1.clientWidth / width / 1.04));
    const LANDING = RELEASE + 150;                 /* the moment the shrinking greeting reaches its size */
    const greeting = ms => {
      const size = ms < RELEASE ? big * mix(.86, 1, HOP(ms)) : mix(big, 1, SHRINK(ms - RELEASE));
      const stretch = HOP_J(ms) * (ms < RELEASE ? 1 : Math.max(0, 1 - (ms - RELEASE) / 80)) + LAND_J(ms - LANDING);
      return { x: size * (1 + stretch), y: size * (1 - stretch), lift: 34 * (1 - HOP(ms)) };
    };
    animate(hi, 0, 940, ms => {
      const g = greeting(ms);
      return { opacity: fade(ms, 80), transform: `translateY(${g.lift}px) scale(${g.x}, ${g.y})` };
    });

    /* same line: carried by the greeting's right edge, so its squash bumps them (never more than a few px into the gap) */
    const TUG = RELEASE + 50;
    beside.forEach((el, i) => animate(el, TUG, 890 - TUG + RELEASE, ms => {
      const mine = ms - i * 30, bounce = WORD_J(mine - 150) * .7;
      const push = Math.max(-6, (greeting(ms + TUG).x - 1) * width);
      return {
        opacity: fade(mine, 100),
        transform: `translate(${push + 14 * i * (1 - WORD(mine))}px, ${mix(.28, 0, WORD(mine))}em) scale(${1 + bounce * .25}, ${1 - bounce})`,
        transformOrigin: '50% 80%',
      };
    }));

    /* the lines below: one wave of little hops in reading order */
    below.forEach((el, i) => {
      const picture = el.nodeName === 'IMG';
      animate(el, FLOW + i * STEP, 520, ms => {
        const wobble = picture ? POP_J(ms - 90) : WORD_J(ms - 120);
        const size = picture ? mix(.3, 1, POP(ms)) : 1;
        return {
          opacity: fade(ms, picture ? 60 : 90),
          transform: `translateY(${mix(.62, 0, WORD(ms))}em) scale(${size * (1 + wobble * (picture ? .55 : .2))}, ${size * (1 - wobble)})`,
          transformOrigin: picture ? '50% 85%' : '50% 80%',
        };
      });
    });

    const last = animate(sub, FLOW + below.length * STEP + 40, 440, ms => ({
      opacity: fade(ms, 150),
      transform: `translateY(${mix(14, 0, WORD(ms))}px)`,
    }));

    const done = () => root.classList.remove('intro-playing');
    last.finished.then(done, () => {});
    setTimeout(done, 3000);
  };

  Promise.all([document.fonts.ready, person.decode().catch(() => {})]).then(play);
})();
