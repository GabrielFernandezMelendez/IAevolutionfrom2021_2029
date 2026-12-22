// Caso de uso central: convierte la posición del scroll en lo que hay que enseñar.
// No toca el DOM: recibe tramos ya medidos { tipo, arriba, alto, hito }.
import { aMes, HOY, TOTAL, limita, suave, mezcla } from "../dominio/tiempo.js";
const paso = (p, a, b) => suave(limita((p - a) / (b - a)));
/** Fases de una escena, en fracción de su recorrido. */
export const FASE = { textoA: [.09, .47], textoB: [.5, .93], paradaA: .25, paradaB: .7 };

export function prepara(tramos) {
  let lon = -40;
  for (const s of tramos) {
    const h = s.hito;
    s.t = h ? aMes(h.f) : s.tipo === "portada" ? 0 : s.id === "fuentes" ? TOTAL - .1 : HOY;
    s.lat = h ? h.g[0]*.7 : 24;
    let L = h ? h.g[1] : s.tipo === "portada" ? 8 : lon + 30;
    while (L - lon > 180) L -= 360; while (L - lon < -180) L += 360; // giro por el camino corto
    s.lon = lon = L;
  }
  return tramos;
}
export function estadoEn(tramos, y) {
  let i = tramos.length - 1; while (i > 0 && tramos[i].arriba > y) i--;
  const s = tramos[i], a = tramos[i-1] || s, p = limita((y - s.arriba) / s.alto), viaje = paso(p, 0, s.tipo === "escena" ? .16 : .5);
  const e = { i, s, p, t: mezcla(a.t, s.t, viaje), lat: mezcla(a.lat, s.lat, viaje), lon: mezcla(a.lon, s.lon, viaje), zoom: 0, dis: 0, malla: 0, morf: 0, portada: 0, fase: "", figura: s.hito?.figura || "capas" };
  e.sol = mezcla(34, 96, e.t / TOTAL);
  if (s.tipo === "portada") { e.portada = 1 - paso(p, .15, 1); e.t = mezcla(0, tramos[i+1] ? 1 : 0, p); }
  if (s.tipo === "escena") {
    if (a.tipo === "portada") e.t = mezcla(1, s.t, viaje);
    const v = paso(p, .87, 1);
    e.zoom = paso(p, .13, .34) * (1 - v);
    e.dis = paso(p, .27, .43) * (1 - paso(p, .9, 1));
    e.malla = paso(p, .24, .36) * (1 - paso(p, .93, 1));
    e.morf = limita((p - .37) / .17) * (1 - limita((p - .85) / .1));
    e.fase = p > FASE.textoA[0] && p < FASE.textoA[1] ? "a" : p > FASE.textoB[0] && p < FASE.textoB[1] ? "b" : "";
    e.pin = p > .1 && p < .33;
  }
  return e;
}
