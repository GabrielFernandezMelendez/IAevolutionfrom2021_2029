// Una escena: el texto baja por la mitad izquierda y se va encendiendo con el scroll.
// La mitad derecha queda libre para la Tierra y la malla.
import { fecha, MESES } from "../../dominio/tiempo.js";
import { elige } from "../../aplicacion/idioma.js";
import { palabras } from "../atomos/texto.js";
import { laminaHito, laminaPrediccion } from "../moleculas/lamina.js";
const cuando = (h, l, _) => {
  if (h.epoca) return elige(h.epoca, l);
  if (!("p" in h) && !h.cierre) return fecha(h.f, l);
  const m = MESES[l][h.f[1]-1], y = h.f[0]; return h.cierre ? (l === "es" ? `${m[0].toUpperCase() + m.slice(1)} de ${y}` : `${m} ${y}`) : `${_("hacia")} ${m}${l === "es" ? " de " : " "}${y}`;
};
export function escena(h, id, n, l, _) {
  const L = (es, en) => l === "es" ? es : en, pred = "p" in h || h.fijo, p = k => `<p class="scr">${palabras(elige(h[k], l))}</p>`;
  const cifras = h.cifras ? `<dl class="cifras rev">${h.cifras.map(([es, en, t]) => `<div><dd>${L(es, en)}</dd><dt>${elige(t, l)}</dt></div>`).join("")}</dl>` : "";
  return `<section class="escena" id="${id}" data-tipo="escena" data-h="${n}"><article class="col">
<p class="fecha rev">${cuando(h, l, _)}<span>${elige(h.lugar, l)}</span></p><h2 class="scr">${palabras(elige(h.t, l))}</h2>${p("a")}${cifras}
<h3 class="rev">${_("entender")}</h3>${p("x")}${h.arte ? laminaHito(h, L) : ""}
<h3 class="rev">${pred || h.cierre ? _("espero") : h.epoca ? _("detalle") : _("cambio")}</h3>${p("b")}${h.arte ? "" : laminaPrediccion(h, l, _)}
<h3 class="rev">${pred || h.cierre || h.epoca ? _("mientras") : _("detalle")}</h3>${p("n")}</article></section>`;
}
