// Pinta el espectrograma una sola vez en un lienzo: tiempo en horizontal, un campo de la IA por banda.
// La base sube con el consumo eléctrico; cada hito enciende su banda y se va apagando.
import { TOTAL, HOY, limita } from "../dominio/tiempo.js";
import { ENERGIA, valorEn } from "../dominio/series.js";
export const CAMPOS = ["lenguaje", "vision", "codigo", "ciencia", "robotica", "riesgo", "sociedad"];
export const banda = c => CAMPOS.indexOf(c === "energia" ? "sociedad" : c);
const LUT = [[0,[7,8,10]],[.16,[13,28,54]],[.38,[34,92,156]],[.6,[150,110,150]],[.78,[255,122,89]],[1,[255,236,205]]];
const color = v => { for (let i = 1; i < LUT.length; i++) if (v <= LUT[i][0]) { const [a,p] = LUT[i-1], [b,q] = LUT[i], k = (v-a)/(b-a); return p.map((x,j) => x + (q[j]-x)*k); } return LUT.at(-1)[1]; };
const azar = (x, y) => { const s = Math.sin(x*12.9898 + y*78.233) * 43758.5453; return s - Math.floor(s); };
export function pintaEspectrograma(lienzo, puntos) {
  const PM = 20, FILAS = 8, W = TOTAL*PM, H = CAMPOS.length*FILAS, g = lienzo.getContext("2d");
  lienzo.width = W; lienzo.height = H;
  const im = g.createImageData(W, H), ev = puntos.map(p => [p.t, banda(p.campo)]), max = valorEn(ENERGIA, TOTAL);
  for (let x = 0; x < W; x++) {
    const t = x/PM, base = Math.pow((valorEn(ENERGIA, t) - 150)/(max - 150), .9)*.34, fut = t > HOY;
    for (let b = 0; b < CAMPOS.length; b++) {
      let s = 0; for (const [te, be] of ev) { const d = t - te; if (d > -.35 && d < 16) { const k = d < 0 ? Math.max(0, 1 + d/.35)*.7 : Math.exp(-d/3.4); s += k*(be === b ? 1 : .2/Math.max(1, Math.abs(be-b))); } }
      for (let f = 0; f < FILAS; f++) {
        const y = b*FILAS + f, c = f/(FILAS-1)*2 - 1, forma = Math.exp(-c*c*1.7), arm = .72 + .28*Math.sin(f*2.4 + b*1.7 + Math.sin(t*.7 + b)*1.4);
        let v = (base*(.6 + .4*Math.sin(t*.33 + b*2.1)) + limita(s, 0, 1.15)*.86*forma)*arm*(.55 + .75*azar(x>>1, y)) + .02;
        if (f === FILAS-1) v *= .3;
        if (fut && x % 4 > 1) v *= .32; // el futuro se dibuja a rayas: es previsión
        const p = color(limita(v)), i = (y*W + x)*4; im.data[i] = p[0]; im.data[i+1] = p[1]; im.data[i+2] = p[2]; im.data[i+3] = 255;
      }
    }
  }
  g.putImageData(im, 0, 0);
}
