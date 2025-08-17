(function () {
  'use strict';

  // ---------- Age & Year ----------
  const birthYear = window.__BIRTH_YEAR__ || 2005;
  const now = new Date();
  const currentYear = now.getFullYear();
  const age = currentYear - birthYear;
  const ageEl = document.getElementById('age');
  const yearEl = document.getElementById('year');
  if (ageEl) ageEl.textContent = age;
  if (yearEl) yearEl.textContent = currentYear;

  // ---------- Typewriter ----------
  const roles = ['Cybersecurity Student', 'Cybersecurity Enthusiast'];
  const tw = document.getElementById('typewriter');
  let ri = 0, ci = 0, deleting = false;

  function tick() {
    if (!tw) return;
    const full = roles[ri];
    if (!deleting) {
      ci++;
      tw.textContent = full.slice(0, ci);
      if (ci === full.length) { deleting = true; setTimeout(tick, 1200); return; }
      setTimeout(tick, 55 + Math.random() * 60);
    } else {
      ci--;
      tw.textContent = full.slice(0, ci);
      if (ci === 0) { deleting = false; ri = (ri + 1) % roles.length; setTimeout(tick, 400); return; }
      setTimeout(tick, 35 + Math.random() * 40);
    }
  }
  tick();

  // ---------- Cursor trail (smooth) ----------
  const TRAIL_COUNT = 12;
  const trailEls = [];
  let mouseX = -9999, mouseY = -9999;

  for (let i = 0; i < TRAIL_COUNT; i++) {
    const d = document.createElement('div');
    d.className = 'cursor-trail';
    d.style.position = 'fixed';
    d.style.left = '-100px';
    d.style.top = '-100px';
    d.style.pointerEvents = 'none';
    d.style.zIndex = '9999';
    d.style.transition = 'transform 0.12s linear, opacity 0.4s ease';
    d.style.opacity = String(1 - i / (TRAIL_COUNT + 1));
    document.body.appendChild(d);
    trailEls.push({ el: d, x: mouseX, y: mouseY });
  }

  window.addEventListener('mousemove', (e) => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function updateTrails() {
    let prevX = mouseX, prevY = mouseY;
    for (let i = 0; i < trailEls.length; i++) {
      const t = trailEls[i];
      t.x = lerp(t.x, prevX, 0.18 + i * 0.02);
      t.y = lerp(t.y, prevY, 0.18 + i * 0.02);
      t.el.style.transform = `translate3d(${t.x - t.el.offsetWidth / 2}px, ${t.y - t.el.offsetHeight / 2}px, 0)`;
      prevX = t.x; prevY = t.y;
    }
    requestAnimationFrame(updateTrails);
  }
  requestAnimationFrame(updateTrails);

  // ---------- Project cards: follow + shine + 3D (with lag) ----------
  document.querySelectorAll('.project').forEach((card) => {
    let rect = null;
    const content = card.querySelector('.project-content') || card;
    const shine = card.querySelector('.project-shine');

    // state for lagged shine position (0..1)
    const state = { tx: 0.5, ty: 0.5, cx: 0.5, cy: 0.5, visible: false };

    function onMove(e) {
      rect = rect || card.getBoundingClientRect();
      state.tx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      state.ty = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
      state.visible = true;

      const rotY = (state.tx - 0.5) * 10;
      const rotX = (0.5 - state.ty) * 10;
      content.style.transform = `translateZ(6px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }

    function onLeave() {
      rect = null;
      state.visible = false;
      content.style.transform = '';
    }

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);

    // animate lagged shine per-card
    (function animate() {
      // lerp current toward target
      state.cx = lerp(state.cx, state.tx, 0.12);
      state.cy = lerp(state.cy, state.ty, 0.12);

      if (shine) {
        shine.style.setProperty('--mouse-x', `${(state.cx * 100).toFixed(2)}%`);
        shine.style.setProperty('--mouse-y', `${(state.cy * 100).toFixed(2)}%`);
        shine.style.opacity = state.visible ? '1' : '0';
      }

      requestAnimationFrame(animate);
    })();
  });

  // ---------- Reveal observer (single) ----------
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) en.target.classList.add('visible'); });
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ---------- Tilt for non-project elements ----------
  document.querySelectorAll('.tilt:not(.project)').forEach((card) => {
    let rect = null;
    function update(e) {
      rect = rect || card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      card.style.transform = `rotateX(${(-dy * 8).toFixed(2)}deg) rotateY(${(dx * 8).toFixed(2)}deg) translateY(-2px)`;
    }
    function reset() { rect = null; card.style.transform = ''; }
    card.addEventListener('mousemove', update);
    card.addEventListener('mouseleave', reset);
  });

  // ---------- Back to top ----------
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    });
    backToTop.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  // ---------- Smooth internal links ----------
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });

})();