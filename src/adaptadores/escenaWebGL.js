// Adaptador WebGL: dibuja la Tierra (una esfera trazada en el fragment shader) y la malla de alambre.
// Sin librerías. La Tierra se deshace en celdas y deja ver la malla, que se pliega en la figura de cada hito.
import { geodesica, crudo, normaliza } from "../dominio/figuras.js";
const N = 3600, RAD = Math.PI / 180;

const VS_T = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS_T = `precision highp float;
uniform vec2 res,c;uniform float R,lat,lon,t,dim,luz,dis;uniform vec3 sol;uniform sampler2D dia,capas;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 vec2 px=gl_FragCoord.xy,d=(px-c)/R;float r=length(d);
 vec3 fondo=vec3(.022,.025,.03)+vec3(.012,.024,.045)*exp(-r*1.1);
 vec2 g=floor(px/2.);float s=h(g+7.);
 if(s>.9993)fondo+=vec3(.75,.78,.8)*(.25+.75*h(g*1.7))*(.75+.25*sin(t*.8+s*9e3));
 vec3 col=fondo;
 if(dis<1.){
 if(r<1.){
  vec3 n=vec3(d,sqrt(1.-r*r));float cl=cos(lat),sl=sin(lat);
  vec3 e=vec3(n.x,n.y*cl+n.z*sl,n.z*cl-n.y*sl);
  float lo=lon+atan(e.x,e.z);vec3 fijo=vec3(sin(lo)*length(e.xz),e.y,cos(lo)*length(e.xz));
  float q=.62*ru(fijo*3.2+5.)+.38*h3(floor(fijo*26.)+40.);
  float co=dis*1.25-.12;
  if(q>co){
  vec2 uv=vec2(lo/6.2831853+.5,.5-asin(clamp(e.y,-1.,1.))/3.1415927);
  vec3 k=texture2D(capas,uv).rgb;
  float nub=texture2D(capas,uv+vec2(t*.00035,0.)).g,sombra=texture2D(capas,uv+vec2(t*.00035-.002,.001)).g;
  vec3 b=pow(texture2D(dia,uv).rgb,vec3(.86))*1.15;
  float nl=dot(n,sol),dd=smoothstep(-.12,.55,nl);
  vec3 v=b*(1.-.4*sombra)*dd;
  v+=vec3(1.,.93,.8)*pow(max(dot(reflect(-sol,n),vec3(0.,0.,1.)),0.),26.)*.38*k.b;
  v=mix(v,vec3(.97,.98,1.)*dd,nub*.82);
  v+=vec3(.95,.3,.08)*smoothstep(.16,0.,abs(nl-.02))*.09;
  float noche=1.-smoothstep(-.2,.18,nl);
  v+=(b*.05+vec3(.004,.008,.014)+vec3(1.,.74,.42)*pow(k.r,1.25)*1.5*luz*(1.-nub*.6))*noche;
  v+=vec3(.32,.6,.95)*pow(1.-n.z,3.2)*(.12+.95*smoothstep(-.3,.6,nl));
  if(dis>0.)v+=mix(vec3(.35,.7,1.),vec3(1.,.48,.35),.35)*smoothstep(.07,0.,q-co)*1.1;
  col=mix(fondo,v,smoothstep(1.,1.-1.6/R,r));}
 }else{
  float lado=dot(normalize(vec3(d,.35)),sol);
  col+=vec3(.25,.5,.9)*exp(-(r-1.)*16.)*(.06+.6*smoothstep(-.35,.7,lado))*(1.-dis);
 }}
 gl_FragColor=vec4(col*dim,1.);
}`;
const VS_M = `attribute vec3 s,f;attribute float k;
uniform vec2 res,c;uniform float R,F,lat,lon,m,giro,incl,av,t,punto;varying vec4 v;
void main(){
 float mk=clamp(m*1.6-k*.6,0.,1.);mk=mk*mk*(3.-2.*mk);
 float cl=cos(lat),sl=sin(lat),a=cos(lon),b=sin(lon);
 vec3 e=vec3(s.x*a-s.z*b,s.y,s.x*b+s.z*a);
 vec3 p=vec3(e.x,e.y*cl-e.z*sl,e.y*sl+e.z*cl)*R;
 float g=cos(giro),j=sin(giro),I=cos(incl),J=sin(incl);
 vec3 q=vec3(f.x*g+f.z*j,f.y,f.z*g-f.x*j);q=vec3(q.x,q.y*I-q.z*J,q.y*J+q.z*I)*F;
 vec3 o=mix(p,q,mk)+normalize(p)*sin(3.14159*mk)*R*(.06+.22*k);
 float w=1.-o.z/F*.2*mk;vec2 xy=(c+o.xy/w)/res*2.-1.;
 gl_Position=vec4(xy,0.,1.);gl_PointSize=punto*(1.2+1.2*k);
 float z=clamp(o.z/mix(R,F,mk)*.5+.5,0.,1.);
 float barre=exp(-pow((s.y*(1.-mk)+f.y*mk-(mod(t*.45,3.2)-1.6))*7.,2.));
 vec3 azul=vec3(.36,.66,1.),coral=vec3(1.,.48,.35),cr=vec3(.95,.94,.9);
 vec3 col=mix(azul,cr,smoothstep(.35,1.,z));col=mix(col,coral,clamp(smoothstep(.72,1.,k)*.9+barre,0.,1.));
 v=vec4(col,av*(.07+.62*z*z+barre*.35));
}`;
const FS_M = "precision mediump float;varying vec4 v;void main(){gl_FragColor=vec4(v.rgb*v.a,v.a);}";

export function crearEscena(lienzo) {
  const gl = lienzo.getContext("webgl", { antialias: true, alpha: false });
  if (!gl) return null;
  const programa = (vs, fs, at) => {
    const p = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  };
  const T = programa(VS_T, FS_T, ["a"]), M = programa(VS_M, FS_M, ["s", "f", "k"]);
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const bT = buf(new Float32Array([-1,-1,3,-1,-1,3])), bS = buf(normaliza(geodesica(3).seg, N));
  const K = new Float32Array(N * 2); for (let i = 0; i < N; i++) K[i*2] = K[i*2+1] = (Math.sin(i * 91.7) * 43758.5453 % 1 + 1) % 1;
  const bK = buf(K), figuras = new Map(), figura = n => { if (!figuras.has(n)) figuras.set(n, buf(normaliza(crudo(n), N))); return figuras.get(n); };
  ["dia", "capas"].forEach((n, i) => {
    const im = new Image();
    im.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    im.src = new URL(`../../recursos/tierra-${n}.jpg`, import.meta.url).href;
  });
  const atrib = (i, b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); };
  return {
    prepara: figura,
    pinta(e, w, h, dpr, t) {
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
      gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(T.p);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); atrib(0, bT, 2);
      const a = e.sol * RAD, y = .32, q = Math.sqrt(1 - y*y), u = T.u;
      gl.uniform2f(u.c, e.x*dpr, H - e.y*dpr); gl.uniform1f(u.R, e.r*dpr); gl.uniform1f(u.lat, e.lat*RAD); gl.uniform1f(u.lon, e.lon*RAD);
      gl.uniform1f(u.t, t); gl.uniform1f(u.dim, e.dim); gl.uniform1f(u.luz, e.luz); gl.uniform1f(u.dis, e.dis);
      gl.uniform3f(u.sol, Math.sin(a)*q, y, Math.cos(a)*q); gl.uniform1i(u.dia, 0); gl.uniform1i(u.capas, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (e.malla > .01) {
        gl.useProgram(M.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        atrib(0, bS, 3); atrib(1, figura(e.figura), 3); atrib(2, bK, 1);
        const v = M.u;
        gl.uniform2f(v.res, W, H); gl.uniform2f(v.c, e.x*dpr, H - e.y*dpr); gl.uniform1f(v.R, e.r*dpr); gl.uniform1f(v.F, e.f*dpr);
        gl.uniform1f(v.lat, e.lat*RAD); gl.uniform1f(v.lon, e.lon*RAD); gl.uniform1f(v.m, e.morf); gl.uniform1f(v.giro, e.giro); gl.uniform1f(v.incl, e.incl);
        gl.uniform1f(v.av, e.malla); gl.uniform1f(v.t, t); gl.uniform1f(v.punto, dpr);
        gl.drawArrays(gl.LINES, 0, N * 2); gl.drawArrays(gl.POINTS, 0, N * 2);
      }
    }
  };
}
/** Pasa una latitud y longitud a la pantalla. */
export function proyecta(e, la, lo) {
  const a = la*RAD, d = (lo - e.lon)*RAD, l = e.lat*RAD, x = Math.cos(a)*Math.sin(d), y = Math.sin(a), z = Math.cos(a)*Math.cos(d);
  return { x: e.x + x*e.r, y: e.y - (y*Math.cos(l) - z*Math.sin(l))*e.r, z: y*Math.sin(l) + z*Math.cos(l) };
}
