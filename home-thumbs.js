/* Home Featured Work: motion inside the thumbnails (Mel real flow, MemeCore scroll, SK on gloves). Spot stays still. */
(() => {
  const cards = document.querySelectorAll('#work .work-card');
  const add = (parent, html) => parent.insertAdjacentHTML('beforeend', html);

  const layer = (card, cls, src) => {
    const t = card.querySelector('.work-card__thumb'), img = t.querySelector('img');
    t.insertAdjacentHTML('beforeend', `<div class="v8-cover" role="img" aria-label="${img.alt}"><div class="${cls}"><img src="${src}" alt=""></div></div>`);
    img.remove();
    return t.querySelector('.' + cls);
  };
  const skArt = layer(cards[2], 'v8-sk', 'assets/images/thumb-work-sk-hmi.webp');
  const pct = (x, y, w, h, H) => `left:${x / 20}%;top:${y / H * 100}%;width:${w / 20}%;height:${h / H * 100}%`;

  /* 1. Mel: the real Figma flow, with a single zoom on the key moment.
     Tutorial (Skip) > "Hi there!" > rainbow button > date modes > Fancy Restaurant > conversation.
     The bottom bar is ONE persistent layer (today's live bar), so it never shifts between screens. */
  (() => {
    const card = cards[0], scene = card.querySelector('.thumb-scene--mel'), phone = scene.querySelector('.tsl-front');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cam = document.createElement('div'); cam.className = 'v9-cam';
    const logo = scene.querySelector('.tsl-logo');
    cam.append(...[...scene.children].filter(n => n !== logo && !n.classList.contains('tsl-bg'))); scene.append(cam, logo);
    cam.querySelectorAll('video').forEach(v => v.play().catch(() => {}));
    const art = n => `assets/images/home-thumbs/${n}.webp`;
    const live = phone.querySelector('.tsl-front__video'); live.poster = art('mel-woman-poster'); live.preload = 'auto';
    ['mel-tooltip', 'mel-3-modes', 'mel-detail-v2', 'mel-restaurant-clean', 'mel-detail-btn.png'].forEach(n => { new Image().src = n.includes('.') ? `assets/images/home-thumbs/${n}` : art(n); });
    phone.insertAdjacentHTML('beforeend', `
      <i class="v9-m v9-dim"></i>
      <img class="v9-m v9-tip" src="${art('mel-tooltip')}" alt="">
      <p class="v9-m v9-hi">Hi there!</p>
      <div class="v9-m v9-modes"><img src="${art('mel-3-modes')}" alt=""><b class="v9-card" style="background-image:url(${art('mel-3-modes')})"></b></div>
      <div class="v9-m v9-rest"><img src="${art('mel-restaurant-clean')}" alt=""></div>
      <div class="v9-m v9-detail"><img src="${art('mel-detail-v2')}" alt=""><img class="v9-go" src="assets/images/home-thumbs/mel-detail-btn.png" alt=""></div>
      <p class="v9-m v9-cap"><span>Do you like cream or tomato</span><br><span>sauce better?</span></p>
      <i class="v9-m v9-veil"></i>
      <i class="v9-m v9-dot"></i>`);
    phone.querySelector('.tsl-front__bar').lastElementChild.insertAdjacentHTML('beforeend', '<img class="v9-bulb" src="assets/images/home-thumbs/mel-bulb.png" alt="">');
    const q = s => phone.querySelector(s);
    const dim = q('.v9-dim'), tip = q('.v9-tip'), hi = q('.v9-hi'), modes = q('.v9-modes'), tile = q('.v9-card'),
          rest = q('.v9-rest'), restImg = rest.firstElementChild, detail = q('.v9-detail'), go = q('.v9-go'), phoneBack = scene.querySelector('.tsl-back'), cap = q('.v9-cap'), lines = [...cap.querySelectorAll('span')], veil = q('.v9-veil'), dot = q('.v9-dot'), bulb = q('.v9-bulb'), sphere = q('.tsl-sphere');

    const backRest = +getComputedStyle(scene.querySelector('.tsl-back')).opacity;
    const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, p) => a + (b - a) * p;
    const ramp = (t, a, b) => clamp((t - a) / (b - a));
    const inOut = x => x * x * x * (x * (6 * x - 15) + 10);                       /* camera: long soft start and landing */
    const out = x => 1 - (1 - x) ** 3;                                            /* UI arriving */
    const LOOP = 18600, CUT = 16400;                                /* CUT: hard cut to the logo; the loop point cuts back */
    /* camera keys: [ms, zoom, focus x, focus y] in the 616 x 350 artwork.
       One move only, for the key moment (rainbow button into Interactive mode). The framing keeps the phone
       clear of the Match Group logo, which never moves with the camera. */
    const CAM = [
      [0, 1, 308, 175], [4000, 1, 308, 175],
      [5200, 1.9, 268, 262], [5500, 1.9, 268, 262],
      [6900, 1, 308, 175], [18600, 1, 308, 175]
    ];
    const camera = t => {
      let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
      const a = CAM[i], b = CAM[i + 1], p = inOut(ramp(t, a[0], b[0]));
      const s = a[1] * Math.pow(b[1] / a[1], p);
      const fx = Math.min(616 - 308 / s, Math.max(308 / s, mix(a[2], b[2], p)));
      const fy = Math.min(350 - 175 / s, Math.max(175 / s, mix(a[3], b[3], p)));
      return { s, x: 308 - s * fx, y: 175 - s * fy };
    };
    /* touches: [appear, arrive, release, target x %, target y %, start x %, start y %] */
    const TAPS = [
      [2300, 2950, 3200, 14.5, 82.2, 40, 76],     /* Skip */
      [4450, 5150, 5420, 88.6, 91.4, 70, 84],     /* rainbow button */
      [8150, 8850, 9100, 24.8, 65.3, 50, 76],     /* Fancy Restaurant */
      [10750, 11450, 11700, 50, 89.8, 66, 80]     /* GO ON A DATE */
    ];
    /* every screen change is the same: the screen dims to black, the next one comes up. [start, black, clear] */
    const FADES = [[7000, 7300, 7850], [9150, 9450, 10000], [11750, 12100, 12750]];
    const veilAt = t => FADES.reduce((v, [a, b, c]) => Math.max(v, t < b ? inOut(ramp(t, a, b)) : 1 - inOut(ramp(t, b, c))), 0);

    const render = t => {
      const c = camera(t);
      cam.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.s})`;

      /* tutorial card: rises a few pixels and fades, no bounce */
      const tipIn = out(ramp(t, 1200, 1850)), tipOut = inOut(ramp(t, 3200, 3650));
      tip.style.opacity = tipIn * (1 - tipOut); tip.style.transform = `translateY(${7 * (1 - tipIn)}px)`;
      dim.style.opacity = .62 * tipIn * (1 - tipOut);

      const hiIn = out(ramp(t, 3600, 4200));
      hi.style.opacity = t < 7300 ? hiIn : 0; hi.style.transform = `translateY(${5 * (1 - hiIn)}px)`;

      /* back phone: tied to the camera itself, like depth of field. It melts away as the camera moves in and
         comes back with the same movement on the way out, starting from its own resting opacity, so nothing pops */
      const near = ramp(c.s, 1.0, 1.55), melt = near * near * (3 - 2 * near);
      phoneBack.style.opacity = melt > 0 ? backRest * (1 - melt) : '';

      veil.style.opacity = veilAt(t);
      const on = (el, yes) => { el.style.visibility = yes ? 'visible' : 'hidden'; };
      on(modes, t >= 7300 && t < 9450);
      const press = ramp(t, 8850, 8990) * (1 - out(ramp(t, 9110, 9270)));
      tile.style.opacity = t > 8840 && t < 9450 ? 1 : 0;
      tile.style.transform = `scale(${1 - .06 * press})`;
      on(detail, t >= 9450 && t < 12100);
      const down = ramp(t, 11450, 11590) * (1 - out(ramp(t, 11720, 11880)));
      go.style.transform = `scale(${1 - .05 * down})`;
      go.style.filter = down > 0 ? `brightness(${1 - .14 * down})` : '';

      /* she is on screen, still; then each line is revealed left to right, at reading pace */
      const seen = t >= 12100 && t < CUT;
      on(rest, seen); on(cap, seen);
      [[13100, 14150], [14150, 14750]].forEach(([a, b], i) => {
        const p = ramp(t, a, b), edge = p * 118 - 9;
        const mask = `linear-gradient(90deg, #000 ${edge - 9}%, transparent ${edge + 9}%)`;
        lines[i].style.opacity = p > 0 ? 1 : 0;
        lines[i].style.webkitMaskImage = lines[i].style.maskImage = p >= 1 ? 'none' : mask;
      });
      const lit = seen ? 1 : 0;
      bulb.style.opacity = lit; sphere.style.opacity = 1 - lit;

      /* finale: a straight cut to Match Group, centre stage, with a slow push. The loop point is the cut back. */
      const hero = t >= CUT ? 1 : 0;
      cam.style.opacity = 1 - hero;
      const dx = 308 - logo.offsetLeft, dy = 175 - (logo.offsetTop + logo.offsetHeight / 2);
      logo.style.transform = `translate(calc(-50% + ${dx * hero}px), ${dy * hero}px) scale(${1 + hero * (.95 + .12 * ramp(t, CUT, LOOP))})`;

      /* one white touch dot, like a prototype cursor; it keeps its size while the camera zooms */
      dot.style.opacity = 0;
      for (const [a, b, z, x, y, sx, sy] of TAPS) {
        if (t < a || t > z + 280) continue;
        const go = inOut(ramp(t, a, b)), down = ramp(t, b, b + 110) * (1 - ramp(t, z - 40, z + 60)), gone = ramp(t, z + 40, z + 280);
        dot.style.left = mix(sx, x, go) + '%'; dot.style.top = mix(sy, y, go) + '%';
        dot.style.width = 24 / Math.pow(c.s, .62) + 'px';
        dot.style.opacity = ramp(t, a, a + 200) * (1 - gone);
        dot.style.transform = `translate(-50%, -50%) scale(${1 - .24 * down + .35 * gone})`;
      }
    };

    let clock = 0, last = null, visible = false;
    const tick = now => {
      if (!visible) { last = null; return; }
      if (last !== null) clock = (clock + Math.min(64, now - last)) % LOOP;
      last = now; render(clock); requestAnimationFrame(tick);
    };
    render(0);
    new IntersectionObserver(es => es.forEach(e => {
      const was = visible; visible = e.isIntersecting;
      if (visible && !was) requestAnimationFrame(tick);
    })).observe(card);
    window.v9mel = { render, stop: () => { visible = false; }, LOOP };
  })();

  /* 2. MemeCore: today's thumbnail (the owner's own layers and city video) holds the landing page. Then a single
     recording of memecore.com scrolls through the black circle to the Meme 2.0 cards, and dissolves back. */
  (() => {
    const card = cards[1], browser = card.querySelector('.tsm-browser');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    browser.insertAdjacentHTML('beforeend', '<video class="v7-meme" muted playsinline preload="auto" aria-hidden="true" src="assets/images/home-thumbs/meme-scroll-v7.webm"></video>');
    const video = browser.querySelector('.v7-meme');
    const HOLD = 5000, REST = 600;                 /* ms: landing page, and the beat while it dissolves back */
    let visible = false, timer = 0, phase = 'home';
    const home = () => {
      phase = 'home'; video.classList.remove('is-on'); clearTimeout(timer);
      timer = setTimeout(() => { video.pause(); if (video.currentTime) video.currentTime = 0; wait(); }, REST);
    };
    const wait = () => { clearTimeout(timer); if (visible) timer = setTimeout(roll, HOLD); };
    const roll = () => {
      if (!visible) return;
      if (video.readyState < 3) { wait(); return; }             /* not loaded yet: stay on the landing page */
      phase = 'scroll'; video.play().then(() => video.classList.add('is-on')).catch(wait);
    };
    video.addEventListener('ended', home);
    video.addEventListener('error', () => { video.classList.remove('is-on'); });
    new IntersectionObserver(es => es.forEach(e => {
      const was = visible; visible = e.isIntersecting;
      if (visible === was) return;
      if (!visible) { clearTimeout(timer); video.pause(); }
      else if (phase === 'scroll' && !video.ended) video.play().catch(wait);
      else wait();
    })).observe(card);
    window.v9meme = { video, state: () => phase };
  })();


  /* 3. SK: both hands start as the artwork's dashed "wear gloves here" outline. "4-1. Heat-resistant" is touched
     and presses in, the outline goes away, and the same hands are left wearing the black heat-resistant gloves. */
  (() => {
    skArt.querySelector('img').src = 'assets/images/home-thumbs/sk-base.webp';
    const S = (x, y, w, h) => pct(x, y, w, h, 1144);
    const img = (cls, src, box) => `<img class="v9-sk ${cls}" src="assets/images/home-thumbs/${src}" alt="" style="${box}">`;
    const hand = (side, x) => img('v9-sk-glow', `sk-dash-${side}.png`, S(x, 830, 124, 120))
      + img('v9-sk-wall', `sk-wall-${side}.png`, S(x, 830, 124, 120))
      + img(`v9-sk-worn v9-sk-worn--${side}`, `sk-worn-${side}.png`, S(x, 830, 124, 120));
    add(skArt, [
      img('v9-sk-tile', 'sk-heat-on.png', S(1265, 816, 111, 118)), img('v9-sk-label', 'sk-heat-label.png', S(1259, 937, 126, 21)),
      hand('l', 740), hand('r', 1134),
      '<i class="v9-sk v9-dot v9-dot--sk"></i>'
    ].join(''));
  })();

})();
