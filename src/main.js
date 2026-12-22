// Punto de entrada: une dominio, aplicación, adaptadores e interfaz.
import { HITOS } from "./dominio/hitos.js";
import { ROBOTICA } from "./dominio/robotica.js";
import { PREDICCIONES } from "./dominio/predicciones.js";
import { mezcla, limita, suave, TOTAL } from "./dominio/tiempo.js";
import { prepara, estadoEn } from "./aplicacion/recorrido.js";
import { traductor, elige } from "./aplicacion/idioma.js";
import { crearEscena, proyecta } from "./adaptadores/escenaWebGL.js";
import { leeIdioma, guardaIdioma } from "./adaptadores/preferencias.js";
import { marcador, actualizaMarcador } from "./ui/moleculas/marcador.js";
import { creaRevelado } from "./ui/moleculas/revelado.js";
import { escena as pintaEscena } from "./ui/organismos/escena.js";
import { portada, casoEim1, centros, implicaciones, corte, fuentes } from "./ui/organismos/bandas.js";
import { competidores } from "./ui/organismos/competidores.js";
import { linea, creaLinea } from "./ui/organismos/linea.js";
import { creaSimulacion } from "./ui/organismos/simulacion.js";
import { ARTE } from "./ui/atomos/ilustraciones.js";

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const TODOS = [...HITOS, ...ROBOTICA, ...PREDICCIONES], FECHAS = { eim1: [2026,12,17], implica: [2026,12,31] };
const FRONTAL = new Set(["zeta","tunel","iris","panal","candado","fuga","brazo","mano","fila","chip","campana"]); // figuras que se miran de frente
let l = leeIdioma(), _, tramos = [], puntos = [], mover, sim, rev, laminas = [], ancho = 1, alto = 1, barra = 1, cab = 1, zona = 1, suv = null, raton = [0,0];
const lienzo = $("#tierra"), escena = (() => { try { return crearEscena(lienzo); } catch (e) { console.error(e); return null; } })();
const nombre = s => s.hito ? elige(s.hito.t, l) : _({ inicio: "antes", eim1: "m4", centros: "centros", compiten: "mq", implica: "iT", futuro: "fT", fuentes: "m7" }[s.id]);

function monta() {
  _ = traductor(l); document.documentElement.lang = l; document.title = _("titulo");
  const h2 = HITOS.length, p0 = h2 + ROBOTICA.length, id = t => "e-" + HITOS.findIndex(h => h.t[0].startsWith(t));
  $("#cabecera").innerHTML = marcador(_) + `<div class="der-c"><div class="idioma" role="group" aria-label="Idioma / Language"><button data-l="es" aria-pressed="${l === "es"}">ES</button><button data-l="en" aria-pressed="${l === "en"}">EN</button></div>
<details id="menu"><summary aria-label="${_("menu")}"><span>${_("menu")}</span><i></i></summary><nav>${[["e-0","m1"],[id("ChatGPT"),"m2"],[id("Los agentes toman"),"m3"],["eim1","m4"],["centros","centros"],["compiten","mq"],["e-" + h2,"robotica"],["futuro","m6"],["fuentes","m7"]].map(([h, t]) => `<a href="#${h}">${_(t)}</a>`).join("")}</nav></details></div>`;
  const E = (L, b) => L.map((h, i) => pintaEscena(h, "e-" + (b + i), b + i, l, _)).join("");
  $("#recorrido").innerHTML = portada(_) + E(HITOS, 0) + casoEim1(_) + centros(_) + competidores(l, _) + E(ROBOTICA, h2) + implicaciones(_) + corte(_) + E(PREDICCIONES, p0) + fuentes(_);
  $("#tiempo").innerHTML = linea(l, _);
  mide();
  puntos = tramos.filter(s => s.hito?.f || s.id === "eim1").map(s => ({ t: s.t0, campo: s.hito?.campo || "riesgo", s: s.id }));
  mover = creaLinea($("#tiempo"), puntos, l, _, t => ir(tramos.find(s => s.id === puntos.reduce((a, p) => Math.abs(p.t - t) < Math.abs(a.t - t) ? p : a).s)));
  sim?.fin(); sim = creaSimulacion(l); rev?.fin(); rev = creaRevelado($("#recorrido"));
  laminas = $$("[data-arte]").map(el => ({ el, a: ARTE[el.dataset.arte], t0: null })).filter(x => x.a.anima);
  $$(".idioma button").forEach(b => b.onclick = () => cambia(b.dataset.l));
  $$("#menu a").forEach(a => a.onclick = e => { e.preventDefault(); $("#menu").open = false; ir(tramos.find(s => "#" + s.id === a.getAttribute("href"))); });
  $("#sig").onclick = () => { const s = tramos.find(s => parada(s) > scrollY + 20); if (s) ir(s); };
  $("#ant").onclick = () => ir(tramos.filter(s => parada(s) < scrollY - 20).pop() || tramos[0]);
}
function cambia(n) { // conserva el punto de lectura al cambiar de idioma
  if (n === l) return; const e = estadoEn(tramos, scrollY, alto); l = n; guardaIdioma(n); monta(); const s = tramos[e.i]; scrollTo({ top: s.arriba + s.alto*e.p, behavior: "instant" }); suv = null;
}
function mide() {
  ancho = innerWidth; alto = innerHeight; barra = $("#tiempo").offsetHeight; cab = $("#cabecera").offsetHeight;
  zona = cab + (alto - barra - cab)*.36; document.documentElement.style.setProperty("--zona", zona + "px"); // franja de la Tierra en móvil
  tramos = prepara($$("#recorrido > section").map(el => { const r = el.getBoundingClientRect(), top = r.top + scrollY, tipo = el.dataset.tipo;
    return { el, id: el.id, tipo, hito: TODOS[el.dataset.h], top, arriba: Math.max(0, tipo === "escena" ? top - alto*.45 : tipo === "banda" ? top - cab + 1 : top), alto: r.height }; }), FECHAS);
}
const parada = s => s.tipo === "escena" ? s.top - (ancho <= 900 ? zona : cab) : s.arriba;
const ir = s => scrollTo({ top: parada(s), behavior: quieto ? "auto" : "smooth" });
addEventListener("keydown", e => { if (e.target.closest("input,summary")) return; if (e.key === "ArrowRight") { e.preventDefault(); $("#sig").click(); } if (e.key === "ArrowLeft") { e.preventDefault(); $("#ant").click(); } });
addEventListener("click", e => { if (!e.target.closest("#menu")) $("#menu").open = false; });
addEventListener("pointermove", e => { raton = [e.clientX/ancho - .5, e.clientY/alto - .5]; });

let reloj = 0, ult = 0, mx = 0, my = 0;
function cuadro(ms) {
  const s = ms/1000, dt = limita(s - ult, 0, .05); ult = s; reloj += dt;
  suv = suv == null || quieto || Math.abs(scrollY - suv) < .4 ? scrollY : mezcla(suv, scrollY, .16);
  const e = estadoEn(tramos, suv + .5, alto), libre = alto - barra, peq = ancho <= 900, h = e.s.hito, util = libre - cab;
  mx = mezcla(mx, raton[0], .05); my = mezcla(my, raton[1], .05);
  // encuadre: la mitad derecha en pantallas anchas, la franja de arriba en móviles
  const bx = ancho*(peq ? .5 : .755), by = cab + util*(peq ? .18 : .5), br = peq ? Math.min(ancho*.3, util*.155) : Math.min(ancho*.2, util*.36);
  const zr = peq ? br*1.7 : Math.min(ancho*.36, util*.74);
  e.f = peq ? br*1.06 : Math.min(ancho*.215, util*.45); e.x = bx + (peq ? 0 : e.zoom*(1 - limita(e.morf*1.4))*ancho*.045); e.y = by; e.r = mezcla(br, mezcla(zr, e.f, suave(e.morf)), e.zoom);
  if (e.portada) { const k = e.portada; e.x = mezcla(e.x, ancho*(peq ? .5 : .79), k); e.y = mezcla(e.y, libre*(peq ? 1.06 : 1.13), k); e.r = mezcla(e.r, peq ? Math.max(ancho*.62, libre*.36) : libre*.82, k); if (!quieto) e.lon -= reloj*1.2*k; }
  if (!quieto) { e.lon += Math.sin(reloj*.12)*4 - mx*10; e.lat += my*8; }
  e.luz = .55 + .9*limita(e.t/TOTAL); e.dim = 1;
  const vuelta = quieto ? .5 : reloj; e.giro = (FRONTAL.has(e.figura) ? Math.sin(vuelta*.35)*.6 : vuelta*.28) + mx*1.2; e.incl = .32 + my*.8 + (FRONTAL.has(e.figura) ? -.2 : 0);
  const y = scrollY, tapado = e.s.tipo === "banda" && e.s.top - y <= cab && e.s.top - y + e.s.el.offsetHeight >= libre;
  if (!tapado) escena?.pinta({ ...e, y: e.y - cab }, ancho, util + 1, Math.min(devicePixelRatio || 1, 1.5), reloj);
  const sig = tramos[e.i+1]; if (sig?.hito && e.p > .5) escena?.prepara(sig.hito.figura);
  // en móvil la Tierra pasa por delante del texto solo dentro de su franja
  const ant = tramos[e.i-1], franja = peq && h && !(sig && !sig.hito && sig.top - y < zona) && !(ant && !ant.hito && e.s.top - y > cab); lienzo.classList.toggle("franja", !!franja);
  const pin = $("#pin"), q = h && proyecta(e, ...h.g); pin.classList.toggle("on", !!(e.pin && q.z > .1 && (!peq || q.y < zona - 14))); if (e.pin) { pin.style.transform = `translate(${q.x}px,${q.y}px)`; pin.lastChild.textContent = elige(h.lugar, l); }
  $("#velo").style.opacity = h ? 1 : 0;
  rev.avanza(libre, quieto);
  for (const x of laminas) { const r = x.el.getBoundingClientRect(); if (r.bottom > 0 && r.top < libre*.85) { x.t0 ??= reloj; if (!x.a.lento || (x.n = (x.n || 0) + 1) % 4 === 1) x.a.anima(x.el, quieto ? 6.4 : reloj - x.t0, (es, en) => l === "es" ? es : en); } else x.t0 = null; }
  actualizaMarcador($("#marcador"), e.t, l, _);
  mover(e.t, puntos.findIndex(p => p.s === e.s.id), nombre(e.s), e.s.t0, e.s.t1, h?.campo || (e.s.id === "eim1" ? "riesgo" : e.s.id === "centros" ? "energia" : ""), e.p);
  sim.avanza(dt);
}
monta(); document.fonts?.ready.then(mide); new ResizeObserver(mide).observe($("#recorrido"));
let ov = innerWidth; addEventListener("resize", () => { if (innerWidth !== ov || innerWidth > 900) { ov = innerWidth; mide(); } });
if (new URLSearchParams(location.search).has("prueba")) Object.assign(window, { cuadro, estado: y => estadoEn(tramos, y, alto), tramos: () => tramos }); // para pruebas automáticas
else requestAnimationFrame(function gira(ms) { cuadro(ms); requestAnimationFrame(gira); });
