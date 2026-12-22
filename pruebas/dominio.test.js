import test from "node:test";
import assert from "node:assert/strict";
import { CENTROS, ENERGIA, valorEn, crecimiento } from "../src/dominio/series.js";
import { NOMBRES, crudo, normaliza } from "../src/dominio/figuras.js";
import { HITOS } from "../src/dominio/hitos.js";
import { EMPRESAS } from "../src/dominio/empresas.js";
import { ROBOTICA } from "../src/dominio/robotica.js";
import { PREDICCIONES } from "../src/dominio/predicciones.js";
import { aMes, TOTAL } from "../src/dominio/tiempo.js";
import { prepara, estadoEn } from "../src/aplicacion/recorrido.js";

test("las series dan el dato publicado al cierre de cada año", () => {
  assert.equal(valorEn(CENTROS, 96), 1360);
  assert.equal(valorEn(ENERGIA, 96), 485.1);
  assert.equal(crecimiento(ENERGIA, 0), 0);
  assert.ok(crecimiento(CENTROS, TOTAL) > 400);
});
test("todas las figuras tienen la misma cantidad de segmentos y números válidos", () => {
  for (const n of NOMBRES) { const f = normaliza(crudo(n), 1200); assert.equal(f.length, 7200, n); assert.ok(f.every(Number.isFinite), n); }
});
test("cada escena está completa en los dos idiomas, en orden y con figura", () => {
  for (const L of [HITOS, PREDICCIONES, ROBOTICA]) L.forEach((h, i) => {
    for (const k of ["t", "a", "x", "b", "n", "lugar"]) assert.ok(h[k]?.length === 2 && h[k].every(Boolean), h.t[0] + " " + k);
    assert.ok(NOMBRES.includes(h.figura), h.figura); assert.ok(h.f || h.epoca);
    if (i && h.f) assert.ok(aMes(h.f) >= aMes(L[i-1].f), h.t[0]);
  });
});
test("cada empresa tiene apuesta, ventaja y punto débil en los dos idiomas", () => {
  for (const e of EMPRESAS) for (const k of ["de", "apuesta", "ventaja", "debil"]) assert.ok(e[k]?.length === 2 && e[k].every(Boolean), e.n + " " + k);
  const L = EMPRESAS.filter(e => e.ingresos != null).map(e => e.ingresos); assert.deepEqual(L, [...L].sort((a, b) => b - a));
});
const U = 800, tramosDePrueba = () => { let y = 0; const T = [{ id: "inicio", tipo: "portada", arriba: 0, alto: 900 }]; y = 900;
  HITOS.forEach((hito, i) => { T.push({ id: "e-" + i, tipo: "escena", arriba: y, alto: 0, hito }); y += 2200 + (i%3)*400; });
  T.push({ id: "eim1", tipo: "banda", arriba: y, alto: 0 }); y += 1800;
  ROBOTICA.forEach((hito, i) => { T.push({ id: "r" + i, tipo: "escena", arriba: y, alto: 0, hito }); y += 2500; });
  PREDICCIONES.forEach((hito, i) => { T.push({ id: "p" + i, tipo: "escena", arriba: y, alto: 0, hito }); y += 2500; });
  T.push({ id: "fuentes", tipo: "banda", arriba: y, alto: 900 }); return [prepara(T, { eim1: [2026,12,17] }), y + 900]; };
test("el tiempo avanza de forma continua, sin saltos ni retrocesos, de principio a fin", () => {
  const [T, fin] = tramosDePrueba(); let a = estadoEn(T, 0, U).t; assert.equal(a, 0);
  for (let y = 10; y < fin; y += 10) { const t = estadoEn(T, y, U).t; assert.ok(t >= a - 1e-9, "retrocede en " + y); assert.ok(t - a < .1, `salta ${t - a} meses en ${y}`); a = t; }
  assert.ok(a > TOTAL - .5);
});
test("la Tierra y la malla tampoco dan saltos", () => {
  const [T, fin] = tramosDePrueba(); let a = estadoEn(T, 0, U);
  for (let y = 5; y < fin; y += 5) { const e = estadoEn(T, y, U); for (const k of ["zoom", "dis", "malla", "morf"]) assert.ok(Math.abs(e[k] - a[k]) < .06, k + " en " + y); assert.ok(Math.abs(e.lon - a.lon) < 4, "lon en " + y); a = e; }
});
