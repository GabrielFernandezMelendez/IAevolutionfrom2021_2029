// Series anuales. El valor de cada año se sitúa a 31 de diciembre.
// tipo: "dato" = publicado; "calculo" = estimado aquí; "prevision" = futuro.
export const CENTROS = [ // Centros de datos a gran escala, Synergy Research Group
 [2017,390,"dato"],[2018,430,"dato"],[2020,597,"dato"],[2023,992,"dato"],[2024,1136,"dato"],[2025,1360,"dato"],
 // Reparto lineal hasta 2030 de los 915 centros en cartera (Synergy, agosto de 2026)
 [2026,1543,"prevision"],[2027,1726,"prevision"],[2028,1909,"prevision"],[2029,2092,"prevision"],[2030,2275,"prevision"]];
export const ENERGIA = [ // TWh al año en todos los centros de datos, AIE 2026
 // 2017 a 2019: hacia atrás con el 12 % anual que da la AIE desde 2017
 [2017,191.5,"calculo"],[2018,214.5,"calculo"],[2019,240.3,"calculo"],
 [2020,269.1,"dato"],[2021,297,"dato"],[2022,324.1,"dato"],[2023,360.4,"dato"],[2024,415.6,"dato"],[2025,485.1,"dato"],
 [2026,560,"prevision"],[2027,664.4,"prevision"],[2028,773,"prevision"],[2029,862.4,"prevision"],[2030,945,"prevision"]];

/** Valor interpolado de una serie. t = meses desde enero de 2018. */
export function valorEn(serie, t) {
  const y = 2017 + t / 12; // enero de 2018 equivale al cierre de 2017
  if (y <= serie[0][0]) return serie[0][1];
  for (let i = 1; i < serie.length; i++) {
    const [y0, v0] = serie[i - 1], [y1, v1] = serie[i];
    if (y <= y1) return v0 + (v1 - v0) * (y - y0) / (y1 - y0);
  }
  return serie.at(-1)[1];
}
/** Crecimiento en % desde enero de 2018. */
export const crecimiento = (serie, t) => (valorEn(serie, t) / serie[0][1] - 1) * 100;
/** A partir de 2026 los valores son previsión. */
export const esPrevision = t => t > 96;
