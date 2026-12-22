// Enciende el texto palabra a palabra según su altura en la pantalla. Depende solo del scroll: si subes, se apaga.
export function creaRevelado(raiz) {
  const L = [...raiz.querySelectorAll(".scr,.rev")].map(el => ({ el, n: el.classList.contains("scr") ? el.children.length : 0, v: -1, ve: false })), mapa = new Map(L.map(x => [x.el, x]));
  const ob = new IntersectionObserver(E => E.forEach(e => { mapa.get(e.target).ve = e.isIntersecting; if (!e.isIntersecting) pinta(mapa.get(e.target), e.boundingClientRect.top > 0 ? 0 : 1); }), { rootMargin: "0px 0px 10% 0px" });
  const pinta = (x, k) => { const v = x.n ? +(k*(x.n + 9)).toFixed(2) : +k.toFixed(3); if (v !== x.v) { x.v = v; x.el.style.setProperty("--k", v); } };
  L.forEach(x => ob.observe(x.el));
  return {
    fin: () => ob.disconnect(),
    /** abajo = borde inferior visible; corrige = diferencia entre el scroll real y el suavizado */
    avanza(abajo, quieto) { for (const x of L) if (x.ve) { const r = x.el.getBoundingClientRect(); pinta(x, quieto ? 1 : Math.min(1, Math.max(0, (abajo*.93 - r.top) / (r.height + abajo*.16)))); } }
  };
}
