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
const FIG = {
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
