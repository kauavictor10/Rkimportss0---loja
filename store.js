// RK Imports — site da loja (estático, compatível com GitHub Pages).
// Os produtos vêm de produtos.js (um único lugar para preços, imagens e
// disponibilidade). Do banco só buscamos, se disponível, o WhatsApp e as
// taxas de parcelamento configurados no CRM.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { LOJA, CATEGORIAS, CORES, PRODUTOS } from './produtos.js';
import * as M from './motion.js';

// ---------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brl = (v) => brlFmt.format(Number(v || 0));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let toastTimer;
function toast(msg, isError = false) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.className = 'toast' + (isError ? ' error' : '');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 3600);
}

// Configurações vindas do CRM (opcional; o site funciona sem elas).
const remote = { whatsapp: null, rates: [] };
fetch(`${SUPABASE_URL}/rest/v1/rpc/store_public_home`, {
  method: 'POST',
  headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
  body: '{}',
}).then((r) => (r.ok ? r.json() : null)).then((h) => {
  if (!h?.settings) return;
  remote.whatsapp = h.settings.whatsapp || null;
  remote.rates = (h.settings.installment_rates || []).map(Number);
  $$('[data-wa-dependent]').forEach((el) => el.removeAttribute('hidden'));
}).catch(() => {});

const whatsapp = () => LOJA.whatsapp || remote.whatsapp;
function waLink(text) { const n = whatsapp(); return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null; }
function openWhatsApp(text) {
  const url = waLink(text);
  if (!url) return toast('O WhatsApp da loja ainda não foi configurado.', true);
  window.open(url, '_blank', 'noopener');
}

// ---------------------------------------------------------------------
// Ícones
// ---------------------------------------------------------------------
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  heart: svg('<path d="M12 20s-7-4.4-9.2-8.6C1.4 8.6 3 5 6.5 5c2 0 3.3 1.1 4 2.3h3C14.2 6.1 15.5 5 17.5 5 21 5 22.6 8.6 21.2 11.4 19 15.6 12 20 12 20z"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  chev: svg('<path d="M9 6l6 6-6 6"/>'),
  bell: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
  seal: svg('<circle cx="12" cy="10" r="6"/><path d="m9 15-1.5 6L12 19l4.5 2L15 15"/>'),
  shield: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>'),
  swap: svg('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
};
const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3.2 28.8l7.1-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.2 1.1 1.1-4.1-.3-.4a10.5 10.5 0 1 1 9.2 5.1zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';

// ---------------------------------------------------------------------
// Produtos
// ---------------------------------------------------------------------
const COND = { lacrado: 'Novo', seminovo: 'Seminovo', novo: 'Novo' };
const COND_LONG = { lacrado: 'Novo (lacrado)', seminovo: 'Seminovo', novo: 'Novo' };
const SHOW_PRICES = LOJA.mostrarPrecos === true;
const SHOW_STOCK = LOJA.mostrarDisponibilidade === true;
const siblings = (p) => PRODUTOS.filter((x) => x.modelo === p.modelo && x.categoria !== 'outros').sort((a, b) => (a.condicao === 'lacrado' ? -1 : 1) - (b.condicao === 'lacrado' ? -1 : 1));
const catName = (id) => CATEGORIAS.find((c) => c.id === id)?.nome || '';
const byId = (id) => PRODUTOS.find((p) => p.id === id);
const ANGLES = ['back', 'front', 'side', 'camera'];
const ANGLE_LABEL = { back: 'Traseira', front: 'Frente', side: 'Lateral', camera: 'Câmeras' };
// Ordem de preferência: foto da cor escolhida › fotos gerais › imagens 3D da cor.
const photoColors = (p) => Object.keys(p.fotosPorCor || {}).filter((c) => p.fotosPorCor[c]?.length);
const defaultColor = (p) => photoColors(p).find((c) => p.cores?.includes(c)) || p.cores?.[0];
function images(p, color) {
  const c = color || defaultColor(p);
  const byColor = p.fotosPorCor?.[c];
  if (byColor?.length) return byColor.map((src, i) => ({ src, label: byColor.length > 1 ? `Foto ${i + 1}` : 'Foto', photo: true }));
  if (p.fotos?.length) return p.fotos.map((src, i) => ({ src, label: `Foto ${i + 1}`, photo: true }));
  if (!p.visual) return [];
  return ANGLES.map((a) => ({ src: `img/render/${p.visual}-${c}-${a}.webp`, label: ANGLE_LABEL[a] }));
}
const isPhoto = (p, color) => !!images(p, color)[0]?.photo;
const cover = (p, color) => images(p, color)[0]?.src || '';
const tint = (p, color) => CORES[color || p.cores?.[0]]?.hex || '#1b1b1e';
const statusOf = (p) => (p.disponivel ? ['on', 'Disponível'] : ['off', 'Indisponível']);
function interestMessage(p, color) {
  return [
    'Olá, RK Imports! Quero ser avisado quando este iPhone estiver disponível:',
    '',
    `*${p.modelo}*`,
    `Condição: ${COND[p.condicao] || p.condicao}`,
    p.armazenamento && `Armazenamento: ${p.armazenamento}`,
    color && CORES[color] && `Cor de interesse: ${CORES[color].nome}`,
    p.preco && `Preço de referência visto no site: ${brl(p.preco)}`,
    '',
    `${location.origin}${location.pathname}#/p/${p.id}`,
  ].filter((l) => typeof l === 'string').join('\n');
}
function consultMessage(p, color) {
  return [
    'Olá, RK Imports! Quero consultar o valor deste iPhone:', '',
    `*${p.modelo}*`,
    `Condição: ${COND_LONG[p.condicao] || p.condicao}`,
    p.armazenamento && `Armazenamento: ${p.armazenamento}`,
    color && CORES[color] && `Cor: ${CORES[color].nome}`, '',
    `${location.origin}${location.pathname}#/p/${p.id}`,
  ].filter((l) => typeof l === 'string').join('\n');
}
function buyMessage(p, color) {
  return [
    'Olá, RK Imports! Quero comprar este produto:', '',
    `*${p.modelo}*`, `Condição: ${COND[p.condicao] || p.condicao}`,
    p.armazenamento && `Armazenamento: ${p.armazenamento}`,
    color && CORES[color] && `Cor: ${CORES[color].nome}`,
    p.preco && `Valor anunciado: ${brl(p.preco)}`, '',
    `${location.origin}${location.pathname}#/p/${p.id}`,
  ].filter((l) => typeof l === 'string').join('\n');
}

// Favoritos (ficam no aparelho do cliente)
const FAV_KEY = 'rk_favs_v2';
const favs = new Set((() => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; } })());
function toggleFav(id, btn) {
  if (favs.has(id)) favs.delete(id); else favs.add(id);
  try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch { /* sem storage */ }
  const on = favs.has(id);
  $$(`.fav[data-fav="${CSS.escape(id)}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
  if (btn && on) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
  updateFavBadge(true);
  toast(on ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
}
function updateFavBadge(bump = false) {
  const b = $('#fav-badge');
  if (!b) return;
  b.textContent = favs.size;
  b.classList.toggle('on', favs.size > 0);
  if (bump) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}

// Delegação: favoritos, trocar cor no card, "Avise-me" rápido
document.addEventListener('click', (ev) => {
  const f = ev.target.closest('.fav[data-fav]');
  if (f) { ev.preventDefault(); ev.stopPropagation(); toggleFav(f.dataset.fav, f); return; }
  const sw = ev.target.closest('.pc .swatch');
  if (sw) {
    ev.preventDefault();
    const card = sw.closest('.pc');
    const p = byId(card.dataset.id);
    card.querySelector('.pc-media img').src = cover(p, sw.dataset.color);
    card.querySelector('.pc-media').style.setProperty('--tint', tint(p, sw.dataset.color));
    card.querySelector('.pc-media').classList.toggle('photo', isPhoto(p, sw.dataset.color));
    card.dataset.color = sw.dataset.color;
    $$('.swatch', card).forEach((x) => x.setAttribute('aria-pressed', x === sw));
    return;
  }
});

// ---------------------------------------------------------------------
// Componentes
// ---------------------------------------------------------------------
function swatches(p, selected, max = 6) {
  if (!p.cores?.length) return '';
  const list = p.cores.slice(0, max);
  return `<div class="swatches" role="group" aria-label="Cores do modelo">${list.map((c) => `<button type="button" class="swatch" data-color="${c}" aria-pressed="${c === selected}" aria-label="${esc(CORES[c]?.nome || c)}" title="${esc(CORES[c]?.nome || c)}" style="--c:${CORES[c]?.hex || '#888'}"></button>`).join('')}${p.cores.length > max ? `<span class="more">+${p.cores.length - max}</span>` : ''}</div>`;
}
function priceBlock(p) {
  if (!SHOW_PRICES) return '<div class="pc-price ask"><span>Valor sob consulta</span></div>';
  if (!p.preco) return '<div class="pc-price"><b>Consulte</b></div>';
  return `<div class="pc-price"><b>${brl(p.preco)}</b>${p.precoConfirmado ? '' : '<small>preço de referência</small>'}</div>`;
}
function cardHtml(p) {
  const [cls, label] = statusOf(p);
  const c0 = defaultColor(p);
  return `<article class="pc" data-id="${esc(p.id)}" data-color="${esc(c0 || '')}">
    <a class="pc-media ${isPhoto(p, c0) ? 'photo' : ''}" href="#/p/${esc(p.id)}" style="--tint:${tint(p, c0)}" aria-label="${esc(p.modelo)}">
      ${cover(p, c0) ? `<img src="${esc(cover(p, c0))}" alt="${esc(p.modelo)}" loading="lazy" decoding="async" width="720" height="720">` : ''}
    </a>
    <button class="fav" type="button" data-fav="${esc(p.id)}" aria-pressed="${favs.has(p.id)}" aria-label="Favoritar ${esc(p.modelo)}">${I.heart}</button>
    <div class="pc-body">
      <span class="pc-cond">${esc([COND[p.condicao], p.armazenamento].filter(Boolean).join(', '))}</span>
      <h3 class="pc-name"><a href="#/p/${esc(p.id)}">${esc(p.modelo)}</a></h3>
      ${swatches(p, c0)}
      ${priceBlock(p)}
      ${SHOW_STOCK ? `<span class="status ${cls}">${label}</span>` : ''}
      <a class="pc-btn" href="#/p/${esc(p.id)}">${SHOW_PRICES ? 'Ver detalhes' : 'Consultar valor'}</a>
    </div>
  </article>`;
}
const gridHtml = (list, id = '') => `<div class="pgrid" ${id ? `id="${id}"` : ''} data-reveal="stagger">${list.map(cardHtml).join('')}</div>`;

const NAV_LINKS = [['#/', 'Início', 'home'], ['#/loja?cat=lacrados', 'Lacrados', 'lacrados'], ['#/loja?cat=seminovos', 'Seminovos', 'seminovos'], ['#/loja?cat=outros', 'Outros', 'outros'], ['#/troca', 'Troca', 'troca']];

function chrome() {
  if ($('#nav')) return;
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="progress" id="progress"></div>
    <header class="nav" id="nav"><div class="wrap nav-in">
      <a class="nav-logo" href="#/" aria-label="RK Imports, início"><img src="logo.png" alt="RK Imports" width="140" height="126"></a>
      <nav class="nav-links" aria-label="Principal">${NAV_LINKS.map(([h, l, k]) => `<a href="${h}" data-k="${k}">${l}</a>`).join('')}</nav>
      <div class="nav-icons">
        <button class="icon-btn" id="open-search" aria-label="Buscar">${I.search}</button>
        <a class="icon-btn" href="#/loja?fav=1" aria-label="Favoritos">${I.heart}<span class="badge" id="fav-badge">0</span></a>
        <button class="icon-btn nav-menu burger" id="nav-menu" aria-label="Abrir menu" aria-expanded="false"><span></span><span></span></button>
      </div>
    </div></header>
    <div class="mmenu" id="mmenu" aria-hidden="true">
      <nav>${NAV_LINKS.map(([h, l], i) => `<a href="${h}" style="--i:${i}">${l === 'Troca' ? 'Use seu iPhone como entrada' : l === 'Outros' ? 'Outros produtos' : l === 'Lacrados' ? 'iPhones lacrados' : l === 'Seminovos' ? 'iPhones seminovos' : l}</a>`).join('')}<a href="#/encomenda" style="--i:5">Encomendas</a><a href="#/loja?fav=1" style="--i:6">Favoritos</a></nav>
    </div>`);
  const nav = $('#nav');
  const menu = $('#mmenu');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', !open);
    $('#nav-menu').setAttribute('aria-expanded', open);
    document.body.classList.toggle('locked', open);
  };
  $('#nav-menu').addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  $('#open-search').addEventListener('click', openSearch);
  let lastY = 0;
  M.onScroll((y, vh) => {
    const max = document.documentElement.scrollHeight - vh;
    $('#progress').style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    nav.classList.toggle('scrolled', y > 20);
    if (y > lastY + 6 && y > 500 && !menu.classList.contains('open')) nav.classList.add('hide');
    if (y < lastY - 6 || y < 200) nav.classList.remove('hide');
    lastY = y;
  });
  updateFavBadge();
}
function setActive(k) {
  $$('.nav-links a').forEach((a) => (a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
}

function footHtml() {
  return `<footer class="foot"><div class="wrap">
    <div class="foot-grid">
      <div><img src="logo.png" alt="RK Imports" width="120" height="108"><p>${esc(LOJA.slogan)}</p></div>
      <div><h4>Loja</h4><ul>${CATEGORIAS.map((c) => `<li><a href="#/loja?cat=${c.id}">${esc(c.nome)}</a></li>`).join('')}<li><a href="#/loja?fav=1">Favoritos</a></li></ul></div>
      <div><h4>Atendimento</h4><ul>
        <li><a href="#" data-wa-link>WhatsApp</a></li>
        ${LOJA.instagram ? `<li><a href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">Instagram @${esc(LOJA.instagram)}</a></li>` : ''}
        <li><a href="#/troca">Use seu iPhone como entrada</a></li>
        <li><a href="#/encomenda">Não encontrou o que procura?</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(LOJA.nome)}. Valores e disponibilidade sob consulta.</span><button class="to-top" id="to-top">Voltar ao topo</button></div>
  </div></footer>`;
}

let teardown = null;
function render(active, inner) {
  chrome();
  setActive(active);
  teardown?.(); teardown = null;
  let main = $('#main');
  if (!main) { main = document.createElement('div'); main.id = 'main'; $('#app').replaceWith(main); }
  main.innerHTML = `<main>${inner}</main>${footHtml()}<a class="wa-float" href="#" data-wa-link aria-label="Falar com a RK Imports no WhatsApp">${WA_ICON}</a>`;
  M.scrollTop();
  $('#to-top')?.addEventListener('click', () => M.scrollTop(false));
  M.bindSheen(main);
  M.setupReveals(main);
  return main;
}
// Links genéricos de WhatsApp (o número pode chegar depois, do CRM)
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('[data-wa-link]');
  if (!a) return;
  ev.preventDefault();
  openWhatsApp(a.dataset.waText || 'Olá, RK Imports! Vim pelo site e gostaria de falar com um especialista.');
});

function openSearch() {
  const ov = document.createElement('div');
  ov.className = 'search-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', 'Buscar');
  ov.innerHTML = `<button class="search-close" aria-label="Fechar busca">Fechar</button>
    <div class="wrap"><label class="sr-only" for="sq">Buscar</label>
    <input class="input" id="sq" placeholder="Buscar iPhone…" autocomplete="off" enterkeyhint="search"><ul id="sr"></ul></div>`;
  document.body.appendChild(ov);
  document.body.classList.add('locked');
  const close = () => { ov.remove(); document.body.classList.remove('locked'); };
  $('.search-close', ov).addEventListener('click', close);
  ov.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  ov.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  const input = $('#sq', ov);
  input.addEventListener('input', () => {
    const q = norm(input.value.trim());
    const list = q ? PRODUTOS.filter((p) => norm(`${p.modelo} ${COND[p.condicao]} ${p.armazenamento || ''}`).includes(q)).slice(0, 8) : [];
    $('#sr', ov).innerHTML = list.map((p, i) => `<li style="--i:${i}"><a href="#/p/${esc(p.id)}"><span>${esc(p.modelo)} <em>${esc(COND[p.condicao])}</em></span><span>${SHOW_PRICES && p.preco ? brl(p.preco) : ''}</span></a></li>`).join('')
      + (q ? `<li style="--i:${list.length}"><a href="#/loja?q=${encodeURIComponent(input.value.trim())}"><span>Ver todos os resultados</span><span></span></a></li>` : '');
  });
  input.focus();
}

// ---------------------------------------------------------------------
// Banner 3D
// ---------------------------------------------------------------------
function heroHtml() {
  return `
  <section class="hero3d" id="hero3d">
    <div class="h3-sticky">
      <div class="h3-glow" aria-hidden="true"></div>
      <canvas class="h3-canvas" id="h3-canvas" aria-hidden="true"></canvas>
      <img class="h3-seq" id="h3-seq" alt="" aria-hidden="true" hidden>
      <div class="wrap h3-copy">
        <div class="h3-stage s0 on" data-s="0">
          <p class="h3-kicker">iPhone 18 Pro Max em bordô</p>
          <h1 class="h3-title">Tecnologia sem limites.</h1>
          <p class="h3-sub">Seu próximo iPhone está na RK Imports.</p>
          <div class="h3-cta">
            <a class="btn btn-light" href="#/loja?cat=lacrados">Explorar iPhones</a>
            <a class="btn btn-ghost" href="#" data-wa-link>Fale com um especialista</a>
          </div>
        </div>
        <div class="h3-stage" data-s="1"><h2 class="h3-cap">Câmeras em primeiro plano.</h2><p class="h3-capsub">Conjunto de três câmeras com acabamento metálico.</p></div>
        <div class="h3-stage" data-s="2"><h2 class="h3-cap">Acabamento bordô.</h2><p class="h3-capsub">Laterais em alumínio com cantos suaves.</p></div>
        <div class="h3-stage" data-s="3"><h2 class="h3-cap">Cada detalhe, de todos os ângulos.</h2><p class="h3-capsub"><a class="link" href="#/p/iphone-18-pro-max-256-lacrado">Ver iPhone 18 Pro Max</a></p></div>
      </div>
      <div class="h3-scroll" aria-hidden="true"><i></i></div>
    </div>
  </section>`;
}

function lowPower() {
  if (M.reduced) return true;
  const n = navigator;
  if (n.connection?.saveData) return true;
  if (n.deviceMemory && n.deviceMemory <= 2) return true;
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 2) return true;
  try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return true; } catch { return true; }
  return false;
}

function startHero() {
  const sec = $('#hero3d');
  if (!sec) return () => {};
  const stages = $$('.h3-stage', sec);
  const progress = () => {
    const r = sec.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
  };
  let mode = 'none';
  let stop3d = null;
  // Textos de cada momento
  const off = M.onScroll(() => {
    const p = progress();
    const idx = p < 0.2 ? 0 : p < 0.48 ? 1 : p < 0.78 ? 2 : 3;
    stages.forEach((s) => s.classList.toggle('on', Number(s.dataset.s) === idx));
    sec.style.setProperty('--p', p.toFixed(3));
    if (mode === 'seq') drawSeq(p);
  });

  // Versão leve: sequência de 24 imagens conduzida pela rolagem
  const seqImgs = [];
  const seq = $('#h3-seq');
  let lastFrame = -1;
  function drawSeq(p) {
    const i = Math.round(p * 23) % 24;
    if (i === lastFrame) return;
    lastFrame = i;
    seq.src = seqImgs[i]?.src || `img/hero/seq-${String(i).padStart(2, '0')}.webp`;
  }
  function useSequence() {
    if (mode === 'seq') return;
    stop3d?.(); stop3d = null;
    mode = 'seq';
    sec.classList.add('lite');
    $('#h3-canvas').hidden = true;
    seq.hidden = false;
    for (let i = 0; i < 24; i++) { const im = new Image(); im.decoding = 'async'; im.src = `img/hero/seq-${String(i).padStart(2, '0')}.webp`; seqImgs.push(im); }
    drawSeq(progress());
  }

  // ?hero=3d ou ?hero=leve na URL força uma das versões (útil para testar).
  const force = new URLSearchParams(location.search).get('hero');
  if (force === 'leve' || (force !== '3d' && lowPower())) useSequence();
  else {
    mode = '3d';
    import('./hero3d.js').then(({ mountHero3D }) => {
      if (mode !== '3d') return;
      stop3d = mountHero3D({ canvas: $('#h3-canvas'), getProgress: progress, onSlow: force === '3d' ? null : useSequence });
      sec.classList.add('ready');
    }).catch((e) => { console.warn('3D indisponível, usando versão leve.', e); useSequence(); });
  }
  return () => { off(); stop3d?.(); mode = 'none'; };
}

// ---------------------------------------------------------------------
// Página inicial
// ---------------------------------------------------------------------
function viewHome() {
  const lac = PRODUTOS.filter((p) => p.categoria === 'lacrados');
  const semi = PRODUTOS.filter((p) => p.categoria === 'seminovos');
  const outros = PRODUTOS.filter((p) => p.categoria === 'outros');
  const count = { lacrados: lac.length, seminovos: semi.length, outros: outros.length };
  render('home', `
    ${heroHtml()}

    <section class="sec cats-sec"><div class="wrap">
      <div class="cats3" data-reveal="stagger">
        ${CATEGORIAS.map((c) => `<a class="cat3" href="#/loja?cat=${c.id}">
          <span class="cat3-txt"><b>${esc(c.nome)}</b><small>${count[c.id] ? `${count[c.id]} ${count[c.id] === 1 ? 'modelo' : 'modelos'}` : 'Em breve'}</small></span>
          <span class="cat3-go">${I.chev}</span></a>`).join('')}
      </div>
    </div></section>

    <section class="sec light" id="lacrados"><div class="wrap">
      <div class="sec-head"><div><h2 class="title" data-reveal="text">iPhones lacrados.</h2><p class="lead" data-reveal="up">Novos, na caixa, com garantia. Escolha o modelo e consulte o valor pelo WhatsApp.</p></div>
        <a class="link" href="#/loja?cat=lacrados" data-reveal="fade">Ver todos</a></div>
      ${gridHtml(lac)}
    </div></section>

    <section class="sec paper" id="seminovos"><div class="wrap">
      <div class="sec-head"><div><h2 class="title" data-reveal="text">iPhones seminovos.</h2><p class="lead" data-reveal="up">Armazenamento, bateria e estado são informados em cada unidade quando ela chega.</p></div>
        <a class="link" href="#/loja?cat=seminovos" data-reveal="fade">Ver todos os ${semi.length}</a></div>
      ${gridHtml(semi.slice(0, 8))}
      ${semi.length > 8 ? `<div class="more-row"><a class="btn btn-dark" href="#/loja?cat=seminovos">Ver todos os seminovos</a></div>` : ''}
    </div></section>

    <section class="sec" id="outros"><div class="wrap">
      <div class="sec-head"><div><h2 class="title" data-reveal="text">Outros produtos.</h2><p class="lead" data-reveal="up">Apple Watch, AirPods, iPad, JBL e acessórios.</p></div></div>
      ${outros.length ? gridHtml(outros) : `<div class="soon" data-reveal="up"><div><h3>Em breve na loja.</h3><p>Enquanto isso, a gente traz o que você procura sob encomenda.</p></div><a class="btn btn-light" href="#/encomenda">Fazer encomenda</a></div>`}
    </div></section>

    <section class="sec light"><div class="wrap">
      <div class="feats" data-reveal="stagger">
        <div class="feat"><span class="f-ico">${I.seal}</span><h3>Procedência garantida</h3><p>Aparelhos originais, com origem comprovada.</p></div>
        <div class="feat"><span class="f-ico">${I.shield}</span><h3>Garantia</h3><p>Todo produto sai com garantia e suporte da RK Imports.</p></div>
        <div class="feat"><span class="f-ico">${I.chat}</span><h3>Atendimento direto</h3><p>Fale com um especialista pelo WhatsApp, antes e depois da compra.</p></div>
        <div class="feat"><span class="f-ico">${I.swap}</span><h3>Seu usado vale como entrada</h3><p>Avaliamos seu iPhone para abater no próximo.</p></div>
      </div>
    </div></section>

    <section class="sec"><div class="wrap duo">
      <div class="panel panel-silver" data-reveal="up"><div class="panel-in"><div><h3>Use seu iPhone como entrada.</h3><p>Conte como está o seu aparelho e a gente avalia para abater no próximo.</p></div><div><a class="btn btn-dark" href="#/troca">Pedir avaliação</a></div></div></div>
      <div class="panel panel-dark" data-reveal="up" data-delay="100"><div class="panel-in"><div><h3>Não encontrou o que procura?</h3><p>Trazemos o produto de tecnologia ou importado que você quiser.</p></div><div><a class="btn btn-light" href="#/encomenda">Fazer encomenda</a></div></div></div>
    </div></section>

    ${LOJA.instagram ? `<section class="sec paper insta-sec"><div class="wrap insta">
      <div><p class="lead" style="margin:0 0 10px">Novidades e chegadas no Instagram</p><a class="insta-handle" href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">@${esc(LOJA.instagram)}</a></div>
      <a class="btn btn-dark" href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">Seguir no Instagram</a>
    </div></section>` : ''}
  `);
  teardown = startHero();
}

// ---------------------------------------------------------------------
// Catálogo com filtros
// ---------------------------------------------------------------------
const PRICE_RANGES = [['', 'Qualquer preço'], ['0-2500', 'Até R$ 2.500'], ['2500-4000', 'R$ 2.500 a R$ 4.000'], ['4000-7000', 'R$ 4.000 a R$ 7.000'], ['7000-', 'Acima de R$ 7.000']];
const GENS = [13, 14, 15, 16, 17, 18];

function viewShop(params) {
  const f = {
    cat: params.get('cat') || '', fav: params.get('fav') === '1', q: params.get('q') || '',
    gen: params.get('g') ? Number(params.get('g')) : null, cond: '', storage: '', price: '', avail: '', sort: '',
  };
  const storages = [...new Set(PRODUTOS.map((p) => p.armazenamento).filter(Boolean))].sort((a, b) => parseInt(a) - parseInt(b));
  const heading = () => (f.fav ? 'Favoritos' : f.cat ? catName(f.cat) : 'Todos os iPhones');

  render(f.cat || (f.fav ? '' : 'loja'), `
    <section class="shop-top"><div class="wrap">
      <h1 class="title" id="shop-title">${esc(heading())}</h1>
      <div class="chips" role="group" aria-label="Categoria">
        <button class="chip" data-cat="" aria-pressed="${!f.cat && !f.fav}">Todos</button>
        ${CATEGORIAS.map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${f.cat === c.id}">${esc(c.nome)}</button>`).join('')}
        <button class="chip" data-favchip aria-pressed="${f.fav}">${I.heart} Favoritos</button>
      </div>
      <div class="gens" role="group" aria-label="Geração do iPhone">
        <span class="gens-label">Geração</span>
        <button class="gen" data-g="" aria-pressed="${f.gen == null}">Todas</button>
        ${GENS.map((g) => `<button class="gen" data-g="${g}" aria-pressed="${f.gen === g}">${g}</button>`).join('')}
      </div>
      <details class="filt" id="filt">
      <summary><span>${SHOW_PRICES ? 'Filtros e ordenação' : 'Mais filtros'}</span><span class="filt-n" id="filt-n"></span></summary>
      <div class="filters">
        <label class="field f-search">Buscar<input class="input" id="f-q" type="search" value="${esc(f.q)}" placeholder="Ex.: 17 Pro Max" enterkeyhint="search"></label>
        <label class="field">Condição<select class="select" id="f-cond"><option value="">Todas</option><option value="lacrado">Novo (lacrado)</option><option value="seminovo">Seminovo</option></select></label>
        <label class="field">Armazenamento<select class="select" id="f-storage"><option value="">Todos</option>${storages.map((s) => `<option>${s}</option>`).join('')}</select></label>
        ${SHOW_PRICES ? `<label class="field">Faixa de preço<select class="select" id="f-price">${PRICE_RANGES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>` : ''}
        ${SHOW_STOCK ? '<label class="field">Disponibilidade<select class="select" id="f-avail"><option value="">Todas</option><option value="1">Disponível</option><option value="0">Indisponível</option></select></label>' : ''}
        ${SHOW_PRICES ? '<label class="field">Ordenar<select class="select" id="f-sort"><option value="">Destaques</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option></select></label>' : ''}
      </div>
      </details>
      <div class="shop-meta"><span id="count"></span><button class="link-btn" id="clear" hidden>Limpar filtros</button></div>
      <div id="results"></div>
    </div></section>`);

  const draw = () => {
    const q = norm(f.q.trim());
    const [pmin, pmax] = f.price ? f.price.split('-').map((v) => (v === '' ? null : Number(v))) : [null, null];
    let list = PRODUTOS.filter((p) => (!f.cat || p.categoria === f.cat)
      && (!f.fav || favs.has(p.id))
      && (f.gen == null || p.geracao === f.gen)
      && (!f.cond || p.condicao === f.cond)
      && (!f.storage || p.armazenamento === f.storage)
      && (pmin == null || (p.preco || 0) >= pmin) && (pmax == null || (p.preco || 0) <= pmax)
      && (f.avail === '' || String(Number(!!p.disponivel)) === f.avail)
      && (!q || norm(`${p.modelo} ${COND[p.condicao]} ${p.armazenamento || ''}`).includes(q)));
    if (f.sort === 'asc') list = [...list].sort((a, b) => (a.preco || 0) - (b.preco || 0));
    else if (f.sort === 'desc') list = [...list].sort((a, b) => (b.preco || 0) - (a.preco || 0));
    else list = [...list].sort((a, b) => (Number(!!b.disponivel) - Number(!!a.disponivel)) || (Number(!!b.destaque) - Number(!!a.destaque)) || (b.geracao || 0) - (a.geracao || 0));
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'produto' : 'produtos'}`;
    const active = [f.cond, f.storage, f.price, f.avail, f.sort, f.q].filter(Boolean).length;
    $('#filt-n').textContent = active ? `${active} ativo${active > 1 ? 's' : ''}` : '';
    $('#clear').hidden = !(f.gen != null || f.cond || f.storage || f.price || f.avail || f.q);
    const res = $('#results');
    if (!list.length) {
      res.innerHTML = f.cat === 'outros' && !f.fav
        ? `<div class="soon"><div><h3>Em breve na loja.</h3><p>Apple Watch, AirPods, iPad, JBL e acessórios vão aparecer aqui. Enquanto isso, a gente traz sob encomenda.</p></div><a class="btn btn-light" href="#/encomenda">Fazer encomenda</a></div>`
        : `<div class="empty"><h2>${f.fav ? 'Nenhum favorito ainda.' : 'Nenhum produto com esses filtros.'}</h2><p>${f.fav ? 'Toque no coração de um produto para guardar aqui.' : 'Tente outra combinação ou limpe os filtros.'}</p></div>`;
      return;
    }
    res.innerHTML = gridHtml(list);
    M.setupReveals(res);
  };
  const sync = () => {
    const ps = new URLSearchParams();
    if (f.cat) ps.set('cat', f.cat); if (f.fav) ps.set('fav', '1'); if (f.gen != null) ps.set('g', f.gen);
    history.replaceState(null, '', `#/loja${ps.toString() ? '?' + ps : ''}`);
    $('#shop-title').textContent = heading();
    setActive(f.cat);
  };
  $$('.chip[data-cat]').forEach((b) => b.addEventListener('click', () => {
    f.cat = b.dataset.cat; f.fav = false;
    $$('.chip').forEach((x) => x.setAttribute('aria-pressed', x === b));
    sync(); draw();
  }));
  $('[data-favchip]').addEventListener('click', (e) => {
    f.fav = true; f.cat = '';
    $$('.chip').forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget));
    sync(); draw();
  });
  $$('.gen').forEach((b) => b.addEventListener('click', () => {
    f.gen = b.dataset.g ? Number(b.dataset.g) : null;
    $$('.gen').forEach((x) => x.setAttribute('aria-pressed', x === b));
    sync(); draw();
  }));
  $('#f-q').addEventListener('input', (e) => { f.q = e.target.value; draw(); });
  [['#f-cond', 'cond'], ['#f-storage', 'storage'], ['#f-price', 'price'], ['#f-avail', 'avail'], ['#f-sort', 'sort']].forEach(([s, k]) =>
    $(s)?.addEventListener('change', (e) => { f[k] = e.target.value; draw(); }));
  $('#clear').addEventListener('click', () => {
    Object.assign(f, { gen: null, cond: '', storage: '', price: '', avail: '', q: '' });
    ['#f-cond', '#f-storage', '#f-price', '#f-avail'].forEach((s) => { if ($(s)) $(s).value = ''; });
    $('#f-q').value = '';
    $$('.gen').forEach((x) => x.setAttribute('aria-pressed', x.dataset.g === ''));
    sync(); draw();
  });
  // No computador os filtros ficam abertos; no celular, recolhidos.
  if (window.innerWidth > 700) $('#filt').open = true;
  draw();
}

// ---------------------------------------------------------------------
// Página do produto
// ---------------------------------------------------------------------
function viewProduct(id) {
  const p = byId(id);
  if (!p) {
    render('loja', `<div class="wrap empty" style="padding:160px 0 100px"><h2>Produto não encontrado.</h2><a class="btn btn-light" href="#/loja">Ver iPhones</a></div>`);
    return;
  }
  document.title = `${p.modelo} ${COND_LONG[p.condicao] || ''} | RK Imports`;
  let color = defaultColor(p) || '';
  const [cls, label] = statusOf(p);
  const rates = remote.rates;
  const sim = SHOW_PRICES && p.preco && rates.length > 1 ? rates.map((r, i) => { const total = Math.round(p.preco * (1 + r / 100) * 100) / 100; return { n: i + 1, total, parcel: total / (i + 1), r }; }) : [];
  const related = PRODUTOS.filter((x) => x.id !== p.id && (x.geracao === p.geracao || x.categoria === p.categoria)).slice(0, 8);
  const facts = [
    ['Condição', COND[p.condicao]],
    ['Armazenamento', p.armazenamento || 'Informado quando a unidade chegar'],
    p.geracao && ['Geração', `iPhone ${p.geracao}`],
    SHOW_STOCK && ['Disponibilidade', label],
  ].filter(Boolean);
  const sibs = siblings(p);

  render(p.categoria, `
    <article class="pdp"><div class="wrap">
      <nav class="crumbs" aria-label="Você está em"><a href="#/loja">iPhones</a><span>/</span><a href="#/loja?cat=${p.categoria}">${esc(catName(p.categoria))}</a></nav>
      <div class="pdp-grid">
        <div class="gallery">
          <div class="gallery-main" id="g-main" style="--tint:${tint(p)}"></div>
          <div class="thumbs" id="thumbs"></div>
        </div>
        <div class="pdp-info">
          <p class="pdp-tag">${esc(catName(p.categoria))}</p>
          <h1>${esc(p.modelo)}</h1>
          ${SHOW_PRICES ? `<div class="pdp-price">${p.preco ? `<b>${brl(p.preco)}</b>${p.precoConfirmado ? '' : `<small>${esc(LOJA.notaPreco)}</small>`}` : '<b>Consulte</b>'}</div>` : '<p class="pdp-ask">Escolha a condição e a cor. O valor é informado pelo WhatsApp.</p>'}
          ${SHOW_STOCK ? `<span class="status ${cls} big">${label}</span>` : ''}
          <div class="pdp-opt"><span class="pdp-opt-label">Condição</span>
            <div class="seg" role="group" aria-label="Condição">${sibs.map((x) => `<a class="seg-btn" href="#/p/${esc(x.id)}" aria-current="${x.id === p.id}">${esc(COND_LONG[x.condicao])}${x.armazenamento ? `<small>${esc(x.armazenamento)}</small>` : ''}</a>`).join('')}</div>
            ${sibs.length < 2 ? `<p class="hint">Este modelo está disponível só como ${esc((COND_LONG[p.condicao] || '').toLowerCase())}.</p>` : ''}
          </div>
          ${p.cores?.length ? `<div class="pdp-colors"><span class="pdp-colors-label">Cor: <b id="color-name">${esc(CORES[color]?.nome || '')}</b></span>${swatches(p, color, 12)}</div>` : ''}
          <div class="buy">
            <div class="buy-row">
              <button class="btn btn-wa btn-block" id="consult">${WA_ICON} Consultar valor no WhatsApp</button>
              <button class="fav" type="button" data-fav="${esc(p.id)}" aria-pressed="${favs.has(p.id)}" aria-label="Favoritar">${I.heart}</button>
            </div>
            <a class="btn btn-ghost btn-block" href="#/troca?quero=${encodeURIComponent(`${p.modelo} ${COND_LONG[p.condicao]}`)}">Usar meu iPhone como entrada</a>
            <p class="buy-note">Você fala direto com a RK Imports. Nenhum pagamento é feito no site.</p>
          </div>
          <dl class="facts">${facts.map(([k, v]) => `<div class="fact"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          ${sim.length ? `<section class="block"><h2>Simulação de parcelamento</h2><p class="hint" style="margin-bottom:12px">Calculada sobre o preço de referência.</p>
            <table class="sim-table">${sim.map((o) => `<tr><td>${o.n}x${o.r ? '' : ' sem acréscimo'}</td><td>${brl(o.parcel)} <small>(total ${brl(o.total)})</small></td></tr>`).join('')}</table></section>` : ''}
        </div>
      </div>
    </div></article>
    ${related.length ? `<section class="sec light"><div class="wrap"><div class="sec-head"><h2 class="title" data-reveal="text">Você também pode gostar.</h2></div>${gridHtml(related)}</div></section>` : ''}`);

  const drawGallery = () => {
    const imgs = images(p, color);
    const main = $('#g-main');
    main.style.setProperty('--tint', tint(p, color));
    main.classList.toggle('photo', isPhoto(p, color));
    main.innerHTML = imgs[0] ? `<img src="${esc(imgs[0].src)}" alt="${esc(p.modelo)}, ${esc(imgs[0].label)}" width="720" height="720">` : '';
    $('#thumbs').innerHTML = imgs.length > 1 ? imgs.map((im, i) => `<button class="thumb" data-i="${i}" aria-current="${i === 0}" aria-label="${esc(im.label)}"><img src="${esc(im.src)}" alt="" loading="lazy" width="120" height="120"><span>${esc(im.label)}</span></button>`).join('') : '';
    $$('.thumb').forEach((b) => b.addEventListener('click', () => {
      const im = imgs[b.dataset.i];
      main.innerHTML = `<img src="${esc(im.src)}" alt="${esc(p.modelo)}, ${esc(im.label)}" width="720" height="720">`;
      $$('.thumb').forEach((x) => x.setAttribute('aria-current', x === b));
    }));
    // pré-carrega os outros ângulos
    imgs.slice(1).forEach((im) => { const x = new Image(); x.src = im.src; });
  };
  drawGallery();
  $$('.pdp-colors .swatch').forEach((b) => b.addEventListener('click', () => {
    color = b.dataset.color;
    $$('.pdp-colors .swatch').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#color-name').textContent = CORES[color]?.nome || '';
    drawGallery();
  }));
  $('#consult').addEventListener('click', () => openWhatsApp(consultMessage(p, color)));
}

// ---------------------------------------------------------------------
// Troca e encomenda (mantidos)
// ---------------------------------------------------------------------
function rpcSubmit(kind, name, phone, payload) {
  fetch(`${SUPABASE_URL}/rest/v1/rpc/store_submit_request`, {
    method: 'POST',
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_kind: kind, p_name: name, p_phone: phone, p_payload: payload }),
  }).catch(() => {});
}
function bindRequestForm(sel, kind, buildLines) {
  const form = $(sel);
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const missing = $$('[required]', form).find((i) => !i.value.trim());
    if (missing) { toast('Preencha os campos obrigatórios.', true); missing.focus(); return; }
    if (!whatsapp()) return toast('O WhatsApp da loja ainda não foi configurado.', true);
    const d = Object.fromEntries(new FormData(form).entries());
    const { nome, telefone, ...payload } = d;
    rpcSubmit(kind, nome, telefone, payload);
    openWhatsApp(buildLines(d).filter((l) => typeof l === 'string').join('\n'));
    form.reset();
    toast('Pronto! Continue a conversa no WhatsApp.');
  });
}
function viewTrade(params) {
  render('troca', `
    <section class="form-page"><div class="wrap form-grid">
      <div>
        <h1 class="title">Use seu iPhone como entrada.</h1>
        <p class="lead">Conte como está o seu aparelho. A avaliação é feita pela nossa equipe e o valor é combinado no WhatsApp.</p>
        <ol class="steps">
          <li><span><b>Conte como está o aparelho</b>Modelo, armazenamento, bateria e estado.</span></li>
          <li><span><b>Envie as fotos no WhatsApp</b>Frente, verso e laterais, na conversa que vai abrir.</span></li>
          <li><span><b>Receba a proposta</b>A gente responde com a avaliação e o valor para abater no novo.</span></li>
        </ol>
      </div>
      <form class="form-card" id="trade" novalidate>
        <div class="form-2">
          <label class="field">Modelo do seu aparelho<input class="input" name="modelo" required placeholder="Ex.: iPhone 13 Pro"></label>
          <label class="field">Armazenamento<select class="select" name="armazenamento" required><option value="">Selecione</option>${['64 GB', '128 GB', '256 GB', '512 GB', '1 TB'].map((x) => `<option>${x}</option>`).join('')}</select></label>
          <label class="field">Saúde da bateria (%)<input class="input" name="bateria" inputmode="numeric" placeholder="Ajustes › Bateria"></label>
          <label class="field">Estado de conservação<select class="select" name="estado" required><option value="">Selecione</option><option>Impecável, sem marcas</option><option>Marcas leves de uso</option><option>Riscos ou amassados visíveis</option><option>Tela ou traseira trincada</option></select></label>
        </div>
        <label class="field">Histórico de reparos<input class="input" name="reparos" placeholder="Ex.: nunca abriu, trocou a bateria…"></label>
        <label class="field">Modelo que deseja adquirir<input class="input" name="quero" list="quero-list" value="${esc(params.get('quero') || '')}" placeholder="Ex.: iPhone 18 Pro Max lacrado"></label>
        <datalist id="quero-list">${PRODUTOS.map((p) => `<option value="${esc(`${p.modelo} ${COND[p.condicao]}`)}">`).join('')}</datalist>
        <div class="form-2">
          <label class="field">Seu nome<input class="input" name="nome" required autocomplete="name"></label>
          <label class="field">Seu WhatsApp<input class="input" name="telefone" required inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000"></label>
        </div>
        <p class="hint">As fotos são enviadas na conversa do WhatsApp. Nenhum valor é calculado automaticamente.</p>
        <button class="btn btn-wa btn-block" type="submit">${WA_ICON} Enviar para avaliação</button>
      </form>
    </div></section>`);
  bindRequestForm('#trade', 'troca', (d) => [
    'Olá, RK Imports! Quero usar meu iPhone como entrada.', '',
    `*Meu aparelho:* ${d.modelo}`, `Armazenamento: ${d.armazenamento}`, d.bateria && `Saúde da bateria: ${d.bateria}%`,
    `Estado: ${d.estado}`, `Reparos: ${d.reparos || 'não informado'}`, '', d.quero && `*Quero adquirir:* ${d.quero}`, '',
    `Nome: ${d.nome}`, 'Vou enviar as fotos do aparelho aqui na conversa.',
  ]);
}
function viewOrder() {
  render('encomenda', `
    <section class="form-page"><div class="wrap form-grid">
      <div>
        <h1 class="title">Não encontrou o que procura?</h1>
        <p class="lead">Se é tecnologia ou importado, a gente traz. Diga o que você quer e respondemos com disponibilidade, prazo e valor.</p>
      </div>
      <form class="form-card" id="order" novalidate>
        <label class="field">Qual produto você procura?<input class="input" name="produto" required placeholder="Ex.: Apple Watch, AirPods, JBL…"></label>
        <label class="field">Detalhes (cor, versão, armazenamento…)<textarea class="textarea" name="detalhes" placeholder="Opcional"></textarea></label>
        <div class="form-2">
          <label class="field">Quanto pretende investir?<input class="input" name="orcamento" placeholder="Opcional"></label>
          <label class="field">Para quando?<select class="select" name="prazo"><option value="">Sem pressa</option><option>O quanto antes</option><option>Até 15 dias</option><option>Até 30 dias</option></select></label>
          <label class="field">Seu nome<input class="input" name="nome" required autocomplete="name"></label>
          <label class="field">Seu WhatsApp<input class="input" name="telefone" required inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000"></label>
        </div>
        <button class="btn btn-wa btn-block" type="submit">${WA_ICON} Enviar pedido</button>
      </form>
    </div></section>`);
  bindRequestForm('#order', 'encomenda', (d) => [
    'Olá, RK Imports! Quero encomendar um produto.', '', `*Produto:* ${d.produto}`,
    d.detalhes && `Detalhes: ${d.detalhes}`, d.orcamento && `Orçamento: ${d.orcamento}`, d.prazo && `Prazo: ${d.prazo}`, '', `Nome: ${d.nome}`,
  ]);
}

// ---------------------------------------------------------------------
// Rotas
// ---------------------------------------------------------------------
function route() {
  const [path, query = ''] = location.hash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(query);
  const parts = (path || '/').split('/').filter(Boolean);
  document.title = 'RK Imports | Tecnologia sem limites';
  if (parts[0] === 'loja') viewShop(params);
  else if (parts[0] === 'p' && parts[1]) viewProduct(decodeURIComponent(parts[1]));
  else if (parts[0] === 'troca') viewTrade(params);
  else if (parts[0] === 'encomenda') viewOrder();
  else viewHome();
}
window.addEventListener('hashchange', route);
M.initSmoothScroll();
route();
