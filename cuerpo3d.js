// Dibuja la anatomía: carga los modelos, los sombrea y los deforma según la postura.
import * as T from './lib/three.module.min.js';
export {T};
const PAL={bone:[[.90,.83,.70],[.66,.50,.34],.55,.5,55],cart:[[.78,.85,.84],[.62,.72,.74],.3,.25,40],tooth:[[.96,.94,.87],[.86,.78,.62],.2,.1,40],
muscle:[[.56,.15,.12],[.30,.05,.045],.5,1.3,0],sheet:[[.54,.17,.13],[.34,.07,.06],.5,1.2,0],tendon:[[.90,.85,.76],[.76,.68,.58],.35,.7,0],
artery:[[.78,.05,.04],[.52,.02,.02],.25,.25,70],vein:[[.15,.21,.56],[.09,.12,.36],.25,.25,70],heart:[[.60,.09,.07],[.86,.60,.32],.24,.8,34],
lung:[[.86,.47,.45],[.60,.29,.31],.46,.22,70],liver:[[.44,.105,.07],[.30,.055,.045],.2,.3,60],brain:[[.88,.64,.60],[.72,.34,.34],.26,.5,60],
cerebellum:[[.80,.52,.48],[.55,.26,.26],.3,1.6,130],nerve:[[.93,.86,.64],[.80,.66,.44],.35,.4,60],eye:[[.95,.93,.90],[.85,.55,.50],.08,.05,50],
trachea:[[.88,.76,.70],[.74,.48,.44],.3,.5,60],bronchi:[[.93,.82,.72],[.80,.58,.50],.35,.4,60],eso:[[.72,.38,.34],[.52,.22,.2],.3,.6,60],
stomach:[[.86,.53,.45],[.66,.28,.25],.22,.5,38],gall:[[.26,.48,.18],[.16,.30,.10],.15,.3,50],pancreas:[[.92,.71,.46],[.76,.46,.28],.35,1.6,130],
spleen:[[.44,.10,.19],[.28,.05,.12],.2,.4,55],kidney:[[.54,.17,.13],[.36,.08,.07],.2,.35,55],adrenal:[[.94,.76,.38],[.78,.52,.2],.35,1,90],
ureter:[[.92,.82,.62],[.8,.6,.4],.35,.3,50],bladder:[[.88,.64,.54],[.70,.38,.34],.22,.4,45],gut:[[.90,.57,.50],[.70,.30,.28],.2,.6,55],
colon:[[.80,.49,.40],[.58,.28,.22],.25,.7,50],thymus:[[.90,.66,.54],[.74,.42,.36],.35,1.2,100],tongue:[[.82,.34,.34],[.62,.18,.2],.3,1.2,150],skin:[[.8,.6,.5],[.8,.6,.5],.5,0,40]};
const ESTILOS=['bone','cart','tooth','muscle','sheet','tendon','artery','vein','heart','lung','liver','brain','cerebellum','nerve','eye','trachea','bronchi','eso','stomach','gall','pancreas','spleen','kidney','adrenal','ureter','bladder','gut','colon','thymus','tongue','skin'];
const VS=`precision highp float;precision highp int;
in vec4 aP,aN,aT,aBi,aBw,aId;uniform mat4 uB[NSX];uniform vec4 uCaja;uniform mat4 projectionMatrix;uniform float uVent,uAuri,uAire,uTime;uniform vec3 uCor;uniform float uVis[NSX];uniform vec3 uSA[NSX],uSB[NSX];uniform float uSR[NSX],uEsc;out float vQ;
out vec3 vN,vT,vW;out float vAO,vF,vTd,vSeg;flat out int vSt;flat out int vK;flat out int vSd;out vec3 vR;
void main(){vec3 r=aP.xyz*uCaja.w+uCaja.xyz;int st=int(aId.y+.5);vSt=st;vK=int(aId.x+.5);vSd=int(aId.z+.5);vR=r;vec3 n=aN.xyz;
float ch=0.;for(int i=0;i<4;i++)if(int(aBi[i]+.5)==1)ch+=aBw[i];
float vis=0.;for(int i=0;i<4;i++)vis+=aBw[i]*uVis[int(aBi[i]+.5)];vSeg=vis;
bool org=st>=8&&st<=29;
if(st==8||st==6||st==7){vec3 d=r-uCor;float k=st==8?1.:smoothstep(.085,.05,length(d));float up=smoothstep(-.01,.03,d.y);r-=d*k*(uVent*(1.-up)*.11+uAuri*up*.07);r.x+=k*uVent*(1.-up)*.004;}
if(st==9||st==16){vec3 c=vec3(sign(r.x)*.03,1.37,-.06);r+=(r-c)*vec3(.03,.045,.05)*uAire*(st==9?1.:.5);}
else if(!org){float w=ch*smoothstep(1.06,1.2,r.y)*smoothstep(1.46,1.36,r.y);r.z+=w*uAire*.009*smoothstep(-.06,.09,r.z);r.x*=1.+.016*uAire*w;}
if((st==10||st==18||st==19||st==21||st==22||st==23||st==20)||(st==3&&vK==KDIA))r.y-=.010*uAire*smoothstep(.98,1.12,r.y);
if(st==26||st==27||st==18){float s=st==18?.35:1.;r+=n*.0022*s*sin(r.x*70.+r.y*55.+r.z*40.-uTime*1.7);}
if(st==6){float fr=mod(uTime*1.15,1.);float a=aP.w*3.27675;float w=exp(-pow((a-fr*2.1)/.09,2.));r+=n*w*.0011;}
vec4 p=vec4(0);vec3 m=vec3(0);for(int i=0;i<4;i++){mat4 B=uB[int(aBi[i]+.5)];p+=aBw[i]*(B*vec4(r,1));m+=aBw[i]*(mat3(B)*n);}
{int ib=int(aBi.x+.5);vec3 a=uSA[ib],b=uSB[ib]-a;float tt=clamp(dot(r-a,b)/max(dot(b,b),1e-7),0.,1.);vQ=(p.z-(uB[ib]*vec4(a+b*tt,1)).z)/(uEsc*uSR[ib]);}
vN=m;vT=aT.xyz*.9;vTd=aT.w;vAO=max(aN.w,0.);vF=aP.w*3.27675;vW=p.xyz;gl_Position=projectionMatrix*vec4(p.xyz,1);}`;
const COM=`precision highp float;precision highp int;precision highp sampler3D;
uniform vec4 uLens;uniform float uDpr,uMaskOn,uAlt;uniform sampler2D uMask;uniform vec4 uVid;uniform float uMir;
vec2 px(){return vec2(gl_FragCoord.x/uDpr,uAlt-gl_FragCoord.y/uDpr);}
vec2 vuv(vec2 p){vec2 q=(p-uVid.xy)/uVid.zw;if(uMir>.5)q.x=1.-q.x;return q;}
float persona(vec2 p){if(uMaskOn<.5)return 1.;vec2 q=vuv(p);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;vec2 e=vec2(2.5)/uVid.zw;
 return (texture(uMask,q).r*2.+texture(uMask,q+vec2(e.x,0)*2.).r+texture(uMask,q-vec2(e.x,0)*2.).r+texture(uMask,q+vec2(0,e.y)*2.).r+texture(uMask,q-vec2(0,e.y)*2.).r)/6.;}
float lente(vec2 p){return smoothstep(uLens.z,uLens.z-2.5,distance(p,uLens.xy));}`;
const FS=`${COM}
in vec3 vN,vT,vW,vR;in float vAO,vF,vTd,vSeg,vQ;flat in int vSt;flat in int vK;flat in int vSd;out vec4 o;
uniform sampler3D uNoise;uniform vec3 uC1[31],uC2[31],uS[31];uniform float uTime,uEsc,uBrillo,uPulso;uniform int uKeep,uFoco,uSet;uniform float uCorteA,uCorteB,uProf,uInv,uGris;uniform vec2 uAnc;
void main(){
 if(vSeg<.5)discard;if(vSt>2&&(vR.y>uCorteA||vR.y<uCorteB))discard;if(uCorteA<.91&&vSt==0&&(vK==KRAD||vK==KCUB))discard;if(uCorteA>.905&&uCorteA<5.&&vR.y>uCorteA)discard;
 float lim=1.12-uProf*1.8;bool corta=uProf>.012;if(corta&&vQ>lim)discard;bool tapa=corta&&(gl_FrontFacing==(uInv>.5));
 bool eq=vK==uKeep;
 #if MODO==0
 if(uKeep>=0&&!eq)discard;
 #elif MODO==1
 if(uKeep>=0&&eq)discard;
 #endif
 vec2 p=px();float L=lente(p);if(L<.5)discard;
 float per=persona(p);if(per<.12)discard;
 vec3 N=normalize(vN);if(N.z<0.)N=-N;if(tapa)N=vec3(0,0,1);
 #if MODO==3
 o=vec4(float(vK+1)/255.,float(vSd)/255.,float(uSet)/255.,1);return;
 #endif
 #if MODO==1
 float fr=pow(1.-N.z,2.6);vec3 g=vSt==6?vec3(1.,.25,.2):vSt==7?vec3(.35,.5,1.):vSt==30?vec3(.85,.62,.5):vSt<3?vec3(.80,.78,.70):vec3(.95,.55,.48);
 o=vec4(g*(fr*.55+.012)*uBrillo,0);return;
 #endif
 #if MODO==2
 float d=vSt<3?.12+.50*pow(1.-N.z,1.7):.035+.16*pow(1.-N.z,1.6);vec3 tx=texture(uNoise,vR*14.).rgb;d*=.8+.45*tx.r;
 if(vK==KCRA)d*=.42;o=vec4(vec3(.66,.86,1.)*d*uBrillo*(vSt==1?.45:1.),0);return;
 #endif
 int s=vSt;vec3 c1=uC1[s],c2=uC2[s],S=uS[s];float ro=S.x,h,mz;vec3 col;
 if(s>=3&&s<=5){ // músculo: fibras a lo largo
  vec3 q=vec3(vT.x*5.,vT.y*85.,vT.z*85.);float a=texture(uNoise,q).r,b=texture(uNoise,q*vec3(1.6,2.7,2.7)+.3).r;h=a*.65+b*.35;mz=texture(uNoise,vT*9.).r;
  col=mix(c2,c1,smoothstep(.25,.72,h*.75+mz*.3));
  float te=s==3?smoothstep(.74,.95,abs(vTd)+(a-.5)*.18):0.;col=mix(col,vec3(.90,.83,.72)*(.75+.35*b),te);ro=mix(ro,.32,te);
 }else{
  vec3 q=vR*S.z;float a=texture(uNoise,q*.33).r,b=texture(uNoise,q).r,c=texture(uNoise,q*2.7).r;h=b*.6+c*.4;mz=a*.6+b*.4;
  col=mix(c1,c2,smoothstep(.42,.75,mz)*(s==8?.5:s<3?.28:.62));
  if(s==9){float v=texture(uNoise,q*.8+.4).g;col*=.9+.2*smoothstep(.42,.58,v);col=mix(col,vec3(.30,.13,.16),.35*smoothstep(.62,.72,c));}
  if(s==10||s==21||s==22)col*=.88+.24*c;
  if(s==12){h=sin(vR.y*1500.+a*9.)*.5+.5;col*=.72+.4*h;}
  if(s==15)h=mix(h,sin(vR.y*1050.)*.5+.5,.75),col*=.8+.3*h;
  if(s==11||s==18||s==26||s==27||s==25){float v=texture(uNoise,q*.55+.7).g;col=mix(col,vec3(.62,.10,.12),.30*smoothstep(.03,.0,abs(v-.5)));}
  if(s<3)col*=.86+.22*c;
 }
 float gg=0.;
 if(tapa){ // tejido cortado: textura que cambia a medida que se profundiza
  vec3 q=vec3((vW.xy-uAnc)/uEsc,uProf*.22);float a=texture(uNoise,q*vec3(26.,26.,9.)).r,b=texture(uNoise,q*vec3(90.,90.,20.)).r,c=texture(uNoise,q*vec3(170.,170.,40.)).r;float bo=lim-vQ;h=b;
  if(s==0){float mar=smoothstep(.05,.13,bo);col=mix(vec3(.93,.87,.74),mix(vec3(.80,.47,.33),vec3(.93,.74,.52),b*.6+c*.5),mar);gg=mix(.05,.70+.22*(b-.5),mar);}
  else if(s==1){col=vec3(.76,.84,.86);gg=.50;}
  else if(s==2){col=vec3(.95,.92,.84);gg=.04;}
  else if(s>=3&&s<=5){float f=smoothstep(.30,.70,a*.45+c*.55);float te=s==5?1.:s==3?smoothstep(.80,.95,abs(vTd)):0.;col=mix(mix(vec3(.42,.07,.06),vec3(.72,.24,.19),f),vec3(.90,.84,.74),te);gg=mix(.40+.15*f,.13,te);}
  else if(s==6||s==7){float pa=smoothstep(.10,.0,bo);col=mix(s==6?vec3(.50,.02,.02):vec3(.16,.05,.16),s==6?vec3(.92,.55,.47):vec3(.55,.50,.72),pa);gg=mix(.03,.42,pa);}
  else if(s==8){col=mix(vec3(.55,.12,.09),vec3(.74,.26,.19),b);gg=.40+.10*b;}
  else if(s==9){float po=smoothstep(.45,.62,c);col=mix(vec3(.86,.50,.46),vec3(.42,.14,.16),po);gg=.07+.12*po*b;}
  else if(s==11||s==12){float sb=smoothstep(.44,.56,a*.6+b*.4);col=mix(vec3(.80,.52,.50),vec3(.95,.85,.76),sb);gg=mix(.44,.72,sb);}
  else if(s==10){col=mix(vec3(.40,.10,.07),vec3(.56,.18,.12),b);gg=.46+.07*(b-.5);}
  else if(s==22){col=mix(vec3(.50,.13,.11),vec3(.86,.58,.46),smoothstep(.1,.4,bo));gg=mix(.66,.45,smoothstep(.1,.4,bo));}
  else{col=mix(c2,c1,b*.7+c*.3);gg=.34+.22*b;}
  h=0.;
 }else if(uGris>.5){gg=s==0?.26:s<3?.36:(s==6||s==7)?.13:s==9?.13:.40;gg*=.85+.5*mz;}
 // relieve fino a partir del dibujo
 vec3 dx=dFdx(vW),dy=dFdy(vW);float hs=S.y*uEsc*.0011;float hx=dFdx(h)*hs,hy=dFdy(h)*hs;vec3 r1=cross(dy,N),r2=cross(N,dx);float de=dot(dx,r1);
 vec3 gr=sign(de)*(hx*r1+hy*r2);vec3 pg=gr/max(abs(de),1e-4);float lg=length(pg);pg*=min(1.,.55/max(lg,1e-4));N=normalize(N-pg);
 if(uGris>.5){float g=tapa?gg:gg*(.35+.95*max(0.,dot(N,normalize(vec3(-.4,.6,.8)))))*mix(.35,1.,vAO);g+=(texture(uNoise,vec3(p*.013,uTime*.7)).r-.5)*.035;
  if(uFoco>=0)g=vK==uFoco?g*1.15+.2:g*.45;float bg=uLens.z<5e3?smoothstep(uLens.z,uLens.z*.82,distance(p,uLens.xy)):1.;g*=(.4+.6*bg)*smoothstep(.12,.5,per);
  o=vec4(vec3(.93,.98,1.04)*clamp(pow(max(g,0.),.90)*1.14,0.,1.),1);return;}
 float ao=tapa?1.:mix(.12,1.,vAO*vAO*.45+vAO*.55);
 col*=col*(.75+.25*col); // a lineal
 vec3 l1=normalize(vec3(-.45,.75,.85)),l2=normalize(vec3(.9,.1,.35)),V=vec3(0,0,1);
 float w=s<3?.15:.38;float d1=max(0.,(dot(N,l1)+w)/(1.+w)),d2=max(0.,dot(N,l2));
 vec3 am=mix(vec3(.16,.10,.10),vec3(.40,.40,.44),N.y*.5+.5);
 vec3 c=col*(am*ao+vec3(2.25,2.10,1.95)*d1*mix(ao,1.,.35)+vec3(.45,.55,.75)*d2*ao);
 c+=col*vec3(1.,.28,.2)*(s<3?.05:.30)*pow(1.-N.z,2.)*ao;
 float pw=exp2(10.*(1.-ro)+1.);vec3 H=normalize(l1+V);float sp=pow(max(dot(N,H),0.),pw)*(pw+8.)*.02;float fz=.04+.5*pow(1.-N.z,5.);
 H=normalize(l2+V);sp+=.35*pow(max(dot(N,H),0.),pw*.6)*(pw+8.)*.012;
 sp=min(sp,.9);vec3 R=reflect(-V,N);float env=smoothstep(.1,.75,R.y)*.55+smoothstep(.93,.97,R.x*.7+R.y*.7)*1.2;
 c+=(sp*vec3(1.,.96,.9)+env*fz*(1.-ro))*ao*(s<3?.35:1.);
 if(s==6){float f=mod(uTime*1.15,1.)*2.1;float b=exp(-pow((vF-f)/.10,2.))+exp(-pow((vF-f-2.1)/.10,2.));c+=vec3(1.4,.16,.08)*b*.55*uPulso;}
 if(s==7){float b=.5+.5*sin(vF*38.+uTime*5.);c+=vec3(.05,.12,.55)*b*b*.30*uPulso;}
 if(tapa)c=col*(1.55+.12*sin(uTime*1.3));
 if(uFoco>=0){if(vK==uFoco){float la=.5+.5*sin(uTime*4.);c=c*vec3(1.15,.95,.55)+vec3(1.,.42,.06)*(.16+.9*pow(1.-N.z,1.5))*(.75+.35*la);}else c*=.34;}
 // borde de la ventana: la profundidad se oscurece hacia la piel
 float bo=uLens.z<5e3?smoothstep(uLens.z,uLens.z*.82,distance(p,uLens.xy)):1.;c*=.35+.65*bo;c*=smoothstep(.12,.5,per);
 c=c*(1.+c*.12)/(1.+c*.62);o=vec4(pow(max(c,0.),vec3(1./2.2)),1);}`;
const BG=`${COM}
uniform sampler2D uTex;uniform sampler3D uNoise;uniform float uHay,uRx,uTime,uAct,uFondo,uGris,uProf;out vec4 o;
void main(){vec2 p=px();
 vec3 osc;{vec2 c=vec2(uVid.x+uVid.z*.5,uAlt*.42);float d=distance(p,c)/uAlt;vec3 b=mix(vec3(.125,.075,.075),vec3(.028,.022,.026),smoothstep(0.,.62,d));osc=b;if(uHay<.5){o=vec4(b,1);return;}}
 vec2 q=vuv(p);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){o=vec4(mix(osc,vec3(.03,.025,.028),uFondo),1);return;}
 vec3 v=texture(uTex,q).rgb;float l=dot(v,vec3(.3,.59,.11));float L=lente(p)*uAct;float m=persona(p);
 float in_=smoothstep(.35,.62,m)*L;
 vec3 n=texture(uNoise,vec3(q*vec2(6.,9.),.2)).rgb;float n2=texture(uNoise,vec3(q*vec2(24.,34.),.6)).r;
 vec3 carne=mix(vec3(.17,.035,.035),vec3(.30,.075,.06),n.r*.7+n2*.4)*(.45+l*.55);
 vec3 rx=vec3(.02,.055,.085)+vec3(.05,.10,.14)*l+vec3(.05,.09,.12)*smoothstep(.5,1.,m)*(.7+.5*n.r);
 vec3 dentro=mix(mix(carne,v*vec3(.62,.40,.36),uLens.z<5e3?.16:.42),rx,uRx);
 if(uGris>.5){float g=.50+.16*(n.r-.5)+.12*(n2-.5);g*=mix(.55,1.,l);dentro=vec3(.93,.98,1.04)*g*.82;}else dentro=mix(dentro,mix(vec3(.55,.36,.14),vec3(.72,.52,.24),n2)*(.5+.35*l),smoothstep(.02,.3,uProf)*.55*(1.-uRx));
 float bo=uLens.z<5e3?smoothstep(uLens.z,uLens.z*.78,distance(p,uLens.xy)):1.;dentro*=.4+.6*bo;
 float filo=smoothstep(.18,.42,m)*(1.-smoothstep(.45,.72,m))*L*uMaskOn;
 vec3 fuera=v*mix(1.,.62,uAct*(uLens.z<5e3?1.-L:.55));
 vec3 c=mix(fuera,dentro,in_);c+=filo*mix(vec3(.55,.28,.20),vec3(.25,.5,.65),uRx)*.55;o=vec4(mix(osc,c,uFondo),1);}`;
function ruido(){const S=64,d=new Uint8Array(S*S*S*4);const f=(per,seed)=>{let s=seed;const g=new Float32Array(per**3);for(let i=0;i<g.length;i++){s=(s*1664525+1013904223)>>>0;g[i]=s/4294967296}
 return(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const G=(i,j,k)=>g[((X+i)%per)+per*((Y+j)%per)+per*per*((Z+k)%per)];
 const m=(p,q,t)=>p+(q-p)*t;return m(m(m(G(0,0,0),G(1,0,0),a),m(G(0,1,0),G(1,1,0),a),b),m(m(G(0,0,1),G(1,0,1),a),m(G(0,1,1),G(1,1,1),a),b),c)}};
 const L=[f(8,1),f(16,2),f(32,3)],Q=[f(6,7),f(12,8),f(24,9)];let i=0;
 for(let z=0;z<S;z++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,w=z/S;const a=L[0](u*8,v*8,w*8)*.5+L[1](u*16,v*16,w*16)*.3+L[2](u*32,v*32,w*32)*.2,b=Q[0](u*6,v*6,w*6)*.6+Q[1](u*12,v*12,w*12)*.3+Q[2](u*24,v*24,w*24)*.1;
 d[i++]=Math.max(0,Math.min(255,(a-.5)*1.7*255+127));d[i++]=Math.max(0,Math.min(255,(b-.5)*1.6*255+127));d[i++]=0;d[i++]=255}
 const t=new T.Data3DTexture(d,S,S,S);t.format=T.RGBAFormat;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true;return t}

// eje y grosor de cada segmento: con eso el corte avanza parejo aunque la mano o el brazo estén inclinados
function ejes(meta,NS){const V=p=>new T.Vector3(...p),A=[],B=[],R=[],pon=(i,a,b,r)=>{A[i]=V(a);B[i]=V(b);R[i]=r};
 if(NS===20){const p=meta.p21,b=meta.base;pon(0,p[0],p[9].map((x,i)=>i===2?x-.006:x),.024);pon(1,p[1],p[2],.017);for(let f=1;f<5;f++)pon(1+f,b[f],p[1+4*f],.017);pon(6,p[2],p[3],.012);pon(7,p[3],p[4],.010);for(let f=1;f<5;f++){const j=1+4*f,o=8+3*(f-1);for(let k=0;k<3;k++)pon(o+k,p[j+k],p[j+k+1],.011-.001*k)}}
 else{const j=meta.joints;pon(0,[0,1.50,-.005],[0,1.70,-.005],.10);pon(1,[0,.9,0],[0,1.46,-.01],.125);pon(2,[0,.8,0],[0,1.2,0],.125);for(const[S,o]of[['L',3],['R',6]]){pon(o,j['sh'+S],j['el'+S],.056);pon(o+1,j['el'+S],j['wr'+S],.044);pon(o+2,j['wr'+S],j['in'+S],.022);pon(o+6,j['hi'+S],j['kn'+S],.085);pon(o+7,j['kn'+S],j['an'+S],.058);pon(o+8,j['he'+S],j['to'+S],.045)}}
 return{uSA:{value:A},uSB:{value:B},uSR:{value:R}}}
export async function crear(canvas,progreso){
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=false;
 const cam=new T.OrthographicCamera(0,1,0,-1,-6000,6000);cam.position.z=0;
 const Uc={uVent:{value:0},uAuri:{value:0},uAire:{value:0},uTime:{value:0},uLens:{value:new T.Vector4(0,0,1e5,0)},uDpr:{value:1},uAlt:{value:1},uMaskOn:{value:0},uMask:{value:null},uVid:{value:new T.Vector4(0,0,1,1)},uMir:{value:0},
  uNoise:{value:ruido()},uC1:{value:[]},uC2:{value:[]},uS:{value:[]},uEsc:{value:400},uPulso:{value:.7},uTex:{value:null},uHay:{value:0},uRx:{value:0},uAct:{value:1},uFondo:{value:1},uProf:{value:0},uGris:{value:0}};
 for(const s of ESTILOS){const p=PAL[s];Uc.uC1.value.push(new T.Vector3(...p[0]));Uc.uC2.value.push(new T.Vector3(...p[1]));Uc.uS.value.push(new T.Vector3(p[2],p[3],p[4]))}
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.RawShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:Uc,vertexShader:'in vec3 position;void main(){gl_Position=vec4(position.xy,0,1);}',fragmentShader:BG}));bg.frustumCulled=false;
 const esF=new T.Scene();esF.add(bg);
 const total={hueso:4.83,organo:5.38,musculo:3.70,arteria:2.69,vena:2.41};let hecho={};
 const avisa=()=>{const t=Object.keys(hecho).reduce((a,k)=>a+total[k],0);progreso?.(Math.min(1,Object.values(hecho).reduce((a,b)=>a+b,0)/1e6/t))};
 async function conjunto(dir,NS){const meta=await(await fetch(dir+'/meta.json?v=5')).json();const K=Object.fromEntries(meta.keys.map((k,i)=>[k,i]));const B=Array.from({length:NS},()=>new T.Matrix4());
 const U={...Uc,uB:{value:B},uVis:{value:new Array(NS).fill(1)},uCor:{value:new T.Vector3(...meta.heart)},uSet:{value:NS===20?0:1},uFoco:{value:-1},uCorteA:{value:10},uCorteB:{value:-10},uInv:{value:0},uAnc:{value:new T.Vector2()},...ejes(meta,NS),uCaja:{value:new T.Vector4(...(meta.caja||[-.5,-.1,-.5,1.9]))}};const es=new T.Scene(),esId=new T.Scene(),C={};
 const vs=VS.replace('KDIA',K.diafragma??-9).replaceAll('NSX',NS);
 const mat=(m,own)=>new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vs,fragmentShader:`#define MODO ${m}\n#define KRAD ${K.radio??-9}\n#define KCUB ${K.cubito??-9}\n#define KCRA ${K.craneo??-9}\n`+FS,uniforms:{...U,...own},side:T.DoubleSide,...(m===1||m===2?{transparent:true,depthWrite:false,depthTest:m===1,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:m===2?T.OneMinusSrcColorFactor:T.OneFactor,blendEquation:T.AddEquation}:{})});
 async function capa(n){if(C[n])return C[n];return C[n]=(async()=>{if(dir==='data')hecho[n]=0;const q=await fetch(`${dir}/${n}.bin?v=5`);if(!q.ok)throw Error(n);const rd=q.body.getReader(),ps=[];let len=0;for(;;){const{done,value}=await rd.read();if(done)break;ps.push(value);len+=value.length;if(dir==='data'){hecho[n]=len;avisa()}}
  const u8=new Uint8Array(len);let o=0;for(const p of ps){u8.set(p,o);o+=p.length}
  const m=meta.layers[n],nv=m.nv,g=new T.BufferGeometry(),a16=new Uint16Array(u8.buffer,0,nv*16),s16=new Int16Array(u8.buffer,0,nv*16),i8=new Int8Array(u8.buffer,0,nv*32);
  const sep=(A,src,paso,ini)=>{const d=new A(nv*4);for(let i=0;i<nv;i++)for(let k=0;k<4;k++)d[i*4+k]=src[i*paso+ini+k];return d};
  const at=(nom,d,norm)=>g.setAttribute(nom,new T.BufferAttribute(d,4,norm));
  at('aP',sep(Uint16Array,a16,16,0),true);at('aN',sep(Int8Array,i8,32,8),true);at('aT',sep(Int16Array,s16,16,6),true);at('aBi',sep(Uint8Array,u8,32,20),false);at('aBw',sep(Uint8Array,u8,32,24),true);at('aId',sep(Uint8Array,u8,32,28),false);
  g.setIndex(new T.BufferAttribute(new Uint32Array(u8.buffer.slice(nv*32,nv*32+m.nf*12)),1));
  const mk=(md,esc,ord)=>{const own={uKeep:{value:-1},uBrillo:{value:1}};const h=new T.Mesh(g,mat(md,own));h.frustumCulled=false;h.visible=false;h.renderOrder=ord;h.own=own;esc.add(h);return h};
  const c={anclas:m.anchors,solido:mk(0,es,1),fantasma:mk(1,es,5),rayos:mk(2,es,6),ids:mk(3,esId,1)};c.lista=true;L[n]=c;return c})()}
 const L={};
 return{meta,K,B,U,es,esId,capa,L,NS,Bv:B.map(()=>new T.Matrix4())}}
 return{r,cam,esF,Uc,conjunto}}
