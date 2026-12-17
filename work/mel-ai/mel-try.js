/* Mel "Try it": tap through nudge -> Interactive mode home -> Fancy Restaurant -> date video + suggested reply */
(function () {
  var stage = document.getElementById('mg-try-stage');
  if (!stage) return;
  var steps = document.querySelectorAll('.mg-try__steps li');
  var layers = stage.querySelectorAll('.mg-try__layer');
  var video = stage.querySelector('.mg-try__video');
  var replay = document.querySelector('.mg-try__replay');
  var timers = [];

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function go(n) {
    clearTimers();
    stage.setAttribute('data-step', n);
    stage.classList.remove('is-sub', 'is-chip');
    layers.forEach(function (l) {
      var k = Number(l.getAttribute('data-layer'));
      l.classList.toggle('is-on', n === 4 ? k === 3 : k === n);
    });
    stage.classList.toggle('is-date', n === 4);
    steps.forEach(function (s) { s.classList.toggle('is-on', Number(s.getAttribute('data-step')) <= n); });
    replay.hidden = n !== 4;
    if (n === 4) {
      video.currentTime = 0;
      var p = video.play(); if (p && p.catch) p.catch(function () {});
      timers.push(setTimeout(function () { stage.classList.add('is-sub'); }, 700));
      timers.push(setTimeout(function () { stage.classList.add('is-chip'); }, 2100));
    } else {
      video.pause();
    }
  }

  stage.addEventListener('click', function (e) {
    var b = e.target.closest('.mg-try__hot');
    if (!b) return;
    go(Number(b.getAttribute('data-go')));
  });
  replay.addEventListener('click', function () { go(1); });
  go(1);
})();
