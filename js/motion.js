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

  function snow(canvas) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0;
    var h = 0;
    var bits = [];

    function flake(anywhere) {
      var depth = Math.random();
      return {
        x: Math.random() * (w + 80) - 40,
        y: anywhere ? Math.random() * h : -12 - Math.random() * 40,
        r: 0.7 + depth * 2.2,
        speed: 0.28 + depth * 0.85,
        drift: 0.35 + depth * 0.7,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + depth * 0.5
      };
    }

    function resize() {
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.max(50, Math.min(180, (w * h) / 14000)));
      bits = [];
      for (var i = 0; i < count; i++) bits.push(flake(true));
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < bits.length; i++) {
        var d = bits[i];
        d.y += d.speed;
        d.x += Math.sin(d.y * 0.02 + d.phase) * d.drift;
        if (d.y - d.r > h || d.x < -60 || d.x > w + 60) {
          var next = flake(false);
          d.x = next.x;
          d.y = next.y;
          d.r = next.r;
          d.speed = next.speed;
          d.drift = next.drift;
          d.phase = next.phase;
          d.alpha = next.alpha;
        } else {
          ctx.fillStyle = 'rgba(255,42,46,' + d.alpha + ')';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(frame);
    }

    resize();
    addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  snow(document.getElementById('heroDrops'));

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
