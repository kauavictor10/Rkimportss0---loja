// RK Imports — banner principal: iPhone 18 Pro Max bordô em 3D.
// A rolagem conduz a câmera por quatro momentos (frente → câmeras →
// lateral → volta completa de 360°). Entre eles o aparelho flutua.
// Em aparelhos mais fracos, a página troca sozinha para a versão leve
// (sequência de imagens), sem travar a navegação.
import { buildPhone, createStage } from './phone3d.js';

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Momentos da animação: p = progresso da rolagem dentro do banner.
const KEYS = [
  { p: 0.00, ry: Math.PI - 0.6, rx: 0.08, rz: 0.05, z: 9.4, x: 1, y: 0 },
  { p: 0.34, ry: Math.PI + 0.55, rx: 0.2, rz: -0.12, z: 6.0, x: 0.55, y: -0.7 },
  { p: 0.67, ry: Math.PI * 1.5 + 0.25, rx: 0.04, rz: 0, z: 8.0, x: 0.8, y: 0 },
  { p: 1.00, ry: Math.PI * 3 - 0.6, rx: 0.08, rz: 0.05, z: 9.4, x: 1, y: 0 },
];
function sample(p) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = ease(clamp01((p - a.p) / (b.p - a.p)));
  const o = {};
  for (const k of ['ry', 'rx', 'rz', 'z', 'x', 'y']) o[k] = lerp(a[k], b[k], t);
  return o;
}

export function mountHero3D({ canvas, getProgress, onSlow }) {
  const stage = createStage(canvas, { transparent: true });
  const { scene, camera, renderer, lights } = stage;
  const phone = buildPhone({ variant: 'plateau-pro', color: 'bordo' });
  scene.add(phone);

  let w = 0, h = 0, mobile = false;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    mobile = w < 760;
    stage.resize(w, h);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(canvas);

  const cur = sample(0);
  let raf = 0;
  let last = performance.now();
  const frames = [];
  let checked = false;
  const t0 = performance.now();

  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) { last = now; return; }
    const dt = now - last; last = now;
    // Mede o desempenho nos primeiros quadros: se estiver pesado, reduz.
    if (!checked) {
      frames.push(dt);
      if (frames.length === 45) {
        const avg = frames.slice(10).reduce((a, b) => a + b, 0) / 35;
        if (avg > 34 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); frames.length = 0; }
        else if (avg > 48) { checked = true; onSlow?.(); return; }
        else checked = true;
      }
    }
    const p = getProgress();
    const target = sample(p);
    const k = Math.min(1, dt / 120);
    for (const key in cur) cur[key] = lerp(cur[key], target[key], k);
    const t = (now - t0) / 1000;
    // No celular o aparelho fica centralizado, abaixo do texto.
    const ox = mobile ? 0 : cur.x;
    const oy = mobile ? cur.y * 0.6 - 1.6 : cur.y;
    phone.rotation.set(cur.rx + Math.sin(t * 0.7) * 0.025, cur.ry + Math.sin(t * 0.45) * 0.06, cur.rz + Math.sin(t * 0.6) * 0.015);
    phone.position.set(ox, oy + Math.sin(t * 1.1) * 0.06, 0);
    camera.position.set(0, 0, mobile ? cur.z + 3.4 : cur.z);
    camera.lookAt(0, 0, 0);
    // A luz dourada acompanha a rotação para varrer as laterais.
    lights.gold.position.set(Math.cos(cur.ry) * 6, -2, Math.sin(cur.ry) * -6);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect(); io.disconnect();
    renderer.dispose();
  };
}
