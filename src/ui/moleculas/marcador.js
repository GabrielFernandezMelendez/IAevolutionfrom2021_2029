// Marcador de la esquina superior izquierda: centros de datos y energía, con su crecimiento.
import { CENTROS, ENERGIA, valorEn, crecimiento, esPrevision } from "../../dominio/series.js";
import { numero, porcentaje } from "../atomos/texto.js";
export const marcador = _ => `<dl id="marcador">
<div title="${_("centrosN")}"><dt>${_("centros")}</dt><dd><b data-v="c"></b> <span class="sube"><i></i><em data-p="c"></em></span></dd></div>
<div title="${_("energiaN")}"><dt>${_("energia")}</dt><dd><b data-v="e"></b><small>TWh</small> <span class="sube"><i></i><em data-p="e"></em></span></dd></div>
<div class="nota-m"><dt data-n></dt></div></dl>`;
export function actualizaMarcador(raiz, t, l, _) {
  const pon = (s, v) => { const n = raiz.querySelector(s); if (n.textContent !== v) n.textContent = v; };
  pon('[data-v="c"]', numero(Math.round(valorEn(CENTROS, t)), l)); pon('[data-p="c"]', porcentaje(crecimiento(CENTROS, t), l));
  pon('[data-v="e"]', numero(valorEn(ENERGIA, t), l)); pon('[data-p="e"]', porcentaje(crecimiento(ENERGIA, t), l));
  pon("[data-n]", _("desde") + (esPrevision(t) ? ", " + _("prev") : ""));
}
