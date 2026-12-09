// RK Imports — modelo 3D próprio de iPhone, feito em código (Three.js).
// Não usa arquivos de terceiros: corpo, câmeras, botões e tela são geometria
// gerada aqui. Usado no banner principal (ao vivo) e para gerar as imagens
// dos cards (renders salvos em img/render/).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ---------------------------------------------------------------------
// Cores de acabamento (aproximações próprias)
// ---------------------------------------------------------------------
export const FINISH = {
  bordo:          { hex: 0x4a1620, metal: 0.85, rough: 0.34 },
  glacial:        { hex: 0xb7c9d6, metal: 0.75, rough: 0.30 },
  prateado:       { hex: 0xd5d7da, metal: 0.92, rough: 0.26 },
  preto:          { hex: 0x1c1c1f, metal: 0.80, rough: 0.36 },
  'laranja-cosmico': { hex: 0xc8682e, metal: 0.85, rough: 0.32 },
  'azul-profundo':   { hex: 0x2b3a55, metal: 0.85, rough: 0.34 },
  branco:         { hex: 0xeceae6, metal: 0.30, rough: 0.40 },
  'azul-nevoa':   { hex: 0xa9bccd, metal: 0.45, rough: 0.40 },
  salvia:         { hex: 0xa8b49a, metal: 0.45, rough: 0.40 },
  lavanda:        { hex: 0xc7b7da, metal: 0.45, rough: 0.40 },
  rosa:           { hex: 0xe9c6cc, metal: 0.40, rough: 0.40 },
  verde:          { hex: 0xb9c8b0, metal: 0.40, rough: 0.40 },
  azul:           { hex: 0x9fb4c8, metal: 0.40, rough: 0.40 },
  amarelo:        { hex: 0xeee3a8, metal: 0.40, rough: 0.40 },
  ultramarino:    { hex: 0x5b6fd6, metal: 0.45, rough: 0.38 },
  'verde-acinzentado': { hex: 0x8fa8a1, metal: 0.45, rough: 0.40 },
  'meia-noite':   { hex: 0x22252b, metal: 0.55, rough: 0.38 },
  estelar:        { hex: 0xe7e1d6, metal: 0.45, rough: 0.38 },
  vermelho:       { hex: 0xa3192a, metal: 0.50, rough: 0.38 },
  roxo:           { hex: 0xb8a7c9, metal: 0.45, rough: 0.38 },
  grafite:        { hex: 0x4a4b4f, metal: 0.92, rough: 0.28 },
  dourado:        { hex: 0xe5d3b3, metal: 0.92, rough: 0.26 },
  'azul-sierra':  { hex: 0x8aa6c1, metal: 0.92, rough: 0.28 },
  'verde-alpino': { hex: 0x5c6b5a, metal: 0.92, rough: 0.30 },
  'preto-espacial': { hex: 0x2c2b2e, metal: 0.92, rough: 0.28 },
  'roxo-profundo':  { hex: 0x4b3d55, metal: 0.92, rough: 0.28 },
  'titanio-natural': { hex: 0xb5ada2, metal: 0.95, rough: 0.30 },
  'titanio-azul':    { hex: 0x3f4756, metal: 0.95, rough: 0.30 },
  'titanio-branco':  { hex: 0xe3e1dc, metal: 0.95, rough: 0.30 },
  'titanio-preto':   { hex: 0x2e2e30, metal: 0.95, rough: 0.30 },
  'titanio-deserto': { hex: 0xc4ab90, metal: 0.95, rough: 0.30 },
};

// ---------------------------------------------------------------------
// Geometria
// ---------------------------------------------------------------------
function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function slab(w, h, r, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth: Math.max(0.0001, depth - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 28,
  });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
}

// Papel de parede da tela (gerado): ondas suaves prata e dourado.
function wallpaper(tint = '#4a1620') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 1024;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#0d0d10'); g.addColorStop(1, '#16161a');
  x.fillStyle = g; x.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 7; i++) {
    const rg = x.createRadialGradient(256 + Math.sin(i * 1.7) * 220, 140 + i * 130, 10, 256, 140 + i * 130, 330);
    rg.addColorStop(0, i % 3 === 0 ? 'rgba(214,178,104,.55)' : i % 2 ? 'rgba(230,234,242,.42)' : hexA(tint, 0.9));
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = rg; x.fillRect(0, 0, 512, 1024);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function hexA(hex, a) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// Lente: anel metálico + vidro escuro + reflexo interno.
function lens(radius, ringMat, glassMat, innerMat) {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.02, 0.05, 48), ringMat);
  ring.rotation.x = Math.PI / 2; ring.position.z = 0.025;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius * 0.82, 0.052, 48), glassMat);
  glass.rotation.x = Math.PI / 2; glass.position.z = 0.028;
  const inner = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.38, 40), innerMat);
  inner.position.z = 0.0545;
  const shine = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.12, 24), new THREE.MeshBasicMaterial({ color: 0x8fa3c8, transparent: true, opacity: 0.55 }));
  shine.position.set(radius * 0.25, radius * 0.22, 0.0548);
  grp.add(ring, glass, inner, shine);
  return grp;
}

// ---------------------------------------------------------------------
// Monta o aparelho
//   variant: 'plateau-pro' (17 Pro/18 Pro), 'square-pro' (13–16 Pro),
//            'dual-diagonal' (13, 14, 15), 'pill-vertical' (16, 17)
// ---------------------------------------------------------------------
export function buildPhone({ variant = 'plateau-pro', color = 'bordo', big = true } = {}) {
  const f = FINISH[color] || FINISH.prateado;
  const W = big ? 1.62 : 1.5, H = big ? 3.4 : 3.1, D = 0.17, R = 0.27;
  const tint = '#' + f.hex.toString(16).padStart(6, '0');

  const frameMat = new THREE.MeshPhysicalMaterial({ color: f.hex, metalness: f.metal, roughness: f.rough, clearcoat: 0.4, clearcoatRoughness: 0.25 });
  const backMat = new THREE.MeshPhysicalMaterial({ color: f.hex, metalness: Math.min(0.5, f.metal * 0.5), roughness: Math.min(0.6, f.rough + 0.18), clearcoat: 0.7, clearcoatRoughness: 0.45 });
  const plateauMat = new THREE.MeshPhysicalMaterial({ color: f.hex, metalness: f.metal, roughness: f.rough * 0.9, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const ringMat = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(f.hex).lerp(new THREE.Color(0x9a9ea6), 0.55), metalness: 1, roughness: 0.18 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x07080b, metalness: 0.2, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 });
  const innerMat = new THREE.MeshPhysicalMaterial({ color: 0x141a2a, metalness: 0.5, roughness: 0.1, clearcoat: 1 });
  const screenMat = new THREE.MeshPhysicalMaterial({ map: wallpaper(tint), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 });
  screenMat.emissiveMap = screenMat.map; screenMat.emissiveIntensity = 0.55;
  const blackMat = new THREE.MeshPhysicalMaterial({ color: 0x020203, roughness: 0.2, metalness: 0.1, clearcoat: 1 });

  const phone = new THREE.Group();

  // Corpo (moldura)
  const body = new THREE.Mesh(slab(W, H, R, D, 0.05), frameMat);
  phone.add(body);
  // Faixa de antena discreta nas laterais
  const bandMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(f.hex).multiplyScalar(0.55), metalness: 0.4, roughness: 0.6 });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sy]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.03, D * 0.7), bandMat);
    b.position.set(sx * (W / 2 + 0.0005), sy * (H / 2 - 0.42), 0); phone.add(b);
  });

  // Tela (frente)
  const bezel = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(W - 0.05, H - 0.05, R - 0.03), 28), blackMat);
  bezel.position.z = D / 2 + 0.001; phone.add(bezel);
  const scr = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(W - 0.12, H - 0.12, R - 0.07), 28), screenMat);
  // UV da tela de 0..1
  const uv = scr.geometry.attributes.uv; const pos = scr.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (W - 0.12) + 0.5, pos.getY(i) / (H - 0.12) + 0.5);
  scr.position.z = D / 2 + 0.002; phone.add(scr);
  const island = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(0.42, 0.12, 0.06), 20), blackMat);
  island.position.set(0, H / 2 - 0.2, D / 2 + 0.003); phone.add(island);

  // Traseira em vidro
  const back = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(W - 0.06, H - 0.06, R - 0.03), 28), backMat);
  back.rotation.y = Math.PI; back.position.z = -D / 2 - 0.001; phone.add(back);

  // Botões laterais
  const btn = (x, y, h) => {
    const m = new THREE.Mesh(slab(0.03, h, 0.012, 0.07, 0.01), frameMat);
    m.rotation.y = Math.PI / 2; m.position.set(x, y, 0); phone.add(m);
  };
  btn(-W / 2 - 0.01, H / 2 - 0.62, 0.16);         // ação
  btn(-W / 2 - 0.01, H / 2 - 0.95, 0.3);          // volume +
  btn(-W / 2 - 0.01, H / 2 - 1.32, 0.3);          // volume −
  btn(W / 2 + 0.01, H / 2 - 1.05, 0.46);          // lateral
  if (variant === 'plateau-pro' || variant === 'pill-vertical') btn(W / 2 + 0.01, -H / 2 + 1.05, 0.22); // controle da câmera

  // Câmeras (na traseira: z negativo, olhando para -z)
  const cam = new THREE.Group();
  cam.rotation.y = Math.PI; cam.position.z = -D / 2;
  phone.add(cam);
  const add = (obj, x, y, z = 0) => { obj.position.set(-x, y, z); cam.add(obj); return obj; };
  // No grupo girado, x positivo aparece à esquerda vendo por trás: câmeras no canto superior esquerdo (visto de trás).
  const flash = () => new THREE.Mesh(new THREE.CircleGeometry(0.06, 32), new THREE.MeshPhysicalMaterial({ color: 0xf2efe6, roughness: 0.3, clearcoat: 1 }));
  const dot = (r = 0.045) => new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshPhysicalMaterial({ color: 0x0b0b0d, roughness: 0.1, clearcoat: 1 }));

  if (variant === 'plateau-pro') {
    const ph = 1.02;
    const plateau = new THREE.Mesh(slab(W - 0.02, ph, R - 0.02, 0.07, 0.025), plateauMat);
    add(plateau, 0, H / 2 - ph / 2 - 0.005, 0.035);
    const sq = new THREE.Mesh(slab(0.98, 0.98, 0.22, 0.035, 0.012), plateauMat);
    add(sq, W / 2 - 0.58, H / 2 - 0.53, 0.085);
    const r = 0.2;
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.82, H / 2 - 0.3, 0.1);
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.82, H / 2 - 0.77, 0.1);
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.37, H / 2 - 0.54, 0.1);
    add(flash(), -W / 2 + 0.36, H / 2 - 0.3, 0.071);
    add(dot(0.05), -W / 2 + 0.36, H / 2 - 0.62, 0.071);
  } else if (variant === 'square-pro') {
    const sq = new THREE.Mesh(slab(0.98, 1.0, 0.24, 0.05, 0.018), plateauMat);
    add(sq, W / 2 - 0.58, H / 2 - 0.6, 0.025);
    const r = 0.19;
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.36, H / 2 - 0.36, 0.05);
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.36, H / 2 - 0.84, 0.05);
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.8, H / 2 - 0.6, 0.05);
    add(flash(), W / 2 - 0.8, H / 2 - 0.3, 0.051);
    add(dot(0.05), W / 2 - 0.8, H / 2 - 0.9, 0.051);
  } else if (variant === 'dual-diagonal') {
    const sq = new THREE.Mesh(slab(0.82, 0.82, 0.22, 0.045, 0.016), backMat);
    add(sq, W / 2 - 0.5, H / 2 - 0.52, 0.022);
    const r = 0.17;
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.3, H / 2 - 0.32, 0.045);
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.7, H / 2 - 0.72, 0.045);
    add(flash(), W / 2 - 0.72, H / 2 - 0.3, 0.046);
  } else { // pill-vertical
    const pill = new THREE.Mesh(slab(0.48, 0.98, 0.24, 0.045, 0.016), backMat);
    add(pill, W / 2 - 0.4, H / 2 - 0.62, 0.022);
    const r = 0.17;
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.4, H / 2 - 0.38, 0.045);
    add(lens(r, ringMat, glassMat, innerMat), W / 2 - 0.4, H / 2 - 0.86, 0.045);
    add(flash(), W / 2 - 0.82, H / 2 - 0.4, 0.023);
  }
  return phone;
}

// ---------------------------------------------------------------------
// Cena com iluminação de estúdio (prata e dourado)
// ---------------------------------------------------------------------
export function createStage(canvas, { transparent = true, pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75), preserve = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: transparent, preserveDrawingBuffer: preserve, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 9.2);

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 6); scene.add(key);
  const silver = new THREE.DirectionalLight(0xdfe4ec, 2.6); silver.position.set(-5, 2, -4); scene.add(silver);
  const gold = new THREE.DirectionalLight(0xd9b56c, 2.2); gold.position.set(5, -2, -5); scene.add(gold);
  const fill = new THREE.AmbientLight(0xffffff, 0.15); scene.add(fill);

  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  return { THREE, renderer, scene, camera, resize, lights: { key, silver, gold } };
}
