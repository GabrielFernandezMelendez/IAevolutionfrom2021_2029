import { ARTE } from "../atomos/ilustraciones.js";
import { porcentaje } from "../atomos/texto.js";
/** Lámina con la ilustración de un hito. */
export const laminaHito = (h, L) => `<figure class="lam rev" data-arte="${h.arte}">${ARTE[h.arte].html(L)}<small>${ARTE[h.arte].pie(L)}</small></figure>`;
/** Lámina con la probabilidad de una predicción. */
export const laminaPrediccion = (h, l, _) => h.fijo
  ? `<figure class="lam rev"><p class="cifra ley">${_("ley")}</p><p class="resp">${_("leyN")}</p></figure>`
  : `<figure class="lam rev"><div class="puntos" aria-hidden="true">${Array.from({ length: 100 }, (x, k) => `<i class="${k < h.p ? "si" : ""}"></i>`).join("")}</div><div class="prob"><strong>${porcentaje(h.p, l)}</strong><span>${_("prob")}</span></div><p class="des"><b>${_("mal")}</b> ${(t => t.startsWith("AI") ? t : t[0].toLowerCase() + t.slice(1))(h.c[l === "en" ? 1 : 0])}</p></figure>`;
