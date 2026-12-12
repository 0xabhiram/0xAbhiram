(function () {
  'use strict';

  document.documentElement.classList.add('motion');

  function show(el) {
    el.classList.add('in');
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        show(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px' });

  var sections = document.querySelectorAll('main > section:not(.hero)');
  sections.forEach(function (el) {
    el.classList.add('lift');
    el.querySelectorAll('.sec-head, .card, .job, .mark, .panel, .log, .about, .actions, .socials').forEach(function (child, i) {
      child.classList.add('piece');
      child.style.transitionDelay = (Math.min(i, 6) * 70) + 'ms';
    });
    io.observe(el);
  });

  function revealVisible() {
    sections.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 48) show(el);
    });
  }

  revealVisible();
  addEventListener('scroll', revealVisible, { passive: true });
  addEventListener('resize', revealVisible);

  var ring = document.getElementById('scrollRing');
  if (ring) {
    var circ = 2 * Math.PI * 16;
    ring.style.strokeDasharray = String(circ);
    function paintRing() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      ring.style.strokeDashoffset = String(circ * (1 - p));
    }
    paintRing();
    addEventListener('scroll', paintRing, { passive: true });
    addEventListener('resize', paintRing);
  }

  document.querySelectorAll('.work .shape').forEach(function (shape) {
    var paths = shape.querySelectorAll('.trace path');
    var nibs = shape.querySelectorAll('.trace .nib');
    var quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

    function hidePath(path) {
      var len = path.getTotalLength();
      path._len = len;
      path.style.transition = 'none';
      path.style.strokeDasharray = len + ' ' + len;
      path.style.strokeDashoffset = quiet ? '0' : String(len);
    }

    function resetShape() {
      shape._token = (shape._token || 0) + 1;
      paths.forEach(hidePath);
      nibs.forEach(function (nib) { nib.style.opacity = '0'; });
    }

    function playShape() {
      if (shape._playing) return;
      shape._playing = true;
      var token = (shape._token || 0) + 1;
      shape._token = token;
      paths.forEach(function (path, i) {
        hidePath(path);
        var nib = nibs[i];
        var len = path._len || 1;
        var delay = 60 + i * 280;
        var dur = 3200;
        setTimeout(function () {
          if (shape._token !== token) return;
          path.getBoundingClientRect();
          path.style.transition = 'stroke-dashoffset 3.2s linear';
          path.style.strokeDashoffset = '0';
          if (!nib) return;
          var t0 = performance.now();
          function step(now) {
            if (shape._token !== token) return;
            var t = (now - t0) / dur;
            if (t < 0) t = 0;
            if (t > 1) t = 1;
            var p = path.getPointAtLength(Math.max(0.01, len * t));
            nib.setAttribute('cx', p.x);
            nib.setAttribute('cy', p.y);
            nib.style.opacity = t >= 1 ? '0' : '1';
            if (t < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }, delay);
      });
    }

    paths.forEach(hidePath);
    if (quiet || !('IntersectionObserver' in window)) {
      paths.forEach(function (path) { path.style.strokeDashoffset = '0'; });
      return;
    }
    var watch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.18 && !shape._seen) {
          shape._seen = true;
          playShape();
        } else if (!entry.isIntersecting) {
          shape._seen = false;
          shape._playing = false;
          resetShape();
        }
      });
    }, { threshold: [0, 0.18, 0.45] });
    watch.observe(shape);
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.hero-live').forEach(function (live) { live.pause(); });
    return;
  }

  function snow(canvas, count, pace) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var bits = [];

    var view = { w: 0, h: 0 };
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = canvas.clientWidth || window.innerWidth;
      var h = canvas.clientHeight || window.innerHeight;
      if (w !== view.w || h !== view.h) {
        view.w = w;
        view.h = h;
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.max(1, Math.floor(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return view;
    }

    function seed() {
      bits = [];
      for (var i = 0; i < count; i++) {
        bits.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.7 + Math.random() * 1.5,
          v: pace * (0.45 + Math.random()),
          a: 0.22 + Math.random() * 0.4
        });
      }
    }

    function frame() {
      var box = size();
      ctx.clearRect(0, 0, box.w, box.h);
      for (var i = 0; i < bits.length; i++) {
        var b = bits[i];
        b.y += b.v;
        b.x += Math.sin(b.y * 18) * 0.00035;
        if (b.y > 1.04) {
          b.y = -0.04;
          b.x = Math.random();
        }
        ctx.beginPath();
        ctx.fillStyle = 'rgba(0,214,255,' + b.a + ')';
        ctx.arc(b.x * box.w, b.y * box.h, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    seed();
    addEventListener('resize', seed);
    requestAnimationFrame(frame);
  }

  snow(document.getElementById('heroDrops'), 150, 0.0018);

  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.querySelectorAll('.work .card, .job').forEach(function (card) {
    var host = card.querySelector('.shape') || card;
    var glint = document.createElement('span');
    glint.className = 'glint';
    glint.setAttribute('aria-hidden', 'true');
    host.appendChild(glint);

    var rx = 0;
    var ry = 0;
    var tx = 0;
    var ty = 0;
    var raf = 0;
    var maxY = card.classList.contains('job') ? 10 : 16;
    var maxX = card.classList.contains('job') ? 7 : 12;

    function frame() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      var settled = Math.abs(tx - rx) < 0.04 && Math.abs(ty - ry) < 0.04;
      if (settled && tx === 0 && ty === 0) {
        card.style.transform = '';
        card.style.boxShadow = '';
        raf = 0;
        return;
      }
      var lift = Math.min(18, Math.hypot(rx, ry));
      card.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(' + lift.toFixed(1) + 'px)';
      card.style.boxShadow = '0 ' + (12 + lift).toFixed(0) + 'px 36px rgba(0,0,0,.42)';
      raf = requestAnimationFrame(frame);
    }

    card.addEventListener('pointerenter', function () {
      card.style.transition = 'border-color .25s ease, opacity .2s linear';
    });

    card.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var box = card.getBoundingClientRect();
      var px = (e.clientX - box.left) / box.width;
      var py = (e.clientY - box.top) / box.height;
      ty = (px - 0.5) * maxY * 2;
      tx = (0.5 - py) * maxX * 2;
      card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      var img = card.querySelector('.shape img');
      if (img) {
        img.style.transform = 'translate3d(' + ((0.5 - px) * 12).toFixed(1) + 'px,' + ((0.5 - py) * 8).toFixed(1) + 'px,0) scale(1.05)';
      }
      if (!raf) raf = requestAnimationFrame(frame);
    });

    card.addEventListener('pointerleave', function () {
      tx = 0;
      ty = 0;
      var img = card.querySelector('.shape img');
      if (img) img.style.transform = '';
      if (!raf) raf = requestAnimationFrame(frame);
    });
  });
})();
