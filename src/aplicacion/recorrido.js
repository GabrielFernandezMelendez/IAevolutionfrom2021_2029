// Caso de uso central: convierte la posición del scroll en lo que hay que enseñar.
// No toca el DOM: recibe tramos ya medidos { tipo, id, arriba, alto, hito } y el alto de la pantalla.
import { aMes, TOTAL, limita, suave, mezcla } from "../dominio/tiempo.js";
const paso = (d, a, b) => suave(limita((d - a) / (b - a)));

/**
 * Reparte el tiempo entre los tramos. Cada hito empieza en su fecha y termina justo en la del siguiente,
 * así que la línea avanza sin saltos y su velocidad depende de lo largo que sea el texto.
 * Los tramos sin fecha se reparten, según su altura, el hueco que hay entre los fechados.
 */
export function prepara(tramos, fechas = {}) {
  let lon = -40;
  const fijo = s => fechas[s.id] ? aMes(fechas[s.id]) : s.hito?.f ? aMes(s.hito.f) : null;
  tramos.forEach((s, i) => { s.alto = (tramos[i+1]?.arriba ?? s.arriba + s.alto) - s.arriba; s.t0 = i ? fijo(s) : 0; });
  for (let i = 1; i < tramos.length; i++) if (tramos[i].t0 == null) {
    let j = i; while (j < tramos.length && tramos[j].t0 == null) j++;
    const a = tramos[i-1], fin = tramos[j]?.t0 ?? TOTAL - .05, y1 = tramos[j]?.arriba ?? tramos.at(-1).arriba + tramos.at(-1).alto;
    for (let k = i; k < j; k++) tramos[k].t0 = mezcla(a.t0, fin, (tramos[k].arriba - a.arriba) / (y1 - a.arriba));
  }
  tramos.forEach((s, i) => {
    const h = s.hito; s.t1 = tramos[i+1]?.t0 ?? TOTAL - .05;
    s.lat = h ? h.g[0]*.7 : 24;
    let L = h ? h.g[1] : i ? lon + 30 : 8;
    while (L - lon > 180) L -= 360; while (L - lon < -180) L += 360; // giro por el camino corto
    s.lon = lon = L;
  });
  return tramos;
}
export function estadoEn(tramos, y, u) {
  let i = tramos.length - 1; while (i > 0 && tramos[i].arriba > y) i--;
  const s = tramos[i], a = tramos[i-1] || s, d = Math.max(0, y - s.arriba), p = limita(d / s.alto), viaje = paso(d, 0, Math.min(.8*u, s.alto*.5));
  const e = { i, s, p, t: mezcla(s.t0, s.t1, p), lat: mezcla(a.lat, s.lat, viaje), lon: mezcla(a.lon, s.lon, viaje), zoom: 0, dis: 0, malla: 0, morf: 0, portada: 0, pin: false, figura: s.hito?.figura || "capas" };
  e.sol = mezcla(34, 96, e.t / TOTAL);
  if (s.tipo === "portada") e.portada = 1 - paso(d, u*.12, s.alto);
  if (s.tipo === "escena") {
    const r = s.alto - d, sale = 1 - paso(r, .06*u, .5*u);
    e.zoom = paso(d, .35*u, .95*u) * (1 - sale);
    e.dis = paso(d, .85*u, 1.3*u) * paso(r, .02*u, .36*u);
    e.malla = paso(d, .75*u, 1.1*u) * paso(r, 0, .3*u);
    e.morf = limita((d - 1.15*u) / (.55*u)) * limita((r - .16*u) / (.36*u));
    e.pin = d > .45*u && d < 1.02*u;
  }
  return e;
}
