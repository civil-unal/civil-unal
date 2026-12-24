// MARCA: el logo, los íconos y la paleta propia de Civil, hermana de Minas y Sistemas
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, contraste, hay, json, leer, tokens } from './apoyo.mjs';

const LOGOS = ['marca', 'marca-barra', 'marca-negativo', 'marca-mono', 'simbolo', 'sello'].map((n) => `public/img/${n}.svg`);
const matiz = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};

test('marca: están todas las versiones del logo, limpias y sin depender de fuentes', () => {
  const paleta = new Set([...tokens().values()].filter((v) => v.startsWith('#')).map((v) => v.toLowerCase()));
  for (const ruta of [...LOGOS, 'public/favicon.svg']) {
    const svg = leer(ruta);
    assert.match(svg, /viewBox="/, ruta);
    assert.doesNotMatch(svg, /<text|<image|font-family|<script/, `${ruta}: solo trazos`);
    assert.ok(svg.length < 40_000, `${ruta} pesa ${svg.length}`);
    for (const [hex] of svg.matchAll(/#[0-9a-f]{6}\b/gi)) assert.ok(paleta.has(hex.toLowerCase()), `${ruta} usa ${hex}, que no está en los tokens`);
  }
});

test('marca: la versión a una tinta usa un solo color además del blanco', () => {
  const tonos = new Set([...leer('public/img/marca-mono.svg').matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toLowerCase()));
  tonos.delete(tokens().get('cal').toLowerCase());
  assert.equal(tonos.size, 1);
});

test('marca: el amarillo de casco es propio, ni el azul de Sistemas ni el oro de Minas', () => {
  const h = matiz(tokens().get('casco'));
  assert.ok(h > 42 && h < 52, `matiz ${h}`);
});

test('marca: conserva las letras de la familia', () => {
  const t = tokens();
  for (const [token, fuente] of [['f-titulo', 'Alfa Slab One'], ['f-uni', 'Graduate'], ['f-texto', 'Barlow'], ['f-cifra', 'Barlow Condensed']]) assert.match(t.get(token) ?? '', new RegExp(fuente), token);
});

test('color: todo par de texto y fondo cumple WCAG AA', () => {
  const t = tokens();
  const PARES = [
    ['tinta', 'casco'], ['tinta', 'concreto'], ['tinta', 'cal'], ['tinta', 'senal'], ['grava', 'concreto'], ['grava', 'cal'],
    ['ladrillo', 'concreto'], ['ladrillo', 'cal'], ['ladrillo', 'casco-claro'], ['cal', 'petroleo'], ['bruma', 'petroleo'], ['senal', 'petroleo'],
    ['cal', 'agua'], ['cal', 'suelo'], ['cal', 'asfalto'], ['agua', 'concreto'], ['agua', 'agua-claro'], ['suelo', 'suelo-claro'], ['asfalto', 'asfalto-claro'],
    ['exito', 'cal'], ['peligro', 'cal'],
  ];
  for (const [a, b] of PARES) {
    const c = contraste(t.get(a), t.get(b));
    assert.ok(c >= 4.5, `${a} sobre ${b}: ${c.toFixed(2)}`);
  }
  assert.ok(contraste(t.get('petroleo'), t.get('concreto')) >= 3, 'el contorno de los títulos se separa del fondo');
});

test('íconos: tienen el tamaño que anuncian y el manifest los encuentra', async () => {
  const { default: sharp } = await import('sharp');
  for (const [ruta, ancho, alto] of [['public/apple-touch-icon.png', 180, 180], ['public/img/app/icono-192.png', 192, 192], ['public/img/app/icono-512.png', 512, 512], ['public/img/app/icono-maskable.png', 512, 512], ['public/img/og.jpg', 1200, 630]]) {
    const m = await sharp(join(RAIZ, ruta)).metadata();
    assert.deepEqual([m.width, m.height], [ancho, alto], ruta);
  }
  assert.ok(statSync(join(RAIZ, 'public/img/og.jpg')).size < 300_000);
  const manifiesto = json('public/manifest.webmanifest');
  assert.match(manifiesto.name, /Civil/);
  assert.equal(manifiesto.background_color.toLowerCase(), tokens().get('concreto').toLowerCase());
  assert.ok(manifiesto.icons.some((i) => i.purpose === 'maskable'));
  for (const i of manifiesto.icons) assert.ok(hay(`public${i.src}`), i.src);
});

test('favicon: a 16 px se siguen distinguiendo las torres, el cable y el fondo', async () => {
  const { default: sharp } = await import('sharp');
  const { data } = await sharp(Buffer.from(leer('public/favicon.svg')), { density: 300 }).resize(16, 16).flatten({ background: '#ffffff' }).raw().toBuffer({ resolveWithObject: true });
  const base = ['casco', 'cal', 'petroleo'].map((n) => tokens().get(n)).map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const cuenta = [0, 0, 0];
  for (let i = 0; i < data.length; i += 3) {
    const lejos = base.map((c) => c.reduce((s, v, k) => s + (v - data[i + k]) ** 2, 0));
    cuenta[lejos.indexOf(Math.min(...lejos))] += 1;
  }
  assert.ok(cuenta.every((n) => n >= 16), `pixeles por color: ${cuenta}`);
});
