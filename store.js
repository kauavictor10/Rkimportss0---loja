// RK Imports — site da loja (estático, compatível com GitHub Pages).
// Um card por modelo. Na página do modelo o cliente escolhe condição,
// armazenamento e cor, e consulta o valor pelo WhatsApp.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { LOJA, CONDICOES, CORES, MODELOS, OUTROS } from './produtos.js';
import * as M from './motion.js';

// ---------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

let toastTimer;
function toast(msg, isError = false) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.className = 'toast' + (isError ? ' error' : '');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 3400);
}

const whatsapp = () => LOJA.whatsapp;
function waLink(text) { const n = whatsapp(); return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : null; }
function openWhatsApp(text) {
  const url = waLink(text);
  if (!url) return toast('O WhatsApp da loja ainda não foi configurado.', true);
  window.open(url, '_blank', 'noopener');
}
const DEFAULT_WA = 'Olá, RK Imports! Vim pelo site e gostaria de falar com um especialista.';

// ---------------------------------------------------------------------
// Ícones
// ---------------------------------------------------------------------
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  heart: svg('<path d="M12 20s-7-4.4-9.2-8.6C1.4 8.6 3 5 6.5 5c2 0 3.3 1.1 4 2.3h3C14.2 6.1 15.5 5 17.5 5 21 5 22.6 8.6 21.2 11.4 19 15.6 12 20 12 20z"/>'),
  chev: svg('<path d="M9 6l6 6-6 6"/>'),
  seal: svg('<circle cx="12" cy="10" r="6"/><path d="m9 15-1.5 6L12 19l4.5 2L15 15"/>'),
  shield: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>'),
  swap: svg('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
};
const WA_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3.2 28.8l7.1-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.2 1.1 1.1-4.1-.3-.4a10.5 10.5 0 1 1 9.2 5.1zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';

// ---------------------------------------------------------------------
// Modelos e imagens
// ---------------------------------------------------------------------
const byId = (id) => MODELOS.find((m) => m.id === id) || OUTROS.find((m) => m.id === id);
const photoColors = (m) => (m.cores || []).filter((c) => m.fotosPorCor?.[c]?.length);
const defaultColor = (m) => photoColors(m)[0] || m.cores?.[0] || '';
// Imagens da cor: foto da cor › foto de outra cor (ilustrativa) › imagem 3D (modelos sem foto).
function images(m, color) {
  const exact = m.fotosPorCor?.[color];
  if (exact?.length) return { list: exact, exact: true, photo: true };
  const other = photoColors(m)[0];
  if (other) return { list: m.fotosPorCor[other], exact: false, photo: true, from: other };
  if (m.fotos?.length) return { list: m.fotos, exact: true, photo: true };
  if (m.visual && color) return { list: [`img/render/${m.visual}-${color}-back.webp`], exact: true, photo: false };
  return { list: [], exact: true, photo: false };
}
const condText = (m) => (m.condicoes.length > 1 ? 'Novo ou seminovo' : CONDICOES[m.condicoes[0]]);
const IMG_FAIL = `onerror="this.onerror=null;this.src='logo.png';this.classList.add('img-fail')"`;

function consultMessage(m, sel) {
  return [
    'Olá, RK Imports! Quero consultar o valor:', '',
    `*${m.modelo}*`,
    sel.cond && `Condição: ${CONDICOES[sel.cond]}`,
    sel.gb && `Armazenamento: ${sel.gb}`,
    sel.color && CORES[sel.color] && `Cor: ${CORES[sel.color].nome}`, '',
    `${location.origin}${location.pathname}#/p/${m.id}`,
  ].filter((l) => typeof l === 'string').join('\n');
}

// Favoritos
const FAV_KEY = 'rk_favs_v3';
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

document.addEventListener('click', (ev) => {
  const f = ev.target.closest('.fav[data-fav]');
  if (f) { ev.preventDefault(); ev.stopPropagation(); toggleFav(f.dataset.fav, f); return; }
  const sw = ev.target.closest('.pc .swatch');
  if (sw) {
    ev.preventDefault();
    const card = sw.closest('.pc');
    const m = byId(card.dataset.id);
    const im = images(m, sw.dataset.color);
    const img = card.querySelector('.pc-media img');
    if (img && im.list[0]) img.src = im.list[0];
    card.querySelector('.pc-media').classList.toggle('photo', im.photo);
    $$('.swatch', card).forEach((x) => x.setAttribute('aria-pressed', x === sw));
    return;
  }
  const a = ev.target.closest('[data-wa-link]');
  if (a) { ev.preventDefault(); openWhatsApp(DEFAULT_WA); }
});

// ---------------------------------------------------------------------
// Componentes
// ---------------------------------------------------------------------
function swatches(m, selected, max = 6) {
  if (!m.cores?.length) return '';
  const list = m.cores.slice(0, max);
  return `<div class="swatches" role="group" aria-label="Cores">${list.map((c) => `<button type="button" class="swatch" data-color="${c}" aria-pressed="${c === selected}" aria-label="${esc(CORES[c]?.nome || c)}" title="${esc(CORES[c]?.nome || c)}" style="--c:${CORES[c]?.hex || '#888'}"></button>`).join('')}${m.cores.length > max ? `<span class="more">+${m.cores.length - max}</span>` : ''}</div>`;
}
function cardHtml(m) {
  const c0 = defaultColor(m);
  const im = images(m, c0);
  return `<article class="pc" data-id="${esc(m.id)}">
    <a class="pc-media ${im.photo ? 'photo' : ''}" href="#/p/${esc(m.id)}" aria-label="${esc(m.modelo)}">
      ${im.list[0] ? `<img src="${esc(im.list[0])}" alt="${esc(m.modelo)}" loading="lazy" decoding="async" width="900" height="900" ${IMG_FAIL}>` : ''}
    </a>
    <button class="fav" type="button" data-fav="${esc(m.id)}" aria-pressed="${favs.has(m.id)}" aria-label="Favoritar ${esc(m.modelo)}">${I.heart}</button>
    <div class="pc-body">
      <h3 class="pc-name"><a href="#/p/${esc(m.id)}">${esc(m.modelo)}</a></h3>
      ${swatches(m, c0)}
      <a class="pc-btn" href="#/p/${esc(m.id)}">Consultar valor</a>
    </div>
  </article>`;
}
const gridHtml = (list) => `<div class="pgrid" data-reveal="stagger">${list.map(cardHtml).join('')}</div>`;

const NAV_LINKS = [['#/', 'Início', 'home'], ['#/iphones', 'iPhones', 'iphones'], ['#/outros', 'Outros produtos', 'outros'], ['#/troca', 'Troca', 'troca'], ['#/encomenda', 'Encomendas', 'encomenda']];

function chrome() {
  if ($('#nav')) return;
  document.body.insertAdjacentHTML('afterbegin', `
    <div class="progress" id="progress"></div>
    <header class="nav" id="nav"><div class="wrap nav-in">
      <a class="nav-logo" href="#/" aria-label="RK Imports, início"><img src="logo.png" alt="RK Imports" width="140" height="126"></a>
      <nav class="nav-links" aria-label="Principal">${NAV_LINKS.map(([h, l, k]) => `<a href="${h}" data-k="${k}">${l}</a>`).join('')}</nav>
      <div class="nav-icons">
        <button class="icon-btn" id="open-search" aria-label="Buscar">${I.search}</button>
        <a class="icon-btn" href="#/iphones?fav=1" aria-label="Favoritos">${I.heart}<span class="badge" id="fav-badge">0</span></a>
        <button class="icon-btn nav-menu burger" id="nav-menu" aria-label="Abrir menu" aria-expanded="false"><span></span><span></span></button>
      </div>
    </div></header>
    <div class="mmenu" id="mmenu" aria-hidden="true">
      <nav>${NAV_LINKS.map(([h, l], i) => `<a href="${h}" style="--i:${i}">${l === 'Troca' ? 'Use seu iPhone como entrada' : l}</a>`).join('')}<a href="#/iphones?fav=1" style="--i:5">Favoritos</a></nav>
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
    nav.classList.toggle('scrolled', y > 10);
    if (y > lastY + 6 && y > 500 && !menu.classList.contains('open')) nav.classList.add('hide');
    if (y < lastY - 6 || y < 200) nav.classList.remove('hide');
    lastY = y;
  });
  updateFavBadge();
}
const setActive = (k) => $$('.nav-links a').forEach((a) => (a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));

function footHtml() {
  return `<footer class="foot"><div class="wrap">
    <div class="foot-grid">
      <div><img src="logo.png" alt="RK Imports" width="120" height="108"><p>${esc(LOJA.slogan)}</p></div>
      <div><h4>Loja</h4><ul><li><a href="#/iphones">iPhones</a></li><li><a href="#/outros">Outros produtos</a></li><li><a href="#/iphones?fav=1">Favoritos</a></li></ul></div>
      <div><h4>Atendimento</h4><ul>
        <li><a href="#" data-wa-link>WhatsApp (85) 99998-8250</a></li>
        ${LOJA.instagram ? `<li><a href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">Instagram @${esc(LOJA.instagram)}</a></li>` : ''}
        <li><a href="#/troca">Use seu iPhone como entrada</a></li>
        <li><a href="#/encomenda">Não encontrou o que procura?</a></li>
      </ul></div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(LOJA.nome)}. Valores sob consulta.</span><button class="to-top" id="to-top">Voltar ao topo</button></div>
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
  M.setupReveals(main);
  return main;
}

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
    const list = q ? MODELOS.filter((m) => norm(m.modelo).includes(q)).slice(0, 8) : [];
    $('#sr', ov).innerHTML = list.map((m, i) => `<li style="--i:${i}"><a href="#/p/${esc(m.id)}"><span>${esc(m.modelo)}</span><span>${esc(condText(m))}</span></a></li>`).join('')
      + (q && !list.length ? `<li style="--i:0"><a href="#/encomenda"><span>Não achou? Faça uma encomenda</span><span></span></a></li>` : '');
  });
  input.focus();
}

// ---------------------------------------------------------------------
// Banner principal: fotos do iPhone 18 Pro com movimento
// ---------------------------------------------------------------------
const HERO = MODELOS.find((m) => m.id === 'iphone-18-pro-max');
function heroHtml() {
  const slides = (HERO?.cores || []).filter((c) => HERO.fotosPorCor?.[c]);
  return `
  <section class="hero" id="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker" data-reveal="up">iPhone 18 Pro Max</p>
        <h1 class="hero-title" data-reveal="text">Tecnologia sem limites.</h1>
        <p class="hero-sub" data-reveal="up" data-delay="200">Seu próximo iPhone está na RK Imports.</p>
        <div class="hero-cta" data-reveal="up" data-delay="320">
          <a class="btn btn-dark" href="#/iphones">Explorar iPhones</a>
          <a class="btn btn-ghost" href="#" data-wa-link>Fale com um especialista</a>
        </div>
      </div>
      <div class="hero-stage" id="hero-stage">
        <div class="hero-tilt" id="hero-tilt">
          ${slides.map((c, i) => `<img class="hero-img ${i === 0 ? 'on' : ''}" src="${esc(HERO.fotosPorCor[c][0])}" alt="${esc(HERO.modelo)} ${esc(CORES[c].nome)}" data-color="${c}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} width="900" height="900">`).join('')}
        </div>
        <div class="hero-colors" role="group" aria-label="Cores do iPhone 18 Pro Max">
          ${slides.map((c, i) => `<button type="button" class="swatch" data-hero="${i}" aria-pressed="${i === 0}" aria-label="${esc(CORES[c].nome)}" style="--c:${CORES[c].hex}"></button>`).join('')}
          <span class="hero-color-name" id="hero-color">${esc(CORES[slides[0]]?.nome || '')}</span>
        </div>
      </div>
    </div>
  </section>`;
}
function startHero() {
  const stage = $('#hero-stage');
  if (!stage) return () => {};
  const imgs = $$('.hero-img', stage);
  const dots = $$('[data-hero]', stage);
  let cur = 0;
  let timer;
  const go = (n) => {
    cur = (n + imgs.length) % imgs.length;
    imgs.forEach((im, i) => im.classList.toggle('on', i === cur));
    dots.forEach((d, i) => d.setAttribute('aria-pressed', i === cur));
    $('#hero-color').textContent = CORES[imgs[cur].dataset.color]?.nome || '';
  };
  const loop = () => { clearInterval(timer); if (!M.reduced && imgs.length > 1) timer = setInterval(() => go(cur + 1), 4200); };
  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); loop(); }));
  loop();
  // Profundidade com o mouse (computador) e leve movimento na rolagem
  const tilt = $('#hero-tilt');
  const onMove = (e) => {
    if (M.touch || M.reduced) return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`);
    tilt.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`);
  };
  const hero = $('#hero');
  hero.addEventListener('pointermove', onMove);
  hero.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
  const off = M.onScroll((y, vh) => {
    if (M.reduced) return;
    const p = Math.min(1, y / vh);
    tilt.style.setProperty('--sy', `${(p * -60).toFixed(1)}px`);
    tilt.style.setProperty('--sc', (1 + p * 0.06).toFixed(3));
  });
  return () => { clearInterval(timer); off(); };
}

// ---------------------------------------------------------------------
// Páginas
// ---------------------------------------------------------------------
const sorted = () => [...MODELOS].sort((a, b) => (Number(!!b.destaque) - Number(!!a.destaque)) || (b.geracao - a.geracao));

function viewHome() {
  render('home', `
    ${heroHtml()}

    <section class="sec paper" id="iphones"><div class="wrap">
      <div class="sec-head"><div><h2 class="title" data-reveal="text">Escolha seu iPhone.</h2>
        <p class="lead" data-reveal="up">Novo lacrado ou seminovo, do iPhone 13 ao 18. Escolha o modelo e consulte o valor pelo WhatsApp.</p></div>
        <a class="link" href="#/iphones" data-reveal="fade">Ver todos com filtros</a></div>
      ${gridHtml(sorted())}
    </div></section>

    <section class="sec" id="outros"><div class="wrap">
      <div class="sec-head"><div><h2 class="title" data-reveal="text">Outros produtos.</h2><p class="lead" data-reveal="up">Apple Watch, AirPods, iPad, JBL e acessórios.</p></div></div>
      ${OUTROS.length ? gridHtml(OUTROS) : soonHtml()}
    </div></section>

    <section class="sec paper"><div class="wrap">
      <div class="feats" data-reveal="stagger">
        <div class="feat"><span class="f-ico">${I.seal}</span><h3>Procedência garantida</h3><p>Aparelhos originais, com origem comprovada.</p></div>
        <div class="feat"><span class="f-ico">${I.shield}</span><h3>Garantia</h3><p>Todo produto sai com garantia e suporte da RK Imports.</p></div>
        <div class="feat"><span class="f-ico">${I.chat}</span><h3>Atendimento direto</h3><p>Fale com um especialista pelo WhatsApp, antes e depois da compra.</p></div>
        <div class="feat"><span class="f-ico">${I.swap}</span><h3>Seu usado vale como entrada</h3><p>Avaliamos seu iPhone para abater no próximo.</p></div>
      </div>
    </div></section>

    <section class="sec"><div class="wrap duo">
      <div class="panel panel-dark" data-reveal="up"><div class="panel-in"><div><h3>Use seu iPhone como entrada.</h3><p>Conte como está o seu aparelho e a gente avalia para abater no próximo.</p></div><div><a class="btn btn-light" href="#/troca">Pedir avaliação</a></div></div></div>
      <div class="panel panel-light" data-reveal="up" data-delay="100"><div class="panel-in"><div><h3>Não encontrou o que procura?</h3><p>Trazemos o produto de tecnologia ou importado que você quiser.</p></div><div><a class="btn btn-dark" href="#/encomenda">Fazer encomenda</a></div></div></div>
    </div></section>

    ${LOJA.instagram ? `<section class="sec dark insta-sec"><div class="wrap insta">
      <div><p class="lead" style="margin:0 0 10px">Novidades e chegadas no Instagram</p><a class="insta-handle" href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">@${esc(LOJA.instagram)}</a></div>
      <a class="btn btn-light" href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">Seguir no Instagram</a>
    </div></section>` : ''}
  `);
  teardown = startHero();
}
const soonHtml = () => `<div class="soon" data-reveal="up"><div><h3>Em breve na loja.</h3><p>Enquanto isso, a gente traz o que você procura sob encomenda.</p></div><a class="btn btn-dark" href="#/encomenda">Fazer encomenda</a></div>`;

function viewOutros() {
  render('outros', `<section class="shop-top"><div class="wrap">
    <h1 class="title">Outros produtos</h1><p class="lead">Apple Watch, AirPods, iPad, JBL e acessórios.</p>
    <div style="margin-top:28px">${OUTROS.length ? gridHtml(OUTROS) : soonHtml()}</div></div></section>`);
}

const GENS = [13, 14, 15, 16, 17, 18];
function viewIphones(params) {
  const f = { fav: params.get('fav') === '1', q: params.get('q') || '', gen: params.get('g') ? Number(params.get('g')) : null, cond: '', gb: '' };
  const allGb = [...new Set(MODELOS.flatMap((m) => m.armazenamentos))];
  render('iphones', `
    <section class="shop-top"><div class="wrap">
      <h1 class="title" id="shop-title">${f.fav ? 'Favoritos' : 'iPhones'}</h1>
      <div class="gens" role="group" aria-label="Geração do iPhone">
        <button class="gen" data-g="" aria-pressed="${f.gen == null && !f.fav}">Todos</button>
        ${GENS.map((g) => `<button class="gen" data-g="${g}" aria-pressed="${f.gen === g}">iPhone ${g}</button>`).join('')}
        <button class="gen" data-favchip aria-pressed="${f.fav}">${I.heart} Favoritos</button>
      </div>
      <div class="filters">
        <label class="field f-search">Buscar<input class="input" id="f-q" type="search" value="${esc(f.q)}" placeholder="Ex.: 17 Pro Max" enterkeyhint="search"></label>
        <label class="field">Condição<select class="select" id="f-cond"><option value="">Novo ou seminovo</option><option value="lacrado">Novo (lacrado)</option><option value="seminovo">Seminovo</option></select></label>
        <label class="field">Armazenamento<select class="select" id="f-gb"><option value="">Todos</option>${allGb.map((g) => `<option>${g}</option>`).join('')}</select></label>
      </div>
      <div class="shop-meta"><span id="count"></span></div>
      <div id="results"></div>
    </div></section>`);
  const draw = () => {
    const q = norm(f.q.trim());
    const list = sorted().filter((m) => (!f.fav || favs.has(m.id)) && (f.gen == null || m.geracao === f.gen)
      && (!f.cond || m.condicoes.includes(f.cond)) && (!f.gb || m.armazenamentos.includes(f.gb)) && (!q || norm(m.modelo).includes(q)));
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'modelo' : 'modelos'}`;
    $('#results').innerHTML = list.length ? gridHtml(list)
      : `<div class="empty"><h2>${f.fav ? 'Nenhum favorito ainda.' : 'Nenhum modelo com esses filtros.'}</h2><p>${f.fav ? 'Toque no coração de um iPhone para guardar aqui.' : 'Tente outra combinação.'}</p></div>`;
    M.setupReveals($('#results'));
  };
  const sync = () => {
    const ps = new URLSearchParams();
    if (f.fav) ps.set('fav', '1'); if (f.gen != null) ps.set('g', f.gen);
    history.replaceState(null, '', `#/iphones${ps.toString() ? '?' + ps : ''}`);
    $('#shop-title').textContent = f.fav ? 'Favoritos' : f.gen ? `iPhone ${f.gen}` : 'iPhones';
  };
  $$('.gen[data-g]').forEach((b) => b.addEventListener('click', () => {
    f.gen = b.dataset.g ? Number(b.dataset.g) : null; f.fav = false;
    $$('.gen').forEach((x) => x.setAttribute('aria-pressed', x === b)); sync(); draw();
  }));
  $('[data-favchip]').addEventListener('click', (e) => {
    f.fav = true; f.gen = null;
    $$('.gen').forEach((x) => x.setAttribute('aria-pressed', x === e.currentTarget)); sync(); draw();
  });
  $('#f-q').addEventListener('input', (e) => { f.q = e.target.value; draw(); });
  $('#f-cond').addEventListener('change', (e) => { f.cond = e.target.value; draw(); });
  $('#f-gb').addEventListener('change', (e) => { f.gb = e.target.value; draw(); });
  draw();
}

function viewProduct(id) {
  const m = byId(id);
  if (!m) { render('iphones', `<div class="wrap empty" style="padding:160px 0 100px"><h2>Modelo não encontrado.</h2><a class="btn btn-dark" href="#/iphones">Ver iPhones</a></div>`); return; }
  document.title = `${m.modelo} | RK Imports`;
  const sel = { cond: m.condicoes.length === 1 ? m.condicoes[0] : '', gb: m.armazenamentos.length === 1 ? m.armazenamentos[0] : '', color: defaultColor(m) };
  const related = sorted().filter((x) => x.id !== m.id && Math.abs(x.geracao - m.geracao) <= 1).slice(0, 4);

  render('iphones', `
    <article class="pdp"><div class="wrap">
      <nav class="crumbs" aria-label="Você está em"><a href="#/iphones">iPhones</a><span>/</span><a href="#/iphones?g=${m.geracao}">iPhone ${m.geracao}</a></nav>
      <div class="pdp-grid">
        <div class="gallery"><div class="gallery-main" id="g-main"></div><p class="g-note" id="g-note" hidden></p></div>
        <div class="pdp-info">
          <h1>${esc(m.modelo)}</h1>
          <p class="pdp-ask">Escolha como você quer o seu e consulte o valor no WhatsApp.</p>

          <div class="opt" id="opt-cond"><span class="opt-label">Condição</span>
            <div class="seg">${Object.keys(CONDICOES).map((c) => {
              const ok = m.condicoes.includes(c);
              return `<button type="button" class="seg-btn" data-cond="${c}" aria-pressed="${sel.cond === c}" ${ok ? '' : 'disabled'}>${esc(CONDICOES[c])}${ok ? '' : '<small>Indisponível para este modelo</small>'}</button>`;
            }).join('')}</div></div>

          <div class="opt" id="opt-gb"><span class="opt-label">Armazenamento</span>
            <div class="seg seg-gb">${m.armazenamentos.map((g) => `<button type="button" class="seg-btn" data-gb="${g}" aria-pressed="${sel.gb === g}">${esc(g)}</button>`).join('')}</div></div>

          ${m.cores?.length ? `<div class="opt"><span class="opt-label">Cor: <b id="color-name">${esc(CORES[sel.color]?.nome || '')}</b></span>${swatches(m, sel.color, 12)}</div>` : ''}

          <div class="summary" id="summary"></div>
          <div class="buy">
            <div class="buy-row">
              <button class="btn btn-wa btn-block" id="consult">${WA_ICON} Consultar valor no WhatsApp</button>
              <button class="fav" type="button" data-fav="${esc(m.id)}" aria-pressed="${favs.has(m.id)}" aria-label="Favoritar">${I.heart}</button>
            </div>
            <a class="btn btn-ghost btn-block" href="#/troca?quero=${encodeURIComponent(m.modelo)}">Usar meu iPhone como entrada</a>
            <p class="buy-note">Você fala direto com a RK Imports. Nenhum pagamento é feito no site.</p>
          </div>
        </div>
      </div>
    </div></article>
    ${related.length ? `<section class="sec paper"><div class="wrap"><div class="sec-head"><h2 class="title" data-reveal="text">Veja também.</h2></div>${gridHtml(related)}</div></section>` : ''}`);

  const drawGallery = () => {
    const im = images(m, sel.color);
    const main = $('#g-main');
    main.classList.toggle('photo', im.photo);
    main.innerHTML = im.list[0] ? `<img src="${esc(im.list[0])}" alt="${esc(m.modelo)}" width="900" height="900" ${IMG_FAIL}>` : '';
    const note = $('#g-note');
    note.hidden = im.exact;
    if (!im.exact) note.textContent = `Foto ilustrativa na cor ${CORES[im.from]?.nome}. A cor escolhida é ${CORES[sel.color]?.nome}.`;
  };
  const drawSummary = () => {
    const parts = [sel.cond && CONDICOES[sel.cond], sel.gb, sel.color && CORES[sel.color]?.nome].filter(Boolean);
    $('#summary').innerHTML = parts.length ? `<span>Sua escolha:</span> <b>${esc([m.modelo, ...parts].join(', '))}</b>` : '';
  };
  drawGallery(); drawSummary();
  $$('[data-cond]').forEach((b) => b.addEventListener('click', () => {
    sel.cond = b.dataset.cond; $$('[data-cond]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#opt-cond').classList.remove('need'); drawSummary();
  }));
  $$('[data-gb]').forEach((b) => b.addEventListener('click', () => {
    sel.gb = b.dataset.gb; $$('[data-gb]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#opt-gb').classList.remove('need'); drawSummary();
  }));
  $$('.pdp-info .swatch').forEach((b) => b.addEventListener('click', () => {
    sel.color = b.dataset.color; $$('.pdp-info .swatch').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $('#color-name').textContent = CORES[sel.color]?.nome || ''; drawGallery(); drawSummary();
  }));
  $('#consult').addEventListener('click', () => {
    if (!sel.cond) { $('#opt-cond').classList.add('need'); toast('Escolha: novo (lacrado) ou seminovo.', true); M.scrollToEl($('#opt-cond')); return; }
    if (!sel.gb) { $('#opt-gb').classList.add('need'); toast('Escolha o armazenamento.', true); M.scrollToEl($('#opt-gb')); return; }
    openWhatsApp(consultMessage(m, sel));
  });
}

// ---------------------------------------------------------------------
// Troca e encomenda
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
        <label class="field">Modelo que deseja adquirir<input class="input" name="quero" list="quero-list" value="${esc(params.get('quero') || '')}" placeholder="Ex.: iPhone 18 Pro Max"></label>
        <datalist id="quero-list">${MODELOS.map((m) => `<option value="${esc(m.modelo)}">`).join('')}</datalist>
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
          <label class="field">Para quando?<select class="select" name="prazo"><option value="">Sem pressa</option><option>O quanto antes</option><option>Até 15 dias</option><option>Até 30 dias</option></select></label>
          <label class="field">Seu nome<input class="input" name="nome" required autocomplete="name"></label>
          <label class="field" style="grid-column:1/-1">Seu WhatsApp<input class="input" name="telefone" required inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000"></label>
        </div>
        <button class="btn btn-wa btn-block" type="submit">${WA_ICON} Enviar pedido</button>
      </form>
    </div></section>`);
  bindRequestForm('#order', 'encomenda', (d) => [
    'Olá, RK Imports! Quero encomendar um produto.', '', `*Produto:* ${d.produto}`,
    d.detalhes && `Detalhes: ${d.detalhes}`, d.prazo && `Prazo: ${d.prazo}`, '', `Nome: ${d.nome}`,
  ]);
}

// ---------------------------------------------------------------------
// Rotas (links antigos continuam funcionando)
// ---------------------------------------------------------------------
function route() {
  const [path, query = ''] = location.hash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(query);
  const parts = (path || '/').split('/').filter(Boolean);
  document.title = 'RK Imports | Tecnologia sem limites';
  if (parts[0] === 'iphones' || parts[0] === 'loja') return viewIphones(params);
  if (parts[0] === 'outros') return viewOutros();
  if (parts[0] === 'p' && parts[1]) {
    // ids antigos (ex.: iphone-17-pro-256-lacrado) → modelo (iphone-17-pro)
    let id = decodeURIComponent(parts[1]);
    if (!byId(id)) id = id.replace(/-(\d+-)?(lacrado|seminovo)$/, '');
    return viewProduct(id);
  }
  if (parts[0] === 'troca') return viewTrade(params);
  if (parts[0] === 'encomenda') return viewOrder();
  return viewHome();
}
window.addEventListener('hashchange', route);
M.initSmoothScroll();
route();
