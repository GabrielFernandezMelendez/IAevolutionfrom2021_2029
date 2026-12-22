// Capítulo «Quién compite»: usuarios frente a ingresos y una fila por empresa.
import { EMPRESAS } from "../../dominio/empresas.js";
import { elige } from "../../aplicacion/idioma.js";
import { numero, palabras } from "../atomos/texto.js";
const barra = (v, max, texto, clase) => `<i class="${clase}"><b style="width:${v / max * 100}%"></b></i><em>${texto}</em>`;
const pct = (v, l) => `${numero(v, l, 1)}${l === "es" ? " " : ""}%`;
export function competidores(l, _) {
  const con = EMPRESAS.filter(e => e.ingresos != null), mu = Math.max(...con.map(e => e.usuarios)), mi = Math.max(...con.map(e => e.ingresos)), M = l === "es" ? " M" : "M";
  return `<section id="compiten" class="caso" data-tipo="banda"><div class="ancho"><p class="fecha">${_("qF")}</p><h2>${_("qT")}</h2><p class="entrada scr">${palabras(_("qI"))}</p>
<div class="pares"><div class="cab"><span></span><span>${_("qU")}</span><span>${_("qR")}</span></div>${con.map(e => `<div class="par"><strong>${e.n}</strong><div>${barra(e.usuarios, mu, numero(e.usuarios, l) + M, "u")}</div><div>${barra(e.ingresos, mi, pct(e.ingresos, l), "r")}</div></div>`).join("")}</div>
<p class="nota-q">${_("qN")}</p>
<div class="empresas">${EMPRESAS.map(e => `<article class="rev"><header><h3>${e.n}</h3><span>${elige(e.de, l)}</span></header>${["apuesta", "ventaja", "debil"].map(k => `<div><h4>${_("q_" + k)}</h4><p>${elige(e[k], l)}</p></div>`).join("")}</article>`).join("")}</div>
<p class="entrada scr">${palabras(_("qC"))}</p></div></section>`;
}
