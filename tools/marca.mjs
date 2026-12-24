// Dibuja toda la marca de Civil a partir de Civil Perfil (tools/letra.py) y Graduate (OFL), con las letras ya convertidas a trazos.
// Idea: en CIVIL, las dos I son las torres de un puente colgante y la V es la curva del cable.
// Uso: npm run marca
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';

const RAIZ = new URL('..', import.meta.url);
const ruta = (r) => fileURLToPath(new URL(r, RAIZ));
const leerFuente = (r) => opentype.parse(new Uint8Array(readFileSync(ruta(r))).buffer);
const PERFIL = leerFuente('src/fonts/civil-perfil.ttf');
const GRAD = leerFuente('node_modules/@fontsource/graduate/files/graduate-latin-400-normal.woff');

// Los colores salen de los tokens del sitio: la marca y la web no se pueden separar
const css = readFileSync(ruta('src/styles/tokens.css'), 'utf8');
const color = (n) => css.match(new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
const CASCO = color('casco'), OXIDO = color('oxido'), PETROLEO = color('petroleo'), CAL = color('cal'), SENAL = color('senal'), CONCRETO = color('concreto');

const EM = 300, ESPACIO = 4, TRAMOS = 3;
const ALTO = { torre: 1.34, valle: 0.92, orilla: 0.72 }; // altura de las letras según el cable
const BORDE = { blanco: 34, contorno: 58 };
const mezcla = (a, b, t) => a + (b - a) * t;

function colocar(texto) {
  let x = 0;
  return [...texto].map((letra) => {
    const glifo = PERFIL.charToGlyph(letra), trazo = glifo.getPath(x, 0, EM), caja = trazo.getBoundingBox();
    x += (glifo.advanceWidth / PERFIL.unitsPerEm) * EM + ESPACIO;
    return { letra, trazo, x1: caja.x1, x2: caja.x2, centro: (caja.x1 + caja.x2) / 2 };
  });
}

/* ---------- Deformar: cada trazo se parte en tramos cortos y sus puntos pasan por una función ---------- */

const enCurva = ([p0, p1, p2, p3], t) => [0, 1].map((e) => (1 - t) ** 3 * p0[e] + 3 * (1 - t) ** 2 * t * p1[e] + 3 * (1 - t) * t * t * p2[e] + t ** 3 * p3[e]);
const derivada = ([p0, p1, p2, p3], t) => [0, 1].map((e) => 3 * (1 - t) ** 2 * (p1[e] - p0[e]) + 6 * (1 - t) * t * (p2[e] - p1[e]) + 3 * t * t * (p3[e] - p2[e]));
const punto = (par) => par.map((n) => n.toFixed(1)).join(' ');

function comoCubica(desde, c) {
  const fin = [c.x, c.y], hacia = (a, b, t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t)];
  if (c.type === 'C') return [desde, [c.x1, c.y1], [c.x2, c.y2], fin];
  if (c.type === 'Q') return [desde, hacia(desde, [c.x1, c.y1], 2 / 3), hacia(fin, [c.x1, c.y1], 2 / 3), fin];
  return [desde, hacia(desde, fin, 1 / 3), hacia(desde, fin, 2 / 3), fin];
}
function tramosDe(curva, fn) {
  return Array.from({ length: TRAMOS }, (_, i) => {
    const a = i / TRAMOS, b = (i + 1) / TRAMOS, paso = 1 / TRAMOS / 3;
    const pa = enCurva(curva, a), pb = enCurva(curva, b), da = derivada(curva, a), db = derivada(curva, b);
    const c1 = [pa[0] + da[0] * paso, pa[1] + da[1] * paso], c2 = [pb[0] - db[0] * paso, pb[1] - db[1] * paso];
    return `C${punto(fn(...c1))} ${punto(fn(...c2))} ${punto(fn(...pb))}`;
  }).join('');
}
function deformar(comandos, fn) {
  let actual = [0, 0], inicio = actual, d = '';
  for (const c of comandos) {
    if (c.type === 'Z') { d += 'Z'; actual = inicio; continue; }
    if (c.type === 'M') { d += `M${punto(fn(c.x, c.y))}`; inicio = [c.x, c.y]; } else d += tramosDe(comoCubica(actual, c), fn);
    actual = [c.x, c.y];
  }
  return d;
}

/* ---------- El puente ---------- */

const [C, TORRE1, V, TORRE2, L] = colocar('CIVIL');
const ORILLA1 = C.x1, ORILLA2 = L.x2, MEDIO = (TORRE1.centro + TORRE2.centro) / 2, LUZ = (TORRE2.centro - TORRE1.centro) / 2;
const comba = (x) => -22 * (1 - ((x - (ORILLA1 + ORILLA2) / 2) / ((ORILLA2 - ORILLA1) / 2)) ** 2); // el tablero sube un poco en el centro
const plano = () => 0;
function alturaCable(x) {
  if (x < TORRE1.centro) return mezcla(ALTO.orilla, ALTO.torre, Math.max(0, (x - ORILLA1) / (TORRE1.centro - ORILLA1)) ** 1.5);
  if (x > TORRE2.centro) return mezcla(ALTO.orilla, ALTO.torre, Math.max(0, (ORILLA2 - x) / (ORILLA2 - TORRE2.centro)) ** 1.5);
  return mezcla(ALTO.valle, ALTO.torre, ((x - MEDIO) / LUZ) ** 2);
}
const rect = (x, y, an, al, r = 0) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${an}" height="${al}"${r ? ` rx="${r}"` : ''}/>`;
const trazoLetra = (l, curva = comba) => deformar(l.trazo.commands, (x, y) => [x, curva(x) + y * (l.letra === 'I' ? ALTO.torre : alturaCable(x))]);
// Los vanos de la torre: lo que hace que la I se vea como una torre de puente
const vanos = (l, curva = comba) => [[-262, 74], [-164, 104]].map(([y, al]) => rect(l.centro - 12, y + curva(l.centro), 24, al, 5)).join('');

function textoGrad(texto, x, y, tam, sep) {
  const paso = (g) => (g.advanceWidth / GRAD.unitsPerEm) * tam + sep, glifos = [...texto].map((t) => GRAD.charToGlyph(t));
  let cx = x - (glifos.reduce((s, g) => s + paso(g), 0) - sep) / 2;
  return glifos.map((g) => { const d = g.getPath(cx, y, tam).toPathData(1); cx += paso(g); return d; }).join('');
}
// Tres capas del mismo trazo, como en Minas y Sistemas: contorno, borde blanco y relleno. "base" lleva los bordes pero no el relleno.
function orlado(d, base, { contorno = PETROLEO, relleno = CASCO } = {}) {
  const capa = (tono, grueso) => `<g fill="${tono}" stroke="${tono}" stroke-width="${grueso}"><use href="#t"/><path d="${base}"/></g>`;
  const muesca = `<g fill="${CAL}">${rect(MEDIO - 8, -200, 16, 60)}</g>`; // el fondo de la V no deja ver el contorno
  return `<defs><path id="t" d="${d}"/></defs><g stroke-linejoin="round">${contorno ? capa(contorno, BORDE.contorno) : ''}${capa(CAL, BORDE.blanco)}</g>${muesca}<use href="#t" fill="${relleno}"/>`;
}
const svg = (caja, dentro, nombre) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}"${nombre ? ` role="img" aria-label="${nombre}"` : ''}>${dentro}</svg>\n`;

const CIVIL = [C, TORRE1, V, TORRE2, L].map((l) => trazoLetra(l)).join('');
const VANOS = vanos(TORRE1) + vanos(TORRE2);
const CINTA = { y: 36, alto: 72 };
const cinta = (() => {
  const a = ORILLA1 + 10, b = ORILLA2 - 10, m = (a + b) / 2, { y, alto } = CINTA;
  return `M${a} ${y}Q${m} ${y - 44} ${b} ${y}V${y + alto}Q${m} ${y - 44 + alto} ${a} ${y + alto}Z`;
})();
function letreroCinta(tinta, linea) {
  const m = (ORILLA1 + ORILLA2) / 2, y = CINTA.y + CINTA.alto / 2;
  const raya = (x, giro) => `<rect x="${x - 27}" y="${y - 15}" width="54" height="9" rx="2" fill="${linea}" transform="rotate(${giro} ${x} ${y - 10})"/>`;
  return `<path d="${textoGrad('MEDELLÍN', m, y - 4, 48, 17)}" fill="${tinta}"/>${raya(ORILLA1 + 84, -4)}${raya(ORILLA2 - 84, 4)}`;
}
const principal = ({ contorno = PETROLEO, relleno = CASCO, vano = OXIDO, linea = SENAL } = {}) =>
  svg('-34 -366 988 506', `${orlado(CIVIL, cinta, { contorno, relleno })}<path d="${cinta}" fill="${PETROLEO}"/><g fill="${vano}">${VANOS}</g>${letreroCinta(CAL, linea)}`, 'Civil Medellín');
const corta = () => svg('-34 -366 988 410', `${orlado(CIVIL, '')}<g fill="${OXIDO}">${VANOS}</g>`, 'Civil');

/* ---------- Símbolo: solo el puente I V I ---------- */

const IVI = [TORRE1, V, TORRE2].map((l) => trazoLetra(l, plano)).join('');
const TABLERO = `M${TORRE1.x1 - 46} 22H${TORRE2.x2 + 46}V62H${TORRE1.x1 - 46}Z`;
const RAYAS = [-2, -1, 0, 1, 2].map((i) => rect(MEDIO + i * 104 - 29, 37, 58, 10, 3)).join('');
const simbolo = (contorno = PETROLEO) => `${orlado(IVI, TABLERO, { contorno })}<path d="${TABLERO}" fill="${PETROLEO}"/><g fill="${OXIDO}">${vanos(TORRE1, plano)}${vanos(TORRE2, plano)}</g><g fill="${SENAL}">${RAYAS}</g>`;
const CENTRO_Y = -125; // centro óptico del símbolo
const icono = (radio) => svg('0 0 512 512', `<rect width="512" height="512" rx="${radio}" fill="${PETROLEO}"/><g transform="translate(256 256) scale(.76) translate(${-MEDIO} ${-CENTRO_Y})">${simbolo(null)}</g>`, 'Civil');

// A 16 px solo se entienden dos torres, el cable y la vía
const favicon = () => svg('0 0 32 32', `<rect width="32" height="32" rx="7" fill="${PETROLEO}"/><path d="M7 5h4.4v19H7zM20.6 5H25v19h-4.4z" fill="${CASCO}"/><path d="M2.5 15.5Q7 13 9.2 7.2 16 23 22.8 7.2 25 13 29.5 15.5" fill="none" stroke="${CAL}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 23h27v4h-27z" fill="${CAL}"/>`);

/* ---------- Sello redondo, hermano del de Sistemas ---------- */

function arco(texto, radio, tam, sentido) {
  const SEP = 5, glifos = [...texto].map((t) => GRAD.charToGlyph(t)), ancho = (g) => (g.advanceWidth / GRAD.unitsPerEm) * tam + SEP;
  let recorrido = -glifos.reduce((s, g) => s + ancho(g), 0) / 2;
  return glifos.map((g) => {
    const medio = recorrido + ancho(g) / 2;
    recorrido += ancho(g);
    const angulo = sentido * (medio / radio) * (180 / Math.PI);
    return `<path d="${g.getPath(-(ancho(g) - SEP) / 2, 0, tam).toPathData(1)}" transform="rotate(${angulo.toFixed(2)}) translate(0 ${-sentido * radio})"/>`;
  }).join('');
}
function sello() {
  const aros = [[248, PETROLEO], [236, CASCO], [226, PETROLEO], [158, CAL], [150, CONCRETO]].map(([r, c]) => `<circle r="${r}" fill="${c}"/>`).join('');
  const rombos = [-1, 1].map((s) => `<rect x="${s * 192 - 9}" y="-9" width="18" height="18" transform="rotate(45 ${s * 192} 0)"/>`).join('');
  return svg('-256 -256 512 512', `${aros}<g fill="${CAL}">${arco('INGENIERÍA CIVIL', 176, 41, 1)}${arco('FACULTAD DE MINAS', 205, 33, -1)}</g><g fill="${SENAL}">${rombos}</g><g transform="scale(.44) translate(${-MEDIO} ${-CENTRO_Y})">${simbolo()}</g>`, 'Ingeniería Civil, Facultad de Minas');
}

/* ---------- Archivos ---------- */

async function tarjetaSocial() {
  const letrero = await sharp(Buffer.from(principal())).resize({ width: 820 }).png().toBuffer();
  const pie = textoGrad('Ingeniería Civil · UNAL Medellín', 600, 560, 40, 2);
  const fondo = svg('0 0 1200 630', `<rect width="1200" height="630" fill="${CONCRETO}"/><path d="M0 470Q600 430 1200 470V630H0Z" fill="${PETROLEO}"/><path d="${pie}" fill="${CAL}"/>`);
  await sharp(Buffer.from(fondo)).composite([{ input: letrero, left: 190, top: 40 }]).jpeg({ quality: 88 }).toFile(ruta('public/img/og.jpg'));
}
const enPng = (dibujo, lado, archivo) => sharp(Buffer.from(dibujo), { density: 200 }).resize(lado, lado).png().toFile(ruta(archivo));

mkdirSync(ruta('public/img/app/'), { recursive: true });
const DIBUJOS = {
  'public/favicon.svg': favicon(),
  'public/img/marca.svg': principal(),
  'public/img/marca-barra.svg': corta(),
  'public/img/marca-negativo.svg': principal({ contorno: null }),
  'public/img/marca-mono.svg': principal({ relleno: PETROLEO, vano: PETROLEO, linea: CAL }),
  'public/img/simbolo.svg': svg(`${MEDIO - 330} -455 660 660`, simbolo(), 'Civil'),
  'public/img/sello.svg': sello(),
};
Object.entries(DIBUJOS).forEach(([archivo, dibujo]) => writeFileSync(ruta(archivo), dibujo));
await Promise.all([
  enPng(icono(0), 180, 'public/apple-touch-icon.png'),
  enPng(icono(112), 192, 'public/img/app/icono-192.png'),
  enPng(icono(112), 512, 'public/img/app/icono-512.png'),
  enPng(icono(0), 512, 'public/img/app/icono-maskable.png'),
  tarjetaSocial(),
]);
