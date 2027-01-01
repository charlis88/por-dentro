'use strict';
/* CORROE: lo que le pasa al piso cuando el ácido (o la lava) no le pega al robot. El ácido hierve, se come el asfalto poquito a poco, lo hunde y deja el hueco con costra.
   Corre solo desde que cae, así los dos teléfonos lo ven igual. */
const Corroe=(()=>{
const V=(x,y,z)=>new THREE.Vector3(x,y,z),{lim,suave}=Pista,az=v=>(Math.random()-.5)*2*v,TA=2.3,N=26,NP=7,L=[]; let E=null,ord=0;
const RU='float hC(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float rC(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hC(i),hC(i+vec2(1,0)),f.x),mix(hC(i+vec2(0,1)),hC(i+vec2(1,1)),f.x),f.y);}\n';
function nueva(){ const g=new THREE.PlaneGeometry(TA*2,TA*2,N,N).rotateX(-Math.PI/2),m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7,uniforms:{t:{value:0},R:{value:.3},A:{value:1},s:{value:0},lv:{value:0},q0:{value:0}},
  vertexShader:'varying vec2 q;varying vec3 w;void main(){q=position.xz;vec4 k=modelMatrix*vec4(position,1.);w=k.xyz;gl_Position=projectionMatrix*viewMatrix*k;}',
  fragmentShader:RU+`uniform float t,R,A,s,lv,q0;varying vec2 q;varying vec3 w;
// burbujas: cada celda tiene una que crece y revienta
vec2 bu(vec2 p,float v){ vec2 i=floor(p),f=fract(p); float h=0.,a=0.; for(int x=-1;x<2;x++) for(int y=-1;y<2;y++){ vec2 o=vec2(float(x),float(y)),c=i+o+s; float z=hC(c),k=fract(t*v*(.5+z)+z*9.),r=.44*sqrt(k)*step(.25,hC(c+3.)); float d=length(o+.5+.34*(vec2(hC(c+7.),hC(c+13.))-.5)*2.-f); if(d<r){ float e=d/r; h=max(h,sqrt(1.-e*e)*r*2.); a=max(a,smoothstep(.72,.98,e)*(1.-k*.5)); } } return vec2(h,a); }
void main(){ float g=atan(q.y,q.x); vec2 c=vec2(cos(g),sin(g)); float d=length(q)/R; d*=1.+.62*(rC(c*1.9+s)-.5)+.34*(rC(c*5.1-s)-.5)+.16*(rC(q*9.+s)-.5);
 float n=rC(q*5.+s)*.55+rC(q*13.-s)*.30+rC(q*31.)*.15;
 // el piso comido: negro y poroso en el centro, costra pálida en la orilla
 float co=smoothstep(1.34,.86,d),ori=smoothstep(.13,.0,abs(d-1.05-.16*(n-.5))); float pori=smoothstep(.40,.24,rC(q*17.+s*2.))*smoothstep(1.75,1.0,d);
 vec3 b=mix(vec3(.030,.031,.026),vec3(.010,.011,.008),pori); b=mix(b,mix(vec3(.30,.33,.13),vec3(.045,.028,.022),lv),ori*.75*(.5+.8*n)); float al=max(co*(.80+.2*n),max(ori*.85,pori*.75))*q0;
 // lo líquido
 float liq=smoothstep(1.0,.90,d+.16*(n-.5))*smoothstep(.02,.25,A); vec2 B=bu(q*5.2,1.1),B2=bu(q*11.+3.,1.7); float h=B.x+.5*B2.x,e=.02; float hx=bu(q*5.2+vec2(e*5.2,0.),1.1).x-B.x,hy=bu(q*5.2+vec2(0.,e*5.2),1.1).x-B.x; vec3 No=normalize(vec3(-hx*5.-(rC(q*7.+t*.8)-.5)*.35,1.,-hy*5.-(rC(q*7.+9.-t*.7)-.5)*.35)),Vi=normalize(cameraPosition-w); float fr=pow(1.-max(0.,dot(No,Vi)),4.),sp=pow(max(0.,dot(reflect(-Vi,No),normalize(vec3(.52,.62,.42)))),90.);
 float pro=smoothstep(1.,.2,d); vec3 v=mix(vec3(.20,.46,.01),vec3(.07,.24,.004),pro*(.5+.5*n)); v=mix(v,vec3(.52,.86,.12),clamp(.34*B.y+.45*B2.y,0.,1.)); v*=.75+.55*A; v+=vec3(.55,.68,.60)*fr*.55+sp*1.6; v=mix(v,vec3(.10,.17,.02),(1.-A)*.7);
 vec2 p=q*2.1+.5*vec2(rC(q*1.6+t*.3),rC(q*1.6+7.-t*.25)); float a=rC(p)*.6+rC(p*2.7)*.4,ve=1.-smoothstep(0.,.10+.12*A,abs(a-.5)),H=A*(.45+.9*ve)*clamp(1.35-d,0.,1.); vec3 l=vec3(.022,.017,.015)*(.6+a)+vec3(1.15,.10,.004)*smoothstep(.12,.7,H)+vec3(1.3,.55,.05)*pow(max(H-.35,0.),1.5)*2.; v=mix(v,l,lv); liq=mix(liq,smoothstep(1.,.9,d),lv);
 b+=vec3(1.1,.10,.005)*lv*A*smoothstep(.10,0.,abs(d-1.))*.8;
 gl_FragColor=vec4(mix(b,v,liq),max(al,liq*.97)); if(gl_FragColor.a<.01) discard;
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`})); m.visible=false; m.frustumCulled=false; m.renderOrder=2; E.add(m); return {m,t:0,viva:false,tam:1,lv:0,x:0,z:0,ty:0,h:0,o:0,r:.3}; }
function iniciar(e){ E=e; for(let i=0;i<NP;i++) L.push(nueva()); }
const dentro=(x,z)=>{ const a=Luchador.enCancha(V(x,0,z),[0,0]); return isFinite(x+z)&&Math.abs(a[0])<95&&a[1]>-11&&a[1]<11.8; };
/* cae en (x,z). tam: qué tanto cayó. lv: 1 si es lava */
function pon(p,tam=1,lv=0){ if(!L.length||!dentro(p.x,p.z)) return; let l=L.find(q=>q.viva&&q.lv===lv&&q.t<5&&Math.hypot(q.x-p.x,q.z-p.z)<.75*q.tam); if(l){ l.tam=Math.min(1.45,l.tam+.28*tam); l.t=Math.min(l.t,1.2); return l; }
  l=L.find(q=>!q.m.visible)||L.reduce((a,b)=>a.o<b.o?a:b); Object.assign(l,{viva:true,t:0,tam,lv,x:p.x,z:p.z,ty:0,h:0,o:++ord,r:.2,so:0,hu:1}); const u=l.m.material.uniforms; u.s.value=Math.random()*40; u.lv.value=lv; u.A.value=1; l.m.visible=true; return l; }
const radio=l=>l.tam*(.34+.62*(1-Math.exp(-l.t/1.5)));
function malla(l){ const P=l.m.geometry.attributes.position,a=P.array,y0=Luchador.plano(l.x,l.z),hh=Roto.hondo(l.x,l.z),niv=y0-hh*.62; l.m.position.set(l.x,y0,l.z); for(let i=0;i<a.length;i+=3) a[i+1]=Math.max(Luchador.suelo(l.x+a[i],l.z+a[i+2])+.018,niv)-y0; P.needsUpdate=true; }
const DURA=7.5; function paso(dt){ for(const l of L){ if(!l.viva) continue; l.t+=dt; const u=l.m.material.uniforms,A=1-suave(DURA*.5,DURA,l.t),r=l.r=radio(l); u.t.value+=dt*(.35+.65*A); u.R.value=r; u.A.value=A; u.q0.value=suave(0,.5,l.t);
    // se lo va comiendo: primero un hoyito y después más hondo
    if(l.tam>.55&&l.h<1&&l.t>.55){ l.h=1; Roto.hundir(l.x,l.z,.62*l.tam,.10,true); l.ty=0; } if(l.tam>.55&&l.h<2&&l.t>1.5){ l.h=2; Roto.hundir(l.x,l.z,.86*l.tam,.20,true); l.ty=0; if(!l.lv) Efectos.trozos(V(l.x,Luchador.suelo(l.x,l.z)+.15,l.z),V(0,2.2,0),5,[.05,.055,.04],Luchador.S); } if(l.tam>.55&&l.h<3&&l.t>2.8){ l.h=3; Roto.hundir(l.x,l.z,.98*l.tam,.30,true); l.ty=0; }
    if((l.ty-=dt)<0){ l.ty=.3; malla(l); }
    const pt=k=>{ const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r*k,x=l.x+Math.cos(a)*d,z=l.z+Math.sin(a)*d; return V(x,Math.max(Luchador.suelo(x,z),Luchador.plano(l.x,l.z)-Roto.hondo(l.x,l.z)*.62)+.05,z); };
    if(Math.random()<dt*(5+17*A)*l.tam*(l.hu||1)){ const g=.10+.08*Math.random(); Efectos.humo(pt(.95),V(az(.25),.9+1.1*A,az(.25)),{tam:.20+.16*A,crece:1.1+.5*A,vida:1.5+.8*A,a:.13+.19*A,color:l.lv?[g,g*.96,g*.94]:Math.random()<.5?[.58,.74,.34]:[.72,.76,.66],sube:1.2,largo:true}); }
    if(A>.25&&Math.random()<dt*16*A*l.tam){ const v=V(az(.8),1.3+Math.random()*1.9,az(.8)); if(l.lv) Mega.gota(pt(.8),v,.014+Math.random()*.03); else Danos.gota(pt(.8),v,'acido',.0095); }
    if((l.so-=dt)<0&&A>.1){ l.so=1.5; Sonido.toca('corroe',(l.lv?.35:.75)*A*Math.min(1,l.tam),l.lv?.6:.9+Math.random()*.25); }
    if(l.t>DURA){ l.viva=false; malla(l); } } }
const hoyo=(x,z,r)=>{ for(const l of L) if(l.m.visible&&Math.hypot(l.x-x,l.z-z)<r+l.r*.6){ l.viva=false; l.m.visible=false; } };
function limpiar(){ for(const l of L){ l.viva=false; l.m.visible=false; } }
return {iniciar,pon,paso,hoyo,limpiar,L};
})();
