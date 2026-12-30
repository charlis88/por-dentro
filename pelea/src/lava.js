'use strict';
/* LAVA: el piso debajo de la bola de energía. Mientras más tiempo la sostiene, más se calienta: primero se oscurece y humea, después se le abren grietas al rojo,
   se vuelve líquido, burbujea y se va extendiendo. Cuando la bola sale, se enfría y queda la costra. */
const Lava=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{lim,suave}=Pista,az=v=>(Math.random()-.5)*2*v,TA=7,N=34,L=[];
const RU='float hL(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float ruL(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hL(i),hL(i+vec2(1,0)),f.x),mix(hL(i+vec2(0,1)),hL(i+vec2(1,1)),f.x),f.y);}\n';
function iniciar(E){ for(let i=0;i<2;i++){ const g=new THREE.PlaneGeometry(TA*2,TA*2,N,N).rotateX(-Math.PI/2); const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-8,uniforms:{t:{value:0},R:{value:1},T:{value:0},m:{value:0},q0:{value:0},s:{value:0}},
  vertexShader:RU+'uniform float t,T,m;varying vec2 q;void main(){q=position.xz;vec3 p=position;p.y+=.07*T*m*smoothstep(.55,.95,ruL(q*1.9+vec2(0.,t*.7)))*smoothstep(5.,1.,length(q));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:RU+`uniform float t,R,T,m,q0,s;varying vec2 q;
void main(){ float g=atan(q.y,q.x); vec2 c=vec2(cos(g),sin(g)); float d=length(q)/R; d*=1.+.42*(ruL(c*2.1+s)-.5)+.20*(ruL(c*5.7-s)-.5)+.07*(ruL(q*4.)-.5);
 // lo líquido: placas oscuras que flotan y se mueven sobre metal y asfalto al rojo
 vec2 w=q*.95+s; vec2 p=w+.75*vec2(ruL(w*.8+t*.16),ruL(w*.8+7.-t*.13)); float a=ruL(p*1.5)*.60+ruL(p*3.6+t*.12)*.28+ruL(p*9.)*.12;
 float vena=1.-smoothstep(.0,.13+.05*T,abs(a-.5)),H=T*clamp(1.28-d*.95,0.,1.2); float h=H*(.30+.85*vena+.35*ruL(p*2.1-t*.2))*smoothstep(0.,.5,m+.25);
 vec3 r=vec3(.020,.016,.015)*(.6+.9*a)+vec3(1.15,.085,.004)*smoothstep(.10,.75,h)+vec3(1.25,.50,.045)*pow(max(h-.30,0.),1.6)*1.5+vec3(1.1,.9,.55)*pow(max(h-.80,0.),2.)*2.2;
 r+=vec3(.16,.17,.19)*pow(1.-abs(a-.42)*2.,14.)*(1.-T)*m; // brillo de la costra ya fría
 float liq=smoothstep(1.02,.90,d)*m;
 // alrededor: asfalto quemado con grietas encendidas
 float n=ruL(q*1.35+s*3.)*.7+ruL(q*3.7)*.3,gr=(1.-smoothstep(0.,.030+.02*T,abs(n-.5)))*smoothstep(1.75,.75,d); float qu=q0*smoothstep(1.65,.55,d)*(.72+.22*ruL(q*6.));
 vec3 b=vec3(.016,.013,.012)+vec3(1.5,.20,.012)*gr*T*T*1.5; float al=max(qu,gr*min(1.,T*1.6));
 float bor=smoothstep(.16,.0,abs(d-.96))*m*T; b+=vec3(1.3,.16,.01)*bor*.55; al=max(al,bor*.8);
 gl_FragColor=vec4(mix(b,r,liq),max(al,liq*.985));
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`})); m.visible=false; m.frustumCulled=false; m.renderOrder=2; E.add(m); L.push({m,i,x:0,z:0,cal:0,T:0,q:0,on:0,ty:0,hd:0,s0:0}); } }
/* la bola calienta el piso que tiene debajo. k: qué tan llena está; en el aire llega menos calor */
function calienta(i,p,k,dt){ const l=L[i]; if(!l) return; const al=p.y-Luchador.suelo(p.x,p.z),f=(.25+.75*k)*(1-.62*suave(2.6,8,al)); if(!l.on&&(l.T<.25||Math.hypot(p.x-l.x,p.z-l.z)>2.5)){ l.x=p.x; l.z=p.z; l.cal=l.q=l.T=0; l.hd=0; l.m.material.uniforms.s.value=Math.random()*30; l.ty=0; } l.on=2; l.cal=Math.min(60,l.cal+dt*f); const c=Math.min(1,dt*.30); l.x+=(p.x-l.x)*c; l.z+=(p.z-l.z)*c; l.al=al; }
const radio=l=>.9+4.3*(1-Math.exp(-l.cal/7.5)),punto=(l,k=.8)=>{ const a=Math.random()*6.283,d=Math.sqrt(Math.random())*radio(l)*k,x=l.x+Math.cos(a)*d,z=l.z+Math.sin(a)*d; return V(x,altura(l,x,z)+.05,z); };
const altura=(l,x,z)=>Math.max(Luchador.suelo(x,z)+.025,l.niv||-99);
function malla(l){ const P=l.m.geometry.attributes.position,a=P.array; l.niv=Luchador.plano(l.x,l.z)-Roto.hondo(l.x,l.z)*.52; const y0=Luchador.plano(l.x,l.z); l.m.position.set(l.x,y0,l.z); for(let i=0;i<a.length;i+=3){ const x=l.x+a[i],z=l.z+a[i+2],s=Luchador.suelo(x,z)+.02; a[i+1]=Math.max(s,Math.min(l.niv,s+.5))-y0; } P.needsUpdate=true; }
function paso(dt){ for(const l of L){ if(!l.on&&!l.m.visible) continue; const on=l.on>0; l.on=Math.max(0,l.on-1); const u=l.m.material.uniforms,me=suave(1.0,3.6,l.cal); if(on) l.T+=(suave(.25,5.5,l.cal)-l.T)*Math.min(1,dt*2.5); else l.T=Math.max(0,l.T-dt*(.045+.05*l.T)); l.q=Math.max(l.q,suave(0,1.3,l.cal)*.88); l.m.visible=l.q>.02; u.t.value+=dt*(.25+1.5*l.T); u.R.value=radio(l); u.T.value=l.T; u.m.value=me; u.q0.value=l.q; if((l.ty-=dt)<0){ l.ty=on?.16:1.2; malla(l); }
    if(l.T<.04&&!on) continue; const y=V(l.x,0,l.z),T=l.T,ce=on?1:.55;
    // el piso cede dos veces: cuando empieza a ablandarse y cuando ya es líquido
    if(on&&l.hd<1&&l.cal>1.5){ l.hd=1; Roto.hundir(l.x,l.z,1.7,.24); l.ty=0; Efectos.trozos(V(l.x,Luchador.suelo(l.x,l.z)+.2,l.z),V(0,3.5,0),16,[.05,.05,.055],Luchador.S); Sonido.toca('grava',.9,.55); Sonido.toca('encien',.7,.6); }
    if(on&&l.hd<2&&l.cal>6){ l.hd=2; Roto.hundir(l.x,l.z,2.6,.46); l.ty=0; Sonido.toca('grava',1.1,.42); Sonido.toca('caida',.6,.5); for(let i=0;i<14;i++) Mega.gota(punto(l),V(az(2.2),3+Math.random()*3,az(2.2)),.03+Math.random()*.05); }
    // humo negro que se vuelve gris, burbujas que revientan y llamitas en el borde
    for(let i=0;i<3;i++) if(Math.random()<dt*(9+13*T)*ce){ const p=punto(l,1.05),g=.055+.11*Math.random()+.10*(1-T); Efectos.humo(p,V(az(.35),1.3+1.3*T,az(.35)),{tam:.45+.45*T,crece:1.3+.9*T,vida:2.2+.9*T,a:.29+.08*T,color:[g,g*.97,g*.95],sube:2.0,largo:true}); }
    if(T>.35&&Math.random()<dt*22*me*T*ce) Mega.gota(punto(l,.7),V(az(1.1),1.4+Math.random()*2.8*T,az(1.1)),.018+Math.random()**2*.050);
    if(T>.25&&Math.random()<dt*30*T*ce){ const p=punto(l,.9); Efectos.humo(p,V(az(.3),1.8+Math.random()*2,az(.3)),{tam:.035+Math.random()*.03,crece:-.02,vida:.9,a:.9,color:[2.2,.62,.10],sube:1.4}); }
    if(on&&l.cal>4&&(l.s0-=dt)<0){ l.s0=.55+Math.random()*.5; const a=Math.random()*6.283,r=radio(l)*(.85+Math.random()*.2),x=l.x+Math.cos(a)*r,z=l.z+Math.sin(a)*r; Energia.fuego(V(x,Luchador.suelo(x,z),z),.22+.22*Math.random(),1.5+Math.random()); Sonido.toca('grava',.30+.35*T,.36+Math.random()*.12); if(Math.random()<.4) Sonido.toca('corto',.25,.35); } } }
const calor=()=>{ let m=0; for(const l of L) if(l.on) m=Math.max(m,l.T); return m; };
const hoyo=(x,z,r)=>{ for(const l of L) if(l.m.visible&&Math.hypot(l.x-x,l.z-z)<r+radio(l)*.6){ l.on=0; l.cal=l.T=l.q=0; l.m.visible=false; } };
function limpiar(){ for(const l of L){ l.on=0; l.cal=l.T=l.q=0; l.m.visible=false; } }
return {hoyo,iniciar,calienta,paso,calor,limpiar,L};
})();
