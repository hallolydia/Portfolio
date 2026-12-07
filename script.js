// Deployed site only (not local dev): disabled work cards are not clickable
(function () {
  const h = location.hostname;
  const isLocal = h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.local');
  if (isLocal) return;
  document.documentElement.classList.add('is-deployed');
  document.querySelectorAll('.work-card--disabled .work-card__link').forEach(a => {
    a.removeAttribute('href');
    a.setAttribute('aria-disabled', 'true');
    a.setAttribute('tabindex', '-1');
  });
})();

// GNB — stays visible while scrolling down, hides on scroll up
const gnb = document.getElementById('gnb');
const heroInner = document.querySelector('.hero__inner');
let lastScrollY = window.scrollY;
let rafPending = false;
let gnbVisible = true;

window.addEventListener('scroll', () => {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;
    // Visible while scrolling down; hides on a slight scroll up. Always visible near the very top.
    const shouldHide = delta < 0 && currentY > 10;
    const shouldShow = delta > 0 || currentY <= 10;

    if (shouldHide && gnbVisible) {
      // Hide: chewy — a tiny squash down (anticipation), then snaps up
      gnb.style.transition = 'transform 0.38s cubic-bezier(0.55, -0.45, 0.75, 0.15)';
      gnb.classList.add('gnb--hidden');
      mobileNav.classList.remove('open');
      hamburger.classList.remove('open');
      gnbVisible = false;
      // Hero inner floats up with GNB
      if (heroInner) {
        heroInner.style.transition = 'transform 0.28s cubic-bezier(0.4, 0, 1, 0.6)';
        heroInner.style.transform = 'translateY(-28px)';
      }
    } else if (shouldShow && !gnbVisible) {
      // Reveal: chewy spring — overshoots and settles (the bar's --gnb-bleed hides any gap at the top)
      gnb.style.transition = 'transform 0.62s cubic-bezier(0.34, 1.56, 0.64, 1)';
      gnb.classList.remove('gnb--hidden');
      gnbVisible = true;
      // Hero inner settles back with spring
      if (heroInner) {
        heroInner.style.transition = 'transform 0.42s cubic-bezier(0.34, 1.35, 0.64, 1)';
        heroInner.style.transform = 'translateY(0px)';
      }
    }

    lastScrollY = currentY;
    rafPending = false;
  });
}, { passive: true });

// Active nav based on current page path
const currentPath = window.location.pathname;
document.querySelectorAll('.gnb__nav a').forEach(a => {
  const segment = a.getAttribute('href').replace(/\//g, '');
  if (segment && currentPath.includes(segment)) {
    a.classList.add('active');
  }
});

// Nav hover: the label rolls up and a black copy rolls in (same motion as the logo and LinkedIn button)
document.querySelectorAll('.gnb__nav a').forEach(a => {
  const roll = document.createElement('span');
  roll.className = 'gnb__roll';
  const face = document.createElement('span');
  face.className = 'gnb__roll-face';
  while (a.firstChild) face.appendChild(a.firstChild);
  const copy = face.cloneNode(true);
  copy.className = 'gnb__roll-face gnb__roll-face--next';
  copy.setAttribute('aria-hidden', 'true');
  roll.append(face, copy);
  a.appendChild(roll);
});

// Hamburger — toggle open state + animate bars
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
  const isOpen = mobileNav.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
});

mobileNav.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    hamburger.classList.remove('open');
  });
});

// Scroll reveal — fade + slide up, staggered; fires later so user scrolls to see it
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = i * 60;
      setTimeout(() => entry.target.classList.add('visible'), delay);
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.08,
  rootMargin: '0px 0px 0px 0px'
});

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Thumb scenes: on tablet/phone the 616×350 artwork scales to the thumb's height via --ts-scale
// (done in JS because iOS Safari mis-resolves the CSS-only tan(atan2(cqw)) version)
// --ts-scale: fit the scene to the thumb height; --ts-cover: What's next cards cover the thumb width
function setThumbScale(thumb, w, h) {
  thumb.style.setProperty('--ts-scale', (h / 350).toFixed(4));
  thumb.style.setProperty('--ts-cover', Math.max(1.01, w / 616).toFixed(4));
}
if ('ResizeObserver' in window) {
  const thumbScale = new ResizeObserver(entries => {
    entries.forEach(entry => {
      setThumbScale(entry.target, entry.contentRect.width, entry.contentRect.height);
    });
  });
  document.querySelectorAll('.work-card__thumb').forEach(thumb => {
    if (!thumb.querySelector('.thumb-scene')) return;
    setThumbScale(thumb, thumb.offsetWidth, thumb.offsetHeight);
    thumbScale.observe(thumb);
  });
}

// Project thumbnail videos play only while near the screen, so off-screen ones stop decoding during scroll
(function () {
  const videos = document.querySelectorAll('.thumb-scene video');
  if (!videos.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) { e.target.pause(); return; }
      const p = e.target.play();
      if (p && p.catch) p.catch(() => {});
    });
  }, { rootMargin: '200px 0px' });
  videos.forEach(v => io.observe(v));
})();

// Scroll cue — float up + fade out as soon as user starts scrolling
const scrollCue = document.querySelector('.hero__scroll-cue');
if (scrollCue) {
  window.addEventListener('scroll', () => {
    scrollCue.classList.toggle('hero__scroll-cue--hidden', window.scrollY > 10);
  }, { passive: true });
}

// Hero parallax: headline and sub move with scroll (the emoji animate inside their own SVG files)
const heroHeadline = document.querySelector('.hero__headline');
const heroSub      = document.querySelector('.hero__sub');

if (heroHeadline) {
  let hCur = 0, hTgt = 0, hRaf = null;
  let sCur = 0, sTgt = 0, sRaf = null;

  function hTick() {
    hCur += (hTgt - hCur) * 0.028;
    heroHeadline.style.transform = `translateY(${hCur.toFixed(3)}px)`;
    if (Math.abs(hTgt - hCur) > 0.05) hRaf = requestAnimationFrame(hTick);
    else { heroHeadline.style.transform = `translateY(${hTgt}px)`; hRaf = null; }
  }

  function sTick() {
    sCur += (sTgt - sCur) * 0.034;
    heroSub.style.transform = `translateY(${sCur.toFixed(3)}px)`;
    if (Math.abs(sTgt - sCur) > 0.05) sRaf = requestAnimationFrame(sTick);
    else { heroSub.style.transform = `translateY(${sTgt}px)`; sRaf = null; }
  }

  window.addEventListener('scroll', () => {
    const sy  = window.scrollY;
    const vh6 = window.innerHeight * 0.6;

    if (heroHeadline) {
      hTgt = -Math.min(Math.max(sy, 0) / vh6, 1) * 92;
      if (!hRaf) hRaf = requestAnimationFrame(hTick);
    }

    if (heroSub) {
      sTgt = -Math.min(Math.max(sy - 4, 0) / vh6, 1) * 107;
      if (!sRaf) sRaf = requestAnimationFrame(sTick);
    }
  }, { passive: true });
}


// Work pins when its bottom meets the viewport bottom, so Strength covers it on the way up
(function () {
  const work = document.getElementById('work');
  if (!work) return;
  const setStick = () => {
    work.style.setProperty('--work-stick', Math.min(0, window.innerHeight - work.offsetHeight) + 'px');
  };
  setStick();
  window.addEventListener('resize', setStick);
  window.addEventListener('load', setStick);
  if ('ResizeObserver' in window) new ResizeObserver(setStick).observe(work);
})();

// Strength accordion — toggle open/close with aria-expanded
document.querySelectorAll('.strength-item__btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    const body = btn.nextElementSibling;

    btn.setAttribute('aria-expanded', String(!isOpen));
    body.classList.toggle('open', !isOpen);
  });
});

// About "A Few Moments" slider: arrows step one photo; each arrow shows only when there is something that way
(function () {
  const box = document.querySelector('.moments');
  if (!box) return;
  const track = box.querySelector('.beyond-grid');
  const prev = box.querySelector('.moments__arrow--prev');
  const next = box.querySelector('.moments__arrow--next');
  const smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  function update() {
    const max = track.scrollWidth - track.clientWidth;
    const canPrev = track.scrollLeft > 4;
    const canNext = track.scrollLeft < max - 4;
    prev.hidden = !canPrev;
    next.hidden = !canNext;
    box.classList.toggle('can-prev', canPrev);
    box.classList.toggle('can-next', canNext);
    const photo = track.querySelector('.beyond-card__photo');
    box.style.setProperty('--photo-mid', (photo.offsetTop + photo.offsetHeight / 2) + 'px');
  }
  function step(dir) {
    const [a, b] = track.children;
    track.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: smooth });
  }
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
})();

// Email copy button — click anywhere on button to copy & show "Copied!"
document.querySelectorAll('.footer__email-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const email = btn.dataset.email;
    const action = btn.querySelector('.footer__email-action');
    const finish = () => {
      action.textContent = 'Copied!';
      btn.classList.add('copied');
      setTimeout(() => {
        action.textContent = 'Copy';
        btn.classList.remove('copied');
      }, 2000);
    };
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(finish);
    } else {
      // Fallback for older browsers
      const ta = Object.assign(document.createElement('textarea'), { value: email });
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      finish();
    }
  });
});

// Custom cursor — 12px dot that follows with a spring (slight overshoot + squash across the motion),
// morphing into a text bar (height = font size) when over text, and a jelly arrow disc over clickables. Mouse/trackpad only.
(function initCursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<div class="cursor__shape"></div>';
  document.body.appendChild(cursor);

  const STIFFNESS = 600; // spring pull toward the pointer
  const DAMPING   = 24;  // < critical → bouncy overshoot that settles quickly
  let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0;
  let isText = false, isLink = false, started = false, raf = 0, last = 0;

  const CLICKABLE = 'a[href], button:not(:disabled), [role="button"]:not([aria-disabled="true"]), summary, label[for], input[type="submit"], input[type="button"], .strength-item__btn';

  // Arrow disc over anything clickable; the navigation bar, View All and the small social icons keep the native hand cursor instead
  function setTarget(el) {
    const hit = el && el.closest ? el.closest(CLICKABLE) : null;
    const inGnb = !!(hit && hit.closest('.gnb, .more-btn, .footer__social-btn, .about-connect__icons')); // native-hand zones
    // Video cards and My Strength keep the plain dot: their own icon (corner arrow, plus) reacts instead
    const keepDot = !!(hit && hit.closest('.lab-item--motion, .strength-item__btn, .moments__arrow, .case-modal__close'));
    isLink = !!hit && !inGnb && !keepDot;
    cursor.classList.toggle('is-link', isLink);
    cursor.classList.toggle('is-gnb', inGnb);
    if (!isLink) cursor.classList.remove('is-press', 'is-pop');
  }

  // Over a glyph of text (not links/buttons or big section titles)? Returns its font size, else 0.
  function textSizeAt(px, py) {
    let node, offset;
    if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(px, py);
      if (!pos) return 0;
      node = pos.offsetNode; offset = pos.offset;
    } else if (document.caretRangeFromPoint) {
      const r = document.caretRangeFromPoint(px, py);
      if (!r) return 0;
      node = r.startContainer; offset = r.startOffset;
    } else return 0;
    if (!node || node.nodeType !== 3 || !node.textContent.trim()) return 0;
    const el = node.parentElement;
    if (!el || el.closest('a, button, [role="button"], input, textarea, select, .section__title')) return 0;
    const range = document.createRange();
    for (const o of [offset, offset - 1]) {
      if (o < 0 || o >= node.length) continue;
      range.setStart(node, o);
      range.setEnd(node, o + 1);
      for (const rc of range.getClientRects()) {
        if (px >= rc.left - 1 && px <= rc.right + 1 && py >= rc.top && py <= rc.bottom) {
          return parseFloat(getComputedStyle(el).fontSize) || 0;
        }
      }
    }
    return 0;
  }

  // White ring, only where the whole backdrop is so dark (black, navy) that the dot would disappear.
  // Reads what is really painted under the pointer: background colours, gradients, image and video pixels.
  const DARK_BELOW = 0.05;   // relative luminance
  const pixel = document.createElement('canvas');
  pixel.width = pixel.height = 1;
  const pen = pixel.getContext('2d', { willReadFrequently: true });

  function mediaColor(el, px, py, cs) {
    const w = el.videoWidth || el.naturalWidth || el.width, h = el.videoHeight || el.naturalHeight || el.height;
    const r = el.getBoundingClientRect();
    if (!w || !h || !r.width || !r.height) return null;
    let kx = r.width / w, ky = r.height / h;
    if (cs.objectFit === 'cover') kx = ky = Math.max(kx, ky);
    if (cs.objectFit === 'contain') kx = ky = Math.min(kx, ky);
    const [ox, oy] = cs.objectPosition.split(' ').map(v => v.endsWith('%') ? parseFloat(v) / 100 : 0.5);
    const sx = (px - r.left - (r.width - w * kx) * ox) / kx, sy = (py - r.top - (r.height - h * ky) * oy) / ky;
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) return null;
    try {
      pen.clearRect(0, 0, 1, 1);
      pen.drawImage(el, Math.floor(sx), Math.floor(sy), 1, 1, 0, 0, 1, 1);
      const d = pen.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    } catch (e) { return null; }   // cross-origin or not decoded yet
  }

  const rgbaList = str => (str.match(/rgba?\([^)]+\)/g) || []).map(c => {
    const n = c.match(/[\d.]+/g).map(Number);
    return [n[0], n[1], n[2], n.length > 3 ? n[3] : 1];
  });

  function layersOf(el, px, py, cs) {
    const out = [];
    if (el.tagName === 'IMG' || el.tagName === 'VIDEO' || el.tagName === 'CANVAS') {
      const c = mediaColor(el, px, py, cs);
      if (c) out.push(c);
    }
    if (cs.backgroundImage.includes('gradient(')) {   // average of the opaque-ish stops is enough to tell dark from not
      const stops = rgbaList(cs.backgroundImage);
      const weight = stops.reduce((a, c) => a + c[3], 0);
      if (weight) out.push([0, 1, 2].map(i => stops.reduce((a, c) => a + c[i] * c[3], 0) / weight).concat(weight / stops.length));
    }
    const base = rgbaList(cs.backgroundColor)[0];
    if (base) out.push(base);
    return out;
  }

  function opacityOf(el) {
    let o = 1;
    for (let n = el; n && n.nodeType === 1 && o > 0.02; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
    return o;
  }

  function isDarkPoint(px, py) {
    const rgb = [0, 0, 0];
    let left = 1;   // how much of what is underneath still shows through
    for (const el of document.elementsFromPoint(px, py)) {
      if (cursor.contains(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden') continue;
      const layers = layersOf(el, px, py, cs);
      if (!layers.length) continue;
      const o = opacityOf(el);
      for (const c of layers) {
        const a = c[3] * o * left;
        for (let i = 0; i < 3; i++) rgb[i] += c[i] * a;
        left -= a;
      }
      if (left < 0.05) break;
    }
    const lin = rgb.map(v => { const u = (v + 255 * left) / 255; return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4); });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2] < DARK_BELOW;
  }

  let toneAt = 0, toneTimer = 0;
  function checkTone() {
    toneAt = performance.now(); toneTimer = 0;
    if (!started || isLink || !cursor.classList.contains('is-visible')) return;
    const root = document.documentElement;
    root.classList.add('cursor-probe');   // lets the hit test see overlays that ignore the pointer
    // the surroundings, not one pixel: a small dark detail inside a picture must not switch the ring on
    const dark = [[0, 0], [-16, 0], [16, 0], [0, -16], [0, 16]].filter(([dx, dy]) => isDarkPoint(tx + dx, ty + dy)).length >= 4;
    root.classList.remove('cursor-probe');
    cursor.classList.toggle('is-dark', dark);
  }
  function queueTone() {
    if (!toneTimer) toneTimer = setTimeout(checkTone, Math.max(0, 90 - (performance.now() - toneAt)));
  }
  setInterval(() => { if (!document.hidden) queueTone(); }, 250);   // videos change under a resting pointer

  function render() {
    let t = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (!isText && !isLink && !reduceMotion) { // the disc has its own jelly motion
      const speed = Math.hypot(vx, vy);
      const s = Math.min(speed / 2600, 0.3);
      if (s > 0.01) {
        const a = Math.atan2(vy, vx);
        t += ` rotate(${a}rad) scale(${(1 - s * 0.5).toFixed(3)}, ${(1 + s).toFixed(3)}) rotate(${-a}rad)`;
      }
    }
    cursor.style.transform = t;
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000 || 0.016, 1 / 30);
    last = now;
    if (reduceMotion) {
      x = tx; y = ty; vx = vy = 0;
    } else {
      vx += (STIFFNESS * (tx - x) - DAMPING * vx) * dt;
      vy += (STIFFNESS * (ty - y) - DAMPING * vy) * dt;
      x += vx * dt;
      y += vy * dt;
    }
    render();
    const settled = Math.abs(tx - x) < 0.05 && Math.abs(ty - y) < 0.05 && Math.hypot(vx, vy) < 0.5;
    if (settled) { x = tx; y = ty; vx = vy = 0; render(); raf = 0; return; }
    raf = requestAnimationFrame(tick);
  }

  function wake() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  function setText(size) {
    const next = size > 0;
    if (next) cursor.style.setProperty('--cursor-text-h', `${Math.round(size)}px`);
    if (next !== isText) {
      isText = next;
      cursor.classList.toggle('is-text', isText);
    }
  }

  window.addEventListener('pointermove', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    if (!started) {
      started = true;
      x = tx; y = ty;
      document.documentElement.classList.add('has-cursor');
    }
    cursor.classList.add('is-visible');
    setTarget(e.target);
    setText(textSizeAt(tx, ty));
    queueTone();
    wake();
  }, { passive: true });

  // Content can move under a still pointer while scrolling. Hit-testing is costly,
  // so check once the scroll pauses instead of on every scroll frame
  let scrollIdle = 0;
  window.addEventListener('scroll', () => {
    if (!started) return;
    clearTimeout(scrollIdle);
    scrollIdle = setTimeout(() => {
      setTarget(document.elementFromPoint(tx, ty));
      setText(textSizeAt(tx, ty));
    }, 100);
  }, { passive: true });


  // Click: squish while held, spring back on release
  window.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !isLink) return;
    cursor.classList.remove('is-pop');
    cursor.classList.add('is-press');
  }, { passive: true });
  function release() {
    if (!cursor.classList.contains('is-press')) return;
    cursor.classList.remove('is-press');
    cursor.classList.add('is-pop'); // stays until the pointer leaves, so the pop-in does not replay
  }
  ['pointerup', 'pointercancel', 'dragend'].forEach(type => window.addEventListener(type, release, { passive: true }));
  window.addEventListener('blur', release);

  document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('mouseenter', () => { if (started) cursor.classList.add('is-visible'); });
})();

// What's Next cards: videos stay unloaded until the section is near the viewport,
// so the extra thumbnails never slow down the case study itself.
(function initWhatsNextVideos() {
  const videos = document.querySelectorAll('.whats-next video[data-wn-lazy]');
  if (!videos.length) return;
  const start = v => {
    v.preload = 'auto';
    v.load();
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  if (!('IntersectionObserver' in window)) { videos.forEach(start); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      start(e.target);
    });
  }, { rootMargin: '400px 0px' });
  videos.forEach(v => io.observe(v));
})();

// Analytics events (GA4 + Clarity): readable names for what gets clicked.
// gtag and clarity only send from lydia-oh.com and never from the owner's opted-out browsers (see the head snippet).
(function initAnalyticsEvents() {
  const track = (name, params) => {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, Object.assign({ transport_type: 'beacon' }, params));
    }
    // Clarity events take a name only, so the item goes into the name (e.g. "project_click: MemeCore")
    if (typeof window.clarity === 'function') {
      window.clarity('event', params && params.item ? name + ': ' + params.item : name);
    }
  };
  const clean = s => (s || '').replace(/\s+/g, ' ').trim();
  const labelOf = el => clean(el.dataset.text || el.getAttribute('aria-label') || el.textContent);
  const PROJECTS = { memecore: 'MemeCore', 'mel-ai': 'Mel', 'sk-hmi': 'SK', sk: 'SK', spot: 'SPOT', 'security-collab': 'INSS' };
  const NAVI = { Work: 'Navi_Work', About: 'Navi_About', Lab: 'Navi_Play', Play: 'Navi_Play' };

  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('a, button');
    if (!el) return;
    const href = el.getAttribute('href') || '';
    const inGnb = !!el.closest('.gnb');
    const path0 = location.pathname;
    const where = el.closest('.gnb__mobile-nav') ? 'mobile_menu'
      : inGnb ? 'navi'
      : el.closest('.footer') ? 'footer'
      : /^\/about/.test(path0) ? 'about_page'
      : /^\/article/.test(path0) ? 'article_page'
      : /^\/(lab|play)/.test(path0) ? 'play_page'
      : 'page';

    // Project cards: home grid, Work list, What's Next
    if (el.matches('.work-card__link')) {
      const slug = (href.match(/work\/([^/]+)/) || [])[1] || href;
      const path = location.pathname.replace(/index\.html$/, '');
      const placement = el.closest('.whats-next') ? 'whats_next' : path === '/' ? 'home' : path === '/work/' ? 'work_list' : 'other';
      track('project_click', { item: PROJECTS[slug] || slug, placement });
      return;
    }
    // Resume (opens the Drive file)
    if (/drive\.google\.com/.test(href)) { track('Navi_Resume', { placement: where }); return; }
    // LinkedIn: one event for every LinkedIn button (navi, mobile menu, footer, About page, Article page)
    if (/linkedin\.com/.test(href)) { track('Linkedin', { placement: where }); return; }
    // Navigation bar
    if (inGnb) {
      if (el.matches('.gnb__hamburger')) return;
      if (el.matches('.gnb__logo')) { track('Navi_Home', { placement: where }); return; }
      const label = labelOf(el);
      track(NAVI[label] || ('Navi_' + label.replace(/\W+/g, '_')), { placement: where });
      return;
    }
    // Footer and other social links
    if (el.matches('.footer__email-btn')) { track('email_copy', { placement: 'footer' }); return; }
    // Lab items are Behance links: counted as lab_item_click (which work) and as a Behance click
    if (el.matches('.lab-item[href]')) {
      const t = el.querySelector('.lab-item__title');
      track('lab_item_click', { item: clean((t || el).textContent).slice(0, 60) });
      track('Behance', { placement: 'lab_item' });
      return;
    }
    // Every other Behance button (footer, About page icon)
    if (/behance\.net/.test(href)) { track('Behance', { placement: where }); }
  }, true);
})();

// Hero waving person: start the CSS pop when the SVG (and its built-in 6s wave) starts, so they stay in step
(function () {
  const img = document.querySelector('.hero__emoji--wave');
  if (!img) return;
  const sync = () => img.classList.add('is-synced');
  if (img.complete) sync(); else img.addEventListener('load', sync, { once: true });
})();

// Hero emoji: hover (or tap) replays that emoji's own motion right away.
// Reloading the SVG with a new fragment (#h1 / #h2) restarts its built-in loop; the arm and sun files
// use that fragment to start just before their action.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.hero__emoji').forEach((img) => {
    let n = 0;
    let last = 0;
    const replay = () => {
      const now = performance.now();
      if (now - last < 600) return;
      last = now;
      if (img.classList.contains('hero__emoji--wave')) {
        img.addEventListener('load', () => {
          img.classList.remove('is-synced'); void img.offsetWidth; img.classList.add('is-synced');
        }, { once: true });
      }
      n = 1 - n;
      img.src = img.src.split('#')[0] + (n ? '#h1' : '#h2');
    };
    img.addEventListener('mouseenter', replay);
    img.addEventListener('click', replay);
  });
})();
