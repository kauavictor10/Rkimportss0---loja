// RK Imports — movimento da loja.
// Lenis (rolagem suave, ~10 KB) + animações nativas (IntersectionObserver,
// transições CSS e um único loop de rolagem). Sem GSAP/Framer: o resultado é o
// mesmo tipo de efeito com menos peso no celular. Tudo é desligado quando o
// visitante pede "reduzir movimento" no sistema.

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = matchMedia('(hover: none)').matches;

let lenis = null;
let io = null;
const parallaxEls = new Set();
let ticking = false;
const listeners = new Set();

// ---------------------------------------------------------------------
// Rolagem suave
// ---------------------------------------------------------------------
export async function initSmoothScroll() {
  if (reduced || touch) return;
  try {
    const { default: Lenis } = await import('https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.mjs');
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
    document.documentElement.classList.add('lenis');
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  } catch { /* sem Lenis: rolagem nativa */ }
}
export function scrollTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate });
  else window.scrollTo(0, 0);
}
export function scrollToEl(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -80 });
  else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
}

// ---------------------------------------------------------------------
// Um só loop de rolagem: progresso, cabeçalho e parallax
// ---------------------------------------------------------------------
export function onScroll(fn) { listeners.add(fn); return () => listeners.delete(fn); }

function frame() {
  ticking = false;
  const y = window.scrollY;
  const vh = window.innerHeight;
  for (const fn of listeners) fn(y, vh);
  if (reduced) return;
  for (const el of parallaxEls) {
    if (!el.isConnected) { parallaxEls.delete(el); continue; }
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const speed = Number(el.dataset.speed) || 0.15;
    const offset = (r.top + r.height / 2 - vh / 2) * speed;
    el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  }
}
const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
window.addEventListener('scroll', request, { passive: true });
window.addEventListener('resize', request);

// ---------------------------------------------------------------------
// Surgimento na rolagem
// ---------------------------------------------------------------------
// data-reveal="up" | "fade" | "mask" | "text" | "stagger" | "scale"
// data-delay="120" (ms) opcional.
function splitWords(el) {
  if (el.dataset.split === 'done') return;
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  el.dataset.split = 'done';
}

export function setupReveals(root = document) {
  const els = root.querySelectorAll('[data-reveal]:not(.in)');
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
  } else {
    document.documentElement.classList.add('has-motion');
    if (!io) {
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target;
          const d = Number(el.dataset.delay || 0);
          if (d) setTimeout(() => el.classList.add('in'), d); else el.classList.add('in');
          io.unobserve(el);
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    }
    els.forEach((el) => {
      if (el.dataset.reveal === 'text') splitWords(el);
      if (el.dataset.reveal === 'stagger') [...el.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 10)));
      io.observe(el);
    });
  }
  root.querySelectorAll('[data-speed]').forEach((el) => parallaxEls.add(el));
  request();
}

// Revela imediatamente (usado no hero depois da abertura).
export function revealNow(root) {
  root.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.dataset.reveal === 'text') splitWords(el);
    if (el.dataset.reveal === 'stagger') [...el.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 10)));
    io?.unobserve(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
  });
}

// ---------------------------------------------------------------------
// Microinterações
// ---------------------------------------------------------------------
// Brilho que segue o ponteiro nos cards (desktop).
export function bindSheen(root) {
  if (touch || reduced) return;
  root.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.card, .tile');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
}

// Profundidade do hero acompanhando o mouse.
export function bindTilt(stage) {
  if (touch || reduced || !stage) return;
  const layers = [...stage.querySelectorAll('[data-depth]')];
  stage.closest('section').addEventListener('pointermove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    layers.forEach((l) => {
      const d = Number(l.dataset.depth);
      l.style.translate = `${(x * d * 30).toFixed(1)}px ${(y * d * 22).toFixed(1)}px`;
    });
  });
}
