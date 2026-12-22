/** Parte un texto en palabras para que entren una a una. El lector de pantalla recibe el texto entero. */
export const palabras = (t, desde = 0) => t.split(" ").map((p, i) => `<span class="pal" style="--i:${desde + i}">${p}</span>`).join(" ");
export const numero = (v, l, d = 0) => v.toLocaleString(l === "es" ? "es-ES" : "en-GB", { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: "always" });
export const porcentaje = (v, l) => `${numero(v, l)}${l === "es" ? " " : ""}%`;
