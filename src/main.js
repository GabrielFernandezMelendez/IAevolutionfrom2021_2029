// Punto de entrada: une dominio, aplicación, adaptadores e interfaz.
import { HITOS } from "./dominio/hitos.js";
import { PREDICCIONES } from "./dominio/predicciones.js";
import { aMes, mezcla, limita, suave, TOTAL } from "./dominio/tiempo.js";
import { prepara, estadoEn, FASE } from "./aplicacion/recorrido.js";
import { traductor, elige } from "./aplicacion/idioma.js";
import { crearEscena, proyecta } from "./adaptadores/escenaWebGL.js";
import { leeIdioma, guardaIdioma } from "./adaptadores/preferencias.js";
import { marcador, actualizaMarcador } from "./ui/moleculas/marcador.js";
import { panel } from "./ui/organismos/escena.js";
import { portada, casoEim1, centros, implicaciones, corte, fuentes } from "./ui/organismos/bandas.js";
import { linea, creaLinea } from "./ui/organismos/linea.js";
import { creaSimulacion } from "./ui/organismos/simulacion.js";
import { ARTE } from "./ui/atomos/ilustraciones.js";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const TODOS = [...HITOS, ...PREDICCIONES], EIM1 = { f: [2026,12,17], campo: "riesgo", t: ["El caso EIM1", "The EIM1 case"] }, LINEA = [...HITOS, EIM1, ...PREDICCIONES];
const FRONTAL = new Set(["zeta","tunel","iris","panal","candado","fuga"]); // figuras que se miran de frente
let l = leeIdioma(), _, tramos = [], mover, sim, ancho = 1, alto = 1, barra = 1, cab = 1, suv = null, activo = null, raton = [0,0];
const escena = (() => { try { return crearEscena($("#tierra")); } catch (e) { console.error(e); return null; } })();

function monta() {
  _ = traductor(l); document.documentElement.lang = l; document.title = _("titulo");
  $("#cabecera").innerHTML = marcador(_) + `<div class="der-c"><div class="idioma" role="group" aria-label="Idioma / Language"><button data-l="es" aria-pressed="${l === "es"}">ES</button><button data-l="en" aria-pressed="${l === "en"}">EN</button></div>
<details id="menu"><summary aria-label="${_("menu")}"><span>${_("menu")}</span><i></i></summary><nav>${[["e-0","m1"],["e-6","m2"],["e-11","m3"],["eim1","m4"],["centros","centros"],["futuro","m6"],["fuentes","m7"]].map(([h, t]) => `<a href="#${h}">${_(t)}</a>`).join("")}</nav></details></div>`;
  const hueco = i => `<section class="hueco" id="e-${i}" data-tipo="escena" data-h="${i}"></section>`, n = HITOS.length;
  $("#recorrido").innerHTML = portada(_) + HITOS.map((h, i) => hueco(i)).join("") + casoEim1(_) + centros(_) + implicaciones(_) + corte(_) + PREDICCIONES.map((h, i) => hueco(i + n)).join("") + fuentes(_);
  $("#paneles").innerHTML = TODOS.map((h, i) => panel(h, i, l, _)).join("");
  $("#tiempo").innerHTML = linea(l, _);
  mover = creaLinea($("#tiempo"), LINEA, l, _, t => { const c = tramos.filter(s => s.hito || s.id === "eim1").reduce((a, s) => Math.abs((s.id === "eim1" ? aMes(EIM1.f) : s.t) - t) < Math.abs((a.id === "eim1" ? aMes(EIM1.f) : a.t) - t) ? s : a); ir(c); });
  sim?.fin(); sim = creaSimulacion(l); activo = null;
  $$(".idioma button").forEach(b => b.onclick = () => cambia(b.dataset.l));
  $$("#menu a").forEach(a => a.onclick = e => { e.preventDefault(); $("#menu").open = false; ir(tramos.find(s => "#" + s.id === a.getAttribute("href"))); });
  $("#sig").onclick = () => { const p = paradas().find(v => v > scrollY + 20); if (p != null) sube(p); };
  $("#ant").onclick = () => sube(paradas().filter(v => v < scrollY - 20).pop() ?? 0);
  mide();
}
function cambia(n) { // conserva el punto de lectura al cambiar de idioma
  if (n === l) return; const e = estadoEn(tramos, scrollY); l = n; guardaIdioma(n); monta(); const s = tramos[e.i]; scrollTo({ top: s.arriba + s.alto*e.p, behavior: "instant" }); suv = null;
}
function mide() {
  ancho = innerWidth; alto = innerHeight; barra = $("#tiempo").offsetHeight; cab = $("#cabecera").offsetHeight;
  tramos = prepara($$("#recorrido > section").map(el => { const r = el.getBoundingClientRect(); return { el, id: el.id, tipo: el.dataset.tipo, hito: TODOS[el.dataset.h], n: el.dataset.h == null ? -1 : +el.dataset.h, arriba: r.top + scrollY - (el.dataset.tipo === "banda" ? cab - 1 : 0), alto: r.height }; }));
  // si un panel no cabe, se encoge primero la lámina y luego un poco la letra
  const cabe = p => { const c = getComputedStyle(p); return p.firstElementChild.offsetHeight <= p.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) + 1; };
  const AJUSTE = [[1,1],[1,.9],[.96,.84],[.93,.78],[.92,.7],[.9,.62],[.88,.54],[.86,.46]]; // [letra, lámina]
  for (const p of $$(".panel")) {
    const era = p.className; p.classList.add("fb");
    for (const [f, z] of AJUSTE) { p.style.setProperty("--f", f); p.style.setProperty("--z", z); if (cabe(p)) break; }
    p.className = era;
  }
}
const sube = y => scrollTo({ top: y, behavior: quieto ? "auto" : "smooth" });
const ir = s => sube(s.tipo === "escena" ? s.arriba + s.alto*FASE.paradaA : s.arriba);
const paradas = () => tramos.flatMap(s => s.tipo === "escena" ? [s.arriba + s.alto*FASE.paradaA, s.arriba + s.alto*FASE.paradaB] : [s.arriba]);
addEventListener("keydown", e => { if (e.target.closest("input,summary")) return; if (e.key === "ArrowRight") { e.preventDefault(); $("#sig").click(); } if (e.key === "ArrowLeft") { e.preventDefault(); $("#ant").click(); } });
addEventListener("click", e => { if (!e.target.closest("#menu")) $("#menu").open = false; });
addEventListener("pointermove", e => { raton = [e.clientX/ancho - .5, e.clientY/alto - .5]; });

let reloj = 0, ult = 0, inicio = 0, faseAct = "", mx = 0, my = 0;
export function cuadro(ms) {
  const s = ms/1000, dt = limita(s - ult, 0, .05); ult = s; reloj += dt;
  suv = suv == null || quieto || Math.abs(scrollY - suv) < .4 ? scrollY : mezcla(suv, scrollY, .14);
  const e = estadoEn(tramos, suv + .5), libre = alto - barra, peq = ancho <= 900, h = e.s.hito, util = libre - cab;
  mx = mezcla(mx, raton[0], .05); my = mezcla(my, raton[1], .05);
  // encuadre: la mitad derecha en pantallas anchas, la parte de arriba en móviles
  const bx = ancho*(peq ? .5 : .755), by = cab + util*(peq ? .185 : .5), br = peq ? Math.min(ancho*.3, util*.165) : Math.min(ancho*.2, util*.36);
  const zr = peq ? br*1.7 : Math.min(ancho*.36, util*.74);
  e.f = peq ? br*1.08 : Math.min(ancho*.215, util*.45); e.x = bx + (peq ? 0 : e.zoom*(1 - limita(e.morf*1.4))*ancho*.045); e.y = by; e.r = mezcla(br, mezcla(zr, e.f, suave(e.morf)), e.zoom);
  if (e.portada) { const k = e.portada; e.x = mezcla(e.x, ancho*(peq ? .5 : .79), k); e.y = mezcla(e.y, libre*(peq ? 1.02 : 1.13), k); e.r = mezcla(e.r, peq ? Math.max(ancho*.62, libre*.36) : libre*.82, k); if (!quieto) e.lon -= reloj*1.2*k; }
  if (!quieto) { e.lon += Math.sin(reloj*.12)*4 - mx*10; e.lat += my*8; }
  e.luz = .55 + .9*limita(e.t/TOTAL); e.dim = e.s.tipo === "banda" ? .6 : 1;
  const vuelta = quieto ? .5 : reloj; e.giro = (FRONTAL.has(e.figura) ? Math.sin(vuelta*.35)*.6 : vuelta*.28) + mx*1.2; e.incl = .32 + my*.8 + (FRONTAL.has(e.figura) ? -.2 : 0);
  const tapado = e.s.tipo === "banda" && e.s.el.getBoundingClientRect().top <= cab && e.s.el.getBoundingClientRect().bottom >= libre;
  if (!tapado) escena?.pinta(e, ancho, libre + 1, Math.min(devicePixelRatio || 1, 1.5), reloj);
  // panel de texto
  const p = h ? $("#panel-" + e.s.n) : null;
  if (activo !== p || faseAct !== e.fase) {
    if (activo && activo !== p) activo.classList.remove("on", "fa", "fb");
    if (p) { p.classList.toggle("on", !!e.fase || (e.p > .4 && e.p < .6)); p.classList.toggle("fa", e.fase === "a"); p.classList.toggle("fb", e.fase === "b"); if (e.fase === "b" && faseAct !== "b") inicio = reloj; }
    const sig = tramos[e.i+1]?.hito; if (sig) escena?.prepara(sig.figura);
    activo = p; faseAct = e.fase;
  }
  if (p && e.fase === "b") { const f = p.querySelector("[data-arte]"), a = f && ARTE[f.dataset.arte]; if (a?.anima && (!a.lento || (a.n = (a.n || 0) + 1) % 4 === 1)) a.anima(f, quieto ? 6.4 : reloj - inicio, (es, en) => l === "es" ? es : en); }
  const pin = $("#pin"), q = h && proyecta(e, ...h.g); pin.classList.toggle("on", !!(h && e.pin && q.z > .1)); if (h && e.pin) { pin.style.transform = `translate(${q.x}px,${q.y}px)`; pin.lastChild.textContent = elige(h.lugar, l); }
  $("#velo").style.opacity = h ? 1 : 0;
  actualizaMarcador($("#marcador"), e.t, l, _);
  const i = e.s.id === "eim1" ? HITOS.length : e.s.n < 0 ? -1 : e.s.n < HITOS.length ? e.s.n : e.s.n + 1;
  mover(e.t, i, i >= 0 ? elige(LINEA[i].t, l) : _({ inicio: "antes", centros: "centros", implica: "iT", futuro: "fT", fuentes: "m7" }[e.s.id]));
  sim.avanza(dt);
}
monta(); document.fonts?.ready.then(mide);
let ov = innerWidth; addEventListener("resize", () => { if (innerWidth !== ov || innerWidth > 900) { ov = innerWidth; mide(); } });
if (new URLSearchParams(location.search).has("prueba")) window.cuadro = cuadro; // para capturas automáticas
else requestAnimationFrame(function gira(ms) { cuadro(ms); requestAnimationFrame(gira); });
