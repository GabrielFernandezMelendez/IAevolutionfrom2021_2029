import { ENERGIA } from "../../dominio/series.js";
import { FUENTES } from "../../aplicacion/idioma.js";
const lista = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
export const portada = _ => `<section id="inicio" class="portada" data-tipo="portada"><h1>${_("titulo")}</h1><p>${_("entrada")}</p><span class="baja">${_("baja")}</span></section>`;
export const casoEim1 = _ => `<section id="eim1" class="caso" data-tipo="banda"><div class="ancho"><p class="fecha">${_("eF")}</p><h2>${_("eT")}</h2><p class="entrada">${_("eI")}</p>
<div class="dos"><div><h3>${_("e1")}</h3>${lista(_("e1l"))}</div><div><h3>${_("e2")}</h3><p>${_("e2i")}</p>${lista(_("e2l"))}</div></div>
<figure class="sim"><canvas id="simu" aria-hidden="true"></canvas><div class="mandos"><div><button id="con" aria-pressed="true">${_("con")}</button><button id="sin" aria-pressed="false">${_("sin")}</button></div><p><output id="pct"></output> ${_("pct")}</p></div><figcaption>${_("simN")}</figcaption></figure>
<div class="dos"><div><h3>${_("e3")}</h3><p>${_("e3p")}</p></div><div><h3>${_("e4")}</h3><p>${_("e4p")}</p></div></div></div></section>`;
export const centros = _ => { const d = ENERGIA.filter(x => x[0] >= 2021); return `<section id="centros" class="clara" data-tipo="banda"><div class="ancho"><p class="fecha">${_("cF")}</p><h2>${_("cT")}</h2><p class="entrada">${_("cI")}</p>
<div id="grafico">${d.map(([y, v, t]) => `<div class="${t === "prevision" ? "pro" : ""}">${Math.round(v)}<i style="--h:${(v / 862.4 * 88).toFixed(1)}%"></i><span>${y}</span></div>`).join("")}</div><p class="nota">${_("cN")}</p>
<div class="tres"><div><strong>${_("c1v")}</strong><p>${_("c1")}</p></div><div><strong>${_("c2v")}</strong><p>${_("c2")}</p></div><div><strong>97 GW</strong><p>${_("c3")}</p></div></div></div></section>`; };
export const implicaciones = _ => `<section id="implica" class="caso" data-tipo="banda"><div class="ancho"><h2>${_("iT")}</h2><div class="dos rejilla">${_("iL").map(([t, p]) => `<div><h3>${t}</h3><p>${p}</p></div>`).join("")}</div></div></section>`;
export const corte = _ => `<section id="futuro" class="corte" data-tipo="corte"><h2>${_("fT")}</h2><p>${_("fP")}</p></section>`;
export const fuentes = _ => `<section id="fuentes" class="clara" data-tipo="banda"><div class="ancho"><h2>${_("m7")}</h2><ul class="enl">${FUENTES.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join("")}</ul><p class="nota">${_("sN")}</p></div></section>`;
