// Videos with data-hold: freeze on the last frame for N ms, then replay
document.querySelectorAll('video[data-hold]').forEach((video) => {
  const hold = Number(video.dataset.hold) || 0;
  video.addEventListener('ended', () => {
    setTimeout(() => {
      video.currentTime = 0;
      video.play();
    }, hold);
  });
});

// Resume Overview animations when they return to the viewport or active tab.
(function () {
  const videos = document.querySelectorAll('.mg-panel.mg-live video');
  if (!videos.length || !('IntersectionObserver' in window)) return;

  const visible = new Set();
  const play = (video) => {
    if (document.hidden) return;
    const playback = video.play();
    if (playback && playback.catch) playback.catch(() => {});
  };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        visible.add(target);
        play(target);
      } else {
        visible.delete(target);
        target.pause();
      }
    });
  }, { rootMargin: '200px 0px' });

  videos.forEach((video) => observer.observe(video));
  document.addEventListener('visibilitychange', () => {
    visible.forEach((video) => document.hidden ? video.pause() : play(video));
  });
})();
