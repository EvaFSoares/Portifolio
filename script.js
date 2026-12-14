/* ===== Portfólio · céu nublado · anime.js ===== */
const body = document.body;
const R = (a, b) => anime.random(a, b);
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Foto padrão caso a imagem não carregue */
const FOTO_PADRAO = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#59657d"/>' +
  '<circle cx="100" cy="78" r="38" fill="#dfe7f3"/><path d="M28 200c6-52 38-76 72-76s66 24 72 76z" fill="#dfe7f3"/></svg>');
const foto = document.getElementById('foto');
foto.addEventListener('error', () => { foto.src = FOTO_PADRAO; }, { once: true });

/* Nome em letras + entrada da tela inicial */
const nome = document.getElementById('nome');
nome.innerHTML = [...nome.textContent].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
if (!reduzir) {
  anime.timeline({ easing: 'easeOutExpo' })
    .add({ targets: '.foto-wrap', opacity: [0, 1], scale: [0.4, 1], rotate: [-25, 0], duration: 1200 })
    .add({ targets: '#nome span', opacity: [0, 1], translateY: [40, 0], rotate: [12, 0], delay: anime.stagger(55), duration: 800 }, '-=700')
    .add({ targets: '.cargo', opacity: [0, 1], translateY: [16, 0], duration: 600 }, '-=400')
    .add({ targets: '.hero-acoes .btn', opacity: [0, 1], translateY: [20, 0], delay: anime.stagger(120), duration: 700 }, '-=400');
}

/* Zoom nos botões e cards de contato */
function ampliar(el, escala) {
  el.addEventListener('mouseenter', () => anime({ targets: el, scale: escala, duration: 350, easing: 'easeOutElastic(1, .6)' }));
  el.addEventListener('mouseleave', () => anime({ targets: el, scale: 1, duration: 300, easing: 'easeOutQuad' }));
}
document.querySelectorAll('.btn').forEach(b => ampliar(b, 1.12));
document.querySelectorAll('.contato-item').forEach(b => ampliar(b, 1.06));

/* ---------- Céu realista: ruído fractal desenhado em canvas ---------- */
const hs = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return hs(xi, yi, s) * (1 - a) * (1 - b) + hs(xi + 1, yi, s) * a * (1 - b) + hs(xi, yi + 1, s) * (1 - a) * b + hs(xi + 1, yi + 1, s) * a * b; };
const fbm = (x, y, s, o) => { let t = 0, a = 0.5; for (let i = 0; i < o; i++) { t += a * vn(x, y, s + i); x *= 2; y *= 2; a *= 0.5; } return t; };
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, t) => a + (b - a) * t;

/* Cobertura de nuvens do céu inteiro (distorcida, com relevo e luz vindo de cima) */
function criarTextura() {
  const W = 480, H = 270, c = document.createElement('canvas');
  c.width = W; c.height = H; c.className = 'textura';
  const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) {
    const u = i / W * 3, v = j / H * 3.6;
    const wx = fbm(u + 5.2, v + 1.3, 10, 4) * 1.7, wy = fbm(u + 8.3, v + 2.8, 20, 4) * 1.7;
    const n = fbm(u + wx, v + wy, 30, 6), nl = fbm(u + wx - 0.07, v + wy - 0.08, 30, 6);
    const m = cl(cl((n - 0.28) * 2.1) * 0.7 + cl(0.5 + (n - nl) * 7) * 0.4 - 0.15);
    const hz = Math.pow(j / H, 2.2) * 0.4, es = 0.86 + 0.14 * j / H;      // horizonte mais claro e rosado
    d[k] = mix(mix(62, 180, m), 200, hz) * es; d[k + 1] = mix(mix(72, 188, m), 178, hz) * es;
    d[k + 2] = mix(mix(92, 204, m), 186, hz) * es; d[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return c;
}

const ceu = document.querySelector('.ceu'), nuvens = document.getElementById('nuvens');
const tex = criarTextura();
ceu.insertBefore(tex, nuvens);
if (!reduzir) anime({ targets: tex, translateX: [-innerWidth * 0.04, innerWidth * 0.04], duration: 90000, direction: 'alternate', loop: true, easing: 'easeInOutSine' });

const relamp = document.createElement('div');           /* camada de relâmpagos (fica por baixo da chuva) */
relamp.className = 'relamp';
const flash = document.createElement('div');
flash.className = 'flash';
relamp.appendChild(flash);
ceu.insertBefore(relamp, document.getElementById('chuva'));

/* Relâmpago: tronco irregular (deslocamento do ponto médio) + ramificações */
function zigue(x1, y1, x2, y2, desl, n) {
  let p = [[x1, y1], [x2, y2]];
  for (let k = 0; k < n; k++) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i], b = p[i + 1];
      q.push(a, [(a[0] + b[0]) / 2 + (Math.random() - 0.5) * desl, (a[1] + b[1]) / 2 + (Math.random() - 0.5) * desl * 0.3]);
    }
    q.push(p[p.length - 1]); p = q; desl /= 2;
  }
  return p;
}
function descarga(x0, y0, y1, forca) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'raio');
  const pts = p => p.map(a => a[0].toFixed(1) + ',' + a[1].toFixed(1)).join(' ');
  const tronco = zigue(x0, y0, x0 + R(-90, 90), y1, 140, 6);
  let html = `<polyline points="${pts(tronco)}" fill="none" stroke="#eaf3ff" stroke-width="${2.2 * forca}" stroke-linejoin="round"/>`;
  for (let b = 0, nb = R(2, 4); b < nb; b++) {
    const o = tronco[R(Math.floor(tronco.length * 0.25), Math.floor(tronco.length * 0.8))];
    html += `<polyline points="${pts(zigue(o[0], o[1], o[0] + R(-200, 200), o[1] + R(80, 240), 70, 4))}" fill="none" stroke="#dbe9ff" stroke-width="${1.2 * forca}" stroke-linejoin="round" opacity=".8"/>`;
  }
  s.innerHTML = html;
  relamp.appendChild(s);
  return s;
}
/* Clarão: pisca em 3 pulsos, ilumina o céu em volta e, à noite, revela as nuvens por um instante */
function clarao(x, y, forca, raio) {
  flash.style.background = `radial-gradient(ellipse at ${x}px ${y}px,rgba(225,238,255,${0.9 * forca}),rgba(160,190,255,${0.25 * forca}) 45%,rgba(160,190,255,0) 75%)`;
  anime({ targets: raio ? [flash, raio] : [flash], opacity: [0, 1, 0.2, 0.9, 0.05, 0.5, 0], duration: R(650, 900), easing: 'linear', complete: () => raio && raio.remove() });
  if (body.classList.contains('escuro')) anime({ targets: tex, opacity: [0, 0.55, 0.1, 0.45, 0], duration: 800, easing: 'linear' });
}

/* Modo escuro: relâmpagos caindo em pontos diferentes da tela (alguns só clareando ao longe) */
function noite() {
  if (body.classList.contains('escuro') && !document.hidden) {
    const x = R(innerWidth * 0.08, innerWidth * 0.92);
    if (Math.random() < 0.3) clarao(x, R(0, innerHeight * 0.4), 0.45, null);
    else clarao(x, innerHeight * 0.3, 1, descarga(x, -10, R(innerHeight * 0.45, innerHeight * 0.9), 1.3));
  }
  setTimeout(noite, R(3500, 8500));
}
if (!reduzir) setTimeout(noite, 3000);

/* Chuva do modo escuro (animação CSS, leve) */
const chuva = document.getElementById('chuva');
for (let i = 0; i < 90; i++) {
  const g = document.createElement('i');
  g.style.cssText = `left:${R(0, 100)}%;height:${R(14, 30)}px;animation-duration:${R(60, 110) / 100}s;animation-delay:-${R(0, 100) / 50}s;opacity:${R(35, 90) / 100}`;
  chuva.appendChild(g);
}

/* Modo claro / escuro */
const btnTema = document.getElementById('tema');
function tema(noite, animar) {
  body.classList.toggle('escuro', noite);
  btnTema.textContent = noite ? '☀ Modo claro' : '☾ Modo escuro';
  btnTema.setAttribute('aria-pressed', noite);
  const d = animar ? 1200 : 0;
  anime({ targets: '.fundo-noite', opacity: noite ? 1 : 0, duration: d, easing: 'easeInOutQuad' });
  anime({ targets: ['.nuvens', '.textura'], opacity: noite ? 0 : 1, duration: d, easing: 'easeInOutQuad' });
  anime({ targets: '.chuva', opacity: noite ? 1 : 0, duration: d, easing: 'easeInOutQuad' });
  try { localStorage.setItem('tema', noite ? 'escuro' : 'claro'); } catch (e) {}
}
btnTema.addEventListener('click', () => tema(!body.classList.contains('escuro'), true));
let salvo = null;
try { salvo = localStorage.getItem('tema'); } catch (e) {}
tema(salvo === 'escuro', false);

/* Cursor: solzinho (claro) ou lua minguante (escuro) com luz suave */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const c = document.getElementById('cursor');
  body.classList.add('com-cursor');
  addEventListener('mousemove', e => { c.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; c.classList.add('vis'); });
  document.documentElement.addEventListener('mouseleave', () => c.classList.remove('vis'));
}

/* Foto: zoom + raios mais vivos + céu clareia */
(function () {
  const caixa = document.querySelector('.raios-caixa'), veu = document.getElementById('veu');
  const zoom = esc => foto.animate({ transform: `scale(${esc})` },
    { duration: 350, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
  foto.addEventListener('mouseenter', () => {
    zoom(1.1);
    anime({ targets: caixa, opacity: 1, scale: 1.12, duration: 700, easing: 'easeOutQuad' });
    anime({ targets: veu, opacity: 1, duration: 800, easing: 'easeOutQuad' });
  });
  foto.addEventListener('mouseleave', () => {
    zoom(1);
    anime({ targets: caixa, opacity: 0.6, scale: 1, duration: 900, easing: 'easeOutQuad' });
    anime({ targets: veu, opacity: 0, duration: 900, easing: 'easeOutQuad' });
  });
})();
