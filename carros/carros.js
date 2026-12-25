'use strict';
/* Carrocerías inventadas del juego del puente (sin marcas), aquí para Three.js */
const Motor={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cruz:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],punto:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}};
const Puente = (()=>{

const MAT = {color:0, concreto:1, asfalto:2, metal:3, pintura:4, pelo:5, vidrio:6, goma:7, cromo:8, cable:9, madera:10, carro:11, luz:12, petroleo:13, tela:14, plastico:15, oxido:16, ojo:17, hule:18};
const AGUA = -20;          // nivel del agua (el tablero está en y = 0)
const TRAMO = 46;          // separación entre pilas de los tramos de acceso
const TORRE_SEP = 235;     // separación entre torres principales

class Constructor {
  constructor(){ this.pos=[]; this.nor=[]; this.col=[]; this.uv=[]; this.idx=[]; }
  get nv(){ return this.pos.length/3; }
  vert(p,n,c,uv=[0,0]){ this.pos.push(p[0],p[1],p[2]); this.nor.push(n[0],n[1],n[2]); this.col.push(c[0],c[1],c[2],c[3]); this.uv.push(uv[0],uv[1]); return this.nv-1; }
  // cuadrilátero plano (a,b,c,d en sentido antihorario visto desde fuera)
  quad(a,b,c,d,col,uv){ const n=Motor.norm(Motor.cruz(Motor.sub(b,a),Motor.sub(d,a)));
    const i=this.vert(a,n,col,uv&&uv[0]); this.vert(b,n,col,uv&&uv[1]); this.vert(c,n,col,uv&&uv[2]); this.vert(d,n,col,uv&&uv[3]);
    this.idx.push(i,i+1,i+2,i,i+2,i+3); }
  // caja de 8 esquinas: p[0..3] abajo (x-,z-),(x+,z-),(x+,z+),(x-,z+) y p[4..7] arriba en el mismo orden
  caja8(p,col,colArriba){ const [a,b,c,d,e,f,g,h]=p; const ca=colArriba||col;
    this.quad(e,h,g,f,ca);            // arriba
    this.quad(a,b,c,d,col);           // abajo
    this.quad(d,c,g,h,col);           // z+
    this.quad(b,a,e,f,col);           // z-
    this.quad(c,b,f,g,col);           // x+
    this.quad(a,d,h,e,col); }         // x-
  caja(x0,x1,y0,y1,z0,z1,col,colArriba){ this.caja8([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],col,colArriba); }
  // viga de sección rectangular entre dos puntos (w = ancho, t = grueso), con "arriba" de referencia
  viga(p0,p1,w,t,col,ref=[0,0,1],w1,t1){ w1=w1??w; t1=t1??t;
    const d=Motor.norm(Motor.sub(p1,p0)); let u=Motor.norm(Motor.cruz(d,ref)); if(!isFinite(u[0])||Math.hypot(...Motor.cruz(d,ref))<1e-3) u=Motor.norm(Motor.cruz(d,[1,0,0]));
    const v=Motor.cruz(u,d);
    const esq=(p,a,b)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[p[0]+u[0]*i*a/2+v[0]*j*b/2, p[1]+u[1]*i*a/2+v[1]*j*b/2, p[2]+u[2]*i*a/2+v[2]*j*b/2]);
    const A=esq(p0,w,t), B=esq(p1,w1,t1);
    // la cara tiene que mirar hacia afuera; si el orden de las esquinas da al revés, se invierte (si no, el sol la alumbra por el lado equivocado)
    const n=Motor.cruz(Motor.sub(A[1],A[0]),Motor.sub(B[0],A[0])), m=Motor.sub([(A[0][0]+A[1][0])/2,(A[0][1]+A[1][1])/2,(A[0][2]+A[1][2])/2],p0), bien=n[0]*m[0]+n[1]*m[1]+n[2]*m[2]>0;
    const cara=(a,b,c,e)=>bien?this.quad(a,b,c,e,col):this.quad(e,c,b,a,col);
    for(let k=0;k<4;k++){ const k2=(k+1)%4; cara(A[k],A[k2],B[k2],B[k]); }
    cara(A[3],A[2],A[1],A[0]); cara(B[0],B[1],B[2],B[3]); }
  // cilindro entre dos puntos (cables, postes)
  cilindro(p0,p1,r,col,lados=8,r1){ r1=r1??r;
    const d=Motor.norm(Motor.sub(p1,p0)); let u=Motor.cruz(d,[0,1,0]); if(Math.hypot(...u)<.1) u=Motor.cruz(d,[1,0,0]); u=Motor.norm(u); const v=Motor.cruz(u,d);
    const base=this.nv;
    for(let i=0;i<=lados;i++){ const a=i/lados*Math.PI*2, c=Math.cos(a), s=Math.sin(a); const n=[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s];
      this.vert([p0[0]+n[0]*r,p0[1]+n[1]*r,p0[2]+n[2]*r],n,col); this.vert([p1[0]+n[0]*r1,p1[1]+n[1]*r1,p1[2]+n[2]*r1],n,col); }
    for(let i=0;i<lados;i++){ const a=base+i*2; this.idx.push(a,a+2,a+1, a+1,a+2,a+3); } }
  malla(){ return Motor.crearMalla(this); }
}
const C = (r,g,b,m)=>[Math.round(r*255),Math.round(g*255),Math.round(b*255),m];
const CONC = C(.6,.585,.55,MAT.concreto), ASF = C(.1,.1,.1,MAT.asfalto), MET=C(.6,.6,.6,MAT.metal), CAB=C(.35,.35,.35,MAT.cable);

/* ---- tablero: un tramo de TRAMO metros (se repite con instancias) ---- */

return {MAT,C,Constructor}; })();

/* =====================================================================
   Carros del puente, hechos por código (sin modelos de internet ni marcas reales).
   La carrocería es una superficie curva continua: una "planta" de esquinas redondeadas que sube por la puerta,
   dobla en el hombro y sigue por el capó y la maleta. Encima va la cabina, con sus vidrios, marcos y parales.
   Los golpes hunden de verdad la lata, los parales y los vidrios en el punto donde cae Capy, y los parachoques, el capó, la maleta
   y los espejos se pueden soltar: debajo aparecen el motor, la viga de acero o lo que llevaba guardado.
   Medidas en metros. El carro mira hacia x+, y su lado derecho es z+.
   ===================================================================== */
const Carros = (()=>{
const {norm,cruz,sub,punto} = Motor, {MAT,C} = Puente;

/* ---------- utilidades ---------- */
const mez=(a,b,t)=>a+(b-a)*t, lim=(v,a=0,b=1)=>v<a?a:(v>b?b:v), suave=(a,b,x)=>{ const t=lim((x-a)/(b-a)); return t*t*(3-2*t); };
const rango=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
// curva suave que pasa por los puntos [x, valor] sin rebotes (media armónica de las pendientes)
function curva(pts){
  const n=pts.length, X=pts.map(p=>p[0]), Y=pts.map(p=>p[1]), d=[], m=[];
  for(let i=0;i<n-1;i++) d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));
  for(let i=0;i<n;i++) m.push(i===0?d[0]:(i===n-1?d[n-2]:(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]))));
  return x=>{ if(x<=X[0]) return Y[0]+m[0]*(x-X[0]); if(x>=X[n-1]) return Y[n-1]+m[n-1]*(x-X[n-1]);
    let i=0; while(x>X[i+1]) i++; const h=X[i+1]-X[i], t=(x-X[i])/h, t2=t*t, t3=t2*t;
    return Y[i]*(2*t3-3*t2+1)+m[i]*h*(t3-2*t2+t)+Y[i+1]*(3*t2-2*t3)+m[i+1]*h*(t3-t2); };
}

/* ---------- colores ---------- */
// PINT y PINT2 se cambian por el color de cada carro al crear la malla
const PINT={pint:1}, PINT2={pint:2}, PINT3={pint:3};
const NEGRO=C(.03,.03,.032,MAT.goma), PLASTICO=C(.055,.055,.06,MAT.pintura), VIDRIO=C(.035,.045,.05,MAT.vidrio), CROMO=C(.82,.83,.85,MAT.cromo),
  JUNTA=C(.012,.012,.013,MAT.goma), FARO=C(1,.93,.78,MAT.luz), DRL=C(1,.97,.9,MAT.luz), STOP=C(.85,.03,.02,MAT.luz), STOPO=C(.32,.015,.015,MAT.vidrio),
  CRUCE=C(.85,.36,.04,MAT.vidrio), CRISTAL=C(.3,.31,.32,MAT.vidrio), PLACA=C(.9,.9,.86,MAT.pintura), LED=C(1,.55,.08,MAT.luz), METAL=C(.55,.56,.58,MAT.metal);

/* ---------- piezas que se sueltan: parachoques de adelante y de atrás, capó, maleta y espejos (derecho e izquierdo) ----------
   ff y fa son los focos, que se apagan si se rompen. Lo que va en bajo_X solo se dibuja cuando X ya no está puesta */
const PIEZAS=['','pf','pa','capo','maleta','eD','eI','ff','fa','bajo_pf','bajo_pa','bajo_capo','bajo_maleta'], PZ=Object.fromEntries(PIEZAS.map((n,i)=>[n,i]));

/* ---------- taller: guarda vértices, y sabe cuáles van pintados y de qué pieza son ---------- */
class Taller extends Puente.Constructor {
  constructor(){ super(); this.pint=[]; this.pz=[]; this.pieza=0; }
  vert(p,n,c,uv){ this.pint.push(c.pint||0); this.pz.push(c.pieza||this.pieza); return super.vert(p,n,c.pint?[255,255,255,MAT.carro]:c,uv); }
  en(nombre,hacer){ const antes=this.pieza; this.pieza=PZ[nombre]; hacer(); this.pieza=antes; }
  // cuadro con su cara hacia donde diga ref
  cara(a,b,c,d,col,ref){ let n=norm(cruz(sub(b,a),sub(d,a))); if(!isFinite(n[0])||Math.hypot(...n)<.5) n=norm(cruz(sub(c,b),sub(d,b))); if(punto(n,ref)<0) n=n.map(v=>-v); const i=this.vert(a,n,col); this.vert(b,n,col); this.vert(c,n,col); this.vert(d,n,col); this.idx.push(i,i+1,i+2,i,i+2,i+3); }
  tri(a,b,c){ this.idx.push(a,b,c); }
  // cilindro con tapas
  tubo(p0,p1,r,col,lados=10,r1=r){ this.cilindro(p0,p1,r,col,lados,r1); const d=norm(sub(p1,p0));
    for(const [p,rr,s] of [[p0,r,-1],[p1,r1,1]]){ if(rr<.002) continue; const n=d.map(v=>v*s); let u=cruz(d,[0,1,0]); if(Math.hypot(...u)<.1) u=cruz(d,[1,0,0]); u=norm(u); const v=cruz(u,d);
      const c=this.vert(p,n,col), b=this.nv; for(let i=0;i<=lados;i++){ const a=i/lados*Math.PI*2; this.vert([0,1,2].map(k=>p[k]+(u[k]*Math.cos(a)+v[k]*Math.sin(a))*rr),n,col); }
      for(let i=0;i<lados;i++) this.tri(c,b+i,b+i+1); } }
  // bola estirada; con e<1 se vuelve una caja de bordes redondos (espejos)
  huevo(c,r,col,nu=12,nv=8,e=1){ const b=this.nv, pw=v=>Math.sign(v)*Math.pow(Math.abs(v),e), pn=v=>Math.sign(v)*Math.pow(Math.abs(v),2-e);
    for(let i=0;i<=nv;i++) for(let j=0;j<=nu;j++){ const f=i/nv*Math.PI, a=j/nu*Math.PI*2, sf=Math.sin(f), cf=Math.cos(f), ca=Math.cos(a), sa=Math.sin(a);
      this.vert([c[0]+pw(sf)*pw(ca)*r[0],c[1]+pw(cf)*r[1],c[2]+pw(sf)*pw(sa)*r[2]],norm([pn(sf)*pn(ca)/r[0],pn(cf)/r[1],pn(sf)*pn(sa)/r[2]]),col); }
    for(let i=0;i<nv;i++) for(let j=0;j<nu;j++){ const a=b+i*(nu+1)+j; this.idx.push(a,a+1,a+nu+2,a,a+nu+2,a+nu+1); } }
}

/* ---------- planta redondeada ----------
   q va de 0 (centro de la trompa) a 1 (centro de atrás) por el lado z+. En los tramos de punta manda z; en el costado manda x */
const QF=.22, QR=.78, ZC=.8;
function planta(P){
  const xf=Math.pow(1-Math.pow(ZC,P.bf),1/P.af), xr=Math.pow(1-Math.pow(ZC,P.br),1/P.ar);
  const f=q=>{ let xn,zn;
    if(q<=QF){ zn=ZC*q/QF; xn=Math.pow(1-Math.pow(zn,P.bf),1/P.af); }
    else if(q<.5){ xn=xf*(.5-q)/(.5-QF); zn=Math.pow(1-Math.pow(xn,P.af),1/P.bf); }
    else if(q<QR){ xn=-xr*(q-.5)/(QR-.5); zn=Math.pow(1-Math.pow(-xn,P.ar),1/P.br); }
    else { zn=ZC*(1-q)/(1-QR); xn=-Math.pow(1-Math.pow(zn,P.br),1/P.ar); }
    const L=xn>0?P.Lf:P.Lr, a=xn>0?P.af:P.ar, b=xn>0?P.bf:P.br;
    const nx=Math.sign(xn)*a*Math.pow(Math.abs(xn),a-1)/L, nz=b*Math.pow(Math.max(zn,1e-6),b-1)/P.W, l=Math.hypot(nx,nz)||1;
    return {x:P.cx+L*xn, z:P.W*zn, nx:nx/l, nz:nz/l}; };
  f.deX=x=>{ const xn=(x-P.cx)/(x>P.cx?P.Lf:P.Lr); return xn>0?.5-(.5-QF)*Math.min(1,xn/xf):.5+(QR-.5)*Math.min(1,-xn/xr); };   // q del costado para una x
  f.deN=xn=>xn>0?.5-(.5-QF)*xn/xf:.5+(QR-.5)*-xn/xr;                                                                                // q para una x normalizada (-1..1)
  f.deZ=zn=>QF*zn/ZC;                                                                                                              // q de la trompa para una z normalizada
  f.deZr=zn=>1-(1-QR)*zn/ZC;                                                                                                       // q de atrás
  return f;
}

/* ---------- superficie: pared (v 0..1), vuelta del hombro (v 1..2) y tapa hasta el centro (v 2..3) ---------- */
function superficie(def){
  const columna=q0=>{ let q=q0, esp=1; if(q<0){ q=-q; esp=-1; } else if(q>1){ q=2-q; esp=-1; }
    const c=def.col(q); c.q=q; c.esp=esp;
    for(let k=0;k<3;k++){ const A=def.pared(c,1), A0=def.pared(c,.965), t=norm(sub(A,A0)), hz=Math.hypot(t[0],t[2]), av=def.rr+hz/Math.max(.25,t[1])*def.ry;
      const E=[A[0]-c.nx*av,0,Math.max(0,A[2]-c.nz*av)]; E[1]=def.tapa(E[0],E[2]); c.tA=t; c.E=E; c.yT=E[1]-def.ry; }
    const e=.02, G=[c.E[0]-c.nx*e,0,Math.max(0,c.E[2]-c.nz*e)]; G[1]=def.tapa(G[0],G[2]); c.tE=norm(sub(G,c.E));
    c.A=def.pared(c,1); c.sx=def.espina(c.E[0]); c.L=Math.hypot(...sub(c.E,c.A))*1.15; return c; };
  const enCol=(c,v)=>{ let p;
    if(v<=1) p=def.pared(c,v);
    else if(v<=2){ const t=v-1, t2=t*t, t3=t2*t, a=2*t3-3*t2+1, b=(t3-2*t2+t)*c.L, d=3*t2-2*t3, g=(t3-t2)*c.L; p=[0,1,2].map(k=>c.A[k]*a+c.tA[k]*b+c.E[k]*d+c.tE[k]*g); }
    else { const t=v-2, x=mez(c.E[0],c.sx,t), z=c.E[2]*(1-t); p=[x,def.tapa(x,z),z]; }
    return c.esp<0?[p[0],p[1],-p[2]]:p; };
  const EQ=.0035, EV=.02, memo=new Map();
  const tres=q=>{ const k=Math.round(q*1e6); let r=memo.get(k); if(!r){ r=[columna(q-EQ),columna(q),columna(q+EQ)]; memo.set(k,r); } return r; };
  // punto con su normal hacia afuera
  const S=(q,v)=>{ const [a,c,b]=tres(q), p=enCol(c,v); const v0=Math.max(0,v-EV), v1=Math.min(3,v+EV);
    let n=cruz(sub(enCol(c,v1),enCol(c,v0)),sub(enCol(b,v),enCol(a,v))); const l=Math.hypot(...n); const w=lim(v-1), ref=[c.nx*(1-w),w+.05,c.nz*c.esp*(1-w)];
    if(l<1e-9) return {p,n:[0,1,0],c}; n=n.map(k=>k/l); if(punto(n,ref)<0) n=n.map(k=>-k); return {p,n,c}; };
  S.columna=q=>tres(q)[1]; S.def=def; return S;
}
// altura -> v de la pared, en una columna
const vDeY=(S,q,y)=>{ const c=S.columna(q); return (y-c.yB)/(c.yT-c.yB); };

/* ---------- piezas sobre una superficie (se dibujan en los dos lados) ---------- */
const LADOS=[1,-1];
const enLado=(r,s)=>s>0?r:{p:[r.p[0],r.p[1],-r.p[2]],n:[r.n[0],r.n[1],-r.n[2]]};
// rejilla: columnas qs, filas vs(i) (pueden cambiar por columna); mat(i,j) da el color de cada cuadro o null para dejar el hueco
function rejilla(k,S,qs,filas,mat,des=0){
  const nf=(typeof filas==='function'?filas(0):filas).length, pts=qs.map((q,i)=>{ const vs=typeof filas==='function'?filas(i):filas; return vs.map(v=>S(q,v)); });
  for(const s of LADOS){ const ver=new Map();
    const V=(i,j,col)=>{ const id=i*nf+j, ll=(col.id||(col.id=++rejilla.n))*1e5+id; let v=ver.get(ll); if(v===undefined){ const r=enLado(pts[i][j],s), d=col.hund?des-col.hund:des; v=k.vert([0,1,2].map(a=>r.p[a]+r.n[a]*d),r.n,col.c||col); ver.set(ll,v); } return v; };
    for(let i=0;i<qs.length-1;i++) for(let j=0;j<nf-1;j++){ const col=mat(i,j); if(!col) continue; const a=V(i,j,col), b=V(i+1,j,col), c=V(i+1,j+1,col), d=V(i,j+1,col); if(s>0) k.idx.push(a,b,c,a,c,d); else k.idx.push(a,c,b,a,d,c); } }
}
rejilla.n=0;
// parche pegado a la superficie, con bordes que pueden cambiar a lo largo (faros, parrilla, molduras)
function parche(k,S,q0,q1,nq,v0,v1,nv,col,des=.004,lados=LADOS){
  const f=(g,t)=>typeof g==='function'?g(t):g;
  for(const s of lados){ const b=k.nv;
    for(let i=0;i<=nq;i++){ const t=i/nq, a=f(v0,t), z=f(v1,t); for(let j=0;j<=nv;j++){ const r=enLado(S(mez(q0,q1,t),mez(a,z,j/nv)),s); k.vert([0,1,2].map(e=>r.p[e]+r.n[e]*des),r.n,col); } }
    for(let i=0;i<nq;i++) for(let j=0;j<nv;j++){ const a=b+i*(nv+1)+j; k.idx.push(a,a+nv+1,a+nv+2,a,a+nv+2,a+1); } }
}
// cinta delgada que sigue la superficie (uniones de puertas, molduras): puntos [q,v]
function cinta(k,S,pts,ancho,col,des=.0025,paso=.05,lados=LADOS){
  const lista=[]; for(let i=0;i<pts.length-1;i++){ const A=S(...pts[i]).p, B=S(...pts[i+1]).p, n=Math.max(1,Math.ceil(Math.hypot(...sub(B,A))/paso)); for(let j=0;j<n;j++) lista.push([mez(pts[i][0],pts[i+1][0],j/n),mez(pts[i][1],pts[i+1][1],j/n)]); } lista.push(pts[pts.length-1]);
  const R=lista.map(p=>S(...p));
  for(const s of lados){ const b=k.nv; R.forEach((r0,i)=>{ const r=enLado(r0,s), a=enLado(R[Math.max(0,i-1)],s).p, c=enLado(R[Math.min(R.length-1,i+1)],s).p, l=norm(cruz(r.n,sub(c,a)));
      for(const g of [-1,1]) k.vert([0,1,2].map(e=>r.p[e]+r.n[e]*des+l[e]*ancho*.5*g),r.n,col); });
    for(let i=0;i<R.length-1;i++){ const a=b+i*2; k.idx.push(a,a+1,a+3,a,a+3,a+2); } }
}
// disco pegado a la superficie (focos)
function disco(k,S,q,v,r,col,des=.006,lados=LADOS,n=14,ry=r){ const r0=S(q,v);
  for(const s of lados){ const R=enLado(r0,s), u=norm(cruz([0,1,0],R.n)), w=cruz(R.n,u), c=k.vert([0,1,2].map(e=>R.p[e]+R.n[e]*des),R.n,col), b=k.nv;
    for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2; k.vert([0,1,2].map(e=>R.p[e]+R.n[e]*des+u[e]*Math.cos(a)*r+w[e]*Math.sin(a)*ry),R.n,col); }
    for(let i=0;i<n;i++) k.tri(c,b+i,b+i+1); } }

/* ---------- carrocería con los huecos redondos de las ruedas ---------- */
function carroceria(k,S,T,mat){
  const {ejes,R,yEje}=T, pl=T.cuerpo.planta, F=T.filas, VF=T.filaFija;
  // columnas: trompa, costado (con las ruedas) y parte de atrás
  const cols=[]; const pon=(q,arco=null)=>cols.push({q,arco});
  rango(0,QF,9).forEach(q=>pon(q));
  const Z=T.corte, xIni=pl(QF).x, xFin=pl(QR).x, [xa,xb]=ejes, cortes=[Z.pf&&Z.pf[0],Z.pa&&Z.pa[0],Z.capo,Z.maleta].filter(x=>x!==undefined).sort((a,b)=>b-a);
  const tramo=(x0,x1,paso)=>{ const xs=[x0,...cortes.filter(c=>c<x0-.02&&c>x1+.02),x1]; for(let s=1;s<xs.length;s++) rango(xs[s-1],xs[s],Math.max(1,Math.round((xs[s-1]-xs[s])/paso))).forEach((x,i)=>{ if(i||(s===1&&cols[cols.length-1].arco)) pon(pl.deX(x)); }); };
  const arco=xc=>{ for(let i=0;i<=16;i++){ const f=i/16*Math.PI; pon(pl.deX(xc+R*Math.cos(f)),{y:yEje+R*Math.sin(f)}); } };
  tramo(xIni,xa+R,.07); arco(xa); tramo(xa-R,xb+R,.085); arco(xb); tramo(xb-R,xFin,.07); rango(QR,1,8).slice(1).forEach(q=>pon(q));
  const qs=cols.map(c=>c.q);
  const filas=i=>{ const a=cols[i].arco; if(!a) return F; const v0=lim(vDeY(S,qs[i],a.y),0,VF-.02); return F.map(v=>v>=VF?v:v0+(VF-v0)*v/VF); };
  rejilla(k,S,qs,filas,(i,j)=>{ if(!!cols[i].arco!==!!cols[i+1].arco) return null; return mat((qs[i]+qs[i+1])/2,(F[j]+F[j+1])/2,cols[i].arco); });
  // labio del guardafango y hueco oscuro por dentro
  for(const xc of ejes){ const pts=[]; const yb=S.columna(pl.deX(xc)).yB;
    pts.push([xc+R,yb,1,0]); for(let i=0;i<=20;i++){ const f=i/20*Math.PI; pts.push([xc+R*Math.cos(f),yEje+R*Math.sin(f),Math.cos(f),Math.sin(f)]); } pts.push([xc-R,yb,-1,0]);
    const labio=T.labio||{ancho:.024,sale:.012,col:PINT};
    for(const s of LADOS){ const b=k.nv, M=7; for(const [x,y,rx,ry] of pts){ const q=pl.deX(x), r=enLado(S(q,lim(vDeY(S,q,y),0,1)),s), n=r.n, h=labio.sale, w=labio.ancho;
        const P=(fuera,hacia)=>[r.p[0]+n[0]*fuera+rx*hacia, r.p[1]+n[1]*fuera+ry*hacia, r.p[2]+n[2]*fuera], N=(a,c)=>norm([n[0]*a+rx*c,n[1]*a+ry*c,n[2]*a]);
        k.vert(P(.001,w),N(.55,.83),labio.col); k.vert(P(h*.8,w*.62),N(.9,.42),labio.col); k.vert(P(h,w*.25),N(1,0),labio.col); k.vert(P(h*.7,0),N(.5,-.86),labio.col); k.vert(P(-.035,-.003),N(0,-1),labio.col);
        k.vert(P(-.035,-.003),N(0,-1),NEGRO); k.vert([r.p[0]+rx*-.003,r.p[1]+ry*-.003,s*(Math.abs(r.p[2])-.34)],[-rx,-ry,0],NEGRO); }
      for(let i=0;i<pts.length-1;i++) for(let j=0;j<M-1;j++){ if(j===4) continue; const a=b+i*M+j; k.idx.push(a,a+M,a+M+1,a,a+M+1,a+1); }
      const zi=s*(pl(pl.deX(xc)).z-.36); const c=k.vert([xc,yEje,zi],[0,0,s],NEGRO), b2=k.nv; pts.forEach(p=>k.vert([p[0],p[1],zi],[0,0,s],NEGRO)); for(let i=0;i<pts.length-1;i++) k.tri(c,b2+i,b2+i+1); } }
  // piso
  k.caja(xFin+.05,xIni-.05,yEje-.12,yEje+.08,-pl(.5).z+.36,pl(.5).z-.36,NEGRO);
  // estribo: borde de abajo hacia adentro
  const qb=rango(0,1,44), b=k.nv; for(const s of LADOS){ const b0=k.nv; for(const q of qb){ const r=enLado(S(q,0),s), c=S.columna(q); k.vert(r.p,[0,-1,0],NEGRO); k.vert([r.p[0]-c.nx*.16,r.p[1]+.015,r.p[2]-s*c.nz*.16],[0,-1,0],NEGRO); }
    for(let i=0;i<qb.length-1;i++){ const x=pl((qb[i]+qb[i+1])/2).x; if(ejes.some(e=>Math.abs(x-e)<R*.96)) continue; const a=b0+i*2; k.idx.push(a,a+2,a+3,a,a+3,a+1); } }
}

/* ---------- cabina: vidrios, marcos negros, parales y techo en una sola rejilla ---------- */
function cabina(k,S,V){
  // V: tramos a lo largo [q hasta, divisiones, 'v' vidrio | 'm' marco negro | 'p' paral pintado | 'n' paral negro]
  const qs=[0], tipo=[]; for(const [q,n,t] of V.tramos){ const q0=qs[qs.length-1]; for(let i=1;i<=n;i++){ qs.push(mez(q0,q,i/n)); tipo.push(t); } }
  const abajo=V.abajo||.035, arriba=V.arriba||.95, fr=.03;
  const vs=[0,abajo,abajo+fr,...rango(abajo+fr,arriba-fr,8).slice(1,-1),arriba-fr,arriba,1,1.25,1.5,1.75,2,...rango(2,3,V.techo||13).slice(1)];
  const VID={c:VIDRIO,hund:.006}, NEG={c:NEGRO.map((x,i)=>i<3?x+3:x)};
  rejilla(k,S,qs,vs,(i,j)=>{ const v=(vs[j]+vs[j+1])/2, t=tipo[i]; if(v>arriba||v<abajo) return PINT; if(t==='p') return PINT; if(t==='n'||t==='m') return NEG; return v<abajo+fr||v>arriba-fr?NEG:VID; });
}

/* ---------- ruedas (malla aparte, para que giren) ---------- */
// perfil del caucho por torno y rin con rayos; el eje es z y la cara de afuera mira a z+
function hacerRueda({R,ancho,rin,rayos=5,estilo='aleacion',girando=false}){
  const k=new Taller(), a=ancho/2, N=30, G=C(.045,.045,.047,MAT.goma), G2=C(.028,.028,.03,MAT.goma), AL=estilo==='acero'?C(.5,.51,.53,MAT.metal):C(.78,.79,.81,MAT.cromo), FON=C(.05,.05,.055,MAT.goma), DIS=C(.42,.42,.43,MAT.metal);
  const torno=(pts,cols)=>{ // pts: [radio, z]; se calculan normales por tramos
    for(let j=0;j<pts.length-1;j++){ const [r0,z0]=pts[j],[r1,z1]=pts[j+1]; const nr=z1-z0, nz=r0-r1, l=Math.hypot(nr,nz)||1, b=k.nv, c=cols[j]||cols[cols.length-1];
      const suav=(i)=>{ const f=(p,q)=>{ const x=q[1]-p[1], y=p[0]-q[0], h=Math.hypot(x,y)||1; return [x/h,y/h]; }; const A=i>0&&!pts[i].dura?f(pts[i-1],pts[i]):null, B=i<pts.length-1&&!pts[i].dura?f(pts[i],pts[i+1]):null, o=[nr/l,nz/l]; if(!A||!B) return o; const m=[A[0]+B[0],A[1]+B[1]], h=Math.hypot(...m)||1; return [m[0]/h,m[1]/h]; };
      const n0=suav(j), n1=suav(j+1);
      for(let i=0;i<=N;i++){ const t=i/N*Math.PI*2, cs=Math.cos(t), sn=Math.sin(t); k.vert([cs*r0,sn*r0,z0],[cs*n0[0],sn*n0[0],n0[1]],c); k.vert([cs*r1,sn*r1,z1],[cs*n1[0],sn*n1[0],n1[1]],c); }
      for(let i=0;i<N;i++){ const q=b+i*2; k.idx.push(q,q+2,q+1,q+1,q+2,q+3); } } };
  const duro=p=>{ p.dura=true; return p; };
  torno([[rin*.9,-a*.8],[rin+.015,-a],[R-.045,-a],[R-.012,-a*.86],[R,-a*.6],[R,a*.6],[R-.012,a*.86],[R-.045,a],[rin+.02,a*.99],[rin+.004,a*.9]],[G2,G,G,G2,G2,G2,G,G,G]);
  torno([[rin+.006,a*.86],[rin+.004,a*.97],[rin-.008,a*.97],[rin-.02,a*.82],[rin-.026,a*.1]],[AL,AL,AL,AL]);                  // borde del rin
  // disco de freno y fondo oscuro
  const plano=(r,z,c,r0=0)=>{ const b=k.nv; for(let i=0;i<=N;i++){ const t=i/N*Math.PI*2; k.vert([Math.cos(t)*r0,Math.sin(t)*r0,z],[0,0,1],c); k.vert([Math.cos(t)*r,Math.sin(t)*r,z],[0,0,1],c); } for(let i=0;i<N;i++){ const q=b+i*2; k.idx.push(q,q+1,q+3,q,q+3,q+2); } };
  plano(rin-.02,a*.05,FON);
  if(estilo==='acero'){ // rin de acero: plato con huecos y taza
    torno([[rin-.022,a*.62],[rin*.82,a*.5],[rin*.55,a*.62],[rin*.4,a*.8],[rin*.2,a*.86],[0,a*.86]],[AL]);
    if(!girando) for(let i=0;i<8;i++){ const t=(i+.5)/8*Math.PI*2, x=Math.cos(t)*rin*.7, y=Math.sin(t)*rin*.7; k.tubo([x,y,a*.5],[x,y,a*.585],rin*.1,FON,8); }
    for(let i=0;i<5;i++){ const t=i/5*Math.PI*2; k.tubo([Math.cos(t)*rin*.29,Math.sin(t)*rin*.29,a*.8],[Math.cos(t)*rin*.29,Math.sin(t)*rin*.29,a*.93],.012,CROMO,6); }
  } else {
    plano(rin*.68,a*.14,DIS,rin*.2);
    if(girando){ // girando rápido: los rayos se ven como un disco borroso
      const b1=C(.3,.3,.31,MAT.metal), b2=C(.42,.42,.43,MAT.metal), b3=C(.36,.36,.37,MAT.metal);
      torno([[rin-.02,a*.7],[rin*.75,a*.74],[rin*.5,a*.78],[rin*.24,a*.82]],[b1,b3,b2]);
    } else for(let i=0;i<rayos;i++) for(const d of estilo==='doble'?[-.17,.17]:[0]){ const t=i/rayos*Math.PI*2+Math.PI/2, w0=estilo==='doble'?.03:.055, w1=estilo==='doble'?.024:.042, e=[Math.cos(t),Math.sin(t)], e1=[Math.cos(t+d),Math.sin(t+d)];
      const p0=[e[0]*rin*.16-e[1]*d*.1,e[1]*rin*.16+e[0]*d*.1], p1=[e1[0]*(rin-.012),e1[1]*(rin-.012)], u=norm([p1[0]-p0[0],p1[1]-p0[1],0]), h=[-u[1],u[0]], z0=a*.84, z1=a*.78, g=.04, bi=.008;
      const Q=(p,w,z)=>[p[0]+h[0]*w,p[1]+h[1]*w,z]; const cara=(A,B,D,E,c)=>k.quad(A,B,D,E,c);
      cara(Q(p0,-w0+bi,z0),Q(p1,-w1+bi,z1),Q(p1,w1-bi,z1),Q(p0,w0-bi,z0),AL);
      for(const s of [-1,1]){ const A=Q(p0,s*(w0-bi),z0),B=Q(p1,s*(w1-bi),z1),D=Q(p1,s*w1,z1-bi),E=Q(p0,s*w0,z0-bi),F2=Q(p1,s*w1,z1-g),H=Q(p0,s*w0,z0-g); if(s>0){ cara(A,B,D,E,AL); cara(E,D,F2,H,AL); } else { cara(E,D,B,A,AL); cara(H,F2,D,E,AL); } } }
    torno([[rin*.24,a*.76],[rin*.23,a*.86],[rin*.17,a*.9],[0,a*.9]],[AL]);
    for(let i=0;i<5;i++){ const t=(i+.5)/5*Math.PI*2; k.tubo([Math.cos(t)*rin*.3,Math.sin(t)*rin*.3,a*.7],[Math.cos(t)*rin*.3,Math.sin(t)*rin*.3,a*.8],.009,METAL,6); }
  }
  return k;
}

/* ---------- los modelos: sedán, camioneta, pickup y buseta ---------- */
const TIPOS={};
// sedán de cuatro puertas
TIPOS.sedan=(()=>{
  const pl=planta({cx:0,Lf:2.27,Lr:2.24,W:.9,af:6,bf:2.7,ar:7,br:3}), ry=.045, rr=.05;
  const H=curva([[-2.25,1.0],[-2.05,1.026],[-1.75,1.034],[-1.4,1.02],[-.9,.99],[0,.975],[.7,.972],[.95,.966],[1.2,.944],[1.5,.908],[1.8,.86],[2.0,.815],[2.1,.785],[2.27,.72]]);
  const cr=curva([[-2.2,.035],[-1.3,.04],[-.8,.045],[.8,.05],[1.4,.075],[2.2,.07]]);
  const tapa=(x,z)=>{ const az=Math.abs(z), pl1=suave(1.02,1.25,x)*suave(2.05,1.75,x); return H(x)-cr(x)*(z/.9)**2+.010*pl1*Math.exp(-(((az-.43-(x-1.4)*-.1)/.06)**2)); };
  const lado=curva([[0,.075],[.07,.04],[.17,.018],[.36,.005],[.55,0],[.72,.003],[.79,.005],[.83,.010],[.88,.026],[1,.052]]);
  const trompa=curva([[0,.12],[.09,.06],[.2,.02],[.36,0],[.52,.004],[.6,.018],[.68,.042],[.8,.068],[.92,.098],[1,.13]]);
  const cola=curva([[0,.09],[.08,.042],[.2,.008],[.34,0],[.46,.006],[.52,.028],[.6,.04],[.78,.05],[.92,.056],[1,.066]]);
  const yB=curva([[-2.24,.29],[-1.8,.25],[-1,.225],[1,.215],[1.8,.205],[2.27,.2]]);
  const cuerpo={planta:pl,ry,rr,tapa,espina:x=>x-.35*suave(1,1.95,x)+.3*suave(-1.1,-2.1,x),
    col:q=>{ const p=pl(q); return {...p,wf:suave(.2,.85,p.nx),wr:suave(.2,.85,-p.nx),yB:yB(p.x),yT:.8}; },
    pared:(c,u)=>{ const d=lado(u)*(1-c.wf-c.wr)+trompa(u)*c.wf+cola(u)*c.wr; return [c.x-c.nx*d,mez(c.yB,c.yT,u),c.z-c.nz*d]; }};
  const b0=planta({cx:-.22,Lf:1.2,Lr:1.25,W:.775,af:10,bf:2.6,ar:9,br:2.8}), t0=planta({cx:-.3,Lf:.5,Lr:.55,W:.585,af:10,bf:2.6,ar:9,br:2.8});
  const Hc=curva([[-.9,1.385],[-.75,1.418],[-.5,1.444],[-.25,1.452],[0,1.442],[.12,1.424],[.25,1.392]]);
  const cab={planta:b0,ry:.03,rr:.05,tapa:(x,z)=>Hc(x)-.038*(z/.585)**2,espina:x=>x,
    col:q=>{ const b=b0(q), t=t0(q); return {b,t,x:b.x,z:b.z,nx:b.nx,nz:b.nz,wf:suave(.4,.9,Math.abs(b.nx)),yB:tapa(b.x,b.z)-.012,yT:1.36}; },
    pared:(c,u)=>{ const w=4*u*(1-u)*mez(.026,.02,c.wf); return [mez(c.b.x,c.t.x,u)+c.nx*w,mez(c.yB,c.yT,u)+w*c.wf,mez(c.b.z,c.t.z,u)+c.nz*w]; }};
  return {largo:2.3,alto:1.46,ancho:.9,ejes:[1.38,-1.36],R:.385,yEje:.335,rueda:{R:.335,ancho:.21,rin:.225,rayos:5,estilo:'doble'},cuerpo,cab,
    corte:{pf:[1.765,.63],pa:[-1.745,.6],capo:.93,maleta:-1.435}, motor:[.98,1.90,.44,.85],      // por dónde se separan: desde qué x y hasta qué altura
    filas:[0,.03,.08,.14,.22,.32,.43,.53,.60,.63,.69,.74,.79,.83,.87,.92,1,1.25,1.5,1.75,2,...rango(2,3,13).slice(1)], filaFija:.79,
    huella:x=>x<-1.05||x>.72, base:{techo:1.02,lata:.62},
    vidrios:b=>[[b.deZ(.74),9,'v'],[b.deN(.905),2,'m'],[b.deN(.835),2,'p'],[b.deN(.815),1,'m'],[b.deN(.10),9,'v'],[b.deN(.035),1,'n'],[b.deN(-.74),9,'v'],[b.deN(-.77),1,'m'],[b.deN(-.9),2,'p'],[b.deZr(.72),2,'p'],[b.deZr(.68),1,'m'],[1,8,'v']],
    detalles:detallesSedan, perfil:[[-2.3,.98],[-1.45,1.03],[-.85,1.42],[-.3,1.455],[.2,1.41],[.95,.97],[1.7,.88],[2.3,.74]]};
})();
// ---- piezas que se repiten en todos: frente, parte de atrás y uniones de las puertas ----
function frente(k,S,T,o){ const pl=T.cuerpo.planta, zq=z=>pl.deZ(z), qx=x=>pl.deX(x);
  // parrilla con marco cromado y emblema (inventado, sin marca)
  const [gz,g0,g1,barras]=o.parrilla; parche(k,S,0,zq(gz),9,g0,t=>g1-.03*t*t,4,NEGRO,.003); for(let i=1;i<=barras;i++){ const v=mez(g0,g1-.015,i/(barras+1)); parche(k,S,0,zq(gz*.95),9,v,v+(o.grueso||.012),1,CROMO,.008); }
  cinta(k,S,[[0,g0-.004],[zq(gz),g0-.004],[zq(gz),g1-.032]],.014,CROMO,.007); cinta(k,S,[[0,g1+.003],[zq(gz*.6),g1-.008],[zq(gz),g1-.03]],.014,CROMO,.007);
  disco(k,S,0,(g0+g1)/2,.05,CROMO,.014,[1],18); disco(k,S,0,(g0+g1)/2,.036,PLASTICO,.017,[1],18);
  // toma de aire de abajo
  const [az,a0,a1]=o.toma; k.en('pf',()=>{ parche(k,S,0,zq(az),9,a0,t=>a1-.05*t,4,NEGRO,.003); for(let v=a0+.06;v<a1-.03;v+=.06) parche(k,S,0,zq(az*.94),8,v,v+.014,1,PLASTICO,.007); });
  // faros: carcasa oscura, dos focos y tira de luz de día
  const f0=zq(o.faro.z), f1=qx(o.faro.x), A=o.faro.v0, Z=o.faro.v1, m=t=>mez(A(t),Z(t),.55); parche(k,S,f0,f1,9,A,Z,4,C(.09,.095,.1,MAT.vidrio),.004);
  const fo=o.faro.focos||[.24,.5], tm=(fo[0]+fo[fo.length-1])/2; T.luces=T.luces||{}; T.luces.f=S(mez(f0,f1,tm),m(tm)).p;      // de dónde sale la luz (para el resplandor)
  for(const t of fo){ const r=o.faro.r||.036; disco(k,S,mez(f0,f1,t),m(t),r*1.25,CROMO,.007); k.en('ff',()=>disco(k,S,mez(f0,f1,t),m(t),r,FARO,.0095)); }
  k.en('ff',()=>parche(k,S,mez(f0,f1,.05),mez(f0,f1,.93),9,t=>A(t)+.012,t=>A(t)+.036,1,DRL,.007)); parche(k,S,mez(f0,f1,.78),mez(f0,f1,.96),3,t=>mez(A(.85),Z(.85),.42),t=>mez(A(.85),Z(.85),.88),2,CRUCE,.0065);
  // antiniebla
  if(o.niebla) k.en('pf',()=>{ const [z0,z1,v0,v1]=o.niebla; parche(k,S,zq(z0),zq(z1),4,v0,v1,2,NEGRO,.003); disco(k,S,zq((z0+z1)/2),(v0+v1)/2,.03,FARO,.007); });
  // placa
  const [px,py]=o.placa; k.en('pf',()=>{ k.caja(px,px+.017,py-.06,py+.06,-.2,.2,PLASTICO); k.caja(px+.017,px+.021,py-.05,py+.05,-.19,.19,PLACA); }); }
function trasera(k,S,T,o){ const pl=T.cuerpo.planta, qx=x=>pl.deX(x), zr=z=>pl.deZr(z), r0=qx(o.x), r1=zr(o.z), [v0,v1]=o.v;
  // stops: rojos, con la luz de posición encendida
  T.luces=T.luces||{}; T.luces.a=S(mez(r0,r1,.5),(v0+v1)/2).p;
  parche(k,S,r0,r1,10,t=>v0+o.curva*Math.sin(t*3),t=>v1-.05*t,5,STOPO,.004); const h=v1-v0; k.en('fa',()=>{ for(const [a,z,g] of o.tiras||[[.12,.95,.31],[.35,.95,.76]]) parche(k,S,mez(r0,r1,a),mez(r0,r1,z),9,v0+h*g,v0+h*g+.032*(o.g||1),1,STOP,.0075); });
  if(o.retro) parche(k,S,mez(r0,r1,.55),mez(r0,r1,.95),4,v0+h*.1,v0+h*.24,1,C(.75,.74,.7,MAT.vidrio),.0065);
  const [p0,p1]=o.placa; parche(k,S,zr(.3),1,5,p0-.01,p1+.01,2,NEGRO,.003); parche(k,S,zr(.24),1,5,p0,p1,1,PLACA,.008); }
const uniones=(k,S,l,a=.008)=>l.forEach(p=>cinta(k,S,p,a,JUNTA));
const tiradores=(k,S,T,xs,v,cromo)=>{ const q=x=>T.cuerpo.planta.deX(x); for(const x of xs){ parche(k,S,q(x+.17),q(x),4,v-.022,v+.016,2,NEGRO,.002); cinta(k,S,[[q(x+.18),v+.012],[q(x-.01),v+.012]],.028,cromo?CROMO:PINT,.024); } };

function detallesSedan(k,S,B,T){ const pl=T.cuerpo.planta, qx=x=>pl.deX(x), zq=z=>pl.deZ(z), zr=z=>pl.deZr(z), J=(...l)=>uniones(k,S,l);
  frente(k,S,T,{parrilla:[.5,.655,.86,4],toma:[.62,.13,.36],faro:{z:.56,x:1.86,v0:t=>.655+.035*t,v1:t=>.83+.1*Math.sqrt(t)},niebla:[.7,.92,.2,.33],placa:[2.255,.46]});
  trasera(k,S,T,{x:-1.9,z:.42,v:[.66,.9],curva:.03,placa:[.67,.79],retro:true}); parche(k,S,zr(.36),1,5,.83,.85,1,CROMO,.01);
  k.en('pa',()=>{ parche(k,S,zr(.75),1,8,.02,.16,2,PLASTICO,.005); parche(k,S,qx(-2.02),zr(.86),3,.33,.37,1,STOPO,.005); }); for(const s of [1,-1]) k.tubo([-2.1,.27,s*.52],[-2.235,.27,s*.52],.038,CROMO,12,.04);
  // uniones: puertas, capó, maleta y parachoques
  J([[qx(.9),1.0],[qx(.9),.8],[qx(.885),.45],[qx(.87),.12]],[[qx(-.14),1],[qx(-.14),.12]],[[qx(-1.1),1],[qx(-1.08),.8],[qx(-.99),.62],[qx(-.93),.4],[qx(-.92),.12]],
    [[qx(.87),.12],[qx(-.92),.12]],[[qx(-2.02),2.0],[qx(-2.04),1.6]],[[zr(.8),1.02],[zr(.8),.6]]);
  k.en('capo',()=>J([[qx(.93),2.02],[qx(1.3),2.02],[qx(1.75),2.02],[zq(.86),2.04],[zq(.6),2.05],[zq(.3),2.05],[0,2.05]])); k.en('maleta',()=>J([[qx(-1.44),2.03],[qx(-1.9),2.03],[qx(-2.02),2.0]]));
  k.en('pf',()=>J([[qx(1.77),.02],[qx(1.8),.3],[qx(1.83),.62]],[[zq(.52),.63],[zq(.8),.63],[qx(1.83),.62]])); k.en('pa',()=>J([[zr(.8),.6],[1,.6]],[[qx(-1.78),.04],[qx(-1.85),.4],[qx(-1.9),.6],[zr(.8),.6]]));
  parche(k,S,qx(.99),qx(-.97),16,.0,.085,1,PLASTICO,.006); tiradores(k,S,T,[.02,-.88],.82);
  cinta(k,B,[[T.cab.planta.deN(.83),.03],[T.cab.planta.deN(.1),.03],[T.cab.planta.deN(-.78),.03]],.016,CROMO,.006);   // moldura cromada bajo las ventanas
  espejos(k,B,T,.67); limpiabrisas(k,B,T); k.huevo([-.72,1.43,0],[.09,.045,.018],PINT,10,6);
}

// camioneta familiar alta
TIPOS.camioneta=(()=>{
  const pl=planta({cx:0,Lf:2.32,Lr:2.26,W:.945,af:6.5,bf:2.9,ar:9,br:3.6});
  const H=curva([[-2.26,1.1],[-1.9,1.115],[-1,1.11],[.4,1.1],[.95,1.1],[1.3,1.085],[1.7,1.055],[2.0,1.015],[2.15,.98],[2.32,.92]]), cr=curva([[-2.2,.03],[.8,.045],[1.4,.065],[2.3,.06]]);
  const tapa=(x,z)=>{ const az=Math.abs(z), g=suave(1.02,1.2,x)*suave(2.1,1.85,x); return H(x)-cr(x)*(z/.945)**2+.016*g*(suave(.36,.42,az)-suave(.62,.72,az)); };
  const lado=curva([[0,.07],[.07,.045],[.16,.02],[.34,.004],[.52,0],[.7,.004],[.78,.007],[.82,.013],[.88,.028],[1,.055]]);
  const trompa=curva([[0,.12],[.08,.07],[.2,.025],[.36,0],[.5,.004],[.56,.02],[.64,.034],[.82,.046],[.93,.066],[1,.095]]);
  const cola=curva([[0,.09],[.08,.045],[.2,.01],[.33,0],[.42,.006],[.47,.03],[.6,.038],[.85,.046],[1,.058]]);
  const yB=curva([[-2.26,.38],[-1.7,.34],[-1,.315],[1,.31],[1.8,.32],[2.32,.33]]);
  const cuerpo={planta:pl,ry:.05,rr:.05,tapa,espina:x=>x-.35*suave(1,1.95,x)+.3*suave(-1.1,-2.1,x),
    col:q=>{ const p=pl(q); return {...p,wf:suave(.2,.85,p.nx),wr:suave(.2,.85,-p.nx),yB:yB(p.x),yT:.95}; },
    pared:(c,u)=>{ const d=lado(u)*(1-c.wf-c.wr)+trompa(u)*c.wf+cola(u)*c.wr; return [c.x-c.nx*d,mez(c.yB,c.yT,u),c.z-c.nz*d]; }};
  const b0=planta({cx:-.5,Lf:1.5,Lr:1.62,W:.82,af:12,bf:2.7,ar:14,br:3.4}), t0=planta({cx:-.62,Lf:.86,Lr:1.32,W:.65,af:12,bf:2.7,ar:14,br:3.4});
  const Hc=curva([[-2.0,1.70],[-1.7,1.745],[-1.2,1.775],[-.6,1.785],[-.1,1.775],[.1,1.75],[.26,1.705]]);
  const cab={planta:b0,ry:.035,rr:.06,tapa:(x,z)=>Hc(x)-.04*(z/.65)**2,espina:x=>x,
    col:q=>{ const b=b0(q), t=t0(q); return {b,t,x:b.x,z:b.z,nx:b.nx,nz:b.nz,wf:suave(.4,.9,Math.abs(b.nx)),yB:tapa(b.x,b.z)-.012,yT:1.68}; },
    pared:(c,u)=>{ const w=4*u*(1-u)*mez(.024,.02,c.wf); return [mez(c.b.x,c.t.x,u)+c.nx*w,mez(c.yB,c.yT,u)+w*c.wf*.6,mez(c.b.z,c.t.z,u)+c.nz*w]; }};
  return {largo:2.34,alto:1.79,ancho:.945,ejes:[1.44,-1.36],R:.44,yEje:.375,rueda:{R:.375,ancho:.245,rin:.245,rayos:6,estilo:'aleacion'},cuerpo,cab,labio:{ancho:.05,sale:.018,col:PLASTICO},
    corte:{pf:[1.88,.58],pa:[-1.80,.42],capo:.95}, motor:[1.0,1.98,.56,1.0], filas:[0,.03,.08,.14,.22,.32,.42,.50,.58,.65,.71,.78,.82,.86,.92,1,1.25,1.5,1.75,2,...rango(2,3,13).slice(1)], filaFija:.78,
    huella:x=>x>.75, base:{techo:1.14,lata:.7},
    vidrios:b=>[[b.deZ(.74),9,'v'],[b.deN(.905),2,'m'],[b.deN(.845),2,'p'],[b.deN(.828),1,'m'],[b.deN(.30),8,'v'],[b.deN(.25),1,'n'],[b.deN(-.26),7,'v'],[b.deN(-.31),1,'n'],[b.deN(-.80),7,'v'],[b.deN(-.82),1,'m'],[b.deN(-.92),2,'p'],[b.deZr(.74),2,'p'],[b.deZr(.70),1,'m'],[1,8,'v']],
    detalles:detallesCamioneta, perfil:[[-2.3,1.12],[-2.12,1.2],[-1.9,1.74],[-.6,1.79],[.15,1.74],[.98,1.1],[1.8,1.05],[2.34,.92]]};
})();
function detallesCamioneta(k,S,B,T){ const pl=T.cuerpo.planta, qx=x=>pl.deX(x), zq=z=>pl.deZ(z), zr=z=>pl.deZr(z), J=(...l)=>uniones(k,S,l), b=T.cab.planta;
  frente(k,S,T,{parrilla:[.56,.6,.9,3],grueso:.026,toma:[.7,.1,.32],faro:{z:.6,x:1.98,v0:t=>.69+.02*t,v1:t=>.9+.045*Math.sqrt(t),r:.042,focos:[.22,.5]},niebla:[.74,.93,.18,.31],placa:[2.3,.56]});
  k.en('pf',()=>parche(k,S,0,qx(1.95),12,0,.1,2,PLASTICO,.006));
  trasera(k,S,T,{x:-1.98,z:.62,v:[.6,.97],curva:.0,placa:[.6,.72],retro:true,tiras:[[.15,.9,.2],[.15,.9,.72]],g:1.1}); parche(k,S,zr(.5),1,6,.8,.825,1,CROMO,.01);
  k.en('pa',()=>parche(k,S,qx(-1.86),1,12,.0,.2,3,PLASTICO,.006)); k.tubo([-2.1,.33,.55],[-2.27,.33,.55],.04,CROMO,12,.042);
  J([[qx(.86),1],[qx(.86),.8],[qx(.85),.12]],[[qx(-.05),1],[qx(-.05),.12]],[[qx(-.95),1],[qx(-.94),.75],[qx(-.86),.55],[qx(-.84),.12]],[[qx(.85),.12],[qx(-.84),.12]],[[zr(.84),1.0],[zr(.84),.42]]);
  k.en('capo',()=>J([[qx(.95),2.02],[qx(1.35),2.02],[qx(1.8),2.02],[zq(.86),2.04],[zq(.6),2.05],[zq(.3),2.05],[0,2.05]])); k.en('pf',()=>J([[qx(1.90),.02],[qx(1.93),.3],[qx(1.96),.58],[zq(.86),.58],[zq(.57),.58]]));
  k.en('pa',()=>J([[qx(-1.82),.04],[qx(-1.86),.42],[zr(.84),.42],[1,.42]]));
  parche(k,S,qx(.98),qx(-.9),16,.0,.13,2,PLASTICO,.008); tiradores(k,S,T,[.12,-.72],.84);
  cinta(k,B,[[b.deN(.84),.03],[b.deN(.1),.03],[b.deN(-.82),.03]],.018,CROMO,.006);
  // barras del techo
  for(const s of LADOS){ k.tubo([-.05,1.815,s*.52],[-1.7,1.80,s*.53],.018,CROMO,8); for(const x of [-.1,-.85,-1.65]) k.tubo([x,1.74,s*.53],[x,1.81,s*.525],.022,PLASTICO,6); }
  espejos(k,B,T,.62,1.12); limpiabrisas(k,B,T); k.huevo([-1.75,1.76,0],[.1,.05,.02],PINT,10,6); }

// camioneta de carga, doble cabina, con su batea
TIPOS.pickup=(()=>{
  const pl=planta({cx:0,Lf:2.62,Lr:2.58,W:.95,af:7.5,bf:3.1,ar:16,br:7});
  const H=curva([[-2.58,1.17],[-.9,1.17],[-.4,1.165],[.6,1.165],[1.15,1.165],[1.6,1.145],[2.0,1.115],[2.3,1.075],[2.45,1.035],[2.62,.96]]), cr=curva([[-2.5,0],[-.9,0],[-.5,.03],[1,.045],[1.6,.065],[2.6,.06]]);
  const tapa=(x,z)=>{ const az=Math.abs(z), g=suave(1.25,1.45,x)*suave(2.4,2.15,x); return H(x)-cr(x)*(z/.95)**2+.022*g*(suave(.34,.40,az)-suave(.64,.74,az)); };
  const lado=curva([[0,.055],[.07,.035],[.16,.016],[.34,.004],[.52,0],[.72,.004],[.79,.007],[.83,.012],[.89,.024],[1,.045]]);
  const trompa=curva([[0,.13],[.08,.06],[.18,.016],[.34,0],[.44,.004],[.5,.028],[.6,.034],[.86,.044],[.94,.062],[1,.085]]);
  const cola=curva([[0,.05],[.1,.03],[.3,.022],[.8,.02],[1,.026]]);
  const yB=curva([[-2.58,.47],[-1.8,.44],[-1,.41],[1,.40],[1.9,.40],[2.62,.42]]);
  const cuerpo={planta:pl,ry:.05,rr:.045,tapa,espina:x=>x-.35*suave(1.3,2.25,x)+.1*suave(-1.9,-2.5,x),
    col:q=>{ const p=pl(q); return {...p,wf:suave(.2,.85,p.nx),wr:suave(.2,.85,-p.nx),yB:yB(p.x),yT:1.05}; },
    pared:(c,u)=>{ const d=lado(u)*(1-c.wf-c.wr)+trompa(u)*c.wf+cola(u)*c.wr; return [c.x-c.nx*d,mez(c.yB,c.yT,u),c.z-c.nz*d]; }};
  const b0=planta({cx:.24,Lf:1.0,Lr:.98,W:.83,af:11,bf:2.7,ar:16,br:5}), t0=planta({cx:-.08,Lf:.52,Lr:.54,W:.665,af:11,bf:2.7,ar:16,br:5});
  const Hc=curva([[-.72,1.74],[-.55,1.785],[-.3,1.8],[0,1.798],[.2,1.785],[.34,1.757],[.46,1.715]]);
  const cab={planta:b0,ry:.035,rr:.05,tapa:(x,z)=>Hc(x)-.035*(z/.665)**2,espina:x=>x,
    col:q=>{ const b=b0(q), t=t0(q); return {b,t,x:b.x,z:b.z,nx:b.nx,nz:b.nz,wf:suave(.4,.9,Math.abs(b.nx)),yB:tapa(b.x,b.z)-.02,yT:1.7}; },
    pared:(c,u)=>{ const w=4*u*(1-u)*mez(.02,.018,c.wf); return [mez(c.b.x,c.t.x,u)+c.nx*w,mez(c.yB,c.yT,u)+w*Math.max(0,c.nx)*.6,mez(c.b.z,c.t.z,u)+c.nz*w]; }};
  return {largo:2.64,alto:1.80,ancho:.95,ejes:[1.68,-1.58],R:.47,yEje:.41,rueda:{R:.41,ancho:.26,rin:.25,rayos:6,estilo:'aleacion'},cuerpo,cab,labio:{ancho:.05,sale:.02,col:PLASTICO},
    corte:{pf:[2.15,.50],capo:1.18}, motor:[1.23,2.25,.62,1.05], filas:[0,.03,.08,.14,.22,.32,.42,.50,.56,.62,.71,.79,.83,.87,.93,1,1.25,1.5,1.75,2,...rango(2,3,13).slice(1)], filaFija:.79,
    huella:x=>x>.95, base:{techo:1.2,lata:.7},
    vidrios:b=>[[b.deZ(.74),9,'v'],[b.deN(.905),2,'m'],[b.deN(.84),2,'p'],[b.deN(.82),1,'m'],[b.deN(-.06),9,'v'],[b.deN(-.13),1,'n'],[b.deN(-.80),7,'v'],[b.deN(-.82),1,'m'],[b.deN(-.96),2,'p'],[b.deZr(.78),1,'p'],[b.deZr(.75),1,'m'],[1,6,'v']],
    detalles:detallesPickup, perfil:[[-2.64,1.15],[-2.5,.86],[-.95,.86],[-.72,1.6],[-.5,1.78],[.1,1.79],[.38,1.74],[1.2,1.17],[2,1.11],[2.64,.95]]};
})();
function detallesPickup(k,S,B,T){ const pl=T.cuerpo.planta, qx=x=>pl.deX(x), zq=z=>pl.deZ(z), zr=z=>pl.deZr(z), J=(...l)=>uniones(k,S,l), b=T.cab.planta;
  frente(k,S,T,{parrilla:[.6,.53,.9,4],grueso:.024,toma:[.66,.12,.33],faro:{z:.64,x:2.3,v0:t=>.62+.02*t,v1:t=>.89+.03*Math.sqrt(t),r:.045,focos:[.2,.52]},niebla:[.72,.92,.17,.31],placa:[2.61,.62]});
  k.en('pf',()=>{ parche(k,S,0,qx(2.2),12,0,.1,2,PLASTICO,.006); parche(k,S,0,zq(.95),10,.37,.425,1,CROMO,.012); });
  // batea: borde de arriba, paredes por dentro, piso con canales y compuerta
  const xa=-.80, xt=-2.47, zi=.80, yp=.80, yr=1.165; parche(k,S,qx(-.76),1,34,2,t=>2+.115,1,PLASTICO,.003);
  k.quad([xt,yp,zi],[xa,yp,zi],[xa,yp,-zi],[xt,yp,-zi],PLASTICO); for(let z=-.7;z<.75;z+=.14) k.caja(xt,xa,yp,yp+.014,z-.03,z+.03,C(.04,.04,.043,MAT.pintura));
  for(const s of LADOS) k.quad([xt,yp,s*zi],[xa,yp,s*zi],[xa,yr,s*zi],[xt,yr,s*zi],PLASTICO); k.quad([xt,yp,-zi],[xt,yp,zi],[xt,yr,zi],[xt,yr,-zi],PLASTICO); k.quad([xa,yp,-zi],[xa,yp,zi],[xa,yr+.03,zi],[xa,yr+.03,-zi],PLASTICO);
  for(const s of LADOS){ k.caja(xt,xa,yr-.004,yr+.006,Math.min(s*zi,s*.86),Math.max(s*zi,s*.86),PLASTICO); const xc=T.ejes[1]; for(let i=0;i<10;i++){ const f0=i/10*Math.PI, f1=(i+1)/10*Math.PI, R=.4, y0=yp-.12; k.quad([xc+R*Math.cos(f0),y0+R*Math.sin(f0),s*zi],[xc+R*Math.cos(f1),y0+R*Math.sin(f1),s*zi],[xc+R*Math.cos(f1),y0+R*Math.sin(f1),s*(zi-.16)],[xc+R*Math.cos(f0),y0+R*Math.sin(f0),s*(zi-.16)],PLASTICO); const c=k.vert([xc,yp,s*(zi-.16)],[0,0,-s],PLASTICO), a=k.vert([xc+R*Math.cos(f0),y0+R*Math.sin(f0),s*(zi-.16)],[0,0,-s],PLASTICO), d=k.vert([xc+R*Math.cos(f1),y0+R*Math.sin(f1),s*(zi-.16)],[0,0,-s],PLASTICO); k.tri(c,a,d); } }
  k.caja(xt-.03,xt+.01,yr-.004,yr+.006,-.86,.86,PLASTICO); k.caja(-.82,-.70,yp,yr+.02,-.84,.84,PLASTICO);
  // arco cromado detrás de la cabina
  for(const s of LADOS){ k.tubo([-.88,yr,s*.74],[-.96,1.70,s*.60],.032,CROMO,10); k.tubo([-1.5,yr,s*.76],[-.96,1.66,s*.61],.024,CROMO,8); } k.tubo([-.96,1.70,-.60],[-.96,1.70,.60],.032,CROMO,10); for(const s of LADOS) k.huevo([-.95,1.76,s*.3],[.045,.055,.055],PLASTICO,10,8);
  trasera(k,S,T,{x:-2.47,z:.77,v:[.5,.97],curva:0,placa:[.05,.05],tiras:[[.12,.92,.12],[.12,.92,.42],[.12,.92,.74]],g:1.5}); k.caja(-2.60,-2.52,1.02,1.08,-.09,.09,PLASTICO);
  k.en('pa',()=>{ k.huevo([-2.6,.53,0],[.10,.082,.95],CROMO,28,10,.3); k.caja(-2.69,-2.56,.605,.616,-.55,.55,PLASTICO); k.caja(-2.708,-2.69,.475,.585,-.2,.2,PLASTICO); k.caja(-2.712,-2.708,.485,.575,-.19,.19,PLACA); });
  J([[qx(1.04),1],[qx(1.04),.8],[qx(1.02),.12]],[[qx(.12),1],[qx(.12),.12]],[[qx(-.68),1],[qx(-.68),.12]],[[qx(1.02),.12],[qx(-.68),.12]],[[qx(-.75),1.6],[qx(-.75),.02]],[[zr(.845),1.6],[zr(.845),.06]]);
  k.en('capo',()=>J([[qx(1.18),2.02],[qx(1.6),2.02],[qx(2.05),2.02],[zq(.88),2.04],[zq(.6),2.05],[zq(.3),2.05],[0,2.05]])); k.en('pf',()=>J([[qx(2.17),.02],[qx(2.2),.25],[qx(2.25),.50],[zq(.9),.50],[zq(.61),.50]]));
  parche(k,S,qx(1.12),qx(-1.02),18,.0,.07,1,PLASTICO,.01); for(const s of LADOS) k.tubo([1.05,.36,s*.93],[-1.0,.36,s*.93],.035,CROMO,8);                      // estribo
  tiradores(k,S,T,[.3,-.5],.85,true); cinta(k,B,[[b.deN(.83),.03],[b.deN(.1),.03],[b.deN(-.82),.03]],.018,NEGRO,.006);
  espejos(k,B,T,.88,1.25,.02); limpiabrisas(k,B,T); }

// buseta de pasajeros
TIPOS.bus=(()=>{
  const pl=planta({cx:0,Lf:3.22,Lr:3.2,W:1.06,af:14,bf:3.1,ar:18,br:5}), tapa=()=>1.24;
  const lado=curva([[0,.035],[.05,.02],[.15,.006],[.4,0],[.8,.001],[1,.004]]), trompa=curva([[0,.09],[.08,.05],[.2,.012],[.36,0],[.45,.004],[.5,.025],[.7,.03],[1,.045]]), cola=curva([[0,.06],[.1,.02],[.3,0],[.42,.004],[.48,.022],[1,.026]]);
  const cuerpo={planta:pl,ry:.012,rr:.02,tapa,espina:x=>x,col:q=>{ const p=pl(q); return {...p,wf:suave(.2,.85,p.nx),wr:suave(.2,.85,-p.nx),yB:.42,yT:1.2}; },
    pared:(c,u)=>{ const d=lado(u)*(1-c.wf-c.wr)+trompa(u)*c.wf+cola(u)*c.wr; return [c.x-c.nx*d,mez(c.yB,c.yT,u),c.z-c.nz*d]; }};
  const b0=planta({cx:0,Lf:3.165,Lr:3.165,W:1.045,af:14,bf:3.1,ar:18,br:5}), t0=planta({cx:-.06,Lf:2.96,Lr:3.05,W:.965,af:14,bf:3.1,ar:18,br:5});
  const cab={planta:b0,ry:.11,rr:.10,tapa:(x,z)=>2.47-.05*(z/.95)**2-.03*suave(2.3,3,Math.abs(x)),espina:x=>x,
    col:q=>{ const b=b0(q), t=t0(q); return {b,t,x:b.x,z:b.z,nx:b.nx,nz:b.nz,yB:1.23,yT:2.3}; },
    pared:(c,u)=>{ const w=4*u*(1-u)*.012+Math.pow(u,3)*-.0; return [mez(c.b.x,c.t.x,u)+c.nx*w,mez(c.yB,c.yT,u),mez(c.b.z,c.t.z,u)+c.nz*w]; }};
  return {largo:3.25,alto:2.46,ancho:1.06,ejes:[1.72,-1.95],R:.54,yEje:.46,rueda:{R:.46,ancho:.27,rin:.27,estilo:'acero'},cuerpo,cab,
    corte:{pf:[3.0,.44],pa:[-3.0,.40]}, filas:[0,.03,.08,.15,.24,.34,.40,.44,.52,.6,.7,.8,.92,1,1.33,1.66,2,2.05,2.12], filaFija:.92, huella:()=>false, base:{techo:1.3,lata:.7}, cabOp:{abajo:.03,arriba:.80,techo:14},
    vidrios:b=>[[b.deZ(.75),9,'v'],[b.deN(.972),2,'v'],[b.deN(.955),1,'m'],[b.deN(.90),1,'p'],[b.deN(.89),1,'m'],[b.deN(.735),4,'v'],[b.deN(.70),1,'n'],[b.deN(.24),8,'v'],[b.deN(.215),1,'n'],[b.deN(-.12),6,'v'],[b.deN(-.145),1,'n'],[b.deN(-.48),6,'v'],[b.deN(-.505),1,'n'],[b.deN(-.84),6,'v'],[b.deN(-.85),1,'m'],[b.deN(-.965),2,'p'],[b.deZr(.74),1,'p'],[b.deZr(.70),1,'m'],[1,7,'v']],
    detalles:detallesBus, perfil:[[-3.25,2.38],[-3,2.45],[2.8,2.45],[3.0,2.36],[3.25,1.3]]};
})();
// letras de luces (5x7) para el letrero de la buseta
const LETRAS={M:'1000111011101011010110001100011',A:'01110100011000111111100011000110001',R:'11110100011000111110101001001010001',C:'01110100011000010000100001000101110',I:'01110001000010000100001000010001110',B:'11110100011000111110100011000111110',O:'01110100011000110001100011000101110',L:'10000100001000010000100001000011111',S:'01111100001000001110000010000111110',E:'11111100001000011110100001000011111',T:'11111001000010000100001000010000100',' ':'0'};
LETRAS.M='10001110111010110101100011000110001';
function letrero(k,B,T,texto,paso,v0){ const b=T.cab.planta, n=texto.length*6-1; const p=paso; for(let i=0;i<texto.length;i++){ const g=LETRAS[texto[i]]||''; for(let f=0;f<7;f++) for(let c=0;c<5;c++){ if(g[f*5+c]!=='1') continue; const z=(n/2-(i*6+c)-.5)*p, r=B(b.deZ(Math.abs(z)/T.cab.planta(b.deZ(.4)).z*.4),v0-f*p/1.07), R=z<0?enLado(r,-1):r;
      const u=norm(cruz([0,1,0],R.n)), w=cruz(R.n,u), h=p*.40, P=(a,d)=>[0,1,2].map(e=>R.p[e]+R.n[e]*.012+u[e]*a+w[e]*d); k.quad(P(-h,-h),P(h,-h),P(h,h),P(-h,h),LED); } } }
function detallesBus(k,S,B,T){ const pl=T.cuerpo.planta, b=T.cab.planta, qx=x=>pl.deX(x), zq=z=>pl.deZ(z), zr=z=>pl.deZr(z), J=(...l)=>uniones(k,S,l);
  // franjas de color (la puerta queda adelante de la rueda, del lado derecho)
  for(const [v0,v1,c] of [[.60,.80,PINT2],[.83,.9,PINT3]]){ parche(k,S,qx(1.13),qx(-1.37),24,v0,v1,2,c,.0035); parche(k,S,qx(-2.53),qx(-3.05),5,v0,v1,2,c,.0035); parche(k,S,qx(3.0),qx(2.3),6,v0,v1,2,c,.0035,[-1]); }
  frente(k,S,T,{parrilla:[.5,.55,.8,4],grueso:.02,toma:[.6,.12,.36],faro:{z:.6,x:3.02,v0:()=>.56,v1:()=>.83,r:.055,focos:[.3,.68]},placa:[3.215,.68]});
  k.en('pf',()=>parche(k,S,0,qx(3.0),18,.0,.44,6,PLASTICO,.007));
  trasera(k,S,T,{x:-3.1,z:.72,v:[.5,.98],curva:0,placa:[.6,.72],tiras:[[.2,.9,.2],[.2,.9,.62]],g:1.1}); k.en('pa',()=>parche(k,S,qx(-3.0),1,14,.0,.4,6,PLASTICO,.007)); parche(k,S,qx(1.13),qx(-1.37),24,.0,.13,2,PLASTICO,.006); parche(k,S,qx(-2.53),qx(-3.0),5,.0,.13,2,PLASTICO,.006); parche(k,S,qx(3.0),qx(2.3),7,.0,.13,2,PLASTICO,.006);
  // letrero de ruta y luces de arriba
  parche(k,B,0,b.deZ(.66),9,.835,.99,2,NEGRO,.006); letrero(k,B,T,'CABIMAS',.0225,.975);
  for(const z of [.72,.8]) parche(k,B,b.deZ(z),b.deZ(z+.05),2,1.02,1.12,1,CRUCE,.01); for(const z of [.66,.8]) parche(k,B,b.deZr(z+.05),b.deZr(z),2,.9,.95,1,STOP,.006);
  // puerta de pasajeros (lado derecho), con sus vidrios
  parche(k,S,qx(2.98),qx(2.31),8,.04,1,8,NEGRO,.007,[1]); for(const [a,c] of [[2.95,2.67],[2.62,2.34]]) parche(k,S,qx(a),qx(c),5,.12,.97,6,VIDRIO,.011,[1]);
  J([[qx(1.0),1],[qx(1.0),.14]],[[qx(-.6),1],[qx(-.6),.14]]); cinta(k,B,[[b.deN(.895),.0],[b.deN(-.955),.0]],.02,NEGRO,.004);
  // limpiabrisas, espejos y aire acondicionado del techo
  limpiabrisas(k,B,T); for(const s of LADOS) k.en(s>0?'eD':'eI',()=>{ const y=2.02, z=s*1.2, x=3.02; k.tubo([2.86,2.2,s*.96],[x,2.18,z],.016,PLASTICO,6); k.huevo([x,y,z],[.045,.17,.09],PLASTICO,12,10,.6); k.quad([x-.048,y-.13,z-.07],[x-.048,y-.13,z+.07],[x-.048,y+.13,z+.07],[x-.048,y+.13,z-.07],C(.5,.52,.55,MAT.cromo)); });
}

// espejos y limpiabrisas
function espejos(k,B,T,x,tam=1,sale=0){ const b=T.cab.planta, q=b.deX(x), r=B(q,.07);
  for(const s of LADOS) k.en(s>0?'eD':'eI',()=>{ const p=enLado(r,s).p, c=[p[0]-.02,p[1]+.075*tam,p[2]+s*(.145+sale)*tam];
    k.tubo([p[0]+.03,p[1]-.01,p[2]-s*.02],[c[0]+.015,c[1]-.035*tam,c[2]-s*.04],.02*tam,PLASTICO,6,.026*tam);
    k.huevo(c,[.052*tam,.058*tam,.098*tam],PINT,16,10,.62); k.huevo([c[0]+.004,c[1]-.02*tam,c[2]],[.05*tam,.042*tam,.0965*tam],PLASTICO,16,8,.62);
    const zi=c[2]-.082*tam, zf=c[2]+.082*tam, xe=c[0]-.0535*tam; k.quad([xe,c[1]-.04*tam,zi],[xe,c[1]-.04*tam,zf],[xe,c[1]+.045*tam,zf],[xe,c[1]+.045*tam,zi],C(.5,.52,.55,MAT.cromo)); }); }
function limpiabrisas(k,B,T){ const b=T.cab.planta; for(const [z0,z1] of [[.62,.02],[.0,-.55]]){ const A=B(Math.abs(b.deZ(z0)),.055), D=B(Math.abs(b.deZ(z1)),.075); const a=A.p.slice(), d=D.p.slice(); if(z0<0) a[2]*=-1; if(z1<0) d[2]*=-1; for(const p of [[a,A.n],[d,D.n]]) for(let e=0;e<3;e++) p[0][e]+=p[1][e]*.016; k.tubo(a,d,.007,NEGRO,5); } }

/* ---------- lo que hay debajo de cada pieza que se suelta ---------- */
const FONDO=C(.10,.10,.105,MAT.goma), ACERO=C(.44,.45,.47,MAT.pintura), HIERRO=C(.27,.265,.26,MAT.goma), ALUMINIO=C(.56,.565,.58,MAT.pintura), RADIADOR=C(.17,.175,.185,MAT.goma), CABLE_R=C(.55,.04,.03,MAT.plastico), CABLE_A=C(.75,.55,.05,MAT.plastico);
const ARRIBA=[0,1,0], ABAJO=[0,-1,0];
// tira que va de lado a lado siguiendo la carrocería, con la forma que digan los puntos [v, qué tan afuera]. mira: hacia dónde da cada cara ('f': hacia afuera)
function perfil(k,S,q0,q1,n,pts,cols,mira){ const qs=rango(q0,q1,n), P=qs.map(q=>pts.map(([v,d])=>{ const r=S(q,v); return [0,1,2].map(e=>r.p[e]+r.n[e]*d); })), N=qs.map(q=>S(q,pts[0][0]).n);
  for(const s of LADOS){ const z=p=>[p[0],p[1],p[2]*s]; for(let i=0;i<n;i++) for(let j=0;j<pts.length-1;j++) k.cara(z(P[i][j]),z(P[i+1][j]),z(P[i+1][j+1]),z(P[i][j+1]),cols[j]||cols[0],mira[j]==='f'?z(N[i]):mira[j]); } }
// sin parachoques: el hueco oscuro, la viga de acero con sus tornillos, el radiador (adelante) o el silenciador (atrás) y cables colgando
function bajoParachoques(k,S,T,nombre){ const Z=T.corte[nombre]; if(!Z) return; const adel=nombre==='pf', pl=T.cuerpo.planta, qc=pl.deX(Z[0]), vt=Z[1], h=.13, en=t=>adel?qc*(1-t):mez(qc,1,t), F=(q,v,d,s=1)=>{ const r=enLado(S(q,v),s); return [0,1,2].map(e=>r.p[e]+r.n[e]*d); };      // en(0): junto a la rueda; en(1): el centro
  k.en('bajo_'+nombre,()=>{
    perfil(k,S,en(0),en(1),22,[[0,-h],[vt*.5,-h],[vt,-h],[vt,0]],[FONDO],['f','f',ABAJO]);
    for(const s of LADOS) for(const v of rango(0,vt,5).slice(1)){ const w=v-vt/5; k.cara(F(qc,w,0,s),F(qc,v,0,s),F(qc,v,-h,s),F(qc,w,-h,s),FONDO,[adel?1:-1,0,0]); }
    perfil(k,S,en(.40),en(1),14,[[vt*.44,-.12],[vt*.44,-.045],[vt*.76,-.045],[vt*.76,-.12]],[ACERO],[ABAJO,'f',ARRIBA]);
    for(const t of [.47,.60,.74,.88]) disco(k,S,en(t),vt*.60,.020,FONDO,-.043,LADOS,10);
    if(adel){ const q1=pl.deZ(.60); parche(k,S,0,q1,8,vt*.04,vt*.40,2,RADIADOR,-.10); for(const v of rango(.08,.38,6)) parche(k,S,0,q1,8,vt*v,vt*(v+.018),1,ALUMINIO,-.096); }
    else { const p=F(en(1),vt*.22,-.10); k.tubo([p[0]+.02,p[1],-.42],[p[0]+.02,p[1],.42],.062,ACERO,14); }
    for(const [t,s,c] of [[.30,1,CABLE_R],[.34,1,CABLE_A],[.32,-1,CABLE_A]]){ const a=F(en(t),vt*.90,-.09,s), b=F(en(t+.05),vt*.45,-.035,s), d=F(en(t+.10),vt*.24,-.055,s); k.tubo(a,b,.008,c,5); k.tubo(b,d,.008,c,5); } }); }
// el hueco que queda sin la tapa: paredes desde su borde hasta el piso (yf), y la pared que va por donde se corta
function vano(k,S,q0,q1,yf,delCorte,pared){ const B=rango(q0,q1,18).map(q=>S(q,2).p), qc=delCorte>0?q1:q0, V=rango(2,3,7).map(v=>S(qc,v).p), cx=(B[0][0]+B[18][0])/2;
  for(const s of LADOS){ const z=(p,y=p[1])=>[p[0],y,p[2]*s];
    for(let i=0;i<18;i++){ k.cara(z(B[i]),z(B[i+1]),z(B[i+1],yf),z(B[i],yf),pared,[cx-B[i][0],0,-B[i][2]*s]); k.cara(z(B[i],yf),z(B[i+1],yf),[B[i+1][0],yf,0],[B[i][0],yf,0],FONDO,ARRIBA); }
    for(let i=0;i<7;i++) k.cara(z(V[i]),z(V[i+1]),z(V[i+1],yf),z(V[i],yf),pared,[delCorte,0,0]); } }
// motor de cuatro cilindros, visto desde arriba. T.motor: [desde, hasta (el radiador), piso, tope]; ancho: medio ancho del hueco en cada x
function motor(k,[x0,x1,y0,y1],ancho){ const X=u=>mez(x0,x1,u), Y=t=>mez(y0,y1,t), W=u=>ancho(X(u)), P=(u,t,z)=>[X(u),Y(t),z*W(u)], caja=(a,b,c,d,e,f,col)=>{ const w=Math.min(W(a),W(b)); k.caja(X(a),X(b),Y(c),Y(d),e*w,f*w,col); }, tubo=(a,b,r,col,n=10,r1=r)=>k.tubo(P(...a),P(...b),r,col,n,r1);
  caja(.90,.97,0,.84,-.70,.70,RADIADOR); caja(.89,.98,.80,.87,-.72,.72,FONDO); tubo([.93,.87,.45],[.93,.95,.45],.032,ALUMINIO,12);
  caja(.20,.76,0,.60,-.44,.36,HIERRO); caja(.17,.79,.56,.64,-.48,.40,ALUMINIO); caja(.24,.72,.64,.84,-.34,.08,C(.52,.045,.035,MAT.pintura)); for(const u of [.28,.38,.48,.58]) caja(u,u+.035,.84,.875,-.30,.04,C(.60,.07,.05,MAT.pintura)); tubo([.67,.84,-.13],[.67,.94,-.13],.036,NEGRO,12);
  for(const u of [.28,.40,.52,.64]){ tubo([u,.60,.12],[u,.78,.26],.026,ALUMINIO,8); tubo([u,.78,.26],[u,.72,.46],.026,ALUMINIO,8); tubo([u,.88,-.13],[u-.03,.80,-.52],.007,CABLE_R,5); }
  tubo([.20,.72,.48],[.72,.72,.48],.052,PLASTICO,12); tubo([.20,.72,.48],[.16,.66,.72],.045,NEGRO,10);
  caja(.02,.36,.10,.78,.56,.96,PLASTICO); caja(.05,.33,.78,.84,.60,.92,C(.10,.10,.105,MAT.plastico));
  caja(.04,.36,.10,.66,-.96,-.60,C(.03,.03,.034,MAT.plastico)); caja(.05,.35,.66,.70,-.95,-.61,C(.16,.17,.19,MAT.plastico)); tubo([.10,.70,-.70],[.10,.78,-.70],.020,CABLE_R,8); tubo([.30,.70,-.70],[.30,.78,-.70],.020,NEGRO,8); tubo([.10,.77,-.70],[.24,.66,-.46],.011,CABLE_R,6);
  caja(.52,.76,.16,.74,.64,.94,C(.70,.73,.64,MAT.plastico)); tubo([.64,.74,.79],[.64,.82,.79],.035,C(.05,.12,.35,MAT.plastico),12);
  for(const [t,z,r] of [[.22,-.06,.085],[.46,-.30,.05],[.44,.22,.055]]) tubo([.76,t,z],[.82,t,z],r,HIERRO,14); caja(.785,.80,.18,.50,-.36,-.32,NEGRO);
  tubo([.70,.58,.02],[.80,.74,.10],.030,NEGRO,10); tubo([.80,.74,.10],[.90,.80,.30],.030,NEGRO,10);
  for(const z of [-1,1]){ tubo([.44,0,z*.92],[.44,.72,z*.90],.095,HIERRO,14,.080); tubo([.44,.72,z*.90],[.44,.76,z*.90],.036,ALUMINIO,10); } }
// baúl del sedán: el caucho de repuesto y una maleta de viaje
function baul(k){ k.tubo([-1.80,.53,.30],[-1.80,.67,.30],.25,NEGRO,22); k.tubo([-1.80,.62,.30],[-1.80,.68,.30],.155,ALUMINIO,18); k.tubo([-1.80,.68,.30],[-1.80,.70,.30],.035,HIERRO,8);
  const M=C(.36,.17,.07,MAT.tela), R=C(.16,.075,.035,MAT.tela); k.caja(-2.02,-1.60,.53,.76,-.62,-.02,M); for(const z of [-.50,-.16]) k.caja(-2.03,-1.59,.525,.767,z-.025,z+.025,R); k.caja(-1.85,-1.77,.767,.785,-.40,-.24,R); }
const TAPAS={capo:(k,S,T)=>{ vano(k,S,0,T.cuerpo.planta.deX(T.corte.capo),T.motor[2],1,PINT2); motor(k,T.motor,x=>S(T.cuerpo.planta.deX(x),2).p[2]-.05); }, maleta:(k,S,T)=>{ vano(k,S,T.cuerpo.planta.deX(T.corte.maleta),1,.52,-1,PINT2); baul(k); }};

for(const n in TIPOS) TIPOS[n].nombre=n;

/* ---------- hundir la lata ---------- */
const tri=x=>{ const f=x-Math.floor(x); return 1-Math.abs(f*2-1)*2; };   // dobleces de lata: subidas y bajadas con filo
// golpe desde arriba: {x,z,prof,r,y}; el techo hunde también los parales y los vidrios, el capó y la maleta solo su lata
// golpe de frente o de lado (un disparo, un cabezazo): {x,y,z,d,prof,r}; la lata se va hacia adentro por la dirección d y levanta un borde alrededor
const lejosDe=(g,p)=>g.d?Math.hypot(p[0]-g.x,p[1]-g.y,p[2]-g.z)/g.r:Math.hypot(p[0]-g.x,p[2]-g.z)/g.r;
function hundir(T,golpes){
  const {techo,lata}=T.base;
  return p=>{ let [x,y,z]=p, dy=0, dz=0, dx=0;
    for(const g of golpes){ const ax=x-g.x, az=z-g.z, d=Math.hypot(ax,az*.95), R=g.r; if(d>R*2.6) continue;
      if(g.d){ const e=lejosDe(g,p), ang=Math.atan2(y-g.y,Math.abs(g.d[0])>Math.abs(g.d[2])?az:ax), w=Math.exp(-e*e), aro=Math.exp(-(((e-1.05)/.40)**2)), l=suave(.05,.45,e);     // .9549 = 6 dobleces por vuelta
        const m=g.prof*(w*(1+l*(.26*tri(ang*.9549+g.sem)+.12*tri(ang*1.9099+g.sem*2.3)))-aro*(.09+.09*tri(ang*.7958+g.sem*1.7))); dx+=g.d[0]*m; dy+=g.d[1]*m; dz+=g.d[2]*m; continue; }
      const y0=g.alto?techo:lata, m=Math.pow(lim((y-y0)/(g.y-y0)),g.alto?.85:1.2); if(m<=0) continue;
      const w=Math.exp(-((d/R)**2)), ang=Math.atan2(az,ax), aro=Math.exp(-(((d-R*.95)/(R*.42))**2)), lejos=suave(.03,.2,d);
      const borde=1-.32*suave(.45,.62,Math.abs(z));                                                  // el borde del techo aguanta un poco más
      dy-=g.prof*w*m*borde;
      dy+=g.prof*m*lejos*(aro*(.13*tri(ang*.8+g.sem)+.07*tri(ang*1.9+g.sem*2.3)+.03) + w*(.055*tri((ax*.8+az*.6)*3.6+g.sem*3.1)+.035*tri((ax*-.5+az*.85)*6.3+g.sem)));   // dobleces
      const pandeo=4*m*(1-m)*w*g.prof; dz+=Math.sign(z)*pandeo*.3*suave(.2,.5,Math.abs(z)); dx+=Math.sign(ax)*pandeo*.16; }
    return [x+dx,y+Math.max(-.62*Math.max(0,y-lata*.6),dy),z+dz]; };
}

/* ---------- geometría base (una vez por modelo) ---------- */
const cacheBase={}, PINTA=Object.fromEntries(['pf','pa','capo','maleta'].map(n=>[n,{pint:1,pieza:PZ[n]}]));
// a qué pieza pertenece un cuadrito de la carrocería
function piezaDe(T,q,v){ const Z=T.corte, x=T.cuerpo.planta(q).x; return Z.pf&&x>Z.pf[0]&&v<Z.pf[1]?'pf':Z.pa&&x<Z.pa[0]&&v<Z.pa[1]?'pa':v>2&&x>Z.capo?'capo':v>2&&x<Z.maleta?'maleta':null; }
function base(tipo){ if(cacheBase[tipo]) return cacheBase[tipo]; const T=TIPOS[tipo], k=new Taller(), S=superficie(T.cuerpo), B=superficie(T.cab);
  carroceria(k,S,T,(q,v)=>v>2.25 && !T.huella(T.cuerpo.planta(q).x) ? null : PINTA[piezaDe(T,q,v)]||PINT);
  cabina(k,B,{tramos:T.vidrios(T.cab.planta),...(T.cabOp||{})});
  T.detalles(k,S,B,T);
  bajoParachoques(k,S,T,'pf'); bajoParachoques(k,S,T,'pa'); for(const n in TAPAS) if(T.corte[n]!==undefined) k.en('bajo_'+n,()=>TAPAS[n](k,S,T));
  return cacheBase[tipo]={T,S,B,pos:new Float32Array(k.pos),nor:new Float32Array(k.nor),col:new Uint8Array(k.col),pint:new Uint8Array(k.pint),pz:new Uint8Array(k.pz),idx:new Uint32Array(k.idx)}; }

// en qué punto de la lata pega algo que viene por la línea p + d·t (en medidas del carro): el primer vértice que queda sobre la línea. Devuelve también su normal y si es un vidrio
function donde(tipo,p,d,{sin=[]}={}){ const O=base(tipo), ve=PIEZAS.map(n=>n.startsWith('bajo_')?sin.includes(n.slice(5)):!sin.includes(n)); let j=-1, menos=1e9;
  for(let i=0;i<O.pz.length;i++){ if(!ve[O.pz[i]]) continue; const a=O.pos[i*3]-p[0], b=O.pos[i*3+1]-p[1], c=O.pos[i*3+2]-p[2], t=a*d[0]+b*d[1]+c*d[2]; if(t<-.35) continue; const q=t+Math.max(0,Math.sqrt(Math.max(0,a*a+b*b+c*c-t*t))-.06)*5; if(q<menos){ menos=q; j=i; } }
  const n=[0,1,2].map(e=>O.nor[j*3+e]), f=punto(n,d)>0?-1:1; return {p:[0,1,2].map(e=>O.pos[j*3+e]),n:n.map(v=>v*f),vidrio:O.col[j*4+3]===VIDRIO[3]&&O.pos[j*3+1]>TIPOS[tipo].base.lata}; }
// ventanas del costado, de adelante hacia atrás: q donde empieza y termina cada una, y su x
const cachePanos={}; function panos(tipo){ if(cachePanos[tipo]) return cachePanos[tipo]; const T=TIPOS[tipo], b=T.cab.planta, L=[]; let q0=0; for(const [q,,t] of T.vidrios(b)){ if(t==='v'&&q0>=b.deN(.9)&&q<=b.deZr(.8)) L.push({q0,q1:q,x0:b(q0).x,x1:b(q).x}); q0=q; } return cachePanos[tipo]=L; }
// cuál ventana queda más cerca de una x
function pano(tipo,x){ const L=panos(tipo), d=L.map(v=>Math.max(0,x-v.x0,v.x1-x)); return d.indexOf(Math.min(...d)); }

// telaraña de vidrio rajado sobre el parabrisas (frente), el vidrio de atrás o una ventana del costado; sigue la curva y el hundimiento del vidrio
function telarana(k,B,T,rj){ if(rj.v==='lado') return telaranaLado(k,B,T,rj); const b=T.cab.planta, adel=rj.v==='frente', zn=lim(rj.z/.75,-.55,.55), rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; })(rj.sem), BL=C(.86,.9,.92,MAT.pintura), BM=C(.5,.54,.56,MAT.pintura);
  const enV=(a,v)=>{ const z=lim(zn+a,-.72,.72), q=adel?b.deZ(Math.abs(z)):b.deZr(Math.abs(z)), r=B(q,lim(v,.075,.915)); return z<0?enLado(r,-1):r; };
  const linea=(A,Z,w,c)=>{ const P=enV(...A), Q=enV(...Z), t=sub(Q.p,P.p); if(Math.hypot(...t)<.004) return; const l=norm(cruz(P.n,t)), i=k.nv; for(const [R,s] of [[P,-1],[P,1],[Q,1],[Q,-1]]) k.vert([0,1,2].map(e=>R.p[e]+R.n[e]*.003+l[e]*w*s),R.n,c); k.idx.push(i,i+1,i+2,i,i+2,i+3); };
  const v0=.62, N=11, rayos=[]; for(let i=0;i<N;i++){ let a=i/N*Math.PI*2+rnd()*.35, x=0, v=0; const pts=[[0,v0]]; const largo=.7+rnd()*.8; for(let j=0;j<5;j++){ a+=(rnd()-.5)*.55; const l=(.05+.035*j)*largo; x+=Math.cos(a)*l*.9; v+=Math.sin(a)*l*1.5; pts.push([x,v0+v]); } for(let j=0;j<5;j++) linea(pts[j],pts[j+1],.0055-j*.0008,j<3?BL:BM); rayos.push(pts); }
  for(const [an,w] of [[1,.004],[2,.0035],[3,.003]]) for(let i=0;i<N;i++) if(rnd()<.92-an*.12) linea(rayos[i][an],rayos[(i+1)%N][an],w,an<2?BL:BM); }

// lo mismo en una ventana del costado: rj.pano dice cuál, rj.s de qué lado, y las rajas terminan en el marco
function telaranaLado(k,B,T,rj){ const b=T.cab.planta, {q0,q1,x0,x1}=panos(T.nombre)[rj.pano], rnd=(s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; })(rj.sem), BL=C(.86,.9,.92,MAT.pintura), BM=C(.5,.54,.56,MAT.pintura);
  const cx=lim(rj.x,x1+.16,x0-.16), v0=lim(vDeY(B,b.deX(cx),rj.y),.25,.72), dentro=([x,v])=>x>x1+.02&&x<x0-.02&&v>.075&&v<.91, enV=([x,v])=>{ const r=B(lim(b.deX(x),q0+.0005,q1-.0005),v); return rj.s<0?enLado(r,-1):r; };
  const linea=(A,Z,w,c)=>{ const P=enV(A), Q=enV(Z), t=sub(Q.p,P.p); if(Math.hypot(...t)<.004) return; const l=norm(cruz(P.n,t)), i=k.nv; for(const [R,s] of [[P,-1],[P,1],[Q,1],[Q,-1]]) k.vert([0,1,2].map(e=>R.p[e]+R.n[e]*.003+l[e]*w*s),R.n,c); k.idx.push(i,i+1,i+2,i,i+2,i+3); };
  const N=11, alto=.42, rayos=[]; for(let i=0;i<N;i++){ let a=i/N*Math.PI*2+rnd()*.35, p=[cx,v0]; const pts=[p], largo=.75+rnd()*.8; for(let j=0;j<6;j++){ a+=(rnd()-.5)*.5; const l=(.035+.022*j)*largo; let q=[p[0]+Math.cos(a)*l,p[1]+Math.sin(a)*l/alto], f=1; if(!dentro(q)){ for(;f>0&&!dentro(q);f-=.1) q=[p[0]+Math.cos(a)*l*f,p[1]+Math.sin(a)*l*f/alto]; linea(p,q,.004,BM); break; } linea(p,q,.0055-j*.0007,j<3?BL:BM); pts.push(p=q); } rayos.push(pts); }
  for(const [an,w] of [[1,.004],[2,.0035],[3,.003],[4,.0025]]) for(let i=0;i<N;i++){ const A=rayos[i][an], Z=rayos[(i+1)%N][an]; if(A&&Z&&rnd()<.95-an*.11) linea(A,Z,w,an<2?BL:BM); } }

/* ---------- malla de un carro: color, golpes, vidrios rajados y piezas que ya no tiene ---------- */
const APAGADO={ff:C(.045,.047,.05,MAT.vidrio), fa:C(.10,.012,.010,MAT.vidrio)};
// colores: [principal, segundo (franjas y sombras de tirador), tercero]. sin: piezas que ya no están puestas; apagados: focos rotos; solo: nada más esa pieza
function armar(tipo,colores,golpes=[],rajas=[],{sin=[],apagados=[],solo}={}){
  const O=base(tipo), {T}=O, ve=PIEZAS.map(n=>solo?n===solo:n.startsWith('bajo_')?sin.includes(n.slice(5)):!sin.includes(n));
  // solo los vértices que se usan, con número nuevo
  const nuevo=new Int32Array(O.pz.length).fill(-1), usa=[], idx=[]; for(let t=0;t<O.idx.length;t+=3) if(ve[O.pz[O.idx[t]]]) for(let e=0;e<3;e++){ const v=O.idx[t+e]; if(nuevo[v]<0){ nuevo[v]=usa.length; usa.push(v); } idx.push(nuevo[v]); }
  const n=usa.length, extra=rajas.length?new Taller():null; if(extra) rajas.forEach(r=>telarana(extra,O.B,T,r)); const m=n+(extra?extra.nv:0), pos=new Float32Array(m*3), nor=new Float32Array(m*3), col=new Uint8Array(m*4);
  const c1=colores[0], c2=colores[1]||c1.map(v=>v*.45), c3=colores[2]||c2, pin=[null,c1,c2,c3].map(c=>c&&c.map(v=>Math.round(v*255))), roto=PIEZAS.map(p=>apagados.includes(p)&&APAGADO[p]);
  // un parachoques suelto no tiene corriente: su antiniebla se apaga
  usa.forEach((v,i)=>{ for(let e=0;e<3;e++){ pos[i*3+e]=O.pos[v*3+e]; nor[i*3+e]=O.nor[v*3+e]; } const niebla=O.pz[v]===PZ.pf&&O.col[v*4+3]===FARO[3]&&(solo||apagados.includes('ff')), c=roto[O.pz[v]]||(niebla?APAGADO.ff:pin[O.pint[v]]); for(let e=0;e<4;e++) col[i*4+e]=O.col[v*4+e]; if(c) for(let e=0;e<c.length;e++) col[i*4+e]=c[e]; });
  if(extra){ pos.set(extra.pos,n*3); nor.set(extra.nor,n*3); col.set(extra.col,n*4); for(const i of extra.idx) idx.push(i+n); }
  if(golpes.length){ const D=hundir(T,golpes), e=.006, y0=T.base.lata, adentro=PZ.bajo_pf;
    for(let i=0;i<m;i++){ if(i<n&&O.pz[usa[i]]>=adentro) continue; const j=i*3, p=[pos[j],pos[j+1],pos[j+2]]; if(!golpes.some(g=>(g.d||p[1]>=y0)&&lejosDe(g,p)<2.6)) continue;
      const no=[nor[j],nor[j+1],nor[j+2]], u=norm(Math.abs(no[1])>.8?cruz([1,0,0],no):cruz([0,1,0],no)), w=cruz(no,u), q=D(p), a=D([p[0]+u[0]*e,p[1]+u[1]*e,p[2]+u[2]*e]), b=D([p[0]+w[0]*e,p[1]+w[1]*e,p[2]+w[2]*e]);
      let nn=norm(cruz(sub(a,q),sub(b,q))); if(punto(nn,no)<0) nn=nn.map(v=>-v); pos.set(q,j); nor.set(nn,j);
      if(i<n&&O.pint[usa[i]]===1){ // pintura raspada donde pegó
        let ra=0, qm=0; for(const g of golpes){ const d=lejosDe(g,p); if(g.d||Math.abs(p[1]-g.y)<.2) ra=Math.max(ra,(1-suave(.12,.62,d))*(.35+.65*Math.abs(tri(p[0]*4.3+p[1]*(g.d?5.7:0)+p[2]*7.1+g.sem)))); if(g.quema) qm=Math.max(qm,g.quema*(1-suave(.12,.60,d))); }
        if(ra>.05||qm>.02) for(let e2=0;e2<3;e2++){ const c=col[i*4+e2]; col[i*4+e2]=Math.round(mez(mez(c,c*.62+34,ra*.75),16,qm)); } } } }
  return {pos,nor,col,idx,T}; }
function malla(tipo,colores,golpes,rajas,dano){ const a=armar(tipo,colores,golpes,rajas,dano); return fin(Motor.crearMalla(a),a.T); }
// una pieza suelta, abollada como estaba: su malla, su centro y sus medias medidas (en medidas del carro)
function pieza(tipo,colores,nombre,golpes){ const a=armar(tipo,colores,golpes,[],{solo:nombre}), lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(let i=0;i<a.pos.length;i++){ lo[i%3]=Math.min(lo[i%3],a.pos[i]); hi[i%3]=Math.max(hi[i%3],a.pos[i]); }
  return {malla:Motor.crearMalla(a), c:lo.map((v,e)=>(v+hi[e])/2), medio:lo.map((v,e)=>(hi[e]-v)/2)}; }
const tiene=(tipo,nombre)=>nombre==='pa'&&tipo==='pickup'||nombre[0]==='e'||TIPOS[tipo].corte[nombre]!==undefined;
function fin(m,T){ m.largo=T.largo; m.alto=T.alto; m.ancho=T.ancho; m.T=T; return m; }

/* ---------- ruedas de cada modelo ---------- */
const ruedas={}; function rueda(tipo){ return ruedas[tipo]||(ruedas[tipo]={quieta:hacerRueda(TIPOS[tipo].rueda).malla(),girando:hacerRueda({...TIPOS[tipo].rueda,girando:true}).malla()}); }
// lo que queda al aire cuando se sale una rueda: la punta del eje, el disco de freno con su pinza y la maza con sus tornillos
const mazas={}; function maza(tipo){ if(mazas[tipo]) return mazas[tipo]; const {ancho,rin}=TIPOS[tipo].rueda, k=new Taller(), a=ancho/2, r=radioMaza(tipo);
  k.tubo([0,0,-a*1.5],[0,0,-a*.1],.05,HIERRO,10); k.tubo([0,0,-a*.12],[0,0,a*.02],r,METAL,28); k.tubo([0,0,a*.02],[0,0,a*.40],rin*.34,HIERRO,18); k.tubo([0,0,a*.40],[0,0,a*.62],rin*.16,ACERO,12);
  for(let i=0;i<5;i++){ const t=i/5*Math.PI*2, x=Math.cos(t)*rin*.25, y=Math.sin(t)*rin*.25; k.tubo([x,y,a*.38],[x,y,a*.60],.010,CROMO,6); }
  k.caja(-r*1.06,-r*.55,-r*.42,r*.42,-a*.45,a*.30,C(.50,.05,.03,MAT.pintura)); return mazas[tipo]=k.malla(); }
const radioMaza=tipo=>TIPOS[tipo].rueda.rin*.74;
// dónde va cada rueda (centro) en medidas del carro: adelante derecha, adelante izquierda, atrás derecha y atrás izquierda
function puestos(tipo){ const T=TIPOS[tipo]; return T.puestos||(T.puestos=T.ejes.flatMap(x=>LADOS.map(s=>[x,T.yEje,s*(T.cuerpo.planta(T.cuerpo.planta.deX(x)).z-T.rueda.ancho/2-.006)]))); }
// altura de la carrocería a lo largo del carro (capó, vidrio, techo, maleta): ahí cae Capy
function altoEn(tipo,x){ const T=TIPOS[tipo]; T.fPerfil=T.fPerfil||curva(T.perfil); return T.fPerfil(lim(x,T.perfil[0][0],T.perfil[T.perfil.length-1][0])); }

return {TIPOS,hacerRueda,PIEZAS,base,malla,pieza,tiene,donde,pano,rueda,maza,radioMaza,puestos,altoEn,superficie,planta,curva,parche,cinta,disco,rejilla,Taller,PINT,PINT2,PINT3};
})();
