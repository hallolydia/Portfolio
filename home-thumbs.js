/* Home Featured Work: motion inside the thumbnails (Mel real flow, MemeCore scroll, SK on gloves). Spot stays still.
   The Mel case study's hero shows the same Mel scene with this same file, so a card that isn't on the page is skipped. */
(() => {
  const cards = [...document.querySelectorAll('#work .work-card')];
  /* Find each card by what is in it, so reordering the cards never breaks the motion */
  const cardWith = sel => cards.find(c => c.querySelector(sel)), skCard = cardWith('a[href="work/sk/"]');
  const add = (parent, html) => parent.insertAdjacentHTML('beforeend', html);

  const layer = (card, cls, src) => {
    const t = card.querySelector('.work-card__thumb'), img = t.querySelector('img');
    t.insertAdjacentHTML('beforeend', `<div class="v8-cover" role="img" aria-label="${img.alt}"><div class="${cls}"><img src="${src}" alt=""></div></div>`);
    img.remove();
    return t.querySelector('.' + cls);
  };
  const skArt = skCard && layer(skCard, 'v8-sk', '/assets/images/thumb-work-sk-hmi.webp');
  const pct = (x, y, w, h, H) => `left:${x / 20}%;top:${y / H * 100}%;width:${w / 20}%;height:${h / H * 100}%`;

  /* 1. Mel: the real Figma flow, with a single zoom on the key moment.
     Tutorial (Skip) > "Hi there!" > rainbow button > date modes > Fancy Restaurant > conversation.
     The bottom bar is ONE persistent layer (today's live bar), so it never shifts between screens. */
  (() => {
    const card = cardWith('.thumb-scene--mel');
    if (!card) return;
    const scene = card.querySelector('.thumb-scene--mel'), phone = scene.querySelector('.tsl-front');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cam = document.createElement('div'); cam.className = 'v9-cam';
    const logo = scene.querySelector('.tsl-logo');
    cam.append(...[...scene.children].filter(n => n !== logo && !n.classList.contains('tsl-bg'))); scene.append(cam, logo);
    cam.querySelectorAll('video').forEach(v => v.play().catch(() => {}));
    const art = n => `/assets/images/home-thumbs/${n}.webp`;
    const live = phone.querySelector('.tsl-front__video'); live.poster = art('mel-woman-poster'); live.preload = 'auto';
    ['mel-3-modes', 'mel-detail-v2', 'mel-restaurant-clean', 'mel-detail-btn.png'].forEach(n => { new Image().src = n.includes('.') ? `/assets/images/home-thumbs/${n}` : art(n); });
    phone.insertAdjacentHTML('beforeend', `
      <i class="v9-m v9-dim"></i>
      <div class="v9-m v9-tip"><div class="v9-oc"><b class="v9-oc__t">Interactive mode</b><p class="v9-oc__b">Go on virtual dates and role-play with your AI!</p><div class="v9-oc__f"><span class="v9-oc__skip">Skip</span><i class="v9-oc__dots"><u></u><u></u><u class="on"></u><u></u></i><span class="v9-oc__next">Next<svg viewBox="0 0 6 6" width="6" height="6"><path d="M2 .8L4.2 3L2 5.2" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div><svg class="v9-oc__tail" viewBox="0 0 12 6"><path d="M0 0H12L7.2 5Q6 6.3 4.8 5Z" fill="#fff"/></svg></div></div>
      <p class="v9-m v9-hi">Hi there!</p>
      <div class="v9-m v9-modes"><img src="${art('mel-3-modes')}" alt=""><img class="v9-x" src="/assets/images/mel-ai/icon-x-close.svg" alt=""><b class="v9-card" style="background-image:url(${art('mel-3-modes')})"></b></div>
      <div class="v9-m v9-rest"><img src="${art('mel-restaurant-clean')}" alt=""></div>
      <div class="v9-m v9-detail"><img src="${art('mel-detail-v2')}" alt=""><img class="v9-go" src="/assets/images/home-thumbs/mel-detail-btn.png" alt=""></div>
      <p class="v9-m v9-cap"><span>Do you like cream or tomato</span><br><span>sauce better?</span></p>
      <i class="v9-m v9-veil"></i>
      <i class="v9-m v9-dot"></i>`);
    phone.querySelector('.tsl-front__bar').lastElementChild.insertAdjacentHTML('beforeend', '<img class="v9-bulb" src="/assets/images/home-thumbs/mel-bulb.png" alt="">');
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
      [2300, 2950, 3200, 12.9, 81.7, 40, 76],     /* Skip */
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

  /* 2. MemeCore. The landing page is today's own thumbnail (its title and city video), never swapped for another picture.
     As on memecore.com, the camera pushes into that city (anchored at the bottom) while the title shrinks and rises,
     which brings the coin to the middle of the screen. The black circle grows out of the coin, over that same city.
     What the circle shows is the recording's own first frame; once the screen is completely dark that same video
     simply starts playing: Meme 2.0, a tap on "Buy $M", a quiet arrival at "Listed Exchanges", a camera push and
     one big coin burst. The camera snaps back and the endless white turns out to be the site's rounded card; the card
     lifts away into the full exchange layout, which dissolves into the landing page. */
  (() => {
    const card = cardWith('.tsm-browser');
    if (!card) return;
    const browser = card.querySelector('.tsm-browser');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const src = '/assets/images/home-thumbs/meme-film-v15';
    browser.insertAdjacentHTML('beforeend', `
      <i class="v13-dim"></i>
      <div class="v13-reveal"><video class="v13-film" muted playsinline preload="auto" aria-hidden="true" src="${src}.webm"></video></div>
      <i class="v9-dot v15-dot"></i>`);
    const q = s => browser.querySelector(s);
    const dim = q('.v13-dim'), reveal = q('.v13-reveal'), film = q('.v13-film');
    /* coloured light behind the frame: quiet on the landing page, it blooms as the screen turns dark, then settles back */
    const scene = card.querySelector('.thumb-scene--memecore');
    scene.insertAdjacentHTML('afterbegin', '<div class="v15-light" aria-hidden="true"><i></i><i></i><i></i></div><i class="v15-grain" aria-hidden="true"></i>');
    const light = scene.querySelector('.v15-light'), dot = q('.v15-dot');
    /* the real tap on "Buy $M", on the film's own clock (s); x, y are the button in the browser frame's pixels.
       The dissolve back starts after a short look at the full layout, coins still falling */
    const BUY = { press: 2.9, release: 3.143, x: 327.8, y: 11 }, DISSOLVE = 7.78;
    const tap = c => {
      const near = smooth(ramp(c, BUY.press - .5, BUY.press - .1));          /* the touch glides in, presses, lifts away */
      const press = ramp(c, BUY.press - .07, BUY.press) * (1 - ramp(c, BUY.release, BUY.release + .12));
      dot.style.left = BUY.x + 'px'; dot.style.top = BUY.y + 'px';
      dot.style.opacity = ramp(c, BUY.press - .5, BUY.press - .25) * (1 - ramp(c, BUY.release + .1, BUY.release + .35));
      dot.style.transform = `translate(${-26 * (1 - near)}px, ${24 * (1 - near)}px) scale(${1 - .18 * press})`;
    };
    const title = browser.querySelector('.tsm-browser__title');
    const city = browser.querySelector('.tsm-browser__video');
    browser.querySelector('.tsm-browser__header').src = '/assets/images/home-thumbs/meme-nav.webp';
    browser.classList.add('v14');
    browser.insertAdjacentHTML('afterend', '<i class="tsm-browser v15-edge" aria-hidden="true"></i>');
    browser.nextElementSibling.style.height = getComputedStyle(browser).height;   /* the narrow-screen scaling hangs from the bottom */

    const HOLD = 3000, ZOOM = 1500, OPEN = 1150, GROW = OPEN + 1300, BACK = 550;      /* ms */
    const clamp = x => Math.min(1, Math.max(0, x)), ramp = (t, a, b) => clamp((t - a) / (b - a));
    const smooth = x => x * x * x * (x * (6 * x - 15) + 10);
    const glide = x => x * x * (3 - 2 * x);                              /* steady, like a scroll */
    const punch = x => x < .5 ? 4 * x * x * x : 1 - 4 * (1 - x) ** 3;    /* gathers, rushes, lands */
    /* in the browser frame's own pixels. At 2x the coin sits in the middle of the screen, so the circle and the words are centred */
    const ZOOMED = 2, BASE = 245, TO = [237.4, 126], FULL = 285;
    const coin = s => [237.4 + 2.6 * s, BASE - 57 * s];

    const intro = t => {
      const z = punch(ramp(t, 0, ZOOM));
      const s = Math.pow(ZOOMED, z);                                     /* equal steps feel equally fast */
      city.style.transform = z ? `translate(-50%, -50%) scale(${s})` : '';
      /* the title gets smaller and leaves upwards, gone before the city reaches it */
      const lift = glide(ramp(t, 0, 600));
      title.style.transform = lift ? `translateY(${-30 * lift}px) scale(${1 - .38 * lift})` : '';
      title.style.opacity = lift ? 1 - glide(ramp(t, 60, 440)) : '';
      const g = ramp(t, OPEN, GROW);
      const r = g <= 0 ? 0 : FULL * (.2 * smooth(clamp(g / .42)) + .8 * smooth(ramp(g, .34, 1)));   /* a small dot first, then the sweep */
      const k = smooth(ramp(r, 20, 170)), from = coin(s);
      const x = from[0] + (TO[0] - from[0]) * k, y = from[1] + (TO[1] - from[1]) * k;
      reveal.style.visibility = r > 0 ? 'visible' : 'hidden';
      reveal.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
      film.style.opacity = ramp(r, 78, 122);                               /* the circle is empty first, then MEME 2.0 */
      dim.style.opacity = .52 * ramp(r, 4, 95);
      light.classList.toggle('is-lit', t >= OPEN - 250);
    };
    const landing = () => { title.style.transform = title.style.opacity = city.style.transform = ''; dim.style.opacity = 0; };
    const reset = () => {
      landing();
      reveal.style.visibility = 'hidden'; reveal.style.clipPath = reveal.style.opacity = '';
      film.style.opacity = 0;
      light.classList.remove('is-lit');
      dot.style.opacity = 0;
    };

    let phase = 'hold', clock = 0, last = null, visible = false;
    const to = name => { phase = name; clock = 0; };
    const step = dt => {
      clock += dt;
      if (phase === 'hold') {
        if (clock >= HOLD && film.readyState >= 3) to('intro');       /* not loaded yet: stay on the landing page */
      } else if (phase === 'intro') {
        intro(Math.min(clock, GROW));
        if (clock >= GROW + 60) {                                          /* fully dark: the same video simply starts */
          reveal.style.clipPath = 'none'; film.style.opacity = 1; dim.style.opacity = 0;
          to('film');
          film.play().catch(() => { reset(); to('hold'); });
        }
      } else if (phase === 'film') {
        const c = film.currentTime;
        tap(c);
        light.classList.toggle('is-lit', c < BUY.release);             /* bright only while Meme 2.0 is explained */
        if (c >= DISSOLVE || film.ended) { landing(); dot.style.opacity = 0; to('back'); }
      } else if (phase === 'back') {                                        /* the layout dissolves into the landing page */
        reveal.style.opacity = 1 - smooth(ramp(clock, 0, BACK));
        if (clock >= BACK) { reset(); film.pause(); film.currentTime = 0; to('hold'); }
      }
    };
    const tick = now => {
      if (!visible) { last = null; return; }
      if (last !== null) step(Math.min(50, now - last));
      last = now; requestAnimationFrame(tick);
    };
    film.addEventListener('error', () => { reset(); to('hold'); });
    reset();
    new IntersectionObserver(es => es.forEach(e => {
      const was = visible; visible = e.isIntersecting;
      if (visible === was) return;
      if (visible) { if (phase === 'film' && !film.ended) film.play().catch(() => {}); requestAnimationFrame(tick); }
      else film.pause();
    })).observe(card);
    window.v9meme = { video: film, state: () => phase, intro, reset, stop: () => { visible = false; film.pause(); } };
  })();

  /* 3. SK: both hands start as the artwork's dashed "wear gloves here" outline. "4-1. Heat-resistant" is touched
     and presses in, the outline goes away, and the same hands are left wearing the black heat-resistant gloves. */
  (() => {
    if (!skArt) return;
    skArt.querySelector('img').src = '/assets/images/home-thumbs/sk-base.webp';
    const S = (x, y, w, h) => pct(x, y, w, h, 1144);
    const img = (cls, src, box) => `<img class="v9-sk ${cls}" src="/assets/images/home-thumbs/${src}" alt="" style="${box}">`;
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
