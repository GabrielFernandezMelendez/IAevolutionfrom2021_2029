// Guarda el idioma en el navegador. Si no se puede, la página funciona igual.
const CLAVE = "ia-evolucion-idioma";
export const leeIdioma = () => { try { const v = localStorage.getItem(CLAVE); return v === "en" ? "en" : "es"; } catch { return "es"; } };
export const guardaIdioma = v => { try { localStorage.setItem(CLAVE, v); } catch { /* sin almacenamiento */ } };
