// Tela: particulas unidas por hilos (XPBD). Unidades: centimetros. y=0 en el hombro junto al cuello.
function b64(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
const HANG=[[0,3.2],[9,.2],[21,-4.6]];                  // forma del gancho
function hangY(x){x=Math.abs(x);return x<9?3.2+(0.2-3.2)*x/9:0.2-4.8*(x-9)/12}
class Cloth{
  constructor(D){
    const c=D.cloth,R=c.rest,n=this.n=R.length/2;this.c=c;this.rest=R;
    this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);this.v=new Float32Array(n*3);this.w=new Float32Array(n).fill(1);
    const S=D.sdf;this.S={lo:S.lo,st:S.st,n:S.n,d:Float32Array.from(b64(S.d,Int16Array),v=>v/100)};
    // hilos: aristas (estirar) y diagonales opuestas (doblar)
    const E=new Map(),add=(a,b,o,back)=>{const k=a<b?a*4096+b:b*4096+a;(E.get(k)||E.set(k,[]).get(k)).push(o)};
    const tb=c.tb.map(i=>c.mb[i]);this.tris=[c.tf,tb];
    for(const T of this.tris)for(let i=0;i<T.length;i+=3)for(let k=0;k<3;k++)add(T[i+k],T[i+(k+1)%3],T[i+(k+2)%3]);
    const L=[];const len=(a,b)=>Math.hypot(R[a*2]-R[b*2],R[a*2+1]-R[b*2+1]);
    for(const [k,o] of E){const a=Math.floor(k/4096),b=k%4096;L.push([a,b,len(a,b),0]);
      if(o.length==2&&o[0]!=o[1]&&c.layer[o[0]]*c.layer[o[1]]>=0&&!(c.layer[a]==0&&c.layer[b]==0))L.push([o[0],o[1],len(o[0],o[1]),1])}
    L.sort((x,y)=>x[3]-y[3]);
    this.m=L.length;this.ia=Int32Array.from(L,l=>l[0]);this.ib=Int32Array.from(L,l=>l[1]);this.l0=Float32Array.from(L,l=>l[2]);this.bd=Uint8Array.from(L,l=>l[3]);
    // volumen minimo entre frente y espalda, segun distancia a la costura
    const P=c.pair;this.gap=new Float32Array(P.length/2);
    for(let i=0;i<P.length;i+=2){const x=R[P[i]*2],y=R[P[i]*2+1],ax=Math.abs(x);let e=Math.max(0,24.5-ax);if(y>-26&&ax>21)e=3;
      this.gap[i/2]=Math.min(1,e/13)*(5+2.2*Math.min(1,Math.max(0,-y/30)))+.35}
    // puntos que descansan en el gancho
    this.pin=[];for(let i=0;i<n;i++){const x=R[i*2],y=R[i*2+1],ax=Math.abs(x);if(ax<=21.3&&ax>5&&c.layer[i]==0&&y>-5.2)this.pin.push(i);else if(c.layer[i]<0&&ax<=6.1&&y>3.5)this.pin.push(i)}
    this.g=[0,-1,0];this.mode='hang';this.collar=[];
    // cuello: se mantiene armado, como con entretela
    for(let i=0;i<n;i++){const x=R[i*2],y=R[i*2+1];if(Math.abs(x)<9.6&&y>-10.2&&y>-1.02*(9.8-Math.abs(x)*.1)&&c.layer[i]>=0&&Math.abs(x)>=0)this.collar.push(i)}
    this.stiff=new Uint8Array(this.m);for(let k=0;k<this.m;k++){const f=i=>{const x=Math.abs(R[i*2]),y=R[i*2+1];return x<11&&y>-8};this.stiff[k]=this.bd[k]&&f(this.ia[k])&&f(this.ib[k])?1:0}
  }
  sdf(x,y,z,g){const S=this.S,s=x<0?-1:1;x*=s;const st=S.st,n=S.n;let a=(x-S.lo[0])/st,b=(y-S.lo[1])/st,c=(z-S.lo[2])/st;
    if(a>=n[0]-1||b<0||b>=n[1]-1||c<0||c>=n[2]-1)return 9;
    const i=a|0,j=b|0,k=c|0,Y=n[2],X=n[1]*n[2],d=S.d,o=i*X+j*Y+k;a-=i;b-=j;c-=k;
    const c00=d[o]*(1-c)+d[o+1]*c,c01=d[o+Y]*(1-c)+d[o+Y+1]*c,c10=d[o+X]*(1-c)+d[o+X+1]*c,c11=d[o+X+Y]*(1-c)+d[o+X+Y+1]*c;
    const v0=c00*(1-b)+c01*b,v1=c10*(1-b)+c11*b;
    if(g){g[0]=s*(v1-v0);g[1]=(c01-c00)*(1-a)+(c11-c10)*a;const e0=(d[o+1]-d[o])*(1-b)+(d[o+Y+1]-d[o+Y])*b,e1=(d[o+X+1]-d[o+X])*(1-b)+(d[o+X+Y+1]-d[o+X+Y])*b;g[2]=e0*(1-a)+e1*a;
      const l=Math.hypot(g[0],g[1],g[2])||1;g[0]/=l;g[1]/=l;g[2]/=l}
    return v0*(1-a)+v1*a}
  hangInit(){const R=this.rest,p=this.p,c=this.c;for(let i=0;i<this.n;i++){p[i*3]=R[i*2];p[i*3+1]=R[i*2+1];p[i*3+2]=c.layer[i]*.8+Math.sin(R[i*2]*.55+c.layer[i])*.5*c.layer[i]}
    for(const i of this.pin){const x=R[i*2];p[i*3+1]=c.layer[i]<0?5.6:Math.abs(x)<9.4?R[i*2+1]+1.6:hangY(x)+1.7;p[i*3+2]=c.layer[i]<0?-3.4-(1-Math.abs(x)/6)*1.6:Math.abs(x)<9.4?-1.6*R[i*2+1]/4+.25:x*x*.004}
    this.v.fill(0);this.pp=this.pin.map(i=>[p[i*3],p[i*3+1],p[i*3+2]]);this.setMode('hang')}
  setMode(m){this.mode=m;this.w.fill(1);if(m=='hang')for(const i of this.pin)this.w[i]=0}
  dressInit(){const R=this.rest,p=this.p,c=this.c;
    for(let i=0;i<this.n;i++){let x=R[i*2],y=R[i*2+1],s=x<0?-1:1;x*=s;
      const u=((x-20)*.707-(y+8)*.707),t=Math.min(1,Math.max(0,u/9+.35))*(x>20&&y>-33&&(x-24.5)>(y+25)*-.0-(y<-25?-0:4)*0?1:0);
      const k=(x>24.5||(x>19&&y>-25))?t:0,a=-.5*k,dx=x-18.5,dy=y+7,cs=Math.cos(a),sn=Math.sin(a);x=18.5+dx*cs-dy*sn;y=-7+dx*sn+dy*cs;x+=1.2*k;
      let z=0;const l=c.layer[i];if(l){while(z<26&&this.sdf(x,y,z*l)<1.6)z+=.4;z=(z+.8)*l}
      p[i*3]=x*s;p[i*3+1]=y+.8;p[i*3+2]=z-(y>0?.8:0)}
    this.v.fill(0);this.setMode('body')}
  // gx,gy,gz: gravedad ya girada al sistema de la prenda. dt fijo 1/60
  step(dt,sub){
    const {n,p,q,v,w,ia,ib,l0,bd,stiff,m}=this,h=dt/sub,G=this.g,body=this.mode=='body',nn=[0,0,0];
    const kv=Math.pow(body?.10:.22,h),grav=780,P=this.c.pair,aB=.004/(h*h)*.01,mx=2.2/h*.35;
    for(let s=0;s<sub;s++){
      for(let i=0;i<n;i++){const j=i*3;if(!w[i]){q[j]=p[j];q[j+1]=p[j+1];q[j+2]=p[j+2];continue}
        for(let k=0;k<3;k++){let a=(v[j+k]+grav*G[k]*h)*kv;a=a>mx?mx:a<-mx?-mx:a;q[j+k]=p[j+k];p[j+k]+=a*h}}
      for(let r=0;r<(this.it||1);r++)for(let e=0;e<m;e++){const a=ia[e]*3,b=ib[e]*3,W=w[ia[e]]+w[ib[e]];if(!W)continue;
        let dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2];const d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9;let C=d-l0[e];
        let k;if(bd[e])k=stiff[e]?.5:C<0?this.kb||.11:0;else k=C>0?.95:.16;
        if(!k)continue;const f=C*k/(W*d);dx*=f;dy*=f;dz*=f;const wa=w[ia[e]],wb=w[ib[e]];
        p[a]+=dx*wa;p[a+1]+=dy*wa;p[a+2]+=dz*wa;p[b]-=dx*wb;p[b+1]-=dy*wb;p[b+2]-=dz*wb}
      if(!body){for(let i=0;i<P.length;i+=2){const a=P[i]*3+2,b=P[i+1]*3+2,g=this.gap[i>>1]-(p[a]-p[b]);if(g>0){const wa=w[P[i]],wb=w[P[i+1]],W=wa+wb;if(W){p[a]+=g*.12*wa/W;p[b]-=g*.12*wb/W}}}
        for(let i=0;i<n;i++){if(!w[i])continue;const j=i*3;if(p[j+2]<-14)p[j+2]=-14;
          if(p[j+1]>-9){const ax=Math.abs(p[j]);if(ax<21.6){const y=p[j+1]-hangY(ax)+.6,z=p[j+2]-ax*ax*.004,d2=y*y+z*z;if(d2<6.2){const l=Math.sqrt(d2)+1e-6,c=(2.5-l)/l;p[j+1]+=y*c;p[j+2]+=z*c}}}}}
      else for(let i=0;i<n;i++){const j=i*3,t=.55,d=this.sdf(p[j],p[j+1],p[j+2]);if(d<t){this.sdf(p[j],p[j+1],p[j+2],nn);const c=t-d;p[j]+=nn[0]*c;p[j+1]+=nn[1]*c;p[j+2]+=nn[2]*c;
          const f=this.fr??.3;for(let k=0;k<3;k++)q[j+k]+=(p[j+k]-q[j+k])*f}}
      for(let i=0;i<n*3;i++)v[i]=(p[i]-q[i])/h}
  }
  // la prenda gira y la tela se queda un poco atras
  lag(yaw,roll,k){const p=this.p,w=this.w,cy=Math.cos(-yaw*k),sy=Math.sin(-yaw*k),cr=Math.cos(-roll*k),sr=Math.sin(-roll*k),oy=13;
    for(let i=0;i<this.n;i++){if(!w[i])continue;const j=i*3,d=Math.min(1,Math.max(0,-p[j+1]/50));let x=p[j],y=p[j+1]-oy,z=p[j+2];
      let X=x*cy+z*sy,Z=-x*sy+z*cy;const x2=X*cr-y*sr,y2=X*sr+y*cr;p[j]+=(x2-x)*d;p[j+1]+=(y2-y)*d;p[j+2]+=(Z-z)*d}}
}
if(typeof module!=='undefined')module.exports={Cloth};
