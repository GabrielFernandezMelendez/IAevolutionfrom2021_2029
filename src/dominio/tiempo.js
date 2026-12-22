// El tiempo de la página se mide en meses desde enero de 2018.
export const MESES = {
 es:["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],
 en:["January","February","March","April","May","June","July","August","September","October","November","December"]};
export const TOTAL = 156; // hasta diciembre de 2030
export const aMes = ([y, m, d]) => (y - 2018) * 12 + m - 1 + (d - 1) / 31;
export const HOY = aMes([2026, 12, 22]);
export const fecha = ([y, m, d], l) => l === "es" ? `${d} de ${MESES.es[m-1]} de ${y}` : `${d} ${MESES.en[m-1]} ${y}`;
export const mesDe = (t, l) => { const j = Math.floor(Math.min(TOTAL - .01, Math.max(0, t + .02))); return `${MESES[l][j % 12]} ${2018 + Math.floor(j / 12)}`; };
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = k => k * k * (3 - 2 * k);
export const mezcla = (a, b, k) => a + (b - a) * k;
