// Convierte los puntos del cuerpo que ve la cámara en la posición de cada hueso.
import {T} from './cuerpo3d.js?v=2';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export class Euro{constructor(min,beta){this.min=min;this.beta=beta;this.x=null;this.dx=0}f(v,dt,esc){if(this.x===null){this.x=v;return v}const a=c=>{const t=1/(6.2832*c);return 1/(1+t/dt)};const d=(v-this.x)/dt/esc;this.dx+=(d-this.dx)*a(1);const c=this.min+this.beta*Math.abs(this.dx);this.x+=(v-this.x)*a(c);return this.x}}
export function rig(meta){
 const J=Object.fromEntries(Object.entries(meta.joints).map(([k,v])=>[k,V(...v)]));const mid=(a,b)=>a.clone().add(b).multiplyScalar(.5);
 const SM=mid(J.shL,J.shR),HM=mid(J.hiL,J.hiR),TOR=SM.distanceTo(HM),ANCHO=J.shL.distanceTo(J.shR),CAD=J.hiL.distanceTo(J.hiR),EM=mid(J.eaL,J.eaR),OREJ=J.eaL.distanceTo(J.eaR);
 let fil=null,prop=null;const reset=()=>{fil=null;prop=null};
 const base=(x,y,z,sx,sy,sz)=>new T.Matrix4().makeBasis(x.clone().multiplyScalar(sx),y.clone().multiplyScalar(sy),z.clone().multiplyScalar(sz));
 const arma=(dst,b,rest,p)=>{const m=b.clone();const t=rest.clone().applyMatrix4(b);m.setPosition(p.x-t.x,p.y-t.y,p.z-t.z);dst.copy(m)};
 const orto=(y,f)=>{const z=f.clone().addScaledVector(y,-f.dot(y));if(z.lengthSq()<1e-6)z.set(0,0,1).addScaledVector(y,-y.z);z.normalize();const x=y.clone().cross(z).normalize();return[x,z]};
 // marco en reposo * marco actual
 const giro=(Y0,F0,Y1,F1,sc,sl)=>{const[x0,z0]=orto(Y0,F0),[x1,z1]=orto(Y1,F1);const R0=new T.Matrix4().makeBasis(x0,Y0,z0).transpose();return base(x1,Y1,z1,sc,sl,sc).multiply(R0)};
 function neutro(B,vis,cx,cy,esc,yaw,pitch,yc=.86){const R=new T.Matrix4().makeRotationX(pitch).multiply(new T.Matrix4().makeRotationY(yaw));const c=V(0,yc,0);const m=new T.Matrix4().makeTranslation(cx,-cy,0).multiply(new T.Matrix4().makeScale(esc,esc,esc)).multiply(R).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,0));for(const b of B)b.copy(m);vis.fill(1)}
 // lm: puntos en pixeles de pantalla {x,y,v}; w: puntos 3D en metros
 function ajustar(B,vis,lm,w,dt,W,espejo){
  if(!fil)fil=lm.map(()=>[new Euro(1.6,2.2),new Euro(1.6,2.2),new Euro(.8,1.2)]);
  const quiere=[11,12,23,24],pr=[[11,12],[23,24],[11,23],[12,24],[11,24],[12,23]];let n=0,d=0;
  for(const[a,b]of pr){const p=(lm[a].x-lm[b].x)**2+(lm[a].y-lm[b].y)**2,q=(w[a].x-w[b].x)**2+(w[a].y-w[b].y)**2;n+=p;d+=q}
  let s=Math.sqrt(n/Math.max(d,1e-4));if(!prop)prop={s,sx:1,hx:1,he:1};prop.s+=(s-prop.s)*Math.min(1,dt*10);s=prop.s;
  const P=lm.map((p,i)=>V(fil[i][0].f(p.x,dt,W),-fil[i][1].f(p.y,dt,W),fil[i][2].f(-w[i].z,dt,1)*s));
  const sL=P[11],sR=P[12],hL=P[23],hR=P[24],sm=mid(sL,sR),hm=mid(hL,hR);
  const up=sm.clone().sub(hm),alto=up.length();up.normalize();const e=alto/TOR;
  const lat=(a,b)=>{const x=a.clone().sub(b);x.addScaledVector(up,-x.dot(up));return x.normalize()};
  const lerp=(k,v,q=3)=>prop[k]+=(v-prop[k])*Math.min(1,dt*q);const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  lerp('sx',cl(.35+.65*sL.distanceTo(sR)/ANCHO/e,.82,1.28));lerp('hx',cl(.55+.45*hL.distanceTo(hR)/CAD/e,.85,1.25));
  const xs=lat(sL,sR),xh=lat(hL,hR),zs=xs.clone().cross(up),zh=xh.clone().cross(up),fondo=e*Math.sqrt((prop.sx+prop.hx)/2);
  // la inclinación propia de los hombros se conserva en parte
  const incl=sL.clone().sub(sR).normalize(),Yc=zs.clone().cross(incl).normalize().lerp(up,.5).normalize();const xc=Yc.clone().cross(zs).normalize();
  arma(B[1],base(xc,up,zs,e*prop.sx,e,fondo),SM,sm);arma(B[2],base(xh,up,zh,e*prop.hx,e,fondo),HM,hm);
  // cabeza
  const eL=P[7],eR=P[8],em=mid(eL,eR),nz=P[0].clone().sub(em),hx=eL.clone().sub(eR),od=hx.length();lerp('he',cl(.4+.6*od/OREJ/e,.8,1.3));
  const X=hx.normalize(),Nz=nz.addScaledVector(X,-nz.dot(X)).normalize();const n0=J.nose.clone().sub(EM);n0.x=0;n0.normalize();
  const Yh=Nz.clone().cross(X).normalize();const y0=n0.clone().cross(V(1,0,0)).normalize();const M0=new T.Matrix4().makeBasis(V(1,0,0),y0,n0).transpose();const he=e*prop.he*1.1;
  arma(B[0],base(X,Yh,Nz,he,he,he).multiply(M0),EM,em);
  const gr=e*(prop.sx*.5+.5);
  for(const[S,o,sh,el,wr,ix,pk,hi,kn,an,he_,to]of[['L',3,11,13,15,19,17,23,25,27,29,31],['R',6,12,14,16,20,18,24,26,28,30,32]]){const sg=S==='L'?1:-1;
   const a=P[sh],b=P[el],c=P[wr],u0=J['sh'+S].clone().sub(J['el'+S]),u1=a.clone().sub(b),f0=J['el'+S].clone().sub(J['wr'+S]),f1=b.clone().sub(c),lu=u1.length(),lf=f1.length();const lu0=u0.length(),lf0=f0.length();u0.normalize();u1.normalize();f0.normalize();f1.normalize();
   // el codo dobla hacia adelante: el antebrazo indica dónde está el frente del brazo
   const pe=f1.clone().negate();pe.addScaledVector(u1,-pe.dot(u1));const k=T.MathUtils.smoothstep(pe.length(),.15,.5);const fr=zs.clone().multiplyScalar(1-k).add(pe.normalize().multiplyScalar(k));
   arma(B[o],giro(u0,V(0,0,1),u1,fr,cl(gr,.1,1e4),lu/lu0),J['sh'+S],a);
   const li=P[ix].clone().sub(P[pk]).multiplyScalar(sg);li.addScaledVector(f1,-li.dot(f1));const latB=u1.clone().cross(fr).normalize();const x1=latB.addScaledVector(f1,-latB.dot(f1));if(x1.lengthSq()<.02)x1.copy(xs);x1.normalize();
   const mano=li.lengthSq()>1?li.normalize():x1.clone();const mitad=x1.clone().add(mano.clone().multiplyScalar(.6));if(mitad.lengthSq()<.05)mitad.copy(x1);const frf=mitad.cross(f1).normalize();
   arma(B[o+1],giro(f0,V(0,0,1),f1,frf,gr,lf/lf0),J['el'+S],b);
   const m0=J['wr'+S].clone().sub(mid(J['in'+S],J['pi'+S])),m1=c.clone().sub(mid(P[ix],P[pk]));const lm0=m0.length();let lm1=m1.length();m0.normalize();m1.lengthSq()>1?m1.normalize():m1.copy(f1);const mk=cl(lm1/lm0,.8*gr,1.25*gr);const mx=li.lengthSq()>.5?li.clone():x1;const fm=mx.addScaledVector(m1,-mx.dot(m1)).cross(m1).normalize();
   arma(B[o+2],giro(m0,V(0,0,1),m1,fm,mk,mk),J['wr'+S],c);
   const h=P[hi],q=P[kn],t=P[an],t0=J['hi'+S].clone().sub(J['kn'+S]),t1=h.clone().sub(q),g0=J['kn'+S].clone().sub(J['an'+S]),g1=q.clone().sub(t),lt=t1.length()/t0.length(),lg=g1.length()/g0.length();t0.normalize();t1.normalize();g0.normalize();g1.normalize();
   const pi=g1.clone();pi.addScaledVector(t1,-pi.dot(t1));const kk=T.MathUtils.smoothstep(pi.length(),.2,.55);const ft=zh.clone().multiplyScalar(1-kk).add(pi.normalize().multiplyScalar(kk));
   arma(B[o+6],giro(t0,V(0,0,1),t1,ft,gr,lt),J['hi'+S],h);
   const pie=P[to].clone().sub(P[he_]);const pf=pie.clone().addScaledVector(g1,-pie.dot(g1));const fs=ft.clone().addScaledVector(g1,-ft.dot(g1)).normalize();if(pf.lengthSq()>1)fs.add(pf.normalize().multiplyScalar(.7));
   arma(B[o+7],giro(g0,V(0,0,1),g1,fs,gr,lg),J['kn'+S],q);
   const p0=J['he'+S].clone().sub(J['to'+S]).normalize(),p1=pie.negate();const lp=cl(p1.length()/J['he'+S].distanceTo(J['to'+S]),.75*gr,1.2*gr);p1.lengthSq()>1?p1.normalize():p1.copy(zh).negate();
   arma(B[o+8],giro(p0,V(0,1,0),p1,g1,lp,lp),J['an'+S],t);
   const vv=(...i)=>Math.min(...i.map(j=>lm[j].v));const pon=(i,v)=>{vis[i]+=((v>(vis[i]>.5?.25:.45)?1:0)-vis[i])*Math.min(1,dt*8)};
   pon(o,vv(sh,el));pon(o+1,vv(el,wr));pon(o+2,vv(el,wr));pon(o+6,vv(hi,kn));pon(o+7,vv(kn,an));pon(o+8,vv(an,to))}
  vis[0]=vis[1]=vis[2]=1;
  if(espejo!==null){const M=new T.Matrix4().makeTranslation(espejo,0,0).multiply(new T.Matrix4().makeScale(-1,1,1));for(const b of B)b.premultiply(M)}
  return gr}
 return{neutro,ajustar,reset,J}}
