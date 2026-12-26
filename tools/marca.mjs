// Dibuja toda la marca de Civil a partir del logo del puente colgante (tools/logo-trazos.json).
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
const CASCO = color('casco');

/* ---------- El logo: el puente colgante, trazado en un disco de 1024 ---------- */

const TRAZOS = JSON.parse(readFileSync(ruta('tools/logo-trazos.json'), 'utf8'));
// Cada color del dibujo sale de su token; el blanco es la cal del sitio
const TONOS = {
  '#ffffff': CAL, '#ffe049': color('logo-sol'), '#fff1a6': color('logo-crema'), '#2f795e': color('logo-monte'),
  '#0e2b33': color('logo-noche'), '#21505b': color('logo-hierro'), '#4f8387': color('logo-acero'),
};
const COLORES = (original) => TONOS[original];
// A una tinta: lo claro queda en cal y lo oscuro en petróleo
const UNA_TINTA = (original) => (['#ffffff', '#ffe049', '#fff1a6', '#4f8387'].includes(original) ? CAL : PETROLEO);

const svg = (caja, dentro, nombre) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caja}"${nombre ? ` role="img" aria-label="${nombre}"` : ''}>${dentro}</svg>\n`;
const circulo = (x, y, r, extra) => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
const dibujo = (tono, borde) => circulo(512, 512, 512, `fill="${borde}"`) + TRAZOS.capas.map((c) => `<path fill="${tono(c.color)}" d="${c.d}"/>`).join('');

const NOMBRE = 'Ingeniería Civil, Facultad de Minas';
const sello = () => svg('0 0 1024 1024', dibujo(COLORES, CAL), NOMBRE);
// A una tinta el aro es de petróleo, para que el borde se vea sobre blanco
const unaTinta = () => svg('0 0 1024 1024', dibujo(UNA_TINTA, PETROLEO), NOMBRE);
const simbolo = () => svg('0 0 1024 1024', dibujo(COLORES, CAL), 'Civil');

// Para la barra: el disco con el nombre al lado
function barra() {
  const palabra = PERFIL.getPath('CIVIL', 1134, 757, 784);
  const ancho = Math.ceil(palabra.getBoundingBox().x2);
  return svg(`0 0 ${ancho} 1024`, `${dibujo(COLORES, CAL)}<path d="${palabra.toPathData(0)}" fill="${color('logo-noche')}"/>`, 'Civil');
}

// A 16 px solo se entienden el sol, las dos torres y la vía
const favicon = () => svg('0 0 32 32', `${circulo(16, 16, 16, `fill="${CAL}"`)}${circulo(16, 16, 13.4, `fill="${CASCO}"`)}<path d="M6 13L10 8L14 13H12.6L13.6 24H6.4L7.4 13ZM18 13L22 8L26 13H24.6L25.6 24H18.4L19.4 13ZM14.6 16H17.4L20 29.2H12Z" fill="${PETROLEO}"/>`);

/* ---------- Archivos ---------- */

// Ícono de aplicación: el sello sobre pizarra. escala: cuánto del cuadro ocupa (el recortable necesita aire)
const icono = (radio, escala) => svg('0 0 512 512', `<rect width="512" height="512" rx="${radio}" fill="${color('logo-noche')}"/><g transform="translate(256 256) scale(${(512 * escala) / 1024}) translate(-512 -512)">${dibujo(COLORES, CAL)}</g>`, 'Civil');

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
  'public/img/marca-negativo.svg': sello(),
  'public/img/marca-mono.svg': unaTinta(),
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
