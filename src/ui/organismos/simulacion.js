// Treinta agentes que se influyen a través de un tablón. Modelo de juguete para explicar el bucle.
import { porcentaje } from "../atomos/texto.js";
import { mezcla } from "../../dominio/tiempo.js";
const N = 30;
export function creaSimulacion(l) {
  const cs = document.querySelector("#simu"), salida = document.querySelector("#pct"), bc = document.querySelector("#con"), bs = document.querySelector("#sin");
  let con = true, ag, men, cta, cuota, vis = false;
  const nueva = () => { ag = Array.from({ length: N }, () => ({ p: .1, b: 0 })); men = []; cta = 0; cuota = .1; salida.textContent = porcentaje(10, l); };
  const modo = v => { con = v; bc.setAttribute("aria-pressed", v); bs.setAttribute("aria-pressed", !v); nueva(); };
  bc.onclick = () => modo(true); bs.onclick = () => modo(false); nueva();
  const ob = new IntersectionObserver(([e]) => { if (e.isIntersecting && !vis) nueva(); vis = e.isIntersecting; }); ob.observe(cs);
  return { fin: () => ob.disconnect(), avanza(dt) {
    if (!vis) return; cta += dt;
    while (cta > .07) { cta -= .07; const i = Math.random()*N | 0, a = ag[i], c = Math.random() < a.p ? 1 : 0; a.b = 1; men.push({ i, c, k: 0 }); if (men.length > 90) men.shift(); cuota += (c - cuota)*.035; a.p += ((con ? Math.min(.88, cuota*1.6 + .03) : .1) - a.p)*.5; }
    const w = cs.clientWidth, h = cs.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (cs.width !== Math.round(w*d)) { cs.width = Math.round(w*d); cs.height = Math.round(h*d); }
    const g = cs.getContext("2d"); g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,w,h);
    const cx = w/2, cy = h/2, rx = Math.min(w*.44, 520), ry = h*.4, bw = Math.min(w*.4, 300), bh = h*.42, pos = i => { const a = i/N*Math.PI*2 - Math.PI/2; return [cx + Math.cos(a)*rx, cy + Math.sin(a)*ry]; };
    if (con) { g.strokeStyle = "rgba(241,240,234,.4)"; g.strokeRect(cx-bw/2, cy-bh/2, bw, bh); men.slice(-75).forEach((m,j) => { g.fillStyle = m.c ? "#ff7a59" : "#8b8f94"; g.fillRect(cx-bw/2 + (j%15)*bw/15 + 3, cy-bh/2 + Math.floor(j/15)*bh/5 + 4, bw/15-6, bh/5-8); }); }
    for (const m of men) { m.k += dt*1.6; if (m.k < 1) { const [x,y] = pos(m.i); g.globalAlpha = 1-m.k; g.fillStyle = m.c ? "#ff7a59" : "#f1f0ea"; g.beginPath(); g.arc(con ? mezcla(x,cx,m.k*.62) : x, con ? mezcla(y,cy,m.k*.62) : y-14*m.k, 3, 0, 7); g.fill(); } } g.globalAlpha = 1;
    ag.forEach((a,i) => { a.b *= .93; const [x,y] = pos(i); g.fillStyle = `color-mix(in srgb,#ff7a59 ${Math.round(a.p*100)}%,#f1f0ea)`; g.beginPath(); g.arc(x,y,6+a.b*3,0,7); g.fill(); });
    salida.textContent = porcentaje(Math.round(cuota*100), l);
  } };
}
