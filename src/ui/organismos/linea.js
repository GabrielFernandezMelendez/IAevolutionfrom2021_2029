// Línea de tiempo: un espectrograma que se desliza bajo una aguja fija. Se puede arrastrar o pulsar.
import { MESES, TOTAL, HOY, aMes, mesDe, limita } from "../../dominio/tiempo.js";
import { CAMPOS, banda, pintaEspectrograma } from "../../adaptadores/espectrograma.js";
export const AN = 46;
const flecha = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
export const linea = (l, _) => `<div class="ahora"><b id="mes"></b><span id="que"></span></div>
<div id="cinta" aria-label="${_("linea")}"><div id="pista"><canvas id="espectro"></canvas></div><ul class="campos" aria-hidden="true">${CAMPOS.map(c => `<li>${_(c)}</li>`).join("")}</ul><i class="aguja"></i></div>
<div class="pasos-t"><button id="ant" aria-label="${_("ant")}">${flecha("M16 10H4M9 5l-5 5 5 5")}</button><button id="sig" aria-label="${_("sig")}">${flecha("M4 10h12M11 5l5 5-5 5")}</button></div>`;
export function creaLinea(raiz, hitos, l, _, irA) {
  const pista = raiz.querySelector("#pista"), cinta = raiz.querySelector("#cinta"), mes = raiz.querySelector("#mes"), que = raiz.querySelector("#que"), campos = [...raiz.querySelectorAll(".campos li")];
  const esp = raiz.querySelector("#espectro"); esp.style.width = TOTAL*AN + "px"; pintaEspectrograma(esp, hitos);
  pista.insertAdjacentHTML("beforeend", Array.from({ length: TOTAL }, (x, i) => `<div class="m ${i%12 ? "" : "e"}" style="left:${i*AN}px;width:${AN}px">${i%12 ? MESES[l][i%12].slice(0,3) : 2018+i/12}</div>`).join("")
    + `<div class="hoy" style="left:${HOY*AN}px"><b>${_("hoy")}</b></div>`
    + hitos.map(h => `<i class="pt ${aMes(h.f) > HOY ? "fu" : ""}" style="left:${aMes(h.f)*AN}px;--fila:${banda(h.campo)}"></i>`).join(""));
  const pts = [...pista.querySelectorAll(".pt")]; let arr = null, t = 0, act = -2;
  cinta.onpointerdown = e => { arr = { x: e.clientX, t, v: t, mov: 0 }; cinta.setPointerCapture(e.pointerId); };
  cinta.onpointermove = e => { if (!arr) return; arr.mov = Math.max(arr.mov, Math.abs(e.clientX - arr.x)); arr.v = limita(arr.t - (e.clientX - arr.x)/AN, 0, TOTAL); };
  cinta.onpointerup = e => { if (!arr) return; const r = cinta.getBoundingClientRect(), d = arr.mov > 5 ? arr.v : arr.t + (e.clientX - r.left - r.width/2)/AN; arr = null; irA(d); };
  cinta.onpointercancel = () => { arr = null; };
  return (nt, i, texto) => {
    t = nt; const v = arr ? arr.v : t; pista.style.transform = `translate3d(${(-v*AN).toFixed(1)}px,0,0)`;
    const m = mesDe(v, l); if (mes.textContent !== m) mes.textContent = m; if (que.textContent !== texto) que.textContent = texto;
    if (i !== act) { act = i; pts.forEach((p,j) => p.classList.toggle("on", j === i)); const b = i >= 0 ? banda(hitos[i].campo) : -1; campos.forEach((c,j) => c.classList.toggle("on", j === b)); }
  };
}
