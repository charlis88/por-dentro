# rueda del Mustang (radio 1, eje z, cara de afuera hacia +z): goma con dibujo y rin de cinco brazos
import sys; sys.path.insert(0,'/home/claude/must'); sys.argv=sys.argv
import bpy,bmesh,math,random,numpy as np
from mathutils import Vector as V
from mathutils.bvhtree import BVHTree
PI=math.pi
MA={'goma':(.022,.022,.024,.90,0,0),'cara':(.030,.030,.032,.82,0,0),'letra':(.045,.045,.048,.8,0,0),'aro':(.72,.73,.75,.16,1,0),'brazo':(.47,.48,.50,.30,1,0),'fondo':(.05,.05,.055,.6,.6,0),'disco':(.34,.33,.32,.34,1,0),'cromo':(.80,.81,.83,.09,1,0),'negro':(.012,.012,.013,.7,.2,0)}
def rueda(W,n,brN,brK,torn):
    T=[]
    def q(a,b,c,d,m): T.append((m,a,b,c)); T.append((m,a,c,d))
    def lat(pf,m,k):
        for i in range(k):
            a,b=i/k*2*PI,(i+1)/k*2*PI
            for (r0,z0),(r1,z1) in zip(pf,pf[1:]):
                P=[V((r0*math.cos(a),r0*math.sin(a),z0)),V((r0*math.cos(b),r0*math.sin(b),z0)),V((r1*math.cos(b),r1*math.sin(b),z1)),V((r1*math.cos(a),r1*math.sin(a),z1))]
                if r0<1e-6: T.append((m,P[0],P[2],P[3]))
                elif r1<1e-6: T.append((m,P[0],P[1],P[2]))
                else: q(*P,m)
    cara=lambda s:[(.602,s*W*.90),(.625,s*W*.98),(.66,s*W*1.0),(.69,s*W*1.035),(.70,s*W*1.055),(.715,s*W*1.03),(.80,s*W*1.045),(.88,s*W*1.02),(.94,s*W*.95),(.975,s*W*.86)]
    lat(cara(1)[::-1],'cara',n); lat(cara(-1),'cara',n)
    # banda con surcos y bloques del hombro
    S=[-.86,-.62,-.56,-.24,-.18,.18,.24,.56,.62,.86]; k=n
    for i in range(k):
        a,b=i/k*2*PI,(i+1)/k*2*PI
        for j in range(9):
            z0,z1=S[j]*W,S[j+1]*W; sur=j%2==1; hom=j in(0,8); 
            f=lambda s:1.0-.016*s*s
            r0=.972 if sur else (f(S[j]) if not hom else (.975 if j==0 else .995)); r1=.972 if sur else (f(S[j+1]) if not hom else (.995 if j==0 else .975))
            if hom and i%2 and n>40: r0-=.014; r1-=.020
            q(*[V((r_*math.cos(t),r_*math.sin(t),z)) for r_,t,z in((r1,a,z1),(r1,b,z1),(r0,b,z0),(r0,a,z0))][::-1],'goma')
    lat([(.962,-W*.90),(.962,W*.90)],'negro',max(12,n//2))
    # rin: labio pulido, campana honda, freno de disco
    lat([(.40,W*.36),(.555,W*.34),(.560,W*.62),(.575,W*.80),(.590,W*.90),(.604,W*.99),(.618,W*1.0),(.622,W*.955)][::-1],'aro',torn); lat([(.40,W*.36),(.38,W*.10),(.555,-W*.2),(.56,-W*.86),(.605,-W*.93)],'fondo',torn); lat([(0,W*.02),(.40,W*.02),(.40,-W*.05),(0,-W*.05)][::-1],'disco',torn); lat([(0,-W*.75),(.56,-W*.80)],'negro',max(8,torn//2))
    for i in range(5):
        a0=i/5*2*PI; ca,sa=math.cos(a0),math.sin(a0); R=[]
        for j in range(brN+1):
            t=j/brN; rr=.13+t*.435; an=.052+.030*(1-t)+.050*max(0,(t-.62)/.38)**2+.018*math.sin(PI*min(1,t*1.15)); z=W*(.66-.22*t**1.5+.13*math.sin(t*PI)); al=W*(.20-.05*t); L=[]
            for u,v in ((-1,-1),(-1,0),(-.72,.62),(-.22,.80),(0,.62),(.22,.80),(.72,.62),(1,0),(1,-1))[:: 1 if brK else 2]:
                x,y=rr,an*u; L.append(V((x*ca-y*sa,x*sa+y*ca,z+al*v)))
            R.append(L)
        for A,B in zip(R,R[1:]):
            for u in range(len(A)-1): q(A[u],B[u],B[u+1],A[u+1],'brazo')
        if brK: # tuercas
            b=a0+PI/5; cx,cy=.185*math.cos(b),.185*math.sin(b); K=6; P=[(cx+.026*math.cos(t/K*2*PI),cy+.026*math.sin(t/K*2*PI)) for t in range(K)]
            for t in range(K):
                g=(t+1)%K; q(V((*P[t],W*.52)),V((*P[g],W*.52)),V((*P[g],W*.78)),V((*P[t],W*.78)),'cromo'); T.append(('cromo',V((*P[t],W*.78)),V((*P[g],W*.78)),V((cx,cy,W*.80))))
    lat([(.28,W*.22),(.275,W*.50),(.25,W*.60),(.135,W*.62),(.130,W*.86),(.115,W*.95),(.07,W*1.0),(0,W*1.02)],'brazo',max(10,torn//2))
    return T
def pieza(T,ang=32,ao=True):
    P=[];I=[];Q={}; M=[]
    me=bpy.data.meshes.new('r'); ve=[];fa=[];ky={}
    for m,*t in T:
        f=[]
        for v in t:
            k=(round(v.x,4),round(v.y,4),round(v.z,4)); 
            if k not in ky: ky[k]=len(ve); ve.append(v)
            f.append(ky[k])
        if len(set(f))==3: fa.append(f); M.append(m)
    # mira que cada cara dé hacia afuera de su vecindario
    me.from_pydata(ve,[],fa); me.validate(); 
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=math.radians(ang)); cn=me.corner_normals; bv=BVHTree.FromPolygons(ve,fa); RA=[]
    for i in range(36): z=1-2*(i+.5)/36; a=i*2.399963; w=math.sqrt(1-z*z); RA.append(V((w*math.cos(a),w*math.sin(a),z)))
    o=dict(p=[],n=[],c=[],i=[]); 
    for p,m in zip(me.polygons,M):
        for l,vi in zip(p.loop_indices,p.vertices):
            n=cn[l].vector; v=me.vertices[vi].co; k=(vi,round(n.x,1),round(n.y,1),round(n.z,1),m); i=Q.get(k)
            if i is None:
                s=w=0
                for d in RA:
                    c=d.dot(n)
                    if c>.05: w+=c; h=bv.ray_cast(v+n*.012,d,.6)[3]; s+=c*(1 if h is None else min(1,h/.35)**1.4*.8)
                i=Q[k]=len(o['p']); r,g,b,ru,me_,co=MA[m]; sr=lambda x:x**(1/2.2); o['p'].append(tuple(v)); o['n'].append(tuple(n)); o['c'].append((sr(r),sr(g),sr(b),1,ru,me_,co,s/max(w,1e-6)))
            o['i'].append(i)
    return o
if __name__=='__main__':
    from comun import guarda
    A=pieza(rueda(.33,72,7,True,48)); B=pieza(rueda(.33,28,3,False,20)); guarda('/home/claude/must/rueda_prueba.bin',{'cerca':A,'lejos':B})
