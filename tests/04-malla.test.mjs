// MALLA: los datos del plan coinciden con el Programa Curricular 2026-2 (PDF de la Facultad de Minas)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { json } from './apoyo.mjs';

const datos = () => ({
  asignaturas: json('src/data/malla/asignaturas.json').asignaturas,
  plan: json('src/data/malla/plan.json').semestres,
  ...json('src/data/malla/componentes.json'),
});
const suma = (lista, campo) => lista.reduce((s, x) => s + x[campo], 0);
const CREDITOS_SEMESTRE = [17, 18, 19, 16, 18, 18, 19, 18, 19, 18];
// Copiado del PDF: agrupación → [exigidos, obligatorios, optativos]
const AGRUPACIONES = {
  dibujo: [3, 3, 0], matematicas: [27, 27, 0], fisica: [4, 4, 0], informatica: [3, 3, 0], 'optativas-fundamentacion': [4, 0, 4],
  basicas: [21, 21, 0], hidraulica: [12, 9, 3], estructuras: [17, 14, 3], geotecnia: [15, 12, 3], vias: [10, 7, 3], construccion: [12, 12, 0], proyectos: [10, 10, 0], 'trabajo-grado': [6, 6, 0],
  libre: [36, 0, 36],
};
const REQUISITOS = {
  '1000008-M': [], '1000004-M': [], '3007500': [], '1000003-M': ['1000008-M'], '1000005-M': ['1000004-M'], '1000006-M': ['1000005-M'],
  '1000007-M': ['1000005-M', '1000003-M'], '3010651': ['1000005-M'], '1000019-M': ['1000004-M', '1000008-M'], '3010435': ['1000003-M'],
  '1000017-M': ['1000019-M', '1000005-M'], '1000020-M': ['1000019-M', '1000007-M'], '3006907': ['1000005-M', '1000003-M'], '3006905': ['1000007-M'],
  '3010448': ['1000019-M'], '3006960': ['1000007-M', '1000019-M'], '3010449': ['1000007-M', '3010448'], '3010479': ['3007500'], '3010460': [], '3010487': ['3010479'],
  '3007383': ['3006960'], '3007385': ['3006960', '3010651'], '3007371': ['3007383'], '3007387': ['3007383'], '3007393': ['3007383'], '3007382': ['3007383'], '3007389': ['3007383'], '3008597': ['3007385'],
  '3010450': ['3010449'], '3007405': ['3010450'], '3007407': ['3007405'], '3007375': ['3010450'], '3007390': ['3007407'], '3007378': ['3007407'], '3009152': ['3007407'], '3007399': ['3007407'], '3007386': ['3007407'], '3009716': ['3010450'],
  '3010447': ['3010460', '3010448'], '3010445': ['3010447'], '3007416': ['3010447'], '3007414': ['3010447'], '3007409': ['3010445'], '3007410': ['3010445'],
  '3010488': ['3010651'], '3007408': ['3010487', '3010488'], '3007570': ['3007408'], '3007402': [], '3007400': ['3007408'], '3009126': ['3010488'],
  '3007496': ['3007408'], '3007404': ['3007405'], '3010659': [], '3010655': [], '3010408': [], '3010407': ['3010408'], '3010439': ['3010407'], '3007498': [],
};

test('plan: 180 créditos en 10 semestres, con las sumas del PDF', () => {
  const { plan } = datos();
  assert.deepEqual(plan.map((s) => s.creditos), CREDITOS_SEMESTRE);
  assert.equal(suma(plan, 'creditos'), 180);
});

test('plan: los créditos de cada semestre cuadran con sus materias', () => {
  const { plan, asignaturas } = datos();
  const porCodigo = new Map(asignaturas.map((a) => [a.codigo, a]));
  for (const s of plan) {
    const total = s.items.reduce((t, i) => t + (i.tipo === 'bolsa' ? i.creditos : porCodigo.get(i.codigo).creditos), 0);
    assert.equal(total, s.creditos, `semestre ${s.semestre}`);
    for (const i of s.items) if (i.tipo === 'asignatura') assert.equal(porCodigo.get(i.codigo).semestre, s.semestre, i.codigo);
  }
});

test('componentes: 41 fundamentación, 103 disciplinar y 36 libre elección', () => {
  const { componentes, agrupaciones } = datos();
  assert.deepEqual(componentes.map((c) => c.id), ['fundamentacion', 'disciplinar', 'libre']);
  assert.deepEqual(Object.fromEntries(agrupaciones.map((a) => [a.id, [a.exigidos, a.obligatorios, a.optativos]])), AGRUPACIONES);
  assert.deepEqual(componentes.map((c) => suma(agrupaciones.filter((a) => a.componente === c.id), 'exigidos')), [41, 103, 36]);
});

test('asignaturas: códigos únicos, agrupación válida y obligatorias que suman lo exigido', () => {
  const { asignaturas, agrupaciones } = datos();
  assert.equal(new Set(asignaturas.map((a) => a.codigo)).size, asignaturas.length);
  for (const a of asignaturas) {
    assert.match(a.codigo, /^\d{7}(-M)?$/);
    assert.ok(a.nombre.length > 4 && a.creditos > 0, a.codigo);
    assert.ok(agrupaciones.some((g) => g.id === a.agrupacion), `${a.codigo}: ${a.agrupacion}`);
  }
  for (const g of agrupaciones) assert.equal(suma(asignaturas.filter((a) => a.obligatoria && a.agrupacion === g.id), 'creditos'), g.obligatorios, g.id);
});

test('prerrequisitos: iguales al PDF, uno por uno', () => {
  const { asignaturas } = datos();
  assert.deepEqual(Object.fromEntries(asignaturas.map((a) => [a.codigo, [...a.prerrequisitos].sort()]).sort()), Object.fromEntries(Object.entries(REQUISITOS).map(([k, v]) => [k, [...v].sort()]).sort()));
});

test('prerrequisitos: sin ciclos y siempre de un semestre anterior', () => {
  const { asignaturas } = datos();
  const porCodigo = new Map(asignaturas.map((a) => [a.codigo, a]));
  for (const a of asignaturas.filter((x) => x.semestre)) for (const p of a.prerrequisitos) assert.ok(porCodigo.get(p).semestre < a.semestre, `${p} → ${a.codigo}`);
  const visitar = (codigo, camino) => { assert.ok(!camino.includes(codigo), `ciclo ${camino} ${codigo}`); porCodigo.get(codigo).prerrequisitos.forEach((p) => visitar(p, [...camino, codigo])); };
  asignaturas.forEach((a) => visitar(a.codigo, []));
});

test('requisitos de avance: los porcentajes del PDF', () => {
  const avance = Object.fromEntries(datos().asignaturas.filter((a) => a.requisitosAvance).map((a) => [a.codigo, a.requisitosAvance.map((r) => `${r.porcentaje} ${r.componente}`).sort()]));
  assert.deepEqual(avance, {
    '3010460': ['26 plan'], '3007402': ['60 plan'], '3010659': ['70 plan'], '3010655': ['70 plan'],
    '3010408': ['40 fundamentacion'], '3010407': ['20 disciplinar'], '3010439': ['100 fundamentacion', '70 disciplinar'], '3007498': ['100 fundamentacion', '80 disciplinar'],
  });
});

test('honestidad: lo que el PDF no aclara queda marcado', () => {
  const { asignaturas } = datos();
  assert.match(asignaturas.find((a) => a.codigo === '3010408').porConfirmar ?? '', /3010414/);
});
