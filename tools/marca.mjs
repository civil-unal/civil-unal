// Dibuja toda la marca de Civil: el sello con el puente de celosía en forma de M sobre el agua.
// Las letras (Graduate, OFL, y Civil Perfil, de tools/letra.py) van convertidas a trazos.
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
const CAL = color('cal'), PETROLEO = color('petroleo'), CONCRETO = color('concreto');
const PIZARRA = color('sello-pizarra'), ORO = color('sello-oro');

const COLORES = {
  fondo: PIZARRA, aro: ORO, disco: CAL, letra: CAL,
  cara: ORO, canto: color('sello-miel'), brillo: color('sello-brillo'), sombra: color('sello-bronce'), perno: ORO, pernoBorde: color('sello-bronce'),
  agua: [color('sello-rio'), color('sello-brisa'), color('sello-niebla')], opaco: [1, 1, 1],
};
const UNA_TINTA = {
  fondo: PETROLEO, aro: CAL, disco: CAL, letra: CAL,
  cara: PETROLEO, canto: PETROLEO, brillo: CAL, sombra: PETROLEO, perno: CAL, pernoBorde: PETROLEO,
  agua: [PETROLEO, PETROLEO, PETROLEO], opaco: [1, 0.65, 0.4],
};

const svg = (caja, dentro, nombre) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}"${nombre ? ` role="img" aria-label="${nombre}"` : ''}>${dentro}</svg>\n`;
const circulo = (x, y, r, extra) => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;

/* ---------- El puente: celosía en M. Las medidas son las del dibujo original ---------- */

const CENTRO = { x: 664.5, y: 593 };
const RADIO = 556, DISCO = 418; // del sello completo y del disco interior
const PISO = 724;
const TORRES = 'M392 392V724M920 392V724';
const CORDONES = 'M392 392L744 724M920 392L568 724';
const VIGA = 'M392 724H920';
const ALMA = 'M480 476V724M568 564V724M656 641V724M744 564V724M832 476V724M480 476L392 724M568 564L480 724M744 564L832 724M832 476L920 724';
const PERNOS = [[392, 392], [920, 392], [480, 476], [568, 564], [656, 641], [744, 564], [832, 476], ...[0, 1, 2, 3, 4, 5, 6].map((i) => [392 + i * 88, PISO])];

const barras = (d, tono, ancho, mover = '') => `<path d="${d}" fill="none" stroke="${tono}" stroke-width="${ancho}" stroke-linecap="round"${mover ? ` transform="translate(${mover})"` : ''}/>`;
// Cada pieza es un tubo: canto, cara corrida hacia la luz y una línea de brillo
const tubo = (d, ancho, c) => barras(d, c.canto, ancho) + barras(d, c.cara, ancho - 10, '-3 0') + barras(d, c.brillo, 5, '3 0');

function puente(c) {
  const fondo = barras(TORRES, c.sombra, 40, '18 -9') + barras(CORDONES, c.sombra, 36, '16 -11') + barras(VIGA, c.sombra, 38, '14 -11');
  const piezas = tubo(ALMA, 28, c) + tubo(CORDONES, 36, c) + tubo(TORRES, 40, c) + tubo(VIGA, 38, c);
  const pernos = PERNOS.map(([x, y]) => circulo(x, y, 21, `fill="${c.perno}" stroke="${c.pernoBorde}" stroke-width="6"`) + circulo(x, y, 7, `fill="${c.pernoBorde}"`)).join('');
  return fondo + piezas + pernos;
}

// Tres ondas, cada una más corta y más suave: [x, y, medio período, medios períodos, grosor]
const ONDAS = [[462, 819, 56.4, 6, 15], [513, 864, 56.8, 4, 12], [565, 908, 55.5, 2, 10]];
const agua = (c) => ONDAS.map(([x, y, paso, veces, ancho], i) => `<path d="M${x} ${y}q${paso / 2} -18 ${paso} 0${`t${paso} 0`.repeat(veces - 1)}" fill="none" stroke="${c.agua[i]}" stroke-width="${ancho}" stroke-linecap="round" stroke-opacity="${c.opaco[i]}"/>`).join('');

const medallon = (c) => circulo(CENTRO.x, CENTRO.y, DISCO, `fill="${c.aro}"`) + circulo(CENTRO.x, CENTRO.y, DISCO - 17, `fill="${c.disco}"`) + puente(c) + agua(c);

/* ---------- El sello ---------- */

// Texto en arco entre dos ángulos fijos. sentido 1: arriba; -1: abajo, también derecho
function arco(texto, radio, grados, sentido) {
  const alto = GRAD.charToGlyph('H').getBoundingBox().y2 / GRAD.unitsPerEm, tam = 60 / alto;
  const glifos = [...texto].map((t) => GRAD.charToGlyph(t)), anchos = glifos.map((g) => (g.advanceWidth / GRAD.unitsPerEm) * tam);
  const sep = ((grados * Math.PI * radio) / 180 - anchos.reduce((s, a) => s + a, 0)) / (glifos.length - 1);
  let recorrido = -(anchos.reduce((s, a) => s + a + sep, 0) - sep) / 2;
  return glifos.map((g, i) => {
    const angulo = sentido * ((recorrido + anchos[i] / 2) / radio) * (180 / Math.PI);
    recorrido += anchos[i] + sep;
    return `<path d="${g.getPath(-anchos[i] / 2, 0, tam).toPathData(0)}" transform="rotate(${angulo.toFixed(2)}) translate(0 ${-sentido * radio})"/>`;
  }).join('');
}

function cuerpoSello(c, borde = '') {
  const { x, y } = CENTRO;
  const aros = circulo(x, y, RADIO, `fill="${c.fondo}"${borde}`) + circulo(x, y, 533, `fill="none" stroke="${c.aro}" stroke-width="7"`);
  const puntos = [192, 1137].map((px) => circulo(px, y, 17, `fill="${c.aro}"`)).join('');
  const letras = `<g fill="${c.letra}" stroke="${c.letra}" stroke-width="5" stroke-linejoin="round" transform="translate(${x} ${y})">${arco('INGENIERÍA CIVIL', 441, 101, 1)}${arco('FACULTAD DE MINAS', 497, 102, -1)}</g>`;
  return aros + puntos + letras + medallon(c);
}
const cajaDe = (r) => `${CENTRO.x - r} ${CENTRO.y - r} ${r * 2} ${r * 2}`;
const NOMBRE = 'Ingeniería Civil, Facultad de Minas';
const sello = (c = COLORES) => svg(cajaDe(RADIO), cuerpoSello(c), NOMBRE);
// Sobre fondo oscuro lleva un filo blanco para que el borde no se pierda
const negativo = () => svg(cajaDe(RADIO + 14), cuerpoSello(COLORES, ` stroke="${CAL}" stroke-width="24"`), NOMBRE);
const simbolo = () => svg(cajaDe(DISCO), medallon(COLORES), 'Civil');

// Para la barra: a esa altura las letras del sello no se leen, así que va el medallón con el nombre al lado
function barra() {
  const x = CENTRO.x + DISCO + 110, tam = 640;
  const palabra = PERFIL.getPath('CIVIL', x, CENTRO.y + 200, tam);
  const ancho = Math.ceil(palabra.getBoundingBox().x2 - (CENTRO.x - DISCO));
  return svg(`${CENTRO.x - DISCO} ${CENTRO.y - DISCO} ${ancho} ${DISCO * 2}`, `${medallon(COLORES)}<path d="${palabra.toPathData(0)}" fill="${PIZARRA}"/>`, 'Civil');
}

// A 16 px solo se entienden las dos torres, la M, la vía y el aro
const favicon = () => svg('0 0 32 32', `${circulo(16, 16, 16, `fill="${PIZARRA}"`)}${circulo(16, 16, 13.2, `fill="${CAL}"`)}<path d="M8.5 9.5V21.5H23.5V9.5M8.5 9.5L19 21.5M23.5 9.5L13 21.5" fill="none" stroke="${ORO}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`);

/* ---------- Archivos ---------- */

// Ícono de aplicación: el sello sobre pizarra. escala: cuánto del cuadro ocupa (el recortable necesita aire)
const icono = (radio, escala) => svg('0 0 512 512', `<rect width="512" height="512" rx="${radio}" fill="${PIZARRA}"/><g transform="translate(256 256) scale(${(256 * escala) / RADIO}) translate(${-CENTRO.x} ${-CENTRO.y})">${cuerpoSello(COLORES)}</g>`, 'Civil');

async function tarjetaSocial() {
  const redondo = await sharp(Buffer.from(sello()), { density: 96 }).resize(430, 430).png().toBuffer();
  let x = 0;
  const texto = 'Ingeniería Civil en la UNAL Medellín', tam = 36;
  const glifos = [...texto].map((t) => GRAD.charToGlyph(t));
  const trazos = glifos.map((g) => { const d = g.getPath(x, 0, tam).toPathData(1); x += (g.advanceWidth / GRAD.unitsPerEm) * tam + 1; return d; }).join('');
  const fondo = svg('0 0 1200 630', `<rect width="1200" height="630" fill="${CONCRETO}"/><path d="M0 490Q600 450 1200 490V630H0Z" fill="${PETROLEO}"/><path d="${trazos}" fill="${CAL}" transform="translate(${600 - x / 2} 570)"/>`);
  await sharp(Buffer.from(fondo)).composite([{ input: redondo, left: 385, top: 30 }]).jpeg({ quality: 88 }).toFile(ruta('public/img/og.jpg'));
}
const enPng = (dibujo, lado, archivo) => sharp(Buffer.from(dibujo), { density: 200 }).resize(lado, lado).png().toFile(ruta(archivo));

mkdirSync(ruta('public/img/app/'), { recursive: true });
const DIBUJOS = {
  'public/favicon.svg': favicon(),
  'public/img/marca.svg': sello(),
  'public/img/marca-barra.svg': barra(),
  'public/img/marca-negativo.svg': negativo(),
  'public/img/marca-mono.svg': sello(UNA_TINTA),
  'public/img/simbolo.svg': simbolo(),
  'public/img/sello.svg': sello(),
};
Object.entries(DIBUJOS).forEach(([archivo, dibujo]) => writeFileSync(ruta(archivo), dibujo));
await Promise.all([
  enPng(icono(0, 0.94), 180, 'public/apple-touch-icon.png'),
  enPng(icono(112, 0.94), 192, 'public/img/app/icono-192.png'),
  enPng(icono(112, 0.94), 512, 'public/img/app/icono-512.png'),
  enPng(icono(0, 0.78), 512, 'public/img/app/icono-maskable.png'),
  tarjetaSocial(),
]);
