// Una escena: el texto ocupa la mitad izquierda y va cambiando; la derecha queda para la Tierra y la malla.
import { fecha, MESES } from "../../dominio/tiempo.js";
import { elige } from "../../aplicacion/idioma.js";
import { palabras } from "../atomos/texto.js";
import { laminaHito, laminaPrediccion } from "../moleculas/lamina.js";
export function panel(h, id, l, _) {
  const L = (es, en) => l === "es" ? es : en, pred = "p" in h || h.fijo, mes = MESES[l][h.f[1]-1];
  const cuando = pred && !h.fijo ? `${_("hacia")} ${mes}${l === "es" ? " de " : " "}${h.f[0]}` : fecha(h.f, l);
  return `<article class="panel" id="panel-${id}" aria-label="${elige(h.t, l)}"><div class="dentro">
<p class="fecha">${cuando}<span>${elige(h.lugar, l)}</span></p><h2>${palabras(elige(h.t, l))}</h2>
<div class="bloques"><div class="bl a"><p>${palabras(elige(h.a, l), 5)}</p></div>
<div class="bl b"><h3>${pred ? _("espero") : _("cambio")}</h3><p>${palabras(elige(h.b, l), 2)}</p>${pred ? laminaPrediccion(h, l, _) : laminaHito(h, L)}</div></div></div></article>`;
}
