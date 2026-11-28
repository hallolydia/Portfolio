/* Motion cards: play only while on screen. With "reduce motion" the poster (a still frame) stays. */
(function () {
  var clips = document.querySelectorAll('.lab-item__video');
  if (!clips.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    clips.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
    return;
  }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if (!('IntersectionObserver' in window)) { clips.forEach(play); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); });
  }, { rootMargin: '200px 0px' });
  clips.forEach(function (v) { io.observe(v); });
})();
