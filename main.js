/* ===== MERIDIAN — interactions ===== */

// --- Mobile nav ---
const burger = document.querySelector('.nav-burger');
const links = document.querySelector('.nav-links');
if (burger && links) {
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    links.classList.toggle('open');
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open'); links.classList.remove('open');
  }));
}

// --- Nav scrolled state ---
const nav = document.querySelector('nav');
function navState() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 30); }
window.addEventListener('scroll', navState); navState();

// --- Scroll progress + liquid bottom fill ---
const progress = document.getElementById('progress');
const liquid = document.getElementById('liquid');
function scrollFx() {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  const p = h > 0 ? window.scrollY / h : 0;
  if (progress) progress.style.width = (p * 100) + '%';
  if (liquid) {
    // liquid fills in the last 10% of scroll
    const t = Math.max(0, (p - 0.9) / 0.1);
    liquid.style.height = (t * 22) + 'vh';
  }
}
window.addEventListener('scroll', scrollFx); scrollFx();

// --- IntersectionObserver reveal (staggered) ---
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      const sibs = Array.from(e.target.parentElement.children).filter(c => c.classList.contains(e.target.classList[0]));
      const i = sibs.indexOf(e.target);
      setTimeout(() => e.target.classList.add('in'), (i % 6) * 90);
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.card-3d, .bento-cell, .price-card, .t-card, .svc-item').forEach(el => io.observe(el));

// --- 3D tilt on .card-3d ---
document.querySelectorAll('.card-3d').forEach(card => {
  card.addEventListener('mousemove', (ev) => {
    const r = card.getBoundingClientRect();
    const x = (ev.clientX - r.left) / r.width - 0.5;
    const y = (ev.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(6px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// --- Count-up stats ---
function countUp(el) {
  const target = parseInt(el.dataset.count, 10);
  const dur = 1600; const start = performance.now();
  function tick(now) {
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.firstChild.textContent = Math.floor(eased * target).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
    else el.firstChild.textContent = target.toLocaleString();
  }
  requestAnimationFrame(tick);
}
const statObs = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { countUp(e.target); statObs.unobserve(e.target); } });
}, { threshold: 0.6 });
document.querySelectorAll('.num[data-count]').forEach(el => statObs.observe(el));

// --- Cost calculator ---
const calcType = document.getElementById('calcType');
const calcRange = document.getElementById('calcRange');
const calcRangeVal = document.getElementById('calcRangeVal');
const calcEst = document.getElementById('calcEst');
if (calcType && calcRange && calcEst) {
  const base = { freezone: 5500, mainland: 8200, offshore: 4200, holding: 11500 };
  function recalc() {
    const b = base[calcType.value] || 5500;
    const visas = parseInt(calcRange.value, 10);
    const total = b + visas * 1350;
    if (calcRangeVal) calcRangeVal.textContent = visas + (visas === 1 ? ' visa' : ' visas');
    calcEst.textContent = '$' + total.toLocaleString();
  }
  calcType.addEventListener('change', recalc);
  calcRange.addEventListener('input', recalc);
  recalc();
}

// --- Contact form ---
const form = document.querySelector('.form form');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.style.display = 'none';
    const s = document.querySelector('.success');
    if (s) s.style.display = 'block';
  });
}

// --- Background theatre canvas: drifting aurora gradient + scroll parallax ---
(function () {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
  }
  resize();
  window.addEventListener('resize', resize);

  const blobs = [
    { x: 0.22, y: 0.18, r: 0.5, col: [201,168,106], a: 0.20, sx: 0.00007, sy: 0.00005 },
    { x: 0.80, y: 0.30, r: 0.55, col: [42,74,102], a: 0.22, sx: -0.00006, sy: 0.00008 },
    { x: 0.55, y: 0.82, r: 0.6, col: [156,127,73], a: 0.16, sx: 0.00005, sy: -0.00007 },
    { x: 0.10, y: 0.75, r: 0.45, col: [60,50,38], a: 0.30, sx: 0.00008, sy: 0.00004 }
  ];
  let t = 0, scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; });

  function frame() {
    t += 1;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const par = scrollY * 0.18 * dpr;
    blobs.forEach((b, i) => {
      const cx = (b.x + Math.sin(t * b.sx * 1000 + i) * 0.06) * w;
      const cy = (b.y + Math.cos(t * b.sy * 1000 + i) * 0.06) * h - par * (0.4 + i * 0.15);
      const rad = b.r * Math.min(w, h);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${b.a})`);
      g.addColorStop(1, `rgba(${b.col[0]},${b.col[1]},${b.col[2]},0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  frame();
})();
