// Figuras de alambre: cada función devuelve segmentos [x,y,z,x,y,z] dentro de una esfera de radio 1 aproximado.
// Son geometría pura, sin navegador, para poder probarlas con Node.
const S = [];
const l = (o, a, b) => o.push([...a, ...b]);
const TAU = Math.PI * 2;
const gira = (p, ay, ax = 0) => { const c = Math.cos(ay), s = Math.sin(ay), x = p[0]*c + p[2]*s, z = p[2]*c - p[0]*s, C = Math.cos(ax), D = Math.sin(ax); return [x, p[1]*C - z*D, p[1]*D + z*C]; };
const suma = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
const por = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
const uni = a => por(a, 1 / Math.hypot(...a));
let sem = 1; const azar = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
const caja = (o, c, w, h = w, d = w, f = p => p) => { const v = []; for (let i = 0; i < 8; i++) v.push(f([c[0] + (i&1?w:-w), c[1] + (i&2?h:-h), c[2] + (i&4?d:-d)])); for (let i = 0; i < 8; i++) for (const b of [1,2,4]) if (!(i & b)) l(o, v[i], v[i|b]); };
const linea = (o, n, f, cierra) => { for (let i = 0; i < n; i++) l(o, f(i/n), f(cierra && i === n-1 ? 0 : (i+1)/n)); };
const OCT = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const octaedro = (o, c, r, g = 0) => { const v = OCT.map(p => suma(c, por(gira(p, g, g*.7), r))); for (let i = 0; i < 6; i++) for (let j = i+1; j < 6; j++) if ((i>>1) !== (j>>1)) l(o, v[i], v[j]); };

/** Esfera geodésica: es la piel de alambre de la Tierra. */
export function geodesica(n = 3) {
  const f = (1 + Math.sqrt(5)) / 2;
  let V = [[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]].map(uni);
  let F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for (let k = 0; k < n; k++) { const m = new Map(), N = [], med = (a, b) => { const q = a < b ? a+"_"+b : b+"_"+a; if (!m.has(q)) { m.set(q, V.length); V.push(uni(suma(V[a], V[b]))); } return m.get(q); };
    for (const [a,b,c] of F) { const x = med(a,b), y = med(b,c), z = med(c,a); N.push([a,x,z],[b,y,x],[c,z,y],[x,y,z]); } F = N; }
  const E = new Set(); for (const t of F) for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i+1)%3]; E.add(a < b ? a+"_"+b : b+"_"+a); }
  return { seg: [...E].map(e => { const [a,b] = e.split("_"); return [...V[a], ...V[b]]; }), V, F };
}
// Cápsula de alambre entre dos puntos: la pieza con la que se construyen los robots.
const capsula = (o, a, b, ra, rb = ra, n = 6, m = 8) => {
  const d = uni([b[0]-a[0], b[1]-a[1], b[2]-a[2]]), u = uni(Math.abs(d[1]) > .9 ? [d[1],-d[0],0] : [d[2],0,-d[0]]), v = [d[1]*u[2]-d[2]*u[1], d[2]*u[0]-d[0]*u[2], d[0]*u[1]-d[1]*u[0]];
  const P = (i, j) => { const k = i/n, t = j/m*TAU, r = (ra + (rb-ra)*k) * (.55 + .45*Math.sin(Math.PI*Math.min(1, Math.max(0, .12 + k*.76)))**.5); return [0,1,2].map(c => a[c] + (b[c]-a[c])*k + (u[c]*Math.cos(t) + v[c]*Math.sin(t))*r); };
  for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { l(o, P(i,j), P(i,j+1)); if (i < n) l(o, P(i,j), P(i+1,j)); }
};
const bola = (o, c, r, n = 1) => { for (const s of geodesica(n).seg) o.push(s.map((v,i) => v*r + c[i%3])); };
/** Humanoide. paso = amplitud de la zancada; pos y k lo colocan y escalan. */
const humano = (o, paso = 0, pos = [0,0,0], k = 1, fino = 1) => {
  const T = p => suma(por(p, k), pos), c = (a, b, r, q) => capsula(o, T(a), T(b), r*k, (q ?? r)*k, fino ? 6 : 2, fino ? 8 : 5), z = paso;
  bola(o, T([0,.8,z*.12]), .125*k, fino ? 2 : 1);
  c([0,.6,z*.08],[0,.12,0],.2,.14); c([-.13,.06,0],[.13,.06,0],.1);
  for (const s of [-1,1]) { const f = s*z;
    c([s*.24,.56,z*.07],[s*.3,.28 + Math.abs(f)*.06,-f*.3],.066,.052); c([s*.3,.28 + Math.abs(f)*.06,-f*.3],[s*.27,.04 + Math.abs(f)*.3,-f*.3 + (z ? .2 : .04)],.05,.036); bola(o, T([s*.27,.02 + Math.abs(f)*.32,-f*.3 + (z ? .23 : .05)]), .05*k, fino ? 1 : 0);
    const r = [s*.13,-.4 + (f > 0 ? .1*z : 0), f*.3 + z*.06], t = [s*.13,-.82 + (f < 0 ? .22*z : 0), f*.42 - (f < 0 ? .22 : 0)];
    c([s*.12,.02,0], r, .1, .075); c(r, t, .07, .045); c(suma(t,[0,-.02,-.05]), suma(t,[0,-.03,.16]), .045, .035); }
};
const FIG = {
  brazo() { const o = [], c = (a,b,r,q) => capsula(o,a,b,r,q,9,14); for (let i=0;i<5;i++) linea(o, 40, u => [Math.cos(u*TAU)*(.5-i*.05)-.25, -.92+i*.05, Math.sin(u*TAU)*(.5-i*.05)], true); c([-.25,-.72,0],[-.25,-.42,0],.24,.2); bola(o,[-.25,-.32,0],.2,2); c([-.25,-.3,0],[-.5,.42,0],.15,.12); bola(o,[-.5,.48,0],.16,2); c([-.5,.48,0],[.32,.66,0],.13,.09); bola(o,[.36,.66,0],.11,2); c([.36,.66,0],[.52,.3,0],.075,.06); bola(o,[.53,.24,0],.08,1); for (const s of [-1,1]) { c([.53,.22,0],[.53+s*.15,.08,0],.035,.03); c([.53+s*.15,.08,0],[.53+s*.07,-.12,0],.03,.02); } caja(o,[.53,-.2,0],.1); caja(o,[.53,-.2,0],.07); caja(o,[.53,-.2,0],.04); return o; },
  humanoide() { const o = []; humano(o); return o; },
  corredor() { const o = []; humano(o, 1); for (let i=0;i<7;i++) for (const s of [-.13,.13]) l(o,[s,-.93,-1+i*.3],[s,-.93,-.82+i*.3]); return o; },
  fila() { const o = []; for (let i=-2;i<=2;i++) for (let j=-1;j<=1;j++) humano(o, 0, [i*.36, -.05 + j*-.02, j*.46], .46, 0); return o; },
  mano() { const o = [], c = (a,b,r,q) => capsula(o,a,b,r,q,7,9); c([0,-.95,0],[0,-.55,0],.17,.2); for (const x of [-.2,-.07,.07,.2]) c([x*.6,-.55,0],[x*1.25,.02,0],.1,.09); [[-.3,.5,.95],[-.1,.62,1],[.11,.58,1],[.31,.42,.92]].forEach(([x,h],i) => { const b = [x*.86,.05,0], m = [x*1.05,.05+h*.5,.05], t = [x*1.12,.05+h*.82,.16], f = [x*1.14,.05+h*1.02,.32]; c(b,m,.075,.066); c(m,t,.064,.056); c(t,f,.054,.036); bola(o,b,.082,1); bola(o,m,.07,1); bola(o,t,.06,1); }); c([.2,-.42,.02],[.5,-.12,.16],.088,.075); c([.5,-.12,.16],[.56,.14,.32],.068,.045); bola(o,[.5,-.12,.16],.08,1); return o; },
  casa() { const o = []; const f = (k, y, g) => { const T = p => gira([p[0]*k, p[1]*k + y, p[2]*k], g), n = 8; for (let i=0;i<=n;i++) { const u = i/n*1.4-.7, h = i/n*.8-.7; for (const s of [-.55,.55]) { l(o,T([u,-.7,s]),T([u,.1,s])); if (i<=n) l(o,T([-.7,h,s]),T([.7,h,s])); } for (const s of [-.7,.7]) { const w = i/n*1.1-.55; l(o,T([s,-.7,w]),T([s,.1 + (.55-Math.abs(w))*1.05,w])); l(o,T([s,h,-.55]),T([s,h,.55])); } for (const s of [-1,1]) l(o,T([i/n*1.6-.8,.02,s*.63]),T([i/n*1.6-.8,.68,0])); } for (let i=0;i<=5;i++) for (const s of [-1,1]) l(o,T([-.8,.02+i*.132,s*(.63-i*.126)]),T([.8,.02+i*.132,s*(.63-i*.126)])); }; f(1,-.05,0); f(.5,-.34,.2); f(.25,-.5,.4); f(.125,-.58,.6); return o; },
  cinta() { const o = [], n = 90, P = (u, w) => { const a = u*TAU*1.6, r = .3 + u*.62; return [Math.cos(a)*r, w*.42 + Math.sin(u*9)*.1, Math.sin(a)*r]; }; for (const w of [-1,-.8,.8,1]) linea(o, n*2, u => P(u,w)); for (let i=0;i<=n;i++) { const u = i/n; if (i%5===0) { l(o,P(u,-.8),P(u,.8)); l(o,P(u+.004,-.8),P(u+.004,.8)); } l(o,P(u,-1),P(u,-.8)); l(o,P(u,1),P(u,.8)); if (i%5 && i%5 < 4) for (let j=0;j<4;j++) { const y = Math.sin(i*.9 + j)*.25 + j*.32-.5; l(o,P(u,y),P(u+1/n,Math.sin((i+1)*.9 + j)*.25 + j*.32-.5)); } } return o; },
  semillas() { const o = [], n = 90; linea(o, 60, u => [Math.sin(u*2)*.08-.05, -1 + u*.95, 0]); bola(o,[.02,-.02,0],.13,1); for (let i=0;i<n;i++) { const y = 1-2*(i+.5)/n, a = i*2.399963, r = Math.sqrt(1-y*y), k = i%6===0 ? 1.12 : .74, d = [Math.cos(a)*r, y, Math.sin(a)*r], q = i%6===0 ? por(d,.62) : por(d,.13), t = suma(por(d,k*.86),[.02,-.02,0]); l(o,suma(q,[.02,-.02,0]),t); const u = uni([d[1]+.01,-d[0],.3]), v = [d[1]*u[2]-d[2]*u[1], d[2]*u[0]-d[0]*u[2], d[0]*u[1]-d[1]*u[0]]; for (let j=0;j<9;j++) { const b = j/9*TAU; l(o,t,suma(t,suma(por(d,.09),suma(por(u,Math.cos(b)*.1),por(v,Math.sin(b)*.1))))); } } return o; },
  chip() { const o = [], P = (x,y,z) => gira([x,z,y],0,.75); const cu = (r,z,h) => { const f = q => gira([q[0],q[2],q[1]],0,.75); caja(o,[0,0,z],r,r,h,f); }; cu(.72,0,.05); cu(.5,.09,.04); cu(.3,.16,.03); const f = (x,y,r,n) => { if (!n) { for (const [a,b,c,d] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]) l(o,P(x+a*r,y+b*r,.2),P(x+c*r,y+d*r,.2)); return; } for (const s of [-1,1]) for (const t of [-1,1]) f(x+s*r/2,y+t*r/2,r*.44,n-1); }; f(0,0,.29,3); for (let i=0;i<18;i++) { const u = (i+.5)/18*1.36-.68; for (const s of [-1,1]) for (const g of [0,1]) { const q = (a,z) => g ? P(a*s,u,z) : P(u,a*s,z); l(o,q(.72,0),q(.86,0)); l(o,q(.86,0),q(.9,-.1)); l(o,q(.9,-.1),q(1,-.1)); if (i%3===1) l(o,q(.5,.09),q(.72,.05)); } } return o; },
  gemelos() { const o = [], G = geodesica(2).seg; for (const [x,g,r] of [[-.4,0,.52],[.4,.6,.52]]) { for (const s of G) o.push([...suma(gira(por(s.slice(0,3),r),g),[x,0,0]), ...suma(gira(por(s.slice(3),r),g),[x,0,0])]); octaedro(o,[x,0,0],.24,g); octaedro(o,[x,0,0],.14,g+.5); } for (let k=0;k<14;k++) { const b = k/14*TAU; linea(o,22,u => { const c = Math.sin(u*Math.PI)*.34; return [(u-.5)*.8, Math.cos(b+u*3)*(.06+c), Math.sin(b+u*3)*(.06+c)]; }); } return o; },
  campana() { const o = [], n = 22, m = 30, R = u => u < .12 ? .1 + u*2.2 : .36 + .12*(u-.12) + .34*Math.max(0,u-.62)**1.5*4.2/1.6, P = (i,j) => { const u = i/n, a = j/m*TAU, r = R(u); return [Math.cos(a)*r, .72-u*1.35, Math.sin(a)*r]; }; for (let i=0;i<=n;i++) for (let j=0;j<m;j++) { l(o,P(i,j),P(i,j+1)); if (i<n) l(o,P(i,j),P(i+1,j)); } linea(o,30,u => [Math.cos(u*TAU)*.12,.84+Math.sin(u*TAU)*.12,0],true); capsula(o,[0,.3,0],[.1,-.62,0],.02); bola(o,[.11,-.7,0],.11,1); return o; },
  semilla() { const o = [], n = 610, P = i => { const y = 1 - 2*(i+.5)/n, a = i*2.399963, r = Math.sqrt(1-y*y), k = .96 + .05*Math.sin(i*.6); return [Math.cos(a)*r*k, y*k, Math.sin(a)*r*k]; }; for (const s of [8,13,21,34]) for (let i=0;i+s<n;i++) if (s < 34 || i%2) l(o,P(i),P(i+s)); for (let i=0;i<n;i+=9) l(o,por(P(i),.3),por(P(i),.94)); return o; },
  arbol() { const o = []; sem = 7; const rama = (p, d, r, n) => { const q = suma(p, por(d, r)); l(o, p, q); if (!n) return; for (let i = 0; i < 3; i++) { const a = i/3*TAU + n*.9, u = uni(suma(d, [Math.cos(a)*.62, .12, Math.sin(a)*.62])); rama(q, u, r*.76, n-1); } }; rama([0,-1,0],[0,1,0],.5,6); return o; },
  cubos() { const o = []; for (let i = 0; i < 9; i++) { const r = .6*Math.pow(.8,i), a = i*.16; caja(o,[0,0,0],r,r,r,p => gira(p,a,a*.6)); } for (let x = -1; x < 2; x += 2) for (let y = -1; y < 2; y += 2) for (let z = -1; z < 2; z += 2) for (let i = 1; i < 6; i++) caja(o, [x*.6,y*.6,z*.6], .15*Math.pow(.72,i-1)); return o; },
  menger() { const o = [], f = (c, r, n) => { if (!n) return caja(o, c, r); for (let x=-1;x<2;x++) for (let y=-1;y<2;y++) for (let z=-1;z<2;z++) if (Math.abs(x)+Math.abs(y)+Math.abs(z) > 1) f([c[0]+x*r*2/3, c[1]+y*r*2/3, c[2]+z*r*2/3], r/3, n-1); }; f([0,0,0], .62, 2); return o.filter((_, i) => i % 2 === 0 || i < 900); },
  helice() { const o = [], n = 90, p = (k, f, r=.42) => { const a = k*TAU*2.6 + f; return [Math.cos(a)*r, (k-.5)*2, Math.sin(a)*r]; }; for (const f of [0, 2.4]) for (const r of [.38,.42,.46]) linea(o, n*2, k => p(k, f, r)); for (let i = 0; i <= n; i++) { const a = p(i/n,0), b = p(i/n,2.4); l(o,a,b); if (i%3===0) octaedro(o, por(suma(a,b),.5), .05, i); } return o; },
  hilbert() { const n = 8, P = []; for (let i = 0; i < n**3; i++) { // curva de Hilbert en 3D (algoritmo de Skilling)
      const X = [0,0,0]; for (let b = 0; b < 9; b++) if (i >> (8-b) & 1) X[b%3] |= 1 << (2 - Math.floor(b/3)); let t = X[2] >> 1; for (let k = 2; k > 0; k--) X[k] ^= X[k-1]; X[0] ^= t;
      for (let Q = 2; Q !== n; Q <<= 1) { const q = Q-1; for (let k = 2; k >= 0; k--) if (X[k] & Q) X[0] ^= q; else { t = (X[0]^X[k]) & q; X[0] ^= t; X[k] ^= t; } } P.push(X.map(v => (v/(n-1)-.5)*1.25)); }
    const o = []; for (let i = 1; i < P.length; i++) l(o, P[i-1], P[i]); caja(o,[0,0,0],.7); return o; },
  terreno() { const o = [], n = 34, h = (x,z) => .34*Math.sin(x*3.1+1)*Math.cos(z*2.7) + .17*Math.sin(x*7.3+z*4.1) + .08*Math.sin(x*15.1-z*12.7) + .04*Math.cos(x*31+z*27), P = (i,j) => { const x = i/n*2-1, z = j/n*2-1; return [x*.95, h(x,z)-.1, z*.95]; }; for (let i=0;i<=n;i++) for (let j=0;j<=n;j++) { if (i<n) l(o,P(i,j),P(i+1,j)); if (j<n) l(o,P(i,j),P(i,j+1)); } return o; },
  capas() { const o = []; for (const [n,r] of [[1,.28],[2,.6],[2,.98]]) for (const s of geodesica(n).seg) o.push(s.map(v => v*r)); const V = geodesica(1).V; for (const v of V) l(o, por(v,.28), por(v,.98)); return o; },
  iris() { const o = [], n = 72; for (let k = 0; k < 8; k++) { const b = k/8*TAU; linea(o, n, u => { const a = u*TAU, r = .78 + .2*Math.cos(b); return [Math.cos(a)*r, Math.sin(a)*r, Math.sin(b)*.2]; }, true); } for (let i = 0; i < n; i++) { const a = i/n*TAU, b = a + .7; l(o,[Math.cos(a)*.6,Math.sin(a)*.6,0],[Math.cos(b)*.24,Math.sin(b)*.24,.22]); l(o,[Math.cos(a)*.6,Math.sin(a)*.6,0],[Math.cos(a-.7)*.24,Math.sin(a-.7)*.24,.22]); } for (const s of geodesica(1).seg) o.push(s.map((v,i) => v*.17 + (i%3===2?.24:0))); return o; },
  sierpinski() { const o = [], T = [[0,.95,0],[.9,-.6,.52],[-.9,-.6,.52],[0,-.6,-1.04]], f = (v, n) => { if (!n) { for (let i=0;i<4;i++) for (let j=i+1;j<4;j++) l(o,v[i],v[j]); return; } for (let i=0;i<4;i++) f(v.map(q => por(suma(q,v[i]),.5)), n-1); }; f(T, 4); return o; },
  octaedros() { const o = []; for (let i = 0; i < 26; i++) octaedro(o,[0,0,0],Math.pow(.89,i),i*.13); for (const p of OCT) for (let i = 0; i < 8; i++) octaedro(o, por(p, 1 - i*.1), .16*Math.pow(.85,i), i*.2); return o; },
  abierta() { const { V, F } = geodesica(2), o = []; F.forEach((t, i) => { const c = por(suma(suma(V[t[0]],V[t[1]]),V[t[2]]),1/3), k = Math.max(0, c[0]*.6 + c[1]*.8 - .05), e = 1 + k*k*.75, g = k*1.6 + i%3*k*.3, q = t.map(j => suma(por(c, .8*e), por(gira(suma(V[j], por(c,-1)), g, g), .8))); for (let j=0;j<3;j++) l(o,q[j],q[(j+1)%3]); }); octaedro(o,[0,0,0],.3); octaedro(o,[0,0,0],.2,.5); return o; },
  nudo() { const o = [], c = u => { const t = u*TAU, r = 2 + Math.cos(3*t); return [r*Math.cos(2*t)*.31, r*Math.sin(2*t)*.31, Math.sin(3*t)*.36]; }, n = 200, m = 7, P = (i,j) => { const u = (i%n)/n, a = c(u), d = uni(suma(c(u+.002), por(a,-1))), e = uni([d[1],-d[0],.0001]), f = [d[1]*e[2]-d[2]*e[1], d[2]*e[0]-d[0]*e[2], d[0]*e[1]-d[1]*e[0]], b = j/m*TAU; return suma(a, suma(por(e,Math.cos(b)*.13), por(f,Math.sin(b)*.13))); }; for (let i=0;i<n;i++) for (let j=0;j<m;j++) { l(o,P(i,j),P(i+1,j)); l(o,P(i,j),P(i,j+1)); } return o; },
  estrella() { const o = [], f = (c, r, n) => { if (!n) return octaedro(o,c,r); for (const p of OCT) f(suma(c, por(p, r/2)), r/2, n-1); }; f([0,0,0], 1, 3); return o; },
  panal() { const o = [], r = .105, h = r*Math.sqrt(3); for (let q=-6;q<7;q++) for (let s=-6;s<7;s++) { const x = q*r*1.5, y = (s + (q&1)/2)*h; if (Math.hypot(x,y) > .92) continue; const z = (a,b) => Math.sqrt(Math.max(0,1.06-a*a-b*b)) - .5, k = [], roto = (q*7+s*13+91)%9 === 0; for (let i=0;i<6;i++) { const a = i/6*TAU, X = x+Math.cos(a)*r, Y = y+Math.sin(a)*r; k.push([X,Y,z(X,Y)]); } for (let i=0;i<6;i++) { l(o,k[i],k[(i+1)%6]); const d = suma(k[i],[0,0,roto?-.5:-.14]); l(o,k[i],d); if (roto) l(o,d,suma(k[(i+1)%6],[0,0,-.5])); } } return o; },
  fuga() { const o = []; for (let i=0;i<=8;i++) for (let j=0;j<=8;j++) { const a = i/8*1.04-.52, b = j/8*1.04-.52; for (const s of [-.52,.52]) { if (i<8) { l(o,[a-.38,b,s],[a-.25,b,s]); l(o,[a-.38,s,b],[a-.25,s,b]); } if (j<8) { l(o,[a-.38,b,s],[a-.38,b+.13,s]); if (s<0||Math.hypot(a,b+.065)>.3) l(o,[s-.38,a,b],[s-.38,a,b+.13]); } } } sem = 5; for (let k=0;k<26;k++) { const a = k/26*TAU, r = .06+.2*azar(), g = azar()*.6; linea(o, 34, u => { const q = r*(1 - Math.abs(u-.35)*1.1); return [-.5+u*1.32, Math.cos(a+u*3+g)*q, Math.sin(a+u*3+g)*q]; }); } for (const s of geodesica(1).seg) o.push(s.map((v,i) => v*.22 + (i%3===0?.86:0))); return o; },
  tunel() { const o = []; for (let i=0;i<34;i++) { const z = 1 - i*.06, r = .92*Math.pow(.945,i), a = i*.035, v = [[-1,-.62],[1,-.62],[1,.62],[-1,.62]].map(([x,y]) => [ (x*Math.cos(a)-y*Math.sin(a))*r, (x*Math.sin(a)+y*Math.cos(a))*r, z-.4]); for (let j=0;j<4;j++) l(o,v[j],v[(j+1)%4]); if (i%4===0) { const m = (p,q) => por(suma(por(p,.86),por(q,.14)),1); l(o,m(v[3],v[0]),m(v[2],v[1])); } } return o; },
  zeta() { // Curva real de la función zeta sobre la recta crítica: cada paso por el eje es un cero
    const o = [], P = [], n = 50, d = []; let s = 0, f = 1/n; for (let i=0;i<=n;i++) { s += f; d.push(n*s); f *= 4*(n+i)*(n-i)/((2*i+1)*(2*i+2)); }
    for (let t=0;t<=50;t+=.08) { let a=0,b=0; for (let k=0;k<n;k++) { const c = (k%2?-1:1)*(d[k]-d[n])/Math.sqrt(k+1), h = -t*Math.log(k+1); a += c*Math.cos(h); b += c*Math.sin(h); } a /= -d[n]; b /= -d[n]; const h = -t*Math.LN2, x = 1-Math.SQRT2*Math.cos(h), y = -Math.SQRT2*Math.sin(h), m = x*x+y*y; P.push([(a*x+b*y)/m*.26-.18, (b*x-a*y)/m*.26, t/50*2-1]); }
    const q = p => [p[2], p[0], p[1]]; for (let i=1;i<P.length;i++) { l(o,q(P[i-1]),q(P[i])); if (i%2) l(o,[P[i][2],-.18,0],q(P[i])); } l(o,[-1,-.18,0],[1,-.18,0]); return o; },
  candado() { const o = [], n = 10; for (let i=0;i<=n;i++) for (let j=0;j<=n;j++) { const x = i/n*1.3-.65, y = j/n*.95-.95, g = Math.abs(x - .12 - Math.sin(y*9)*.09) < .07; for (const z of [-.26,.26]) { if (i<n && !g) l(o,[x,y,z],[x+.13,y,z]); if (j<n) l(o,[x,y,z],[x,y+.095,z]); } if ((i===0||i===n||j===0||j===n)) l(o,[x,y,-.26],[x,y,.26]); } for (let j=0;j<8;j++) { const b = j/8*TAU, c = Math.cos(b)*.1, s = Math.sin(b)*.1; linea(o, 40, u => { const w = u < .2 ? 0 : u > .8 ? 1 : (u-.2)/.6, a = Math.PI*(1-w), y = u<.2 ? u*1.75 : u>.8 ? (1-u)*1.75 : .35; return [Math.cos(a)*(.42+c), y + Math.sin(a)*(.42+c), s]; }); } for (let i=0;i<=20;i++) { const a = Math.PI*i/20, p = b => [Math.cos(a)*(.42+Math.cos(b)*.1), .35+Math.sin(a)*(.42+Math.cos(b)*.1), Math.sin(b)*.1]; for (let j=0;j<8;j++) l(o,p(j/8*TAU),p((j+1)/8*TAU)); } return o; },
  reticula() { const o = [], n = 5, P = (i,j,k) => { const y = j/n*2-1; return gira([(i/n*2-1)*.62, y*.62, (k/n*2-1)*.62], y*.5); }; for (let i=0;i<=n;i++) for (let j=0;j<=n;j++) for (let k=0;k<=n;k++) { if (i<n) l(o,P(i,j,k),P(i+1,j,k)); if (j<n) l(o,P(i,j,k),P(i,j+1,k)); if (k<n) l(o,P(i,j,k),P(i,j,k+1)); octaedro(o,P(i,j,k),.03); } return o; },
  torres() { const o = []; sem = 11; const n = 9; for (let i=0;i<n;i++) for (let j=0;j<n;j++) { const x = (i-(n-1)/2)*.2, z = (j-(n-1)/2)*.2, r = Math.hypot(x,z), h = Math.max(.05, (1.05 - r)*(.35 + .75*azar())); caja(o,[x,-.6+h/2,z],.07,h/2,.07); for (let y=.12;y<h;y+=.12) { const Y = -.6+y; l(o,[x-.07,Y,z+.07],[x+.07,Y,z+.07]); l(o,[x+.07,Y,z-.07],[x+.07,Y,z+.07]); } } return o; },
  recursiva() { const o = [], f = (c, r, n) => { for (const s of geodesica(n > 1 ? 2 : n).seg) o.push(s.map((v,i) => v*r + c[i%3])); if (!n) return; for (const p of OCT) f(suma(c, por(gira(p,.4,.3), r*1.42)), r*.4, n-1); }; f([0,0,0], .5, 2); return o; }
};
export const NOMBRES = Object.keys(FIG);
export const crudo = n => FIG[n]();

/** Reparte los segmentos hasta tener exactamente n, y los ordena por altura y ángulo para que la metamorfosis fluya. */
export function normaliza(seg, n) {
  let L = seg;
  if (L.length > n) { const k = L.length / n; L = Array.from({ length: n }, (_, i) => L[Math.floor(i*k)]); }
  else if (L.length < n) {
    const d = L.map(s => Math.hypot(s[0]-s[3], s[1]-s[4], s[2]-s[5]) + 1e-6), T = d.reduce((a,b) => a+b, 0), R = n - L.length;
    const ext = d.map(v => v/T*R), ent = ext.map(Math.floor); let falta = R - ent.reduce((a,b) => a+b, 0);
    ext.map((v,i) => [v-ent[i], i]).sort((a,b) => b[0]-a[0]).slice(0, falta).forEach(([,i]) => ent[i]++);
    const N = []; L.forEach((s,i) => { const k = ent[i]+1; for (let j=0;j<k;j++) { const m = q => [0,1,2].map(c => s[c] + (s[c+3]-s[c])*q); N.push([...m(j/k), ...m((j+1)/k)]); } }); L = N;
  }
  const clave = s => Math.floor((s[1]+s[4]+4)*6)*10 + Math.atan2(s[2]+s[5], s[0]+s[3]);
  const o = new Float32Array(n*6); L.map(s => [clave(s), s]).sort((a,b) => a[0]-b[0]).forEach(([,s], i) => o.set(s, i*6));
  return o;
}
