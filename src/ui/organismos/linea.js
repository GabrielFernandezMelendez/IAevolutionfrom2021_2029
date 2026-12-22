// Línea de tiempo: un espectrograma que se desliza bajo una aguja fija, sin saltos.
// La barra de lectura une cada hito con el siguiente: su longitud es lo que queda de texto.
import { MESES, TOTAL, HOY, mesDe, limita } from "../../dominio/tiempo.js";
import { CAMPOS, banda, pintaEspectrograma } from "../../adaptadores/espectrograma.js";
export const AN = 46;
const flecha = d => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
export const linea = (l, _) => `<div class="ahora"><b id="mes"></b><span id="que"></span><i class="leido"><i></i></i></div>
<div id="cinta" aria-label="${_("linea")}"><div id="pista"><canvas id="espectro"></canvas></div><i class="porleer"></i><ul class="campos" aria-hidden="true">${CAMPOS.map(c => `<li>${_(c)}</li>`).join("")}</ul><i class="aguja"></i></div>
<div class="pasos-t"><button id="ant" aria-label="${_("ant")}">${flecha("M16 10H4M9 5l-5 5 5 5")}</button><button id="sig" aria-label="${_("sig")}">${flecha("M4 10h12M11 5l5 5-5 5")}</button></div>`;
/** puntos = [{ t, campo }] en orden */
export function creaLinea(raiz, puntos, l, _, irA) {
  const q = s => raiz.querySelector(s), pista = q("#pista"), cinta = q("#cinta"), mes = q("#mes"), que = q("#que"), leido = q(".leido i"), campos = [...raiz.querySelectorAll(".campos li")];
  const esp = q("#espectro"); esp.style.width = TOTAL*AN + "px"; pintaEspectrograma(esp, puntos);
  pista.insertAdjacentHTML("beforeend", Array.from({ length: TOTAL }, (x, i) => `<div class="m ${i%12 ? "" : "e"}" style="left:${i*AN}px;width:${AN}px">${i%12 ? MESES[l][i%12].slice(0,3) : 2018+i/12}</div>`).join("")
    + `<div class="hoy" style="left:${HOY*AN}px"><b>${_("hoy")}</b></div><div class="lee"><i></i></div>`
    + puntos.map(p => `<i class="pt ${p.t > HOY ? "fu" : ""}" style="left:${(p.t*AN).toFixed(1)}px;--fila:${banda(p.campo)}"></i>`).join(""));
  const pts = [...pista.querySelectorAll(".pt")], lee = q(".lee"), hecho = lee.firstElementChild; let arr = null, t = 0, act = -2;
  cinta.onpointerdown = e => { arr = { x: e.clientX, t, v: t, mov: 0 }; cinta.setPointerCapture(e.pointerId); };
  cinta.onpointermove = e => { if (!arr) return; arr.mov = Math.max(arr.mov, Math.abs(e.clientX - arr.x)); arr.v = limita(arr.t - (e.clientX - arr.x)/AN, 0, TOTAL); };
  cinta.onpointerup = e => { if (!arr) return; const r = cinta.getBoundingClientRect(), d = arr.mov > 5 ? arr.v : arr.t + (e.clientX - r.left - r.width/2)/AN; arr = null; irA(d); };
  cinta.onpointercancel = () => { arr = null; };
  return (nt, i, texto, t0, t1, campo, p) => {
    leido.style.transform = `scaleX(${p.toFixed(4)})`;
    t = nt; const v = arr ? arr.v : t; pista.style.transform = `translate3d(${(-v*AN).toFixed(2)}px,0,0)`;
    lee.style.left = t0*AN + "px"; lee.style.width = Math.max(2, (t1 - t0)*AN) + "px"; hecho.style.transform = `scaleX(${t1 > t0 ? limita((t - t0)/(t1 - t0)) : 1})`;
    const m = mesDe(v, l); if (mes.textContent !== m) mes.textContent = m; if (que.textContent !== texto) que.textContent = texto;
    const clave = i + texto; if (clave !== act) { act = clave; pts.forEach((p, j) => p.classList.toggle("on", j === i)); const b = campo ? banda(campo) : -1; campos.forEach((c, j) => c.classList.toggle("on", j === b)); }
  };
}
