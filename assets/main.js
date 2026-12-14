/* Tu Almazara — main.js
   Carga todos los _data/*.json y productos/*.json
   y renderiza la página dinámicamente.
   Compatible con Cloudflare Pages (archivos estáticos). */

// ── UTILIDADES ────────────────────────────────────────────
async function loadJSON(path) {
  try {
    const r = await fetch(path);
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

function set(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// ── ICONOS SVG para señales de confianza ─────────────────
const trustIcons = [
  '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M11 2L13.5 8H20L14.5 12L16.5 18L11 14.5L5.5 18L7.5 12L2 8H8.5L11 2Z" stroke="#c8a94a" stroke-width="1.3" fill="none"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="3" y="5" width="16" height="14" rx="2" stroke="#c8a94a" stroke-width="1.3"/><path d="M7 5V4a4 4 0 018 0v1" stroke="#c8a94a" stroke-width="1.3"/><path d="M8 12l2 2 4-4" stroke="#c8a94a" stroke-width="1.3" fill="none"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="8" stroke="#c8a94a" stroke-width="1.3"/><path d="M11 7v4l3 2" stroke="#c8a94a" stroke-width="1.3" stroke-linecap="round"/></svg>',
  '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M3 11h16M11 3l8 8-8 8" stroke="#c8a94a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
];

// SVG ilustraciones para productos sin imagen
const productSVGs = [
  '<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><ellipse cx="26" cy="26" rx="13" ry="20" fill="#c8a94a" opacity="0.25"/><ellipse cx="26" cy="26" rx="8" ry="14" fill="#c8a94a" opacity="0.45"/><circle cx="26" cy="26" r="4" fill="#c8a94a"/></svg>',
  '<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><rect x="18" y="10" width="16" height="30" rx="3" fill="#3d6428" opacity="0.2"/><rect x="21" y="14" width="10" height="22" rx="2" fill="#3d6428" opacity="0.45"/><rect x="22" y="8" width="8" height="7" rx="1" fill="#3d6428" opacity="0.6"/></svg>',
  '<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><ellipse cx="26" cy="32" rx="16" ry="10" fill="#5a8a2a" opacity="0.18"/><ellipse cx="26" cy="27" rx="11" ry="8" fill="#5a8a2a" opacity="0.35"/><ellipse cx="26" cy="22" rx="6" ry="5" fill="#5a8a2a" opacity="0.65"/></svg>',
  '<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><rect x="14" y="18" width="24" height="20" rx="2" fill="#c8a94a" opacity="0.2"/><rect x="18" y="14" width="16" height="8" rx="2" fill="#c8a94a" opacity="0.35"/><rect x="22" y="10" width="8" height="6" rx="1" fill="#c8a94a" opacity="0.55"/></svg>',
  '<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><circle cx="26" cy="26" r="16" fill="#2d4a1e" opacity="0.15"/><circle cx="26" cy="26" r="10" fill="#2d4a1e" opacity="0.3"/><circle cx="26" cy="26" r="5" fill="#2d4a1e" opacity="0.6"/></svg>',
  '<svg width="52" height="52" viewBox="0 0 52 52" fill="none"><rect x="12" y="22" width="28" height="18" rx="3" fill="#854f0b" opacity="0.15"/><rect x="16" y="16" width="20" height="10" rx="2" fill="#854f0b" opacity="0.25"/><circle cx="26" cy="14" r="4" fill="#854f0b" opacity="0.4"/></svg>'
];

// ── RENDER FUNCIONES ──────────────────────────────────────

function renderHero(d) {
  if (!d) return;
  setText('hero-badge', d.badge);
  set('hero-title', `${d.titulo1}<br><em>${d.titulo2}</em>`);
  setText('hero-desc', d.descripcion);
  const input = document.getElementById('hero-search');
  if (input) input.placeholder = d.placeholder;
  if (d.tags) {
    set('hero-tags', d.tags.map(t =>
      `<span class="ta-tag" onclick="document.getElementById('marketplace').scrollIntoView({behavior:'smooth'})">${t}</span>`
    ).join(''));
  }
}

function renderStats(d) {
  if (!d || !d.items) return;
  const last = d.items.length - 1;
  set('stats-bar', d.items.map((it, i) =>
    `<div class="ta-stat"${i === last ? ' style="border-right:none"' : ''}>
      <div class="ta-stat-n">${it.numero}</div>
      <div class="ta-stat-l">${it.etiqueta}</div>
    </div>`
  ).join(''));
}

function renderProducts(products) {
  const grid = document.getElementById('product-grid');
  if (!grid || !products.length) return;

  const sorted = products
    .filter(p => p.destacado !== false)
    .sort((a, b) => (a.orden || 99) - (b.orden || 99));

  grid.innerHTML = sorted.map((p, i) => {
    const imgContent = p.imagen
      ? `<img src="${p.imagen}" alt="${p.nombre}" style="max-height:90px;max-width:90%;object-fit:contain;" />`
      : productSVGs[i % productSVGs.length];
    const badgeClass = p.eco ? 'ta-product-badge badge-eco' : 'ta-product-badge';
    return `
    <div class="ta-product-card" data-cat="${p.categoria || ''}">
      <div class="ta-product-img">${imgContent}</div>
      <div class="ta-product-body">
        <div class="${badgeClass}">${p.badge || ''}</div>
        <div class="ta-product-name">${p.nombre}</div>
        <div class="ta-product-origin">${p.origen || ''}</div>
        <div class="ta-product-meta">
          ${p.vol_min ? `<span class="ta-meta-pill">${p.vol_min}</span>` : ''}
          ${p.formato ? `<span class="ta-meta-pill">${p.formato}</span>` : ''}
          ${p.info_extra ? `<span class="ta-meta-pill">${p.info_extra}</span>` : ''}
        </div>
        <button class="ta-product-cta" onclick="document.getElementById('rfq').scrollIntoView({behavior:'smooth'})">Escríbenos</button>
      </div>
    </div>`;
  }).join('');
}

function renderHow(d) {
  if (!d) return;
  setText('how-title', d.titulo);
  if (d.pasos) {
    set('how-grid', d.pasos.map(p =>
      `<div class="ta-how-step">
        <div class="ta-how-num">${p.num} — ${p.nombre}</div>
        <div class="ta-how-title">${p.titulo}</div>
        <div class="ta-how-desc">${p.desc}</div>
      </div>`
    ).join(''));
  }
}

function renderTrust(d) {
  if (!d || !d.items) return;
  set('trust-grid', d.items.map((it, i) =>
    `<div class="ta-trust-item">
      <div class="ta-trust-icon">${trustIcons[i % trustIcons.length]}</div>
      <div class="ta-trust-title">${it.titulo}</div>
      <div class="ta-trust-desc">${it.desc}</div>
    </div>`
  ).join(''));
}

function renderRFQ(d) {
  if (!d) return;
  set('rfq-title', d.titulo.replace(/\n/g, '<br>'));
  setText('rfq-desc', d.descripcion);

  if (d.bullets) {
    set('rfq-bullets', d.bullets.map(b =>
      `<div class="ta-rfq-bullet"><div class="ta-rfq-dot"></div>${b}</div>`
    ).join(''));
  }

  // Opciones tipo producto
  const selTipo = document.getElementById('rfq-tipo');
  if (selTipo && d.tipos_producto) {
    d.tipos_producto.forEach(op => {
      const opt = document.createElement('option');
      opt.textContent = op;
      selTipo.appendChild(opt);
    });
  }

  // Opciones volumen
  const selVol = document.getElementById('rfq-volumen');
  if (selVol && d.volumenes) {
    d.volumenes.forEach(op => {
      const opt = document.createElement('option');
      opt.textContent = op;
      selVol.appendChild(opt);
    });
  }

  // Nota legal
  const notaEl = document.getElementById('rfq-nota-legal');
  if (notaEl) notaEl.innerHTML = d.nota_legal || '';

  // Éxito
  setText('rfq-msg-exito', d.msg_exito);
  setText('rfq-desc-exito', d.desc_exito);

  // Action del formulario
  const form = document.getElementById('rfqForm');
  if (form && d.form_action && d.form_action !== 'https://formspree.io/f/TUCODIGO') {
    form.action = d.form_action;
    if (d.access_key_2) form.dataset.key2 = d.access_key_2;
    if (d.access_key && !form.querySelector('[name=access_key]')) {
      [['access_key', d.access_key], ['subject', 'Nuevo mensaje desde tualmazara.com'], ['from_name', 'tualmazara.com']].forEach(([n, v]) => {
        const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; form.appendChild(i);
      });
    }
    form.method = 'POST';
  }
}

function renderPrecios(d) {
  if (!d || !d.planes) return;
  setText('precios-title', d.titulo);
  set('pricing-grid', d.planes.map(p => {
    const featuresHTML = (p.features || []).map(f =>
      `<div class="ta-plan-feature ${f.incluido ? 'ta-feature-yes' : 'ta-feature-no'}">${f.texto}</div>`
    ).join('');
    const badgeHTML = p.badge ? `<div class="ta-plan-badge">${p.badge}</div>` : '';
    const ctaClass = p.destacado ? 'ta-plan-cta featured-cta' : 'ta-plan-cta';
    const sufijo = p.precio_sufijo ? ` <span>${p.precio_sufijo}</span>` : '';
    return `
    <div class="ta-plan${p.destacado ? ' featured' : ''}">
      ${badgeHTML}
      <div class="ta-plan-name">${p.nombre}</div>
      <div class="ta-plan-price">${p.precio}${sufijo}</div>
      <div class="ta-plan-desc">${p.descripcion}</div>
      <div class="ta-plan-features">${featuresHTML}</div>
      <button class="${ctaClass}">${p.cta_texto}</button>
    </div>`;
  }).join(''));
}

function renderCTA(d) {
  if (!d) return;
  setText('cta-titulo', d.titulo);
  setText('cta-desc', d.descripcion);
  setText('cta-btn1', d.btn_primario);
  setText('cta-btn2', d.btn_secundario);
}

function renderGeneral(d) {
  if (!d) return;
  const titleEl = document.getElementById('page-title');
  const descEl = document.getElementById('page-desc');
  if (titleEl) titleEl.textContent = `${d.nombre_sitio} — Muchas almazaras. Una misma tierra.`;
  if (descEl) descEl.content = d.meta_desc || '';
  setText('nav-logo', d.nombre_sitio);
  setText('nav-sub', d.subtitulo_nav);
  setText('footer-logo', d.nombre_sitio);
  setText('footer-ciudad1', d.ciudad1);
  setText('footer-ciudad2', d.ciudad2);
  const year = new Date().getFullYear();
  setText('footer-copy', `© ${year} ${d.nombre_sitio}. Todos los derechos reservados.`);
}

// ── FILTROS ───────────────────────────────────────────────
function initFilters() {
  document.querySelectorAll('.ta-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.ta-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.ta-product-card').forEach(card => {
        if (filter === 'todos' || card.dataset.cat === filter) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// ── MENÚ MÓVIL ────────────────────────────────────────────
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!hamburger || !mobileMenu) return;
  hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });
}

// ── FORMULARIO RFQ ────────────────────────────────────────
function initForm() {
  const form = document.getElementById('rfqForm');
  const success = document.getElementById('rfqSuccess');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    if (!form.action || form.action === window.location.href) {
      e.preventDefault();
      form.style.display = 'none';
      if (success) success.style.display = 'block';
      return;
    }
    // Si hay action real (Formspree/Web3Forms), dejamos submit normal
    // pero mostramos éxito si responde OK
    e.preventDefault();
    const data = new FormData(form);
    try {
      const sends = [fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })];
      if (form.dataset.key2) {
        const data2 = new FormData(form);
        data2.set('access_key', form.dataset.key2);
        sends.push(fetch(form.action, { method: 'POST', body: data2, headers: { Accept: 'application/json' } }));
      }
      const results = await Promise.allSettled(sends);
      const res = { ok: results.some(r => r.status === 'fulfilled' && r.value.ok) };
      if (res.ok) {
        form.style.display = 'none';
        if (success) success.style.display = 'block';
      } else {
        alert('Hubo un error al enviar. Por favor intenta de nuevo.');
      }
    } catch {
      alert('Hubo un error al enviar. Por favor intenta de nuevo.');
    }
  });
}

// ── CARGA DE PRODUCTOS ────────────────────────────────────
async function loadProducts() {
  // Intenta cargar el índice de productos; si no existe,
  // carga los archivos por nombre conocido.
  const index = await loadJSON('productos/index.json');
  if (index && Array.isArray(index)) {
    const all = await Promise.all(index.map(f => loadJSON(`productos/${f}`)));
    return all.filter(Boolean);
  }
  // Fallback: carga los tres de ejemplo
  const files = [
    'aove-premium-picual.json',
    'aove-arbequina-ecologico.json',
    'mezcla-hojiblanca-cornicabra.json'
  ];
  const all = await Promise.all(files.map(f => loadJSON(`productos/${f}`)));
  return all.filter(Boolean);
}


// ── NOTICIAS ──────────────────────────────────────────────
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function fmtDate(iso){
  const meses=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  const p=String(iso||'').split('-'); if(p.length<3) return '';
  return `${parseInt(p[2],10)} de ${meses[parseInt(p[1],10)-1]} de ${p[0]}`;
}
let NEWS_POSTS=[];
function renderNews(d){
  if(!d||!d.posts) return;
  NEWS_POSTS=[...d.posts].sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
  setText('news-title', d.titulo); setText('news-desc', d.descripcion);
  set('news-grid', NEWS_POSTS.map((p,i)=>`
    <article class="ta-news-card" tabindex="0" role="button" data-i="${i}">
      <div class="ta-news-img" style="background-image:url('${esc(p.imagen)}')" role="img" aria-label="${esc(p.titulo)}"></div>
      <div class="ta-news-body">
        <div class="ta-news-meta"><span class="ta-news-cat">${esc(p.categoria)}</span><span>${esc(fmtDate(p.fecha))}</span></div>
        <h3>${esc(p.titulo)}</h3>
        <p>${esc(p.resumen)}</p>
        <span class="ta-news-more">Leer más →</span>
      </div>
    </article>`).join(''));
  document.querySelectorAll('.ta-news-card').forEach(c=>{
    const open=()=>openPost(parseInt(c.dataset.i,10));
    c.addEventListener('click',open);
    c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
  });
}
function openPost(i){
  const p=NEWS_POSTS[i]; if(!p) return;
  const box=document.getElementById('news-modal'); if(!box) return;
  box.querySelector('.ta-modal-img').style.backgroundImage=`url('${p.imagen}')`;
  box.querySelector('.ta-modal-meta').textContent=`${p.categoria} · ${fmtDate(p.fecha)}`;
  box.querySelector('h3').textContent=p.titulo;
  box.querySelector('.ta-modal-text').innerHTML=(p.texto||[]).map(t=>`<p>${esc(t)}</p>`).join('');
  box.classList.add('open'); document.body.style.overflow='hidden';
}
function closePost(){const b=document.getElementById('news-modal'); if(b){b.classList.remove('open');document.body.style.overflow='';}}
function initNewsModal(){
  const b=document.getElementById('news-modal'); if(!b) return;
  b.addEventListener('click',e=>{if(e.target===b||e.target.classList.contains('ta-modal-close')) closePost();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape') closePost();});
}

function renderSocios(d) {
  if (!d) return;
  setText('socios-title', d.titulo);
  setText('socios-desc', d.descripcion);
  if (d.items) {
    set('socios-grid', d.items.map(it =>
      `<div class="ta-socio-card">
        <div class="ta-socio-name">${esc(it.nombre)}</div>
        <div class="ta-socio-lugar">${esc(it.lugar)}</div>
        <div class="ta-socio-detalle">${esc(it.detalle)}</div>
      </div>`
    ).join(''));
  }
}

// ── INIT PRINCIPAL ────────────────────────────────────────
async function init() {
  const [general, hero, stats, how, trust, rfq, precios, cta, products, noticias, socios] = await Promise.all([
    loadJSON('_data/general.json'),
    loadJSON('_data/hero.json'),
    loadJSON('_data/estadisticas.json'),
    loadJSON('_data/como_funciona.json'),
    loadJSON('_data/confianza.json'),
    loadJSON('_data/rfq.json'),
    loadJSON('_data/precios.json'),
    loadJSON('_data/cta_final.json'),
    loadProducts(),
    loadJSON('_data/noticias.json'),
    loadJSON('_data/socios.json')
  ]);

  renderGeneral(general);
  renderHero(hero);
  renderStats(stats);
  renderProducts(products);
  renderHow(how);
  renderTrust(trust);
  renderRFQ(rfq);
  renderPrecios(precios);
  renderCTA(cta);
  renderNews(noticias);
  renderSocios(socios);
  initNewsModal();

  initFilters();
  initMobileMenu();
  initForm();
}

document.addEventListener('DOMContentLoaded', init);

/* Animaciones suaves: aparición al hacer scroll y ligero parallax en variedades */
(function(){
  const rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets=()=>document.querySelectorAll('.ta-reveal,.ta-news-card,.ta-product-card');
  if(rm||!('IntersectionObserver' in window)){document.querySelectorAll('.ta-reveal').forEach(e=>e.classList.add('in'));return;}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
  const start=()=>{document.querySelectorAll('.ta-reveal').forEach(e=>io.observe(e));};
  window.addEventListener('load',()=>setTimeout(start,300));
  const imgs=()=>document.querySelectorAll('.ta-var-img img');
  window.addEventListener('scroll',()=>{imgs().forEach(i=>{const r=i.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=(r.top+r.height/2-innerHeight/2)/innerHeight;i.style.setProperty('--py',(-p*18)+'px');});},{passive:true});
})();

window.arturoStickyNav={"header": ".ta-nav", "panel": "#mobileMenu"};
(() => {
  const start = () => {
    const root = document.documentElement;
    const config = window.arturoStickyNav;
    if (!config) return;
    const mobile = matchMedia(config.mobile || '(max-width: 767px)');
    const header = () => [...document.querySelectorAll(config.header)].find(n => n.getBoundingClientRect().height > 0);
    let spacer, logo, timer = 0;
    const gap = 10;
    function update() {
      const nav = header();
      if (!nav) return;
      const active = (!config.onlyMobile || mobile.matches) && scrollY > (config.threshold || 2);
      const was = root.classList.contains('tt-menu-preview');
      if (active && !was && config.reserve && !['absolute','fixed'].includes(getComputedStyle(nav).position)) {
        spacer ||= document.createElement('div');
        spacer.setAttribute('aria-hidden','true');
        spacer.style.height = `${nav.getBoundingClientRect().height}px`;
        if (nav.nextSibling !== spacer) nav.after(spacer);
      }
      if (config.logo && active && !logo) {
        const source = document.querySelector(config.logo)?.closest('a');
        if (source) {
          logo = source.cloneNode(true);
          logo.className = 'tt-menu-brand';
          logo.setAttribute('aria-label','Tapas Trading home');
          nav.append(logo);
        }
      }
      root.classList.toggle('tt-menu-preview', active);
      if (spacer) spacer.hidden = !active;
      if (logo) logo.hidden = !active;
      if (active) root.style.scrollPaddingTop = `${Math.ceil(nav.getBoundingClientRect().height) + gap}px`;
      else root.style.removeProperty('scroll-padding-top');
    }
    function ensureVisible(el, fromFocus = false) {
      update();
      const nav=header();
      if (!nav || !root.classList.contains('tt-menu-preview') || !el?.isConnected || nav.contains(el) || el.contains(nav) || el.matches('.skip-link, .screen-reader-shortcut') || (config.panel && el.closest(config.panel))) return;
      const edge=nav.getBoundingClientRect().bottom+gap;
      let rect=el.getBoundingClientRect();
      if (fromFocus && rect.height && (rect.top < edge || rect.bottom > innerHeight - gap)) {
        el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
        rect=el.getBoundingClientRect();
      }
      if (rect.height && rect.top < edge && (fromFocus || rect.top >= -Math.max(rect.height, 48))) window.scrollBy({top:rect.top-edge,behavior:'instant'});
    }
    function checkHash() {
      if (!location.hash || location.hash === '#') return;
      let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      clearTimeout(timer);
      timer=setTimeout(() => ensureVisible(document.getElementById(id)), 520);
    }
    addEventListener('scroll',update,{passive:true});
    addEventListener('resize',update,{passive:true});
    addEventListener('hashchange',checkHash);
    addEventListener('pageshow',checkHash);
    document.addEventListener('focusin',e=>requestAnimationFrame(()=>requestAnimationFrame(()=>{if(document.activeElement===e.target)ensureVisible(e.target,true)})));
    update(); checkHash();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
})();
