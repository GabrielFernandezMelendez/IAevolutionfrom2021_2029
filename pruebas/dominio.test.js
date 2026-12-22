import test from "node:test";
import assert from "node:assert/strict";
import { CENTROS, ENERGIA, valorEn, crecimiento } from "../src/dominio/series.js";
import { NOMBRES, crudo, normaliza } from "../src/dominio/figuras.js";
import { HITOS } from "../src/dominio/hitos.js";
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
test("cada hito está completo en los dos idiomas, en orden y con figura", () => {
  const todos = [...HITOS, ...PREDICCIONES];
  todos.forEach((h, i) => {
    for (const k of ["t", "a", "b", "lugar"]) assert.ok(h[k].length === 2 && h[k].every(Boolean), h.t[0]);
    assert.ok(NOMBRES.includes(h.figura), h.figura);
    if (i) assert.ok(aMes(h.f) >= aMes(todos[i-1].f), h.t[0]);
  });
});
test("la escena pasa de la Tierra a la malla y vuelve", () => {
  const T = prepara([{ tipo: "portada", arriba: 0, alto: 100 }, { tipo: "escena", arriba: 100, alto: 1000, hito: HITOS[0] }]);
  assert.equal(estadoEn(T, 110).malla, 0);
  const m = estadoEn(T, 800); assert.equal(m.dis, 1); assert.equal(m.morf, 1); assert.equal(m.fase, "b");
  assert.equal(estadoEn(T, 1099.9).morf, 0);
});
