/* Home hero intro: "Hi, I'm Lydia" lands big, settles to its size, and the rest of the sentence flows in while it is
   still settling (about 1.5s). Once per visit; index.html's head script decides and hides the copy until this starts */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('intro-pending')) return;          /* already seen, reduced motion, or loaded too late */
  const h1 = document.querySelector('.hero__headline'), sub = document.querySelector('.hero__sub');
  const person = h1 && h1.querySelector('.hero__emoji--wave');
  if (!person || !sub) { root.classList.remove('intro-pending'); return; }
  const SIZE = 1.6;

  const play = () => {
    if (!root.classList.contains('intro-pending')) return;        /* the safety timer already showed the page */
    if (window.scrollY > 10) { root.classList.remove('intro-pending'); return; }

    /* the greeting = everything up to and including the waving person; every later word and emoji becomes its own piece */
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

    root.classList.remove('intro-pending');
    try { sessionStorage.setItem('heroIntro', '1'); } catch (e) {}

    /* never wider than the column, so a phone starts smaller */
    const big = Math.max(1, Math.min(SIZE, h1.clientWidth / hi.offsetWidth));
    const at = (ms, scale, y = 0, extra = {}, easing = 'cubic-bezier(.45,0,.25,1)') =>
      ({ offset: ms / 1150, transform: `translateY(${y}px) scale(${scale})`, easing, ...extra });
    hi.animate([
      at(0, big * .86, 18, { opacity: 0, filter: 'blur(8px)' }, 'cubic-bezier(.2,.8,.25,1)'),
      at(240, big * 1.035, 0, { opacity: 1, filter: 'blur(0px)' }),
      at(390, big),
      at(580, big, 0, {}, 'cubic-bezier(.4,0,.6,1)'),
      at(650, big * 1.018, 0, {}, 'cubic-bezier(.65,0,.2,1)'),     /* a tiny breath in before it lets go */
      at(950, .972),
      at(1060, 1.008),
      at(1150, 1, 0, { opacity: 1, filter: 'blur(0px)' }),
    ], { duration: 970, fill: 'backwards' });

    let delay = 670;
    rest.forEach(el => {
      const emoji = el.nodeName === 'IMG';
      el.animate(emoji ? [
        { opacity: 0, transform: 'translateY(10px) scale(.35) rotate(-12deg)' },
        { opacity: 1, transform: 'translateY(0) scale(1.18) rotate(4deg)', offset: .55 },
        { opacity: 1, transform: 'translateY(0) scale(.95) rotate(-1deg)', offset: .8 },
        { opacity: 1, transform: 'translateY(0) scale(1) rotate(0deg)' },
      ] : [
        { opacity: 0, transform: 'translateY(.42em)', filter: 'blur(7px)' },
        { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
      ], { delay, duration: emoji ? 410 : 360, easing: emoji ? 'ease-out' : 'cubic-bezier(.18,.85,.22,1)', fill: 'backwards' });
      delay += 36;
    });
    sub.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }],
      { delay: delay + 50, duration: 390, easing: 'cubic-bezier(.18,.85,.22,1)', fill: 'backwards' });
  };

  Promise.all([document.fonts.ready, person.decode().catch(() => {})]).then(play);
})();
