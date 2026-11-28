(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ————— reveals ————— */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ————— gallery ————— */
  var track = document.getElementById('track');
  var counter = document.getElementById('counter');
  var ringFg = document.querySelector('.ring-fg');
  var pieces = Array.prototype.slice.call(track.querySelectorAll('.piece'));
  var total = pieces.length;
  var CIRC = 119.4;
  var ticking = false;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function update() {
    ticking = false;
    var max = track.scrollWidth - track.clientWidth;
    var x = track.scrollLeft;
    var frac = max > 0 ? x / max : 0;
    ringFg.style.strokeDashoffset = String(CIRC * (1 - frac));

    var mid = x + track.clientWidth / 2;
    var idx = 0;
    for (var i = 0; i < total; i++) {
      var c = pieces[i].offsetLeft + pieces[i].offsetWidth / 2;
      if (c <= mid) idx = i;
    }
    counter.textContent = pad(idx + 1) + ' / ' + pad(total);

    if (!reduce && window.matchMedia('(pointer: fine)').matches) {
      var center = x + track.clientWidth / 2;
      for (var j = 0; j < total; j++) {
        var p = pieces[j];
        var off = (p.offsetLeft + p.offsetWidth / 2 - center) / track.clientWidth;
        var img = p.querySelector('img');
        if (img) img.style.setProperty('--px', (off * -26) + 'px');
      }
    }
  }

  track.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  function step(dir) {
    var w = pieces[0] ? pieces[0].offsetWidth + track.clientWidth * 0.05 : track.clientWidth * 0.7;
    track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
  }
  document.getElementById('prev').addEventListener('click', function () { step(-1); });
  document.getElementById('next').addEventListener('click', function () { step(1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  /* ————— drag to scroll (desktop mice) ————— */
  if (window.matchMedia('(pointer: fine)').matches) {
    var down = false, startX = 0, startL = 0, moved = 0;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = 0;
      startX = e.clientX;
      startL = track.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !track.classList.contains('dragging')) track.classList.add('dragging');
      if (track.classList.contains('dragging')) {
        moved = Math.abs(dx);
        track.scrollLeft = startL - dx;
      }
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      track.classList.remove('dragging');
    });

    /* drag bubble follows cursor over the track */
    var bubble = document.getElementById('dragBubble');
    if (bubble && !reduce) {
      track.addEventListener('mouseenter', function () { bubble.classList.add('on'); });
      track.addEventListener('mouseleave', function () { bubble.classList.remove('on'); });
      track.addEventListener('mousemove', function (e) {
        bubble.style.left = e.clientX + 'px';
        bubble.style.top = e.clientY + 'px';
      });
    }
  }
})();
