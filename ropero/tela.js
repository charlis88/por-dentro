// Tela: puntos unidos por hilos. Unidades: centimetros. y=0 en la base del cuello de la mujer.
function b64(s,T){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
class Campo{ // distancia a la piel (o a la ropa de abajo)
  constructor(o){this.lo=o.lo;this.st=o.st;this.n=o.n;this.d=Float32Array.from(typeof o.d=='string'?b64(o.d,Int8Array):o.d,v=>v*.12)}
  at(x,y,z,g){const n=this.n,s=this.st;let a=(x-this.lo[0])/s,b=(y-this.lo[1])/s,c=(z-this.lo[2])/s;if(a<0||b<0||c<0||a>=n[0]-1||b>=n[1]-1||c>=n[2]-1)return 15;
    const i=a|0,j=b|0,k=c|0,Y=n[2],X=n[1]*n[2],d=this.d,o=i*X+j*Y+k;a-=i;b-=j;c-=k;
    const p0=d[o],p1=d[o+1],p2=d[o+Y],p3=d[o+Y+1],p4=d[o+X],p5=d[o+X+1],p6=d[o+X+Y],p7=d[o+X+Y+1];
    const c0=p0+(p1-p0)*c,c1=p2+(p3-p2)*c,c2=p4+(p5-p4)*c,c3=p6+(p7-p6)*c,v0=c0+(c1-c0)*b,v1=c2+(c3-c2)*b;
    if(g){g[0]=v1-v0;g[1]=(c1-c0)*(1-a)+(c3-c2)*a;g[2]=((p1-p0)*(1-b)+(p3-p2)*b)*(1-a)+((p5-p4)*(1-b)+(p7-p6)*b)*a;const l=Math.hypot(g[0],g[1],g[2])||1;g[0]/=l;g[1]/=l;g[2]/=l}
    return v0+(v1-v0)*a}
}
const TELA={blusa:{b:.03,pt:.35},franela:{b:.08,pt:.3},top:{b:.05,pt:.3},jeans:{b:.35,pt:.45},pantalon:{b:.14,pt:.35},falda:{b:.12,pt:.35},vestido:{b:.05,pt:.35},chaqueta:{b:.4,pt:.6}};
class Tela{
  constructor(c,nom){this.c=c;this.nom=nom;this.k=TELA[nom]||{b:.1};const R=this.rest=c.rest,n=this.n=R.length/2;
    this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);this.v=new Float32Array(n*3);this.w=new Float32Array(n).fill(1);
    const tb=c.tb.map(i=>c.mb[i]);this.tris=[c.tf,tb];const E=new Map(),len=(a,b)=>Math.hypot(R[a*2]-R[b*2],R[a*2+1]-R[b*2+1]),L=[];
    for(const T of this.tris)for(let i=0;i<T.length;i+=3)for(let k=0;k<3;k++){const a=T[i+k],b=T[i+(k+1)%3],o=T[i+(k+2)%3],q=a<b?a*8192+b:b*8192+a;(E.get(q)||E.set(q,[]).get(q)).push(o)}
    for(const [k,o] of E){const a=Math.floor(k/8192),b=k%8192;L.push([a,b,len(a,b),0]);if(o.length==2&&o[0]!=o[1]&&c.layer[o[0]]*c.layer[o[1]]>=0&&!(c.layer[a]==0&&c.layer[b]==0))L.push([o[0],o[1],len(o[0],o[1]),1])}
    this.m=L.length;this.ia=Int32Array.from(L,l=>l[0]);this.ib=Int32Array.from(L,l=>l[1]);this.l0=Float32Array.from(L,l=>l[2]);this.bd=Uint8Array.from(L,l=>l[3]);
    this.g=[0,-1,0];this.modo='';this.gap=new Float32Array(c.pair.length/2)}
  tope(m,f){this.modo=m;this.campo=f;this.w.fill(1);if(this.fija)for(const i of this.fija)this.w[i]=0}
  paso(dt,sub){const {n,p,q,v,w,ia,ib,l0,bd,m}=this,h=dt/sub,G=this.g,cu=this.campo,nn=[0,0,0],kv=Math.pow(cu?.08:.2,h),gr=this.gr??780,P=this.c.pair,mx=.8/h,kb=this.k.b,t=this.margen||this.k.pt,fr=this.fr??.35,kc=this.kc??.16;
    let F=null;if(this.pres){F=this.F||(this.F=new Float32Array(n*3));F.fill(0);for(const t of this.tris)for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,d=t[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,d]){F[k]+=x;F[k+1]+=y;F[k+2]+=z}}for(let i=0;i<n;i++){const j=i*3,l=(Math.hypot(F[j],F[j+1],F[j+2])||1)/this.pres/(p[j+1]<-58||this.pt?1:4);F[j]/=l;F[j+1]/=l;F[j+2]/=l}}
    for(let s=0;s<sub;s++){
      for(let i=0;i<n;i++){const j=i*3;q[j]=p[j];q[j+1]=p[j+1];q[j+2]=p[j+2];if(!w[i])continue;for(let k=0;k<3;k++){let a=(v[j+k]+(gr*G[k]+(F?F[j+k]:0))*h)*kv;a=a>mx?mx:a<-mx?-mx:a;p[j+k]+=a*h}}
      for(let r=0;r<(this.it||1);r++)for(let e=0;e<m;e++){const A=ia[e],B=ib[e],W=w[A]+w[B];if(!W)continue;const a=A*3,b=B*3;let dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2];const d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9,C=d-l0[e],k=bd[e]?(C<0?kb:0):C>0?.95:kc;if(!k)continue;
        const f=C*k/(W*d);dx*=f;dy*=f;dz*=f;const wa=w[A],wb=w[B];p[a]+=dx*wa;p[a+1]+=dy*wa;p[a+2]+=dz*wa;p[b]-=dx*wb;p[b+1]-=dy*wb;p[b+2]-=dz*wb}
      if(cu)for(let i=0;i<n;i++){const j=i*3,d=cu.at(p[j],p[j+1],p[j+2]);if(d<t&&w[i]){cu.at(p[j],p[j+1],p[j+2],nn);const c=t-d;p[j]+=nn[0]*c;p[j+1]+=nn[1]*c;p[j+2]+=nn[2]*c;for(let k=0;k<3;k++)q[j+k]+=(p[j+k]-q[j+k])*fr}}
      else{for(let i=0;i<P.length;i+=2){const a=P[i]*3+2,b=P[i+1]*3+2,g=this.gap[i>>1]-(p[a]-p[b]);if(g>0){const wa=w[P[i]],wb=w[P[i+1]],W=wa+wb;if(W){p[a]+=g*.12*wa/W;p[b]-=g*.12*wb/W}}}if(this.percha)this.percha(p,w,n)}
      for(let i=0;i<n*3;i++)v[i]=(p[i]-q[i])/h}
  }
  lag(yaw,k,oy=10){const p=this.p,w=this.w,c=Math.cos(-yaw*k),s=Math.sin(-yaw*k);for(let i=0;i<this.n;i++){if(!w[i])continue;const j=i*3,d=Math.min(1,Math.max(0,(oy-p[j+1])/70));const x=p[j],z=p[j+2];p[j]+=(x*c+z*s-x)*d;p[j+2]+=(-x*s+z*c-z)*d}}
}
if(typeof module!=='undefined')module.exports={Tela,Campo,TELA};
