import sys; sys.path.insert(0,'/home/claude/trueno')
from h import *
import h
PARTE='torso'; X=V((1,0,0)); Y=V((0,1,0)); Z=V((0,0,1))
def todos(): return list(bpy.context.scene.collection.objects)
def parte(n,f,espeja=True):
    a=set(todos()); f(); nue=[o for o in todos() if o not in a]
    for o in nue: o['parte']=n+('_i' if espeja else '')
    if espeja:
        F=Matrix.Diagonal((-1,1,1,1)); par={}
        for o in nue: c=o.copy(); bpy.context.scene.collection.objects.link(c); c.matrix_world=F@o.matrix_world; c['parte']=n+'_d'; par[o]=c
        for o,c in par.items():
            for m in c.modifiers:
                if m.type=='BOOLEAN' and m.object in par: m.object=par[m.object]
def rect(cx,cz,a,b,n,y,N=80):
    return [V((cx+a*math.copysign(abs(math.cos(t))**(2/n),math.cos(t)),y(cx+a*math.copysign(abs(math.cos(t))**(2/n),math.cos(t))) if callable(y) else y,cz+b*math.copysign(abs(math.sin(t))**(2/n),math.sin(t)))) for t in [i/N*2*PI for i in range(N)]]

def cabeza():
    c=P(597,88,-.15); a,b=.79,.92
    # casco: cascarón entero con la ventana del visor abierta
    def ca(k=1,arc=(0,2*PI),z0=-1,z1=1,ma='casco',n=96,m=60,gr=0):
        ve=[];fa=[];W=n+1
        for j in range(m+1):
            f=math.asin(z0+(z1-z0)*j/m) if 0 else (math.asin(z0)+(math.asin(z1)-math.asin(z0))*j/m)
            for i in range(W):
                t=arc[0]+(arc[1]-arc[0])*i/n; zz=math.sin(f); r=math.cos(f); fr=max(0,-math.sin(t)); low=max(0,-zz)
                ax=a*(1-.16*low); by=b*(1+.10*low*fr); ve.append(c+V((ax*k*r*math.cos(t),by*k*r*math.sin(t),.80*k*zz-(.05*low*low*0))))
        for j in range(m):
            for i in range(n): fa.append((j*W+i,j*W+i+1,(j+1)*W+i+1,(j+1)*W+i))
        o=obj('casco',ve,fa,ma,grosor=gr); o['W']=W;o['m']=m;o['cer']=False; return o
    zv0,zv1=-.40,.27; A0,A1=PI*1.5-1.10,PI*1.5+1.10
    ca(1,z0=zv1,z1=.9999,gr=.05); ca(1,z0=-.93,z1=zv0,ma='verde',gr=.05); ca(1,arc=(A1,A0+2*PI),z0=zv0,z1=zv1,gr=.05)
    ca(.965,arc=(A0-.1,A1+.1),z0=zv0-.05,z1=zv1+.05,ma='visor')
    # marco del visor
    q=[]
    def pt(t,s,k=1.012):
        f=math.asin(s); r=math.cos(f); low=max(0,-s); fr=max(0,-math.sin(t)); return c+V((a*(1-.16*low)*k*r*math.cos(t),b*(1+.1*low*fr)*k*r*math.sin(t),.80*k*s))
    N=40
    for i in range(N): q.append(pt(A0+(A1-A0)*(.03+.94*i/(N-1)),zv1))
    for i in range(1,8): q.append(pt(A1,zv1+(zv0-zv1)*i/8))
    for i in range(N): q.append(pt(A1+(A0-A1)*(.03+.94*i/(N-1)),zv0))
    for i in range(1,8): q.append(pt(A0,zv0+(zv1-zv0)*i/8))
    tubo(q,.028,'verde',10,s=1,cerr=True)
    for s in(-1,1): m,_=eje(c+V((s*.74,.02,-.05)),c+V((s*1.6,.02,-.05))); lat([(0,.11),(.06,.11),(.07,.08),(.17,.08),(.20,.05),(.20,-.05)],'acero2',m,32); lat([(.235,.02),(.235,.055),(.2,.06)],'verde',m,32)
    # cuello: rótula, columna y mangueras
    b0=c+V((0,.12,-.62))
    for i in range(6): cil(b0-Z*(.10+.13*i),b0-Z*(.20+.13*i),.24-.01*i if i%2 else .29,'acero' if i%2 else 'osc',n=30)
    for s in(-1,1):
        for x,y,x2,y2,r in((.16,-.22,.34,-.55,.05),(.28,-.10,.62,-.42,.065),(.34,.10,.85,-.10,.075),(.22,.30,.70,.35,.07),(.10,-.30,.14,-.62,.045)):
            tubo([c+V((s*x,y,-.45)),c+V((s*(x*.6+x2*.45),y-.12,-.85)),c+V((s*x2,y2,-1.25)),c+V((s*(x2+.05),y2+.05,-1.7))],r,'mang',aros=.05 if r>.06 else 0)
def base_cuello():
    # pistones y ganchos a los lados del cuello
    for x,z,x2,z2,y in((-.38,10.95,-.62,10.25,-.35),(-.72,11.05,-1.02,10.45,-.1),(-1.05,11.12,-1.35,10.6,.2)):
        piston(V((x2,y,z2)),V((x,y+.15,z)),.105,.6); piv(V((x,y+.15,z)),V((0,1,0)),.12,.26)
    tubo([(-.5,.3,10.9),(-.9,.1,11.25),(-1.3,.2,11.1),(-1.5,.4,10.7)],.085,'mang',aros=.055); tubo([(-.3,.4,10.9),(-.6,.5,11.2),(-1.0,.55,11.15),(-1.4,.6,10.6)],.07,'mang',aros=.05)

ZP=V((0,.0,0))
def yf(x,a=2.6,b=1.35,n=3.6,cy=.25): # frente del pecho según x
    u=min(.999,abs(x)/a); return cy-b*(1-u**n)**(1/n)
def pecho():
    # cofre cerrado con forma de trompa de carro
    F=lambda p,t,h_: p
    top=loft([(0,.25,8.98,2.52,1.30,4),(0,.25,9.12,2.60,1.36,4),(0,.25,9.6,2.62,1.40,4),(0,.25,10.05,2.58,1.36,3.8),(0,.27,10.22,2.50,1.25,3.6),(0,.30,10.30,2.36,1.10,3.4)],'verde',n=160,m=44,tapas=True,nom='pecho',forma=lambda p,t,v:V((p.x,min(p.y,.72+.10*(p.y>.72)*0),p.z)))
    def hueco(x,z,r,y0,pr):
        a=cil(V((x,y0,z)),V((x,y0+pr,z)),r,'negro',ch=.01,n=64); return a
    q=rect(0,9.66,1.50,.40,7,0,96); ve=[p+V((0,-2,0)) for p in q]+[V((p.x*.97,-.55,9.66+(p.z-9.66)*.94)) for p in q]; n=len(q)
    hg=obj('hg',ve,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],'negro'); resta(top,hg)
    for s in(-1,1): resta(top,hueco(s*2.03,9.75,.41,-2,1.32+.35))
    # parrilla: marco cromado, malla y fondo
    yg=lambda x: yf(x,2.62,1.40,4)-.012
    tubo(rect(0,9.66,1.515,.415,7,yg,120),.040,'cromo',12,s=1,cerr=True); tubo(rect(0,9.66,1.455,.365,7,lambda x:yg(x)+.07,120),.022,'osc',10,s=1,cerr=True)
    caja(V((0,-.62,9.66)),(3.0,.04,.8),'negro',bisel=0)
    for i in range(41): x=-1.44+i*.072; caja(V((x,yg(x)+.20,9.66)),(.013,.06,.76),'osc',bisel=.003,seg=1)
    for i in range(11):
        z=9.31+i*.070; tubo([V((x,yg(x)+.165,z)) for x in np.linspace(-1.46,1.46,20)],.0095,'osc',6,s=1)
    # faros con cristal labrado
    for s in(-1,1):
        c=V((s*2.03,yf(2.03,2.62,1.40,4),9.75)); m,_=eje(c+V((0,.12,0)),c+V((0,-1,0))) ; m=Matrix.Translation(c+V((-s*.0,.02,0)))@Matrix.Rotation(PI/2,4,'X')
        lat([(.33,-.10),(.345,.10),(.37,.15),(.405,.16),(.43,.12),(.435,.0),(.43,-.12)],'cromo',m,72)
        lat([(0,-.22),(.16,-.19),(.28,-.10),(.335,.02),(.335,.06)],'reflector',m,64); bola(m@V((0,0,-.10)),.07,'luz',18)
        ve=[];fa=[];N=72;K=26
        for i in range(K+1):
            r=.338*i/K
            for k in range(N): a=k/N*2*PI; x=r*math.cos(a); ve.append(m@V((x,r*math.sin(a),.06+.10*(1-(r/.338)**2)+(.007*math.cos(x*62) if r<.31 else 0))))
        for i in range(K):
            for k in range(N): fa.append((i*N+k,i*N+(k+1)%N,(i+1)*N+(k+1)%N,(i+1)*N+k))
        obj('lente',ve,fa,'vidrio',grosor=.012)
    # costura del capó en el centro
    # valance inferior con franjas
    loft([(0,.30,8.22,1.88,.98,4),(0,.27,8.34,2.14,1.16,4),(0,.25,8.55,2.30,1.26,4.2),(0,.25,8.80,2.42,1.31,4.2),(0,.25,8.99,2.46,1.31,4.2)],'franjas',n=140,m=26,tapas=True,nom='valance',forma=lambda p,t,v:V((p.x,min(p.y,.74),p.z)))
    for s in(-1,1): # direccionales y tapas redondas
        c=V((s*1.95,yf(1.95,2.6,1.36,4)-.0,9.19)); loft([(c.x,c.y+.04,c.z-.055,.02,.02,2),(c.x,c.y,c.z-.05,.25,.06,3),(c.x,c.y,c.z,.27,.085,3),(c.x,c.y,c.z+.05,.25,.06,3),(c.x,c.y+.04,c.z+.055,.02,.02,2)],'cromo',n=40,m=16); loft([(c.x,c.y-.05,c.z-.03,.02,.01,2),(c.x,c.y-.05,c.z-.022,.2,.05,3),(c.x,c.y-.05,c.z+.022,.2,.05,3),(c.x,c.y-.05,c.z+.03,.02,.01,2)],'vidrio',n=32,m=10)
        c=V((s*1.93,yf(1.93,2.33,1.28,4.2)+.02,8.62)); m=Matrix.Translation(c)@Matrix.Rotation(-s*.42,4,'Z')@Matrix.Rotation(PI/2+.12,4,'X'); lat([(.19,.0),(.185,.03),(.165,.035),(.16,.015),(0,.02)],'verde',m,48)
    # parachoques cromado con sus dos defensas
    yb=lambda x: yf(x,2.70,1.62,3.4)
    Nn=70; K=20; ve=[];fa=[]
    for i in range(Nn+1):
        x=-2.66+5.32*i/Nn; y=yb(x); e=min(1,(2.70-abs(x))/.18)**.5
        for k in range(K): a=k/K*2*PI; ca,sa=math.cos(a),math.sin(a); ve.append(V((x,y+.085*math.copysign(abs(ca)**.8,ca)*e+.0,9.005+.115*math.copysign(abs(sa)**.75,sa)*e-(.0))))
    for i in range(Nn):
        for k in range(K): fa.append((i*K+k,i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k))
    fa+= [tuple(range(K)),tuple(Nn*K+k for k in range(K))]; obj('parachoques',ve,fa,'cromo')
    for s in(-1,1): loft([(s*1.27,-1.18,8.28,.03,.03,2.4),(s*1.27,-1.26,8.33,.085,.10,2.6),(s*1.27,-1.36,8.55,.10,.12,2.8),(s*1.27,-1.43,8.80,.095,.12,2.8),(s*1.27,-1.45,8.95,.08,.09,2.6),(s*1.27,-1.42,9.0,.03,.03,2.4)],'cromo',n=32,m=30)
    caja(V((0,.35,9.4)),(4.2,1.2,1.7),'osc',bisel=.2)
def capo_mitad(): # media tapa del motor, sube hacia el hombro
    ve=[];fa=[];n=40;m=30
    for j in range(m+1):
        v=j/m
        for i in range(n+1):
            u=i/n; x=-.025-2.42*u; y=yf(x,2.56,1.32,3.7)+.02+1.5*v*(1-.25*u); hh=(.10+.78*u**1.5*(1-.35*u))*math.sin(min(1,v*1.25)*PI/2)-.35*max(0,v-.72)*(1-u); 
            ve.append(V((x,y,10.12+hh+.09*math.sin(PI*min(1,u*1.0))*math.sin(v*PI))))
    W=n+1
    for j in range(m):
        for i in range(n): fa.append((j*W+i,j*W+i+1,(j+1)*W+i+1,(j+1)*W+i))
    obj('capo',ve,fa,'verde',grosor=.07,bisel=.015); tubo([ve[j*W] for j in range(m+1)],.018,'cromo',8,s=1); tubo([ve[m*W+i] for i in range(n+1)],.018,'cromo',8,s=1)

def hombrera(): # media tapa con franja blanca, como teja sobre el hombro
    ve=[];fa=[];uv=[];n=56;m=44;W=n+1
    for j in range(m+1):
        v=j/m # de adelante hacia atrás
        for i in range(n+1):
            u=i/n # de adentro hacia afuera
            x=-1.05-2.30*u-.05*math.sin(v*PI); arco=math.sin(PI*(.18+.70*u)); zc=10.30+1.20*arco**.9-.42*max(0,u-.55)-.25*(1-u)**3
            y=-1.02+2.05*v; ca=1-abs(2*v-1)**3.2; z=zc-(1-ca)*(.62+.42*arco)*(1 if v<.5 else .9); y=y*(1-.10*abs(u-.5)); ve.append(V((x,y+.12,z))); uv.append((u,v))
    for j in range(m):
        for i in range(n): fa.append((j*W+i,j*W+i+1,(j+1)*W+i+1,(j+1)*W+i))
    obj('hombrera',ve,fa,'hombro',uv,grosor=.08,bisel=.02,sub=1)
    B=[ve[i] for i in range(n+1)]+[ve[j*W+n] for j in range(1,m+1)]+[ve[m*W+i] for i in range(n-1,-1,-1)]+[ve[j*W] for j in range(m-1,0,-1)]
    tubo(B[::2],.026,'cromo',10,s=2,cerr=True)
    for u,v in((.12,.06),(.9,.06),(.9,.94),(.12,.94)): i=int(u*n);j=int(v*m); remache(ve[j*W+i]+V((0,0,.0)),V((0,-1 if v<.5 else 1,.35)),.035)
RU=V((-.76,-.62,.05))
def rueda_hombro():
    rueda(V((-3.92,-.02,10.25)),RU,.31,1.20,.80); cil(V((-3.6,.24,10.23)),V((-2.6,.35,10.2)),.22,'acero'); piv(V((-3.25,.25,10.2)),X,.36,.3)
HO=V((-2.85,.15,9.95)); CO=V((-3.62,.12,8.55))
def brazo():
    piv(HO,Y,.42,1.0,'acero'); piv(HO+V((.05,-.55,.10)),Y,.17,.22); cil(HO+V((.9,0,.05)),HO,.27,'osc')
    # hueso, dos amortiguadores y horquilla
    d=(CO-HO); cil(HO+d*.08,CO-d*.06,.17,'osc'); lado=d.cross(Y).normalized()
    piston(HO+lado*.05+V((0,-.42,-.12)),CO+V((.10,-.34,.18)),.175,.52); piston(HO+lado*-.32+V((0,.25,-.1)),CO+V((-.2,.28,.2)),.14,.5); piston(HO+lado*.34+V((.1,-.12,-.15)),CO+V((.30,-.10,.2)),.11,.45)
    for k,(a,b) in enumerate(((.18,-.25),(.30,-.05),(-.28,-.22))): tubo([HO+V((a+.25,b,-.05)),HO+d*.35+V((a+.22,b-.12,0)),HO+d*.7+V((a+.12,b-.05,0)),CO+V((a,b,.05))],.062,'mang',aros=.045)
    tubo([HO+V((-.05,-.58,.18)),HO+V((-.45,-.62,.05)),HO+V((-.62,-.45,-.35)),HO+V((-.45,-.35,-.75))],.10,'acero2')
    piv(CO,Y,.30,.92,'acero'); 
    for s in(-1,1): caja(CO+V((0,s*.36,-.18)),(.42,.12,.62),'acero',Matrix.Rotation(.15,3,'Y'),.10)
    piv(CO+V((.30,-.2,-.12)),Y,.15,.4)
MU=V((-4.42,-.10,6.05))
def ante():
    # antebrazo = puerta del carro: cascarón ovalado con borde
    f=lambda p,t,h_: p
    A=CO+V((-.18,-.02,-.12)); sec=[]
    for t,a,b in((0,.60,.60),(.12,.66,.66),(.35,.78,.76),(.6,.86,.80),(.82,.84,.74),(1,.74,.62)):
        c=MU+V((.02,.02,.48))+(A+V((.02,0,.12))-MU-V((.02,.02,.48)))*t; sec.append((c.x,c.y,c.z,a,b,3.2))
    top=lambda th: .97-.16*max(0,math.cos(th+PI*.5))**2*0-.10*max(0,math.sin(th))**2+.05*max(0,-math.cos(th))
    o=loft(sec,'verde',n=110,m=40,v1=top,grosor=.07,bisel=.018,nom='antebrazo'); borde(o,'arriba',.022,'cromo'); borde(o,'abajo',.026,'cromo')
    cil(MU+V((0,0,.5)),A,.36,'osc')
    def sup(x,z): # punto en la cara de adelante
        t=(z-(MU.z+.5))/(A.z+.12-MU.z-.48); t=min(1,max(0,t)); i=min(4,int(np.searchsorted([0,.12,.35,.6,.82,1],t)-1)) if t>0 else 0; T=[0,.12,.35,.6,.82,1]; g=(t-T[i])/(T[i+1]-T[i]); s=[sec[i][k]*(1-g)+sec[i+1][k]*g for k in range(6)]; u=min(.98,abs((x-s[0])/s[3])); return V((x,s[1]-s[4]*(1-u**3.2)**(1/3.2),z))
    # manilla cromada
    a=sup(-4.12,8.07); b=sup(-3.52,7.88); tubo([a+V((0,.03,0)),a+V((.03,-.13,0)),(a+b)/2+V((0,-.18,.03)),b+V((-.05,-.15,0)),b+V((0,.03,0))],.058,'cromo',14); 
    for p in(a,b): bola(p,.085,'cromo',18)
    remache(sup(-3.68,7.60),-Y,.055); remache(sup(-4.35,6.62),-Y,.04); remache(sup(-3.80,6.62),-Y,.04); remache(sup(-3.50,8.15),-Y,.035)
    # costura de la puerta
    tubo([sup(-3.50,8.22),sup(-3.52,7.6),sup(-3.66,7.0),sup(-3.80,6.68)],.012,'cromo',6)
    # tres tubos de escape cromados
    for k,(dx,dy) in enumerate(((-.0,-.0),(.23,-.10),(.10,-.24))):
        p0=V((-4.86+dx,-.80+dy,6.42+.03*k)); p1=V((-4.52+dx,-.86+dy,8.0)); p2=V((-4.28+dx,-.62+dy,8.85+.07*k)); C=curva([p0,p0.lerp(p1,.5),p1,p2]); o=tubo(C,.088,'cromo',20,s=1,tapa=False); o.modifiers.new('g','SOLIDIFY').thickness=.018
        cil(C[1],C[1]+(C[0]-C[1])*.5,.069,'negro'); bola(p2,.10,'acero',18)
    for z,x in((7.1,-4.74),(8.25,-4.44)): 
        caja(V((x+.10,-.95,z-.02)),(.47,.46,.10),'acero2',Matrix.Rotation(.12,3,'Y')@Matrix.Rotation(-.2,3,'Z'),.045); perno(V((x+.02,-1.19,z-.01)),-Y,.035); perno(V((x+.22,-1.20,z-.03)),-Y,.035)
    for x,y,z in((-3.38,.05,7.75),(-3.45,.05,7.45)): piv(V((x,y,z)),X,.17,.24)
    tubo([(-3.32,-.05,8.2),(-3.24,-.1,7.7),(-3.4,-.1,7.1),(-3.6,-.05,6.7)],.065,'mang',aros=.045)
def puno():
    G=1.32; M_=MU+V((.02,-.06,.12)); cil(M_+V((0,0,.60)),M_+V((0,0,.0)),.36,'acero2',n=48)
    for z,r in((.10,.50),(.20,.47)): lat([(r-.12,-.035),(r-.02,-.045),(r,-.02),(r,.02),(r-.02,.045),(r-.12,.035)],'acero' if z<.15 else 'osc',Matrix.Translation(M_+V((0,0,z))),56)
    R_=Matrix.Rotation(.10,3,'Y')@Matrix.Rotation(1.08,3,'Z'); T=lambda x,y,z: M_+R_@(V((x,y,z))*G)
    loft([(0,0,-.70,.24,.36,4),(0,0,-.64,.31,.45,4.5),(0,0,-.30,.36,.49,5),(0,0,-.02,.35,.45,4.5),(0,0,.05,.28,.38,4)],'acero',n=80,m=26,tapas=True,forma=lambda p,t,v:T(p.x,p.y,p.z))
    caja(T(-.36,0,-.33),(.14*G,.74*G,.46*G),'acero2',R_,.06); piv(T(-.44,.10,-.33),R_@X,.13,.07); [perno(T(-.43,y,z),R_@-X,.034) for y in(-.29,.29) for z in(-.17,-.49)]
    for z in(-.06,-.60): tubo([T(.375*math.copysign(abs(math.cos(a))**.45,math.cos(a)),.50*math.copysign(abs(math.sin(a))**.45,math.sin(a)),z) for a in np.linspace(0,2*PI,49)[:-1]],.035,'osc',10,s=1,cerr=True)
    for k in range(4):
        y=.375-.25*k; q=(k in(1,2))*.03; r=.128*G; a=T(-.20,y,-.74); b=T(-.24,y,-1.10-q); c=T(.14,y,-1.20-q); d=T(.30,y,-.92)
        for p in(a,b,c): piv(p,R_@Y,r*.98,.215*G)
        for p,w in((a,b),(b,c),(c,d)): u=(w-p).normalized(); cil(p+u*.06,w-u*.05,r*1.02,'acero2',r*.98,ch=.12,n=30); cil(p+u*.13,p+u*.17,r*1.08,'acero',n=30); cil(w-u*.15,w-u*.12,r*1.05,'osc',n=30)
        bola(d,r*.95,'acero2',20)
    caja(T(.05,0,-.92),(.40*G,.86*G,.34*G),'osc',R_,.08)
    a=T(-.02,-.50,-.22); b=T(.02,-.80,-.46); c=T(-.02,-.80,-.84); d=T(-.12,-.58,-1.0)
    for p,q,r in((a,b,.19),(b,c,.17),(c,d,.155)): bola(p,r*1.08,'acero'); u=(q-p).normalized(); cil(p+u*.10,q-u*.06,r,'acero2',r*.95,ch=.12,n=30); cil(p+u*.17,p+u*.21,r*1.06,'acero',n=30)
    piv(b,R_@X,.14,.42); piv(c,R_@X,.12,.36); bola(d,.15,'acero2')

def cintura():
    for i in range(9): cil(V((0,.25,7.30+.13*i)),V((0,.25,7.38+.13*i)),.30 if i%2 else .38,'osc' if i%2 else 'acero',n=36)
    cil(V((0,.25,7.1)),V((0,.25,8.6)),.24,'osc')
    # anillo de la cadera
    ve=[(1.32,-.17),(1.50,-.19),(1.60,-.15),(1.60,.15),(1.50,.19),(1.32,.17)]; m=Matrix.Translation(V((0,.15,7.22)))@Matrix.Diagonal((1,.72,1,1)); o=lat(ve,'acero',m,120,bisel=.02,cierra=True)
    for i in range(26): a=i/26*2*PI+.05; p=V((1.60*math.cos(a),.15+1.60*.72*math.sin(a),7.22)); remache(p,V((math.cos(a),math.sin(a)*1.3,0)),.048)
    cil(V((0,.15,7.05)),V((0,.15,7.2)),1.25,'osc',n=60)
def cintura_lado():
    piston(V((-.70,-.62,7.34)),V((-1.15,-.30,8.35)),.15,.45); piv(V((-.70,-.92,7.40)),Y,.17,.34); piston(V((-.42,-.55,7.4)),V((-.72,-.35,8.35)),.10,.5)
    piston(V((-.95,.55,7.3)),V((-1.3,.6,8.4)),.15,.5); resorte(V((-.36,-.32,7.45)),V((-.52,-.2,8.3)),.12,.028,8)
    for p in([(-1.75,-.45,8.42),(-1.45,-.62,8.08),(-1.0,-.6,8.02),(-.75,-.35,8.3)],[(-1.55,.1,8.4),(-1.35,-.1,7.95),(-1.2,-.1,7.6),(-1.25,0,7.3)],[(-.95,-.1,8.4),(-.9,-.35,7.9),(-.62,-.3,7.6),(-.5,-.1,7.3)],[(-1.9,.3,8.4),(-1.5,.35,7.9),(-1.35,.45,7.5),(-1.3,.5,7.2)],[(-1.5,.7,8.4),(-1.2,.8,7.9),(-.9,.8,7.6),(-.8,.7,7.2)]): tubo(p,.085,'mang',aros=.055)
    tubo([(-1.2,-.35,8.4),(-1.05,-.5,8.0),(-1.0,-.45,7.7),(-1.1,-.35,7.35)],.04,'cromo')
def pelvis():
    def fo(p,t,v): return p
    def cu(y0,s,ma,x0=(.60,.62,.40,.22),z0=(7.31,6.92,6.20,6.02)):
        ve=[];K=[(-x0[0]*.88,z0[0]),(-x0[1],z0[1]+.12),(-x0[2],z0[2]),(-x0[3],z0[3]),(x0[3],z0[3]),(x0[2],z0[2]),(x0[1],z0[1]+.12),(x0[0]*.88,z0[0])]; n=len(K)
        ve=[V((x*.86,y0-s*.16,6.72+(z-6.72)*.90)) for x,z in K]+[V((x,y0,z)) for x,z in K]+[V((x*.95,y0+s*.55,z)) for x,z in K]
        return obj('pelvis',ve,[tuple(range(n)),tuple(range(2*n,3*n))[::-1]]+[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(2) for i in range(n)],ma,bisel=.05,seg=4,ang=18)
    cu(-1.02,1,'franja1'); cu(1.22,-1,'franja1'); caja(V((0,.1,6.75)),(.85,1.6,.8),'osc',bisel=.15)
    for s in(-1,1):
        for z in(7.12,): remache(V((s*.44,-1.15,z)),-Y,.035)
        remache(V((s*.27,-1.15,6.22)),-Y,.03)
CA=V((-1.08,.12,6.88)); RO=V((-1.48,.05,4.38)); TO=V((-2.38,.10,1.42))
def cadera():
    piv(CA,X,.42,.62,'acero'); cil(V((-.3,.12,6.80)),CA,.24,'osc'); bola(CA+V((-.1,-.42,-.05)),.22,'acero2',28)
def muslo():
    d=RO-CA; cil(CA+d*.05,RO-d*.04,.23,'osc'); piston(CA+V((.02,-.46,-.02)),CA+d*.62+V((-.02,-.42,0)),.19,.42); piston(CA+V((.36,-.18,-.35)),CA+d*.62+V((.30,-.25,0)),.13,.5); resorte(CA+V((.30,-.02,-.2)),CA+d*.55+V((.34,-.05,0)),.14,.032,7)
    for a,b in((.42,.1),(.48,-.12),(-.35,-.35)): tubo([CA+V((a,b,.05)),CA+d*.25+V((a+.05,b-.1,0)),CA+d*.55+V((a,b,0))],.06,'mang',aros=.045)
    # placa grande que abraza el muslo (abierta por adentro arriba)
    sec=[(-1.40,.02,4.93,.72,.70,3),(-1.42,.02,5.15,.80,.76,3),(-1.45,.02,5.6,.88,.84,2.9),(-1.50,.02,6.1,.86,.86,2.8),(-1.50,.02,6.6,.70,.78,2.7),(-1.42,.04,7.02,.42,.60,2.6)]
    def arr(th): c=math.cos(th); s=math.sin(th); q=max(0,min(1,(c*.9-s*.35+.55)/1.25)); return .97-.52*(q*q*(3-2*q))
    o=loft(sec,'muslo',n=130,m=46,v1=arr,grosor=.075,bisel=.02,nom='muslo'); borde(o,'arriba',.024,'cromo'); borde(o,'abajo',.028,'cromo')
    # placa de afuera, montada encima
    s2=[(a-.06,b,c,d_+.075,e+.06,f) for a,b,c,d_,e,f in sec]; o=loft([s2[1],s2[2],s2[3],s2[4],(s2[5][0],s2[5][1],6.95,.52,.66,2.6)],'verde',n=50,m=34,arco=(PI*.74,PI*1.36),grosor=.06,bisel=.02,nom='placa'); B=o['W']; vs=o.data.vertices; q=[vs[k].co.copy() for k in range(B)]+[vs[j*B+B-1].co.copy() for j in range(1,35)]+[vs[34*B+k].co.copy() for k in range(B-2,-1,-1)]+[vs[j*B].co.copy() for j in range(33,0,-1)]; tubo(q[::2],.02,'cromo',8,s=2,cerr=True)
    p=vs[4*B+B-6].co.copy(); perno(p,V((-.5,-.85,0)),.05); p=vs[28*B+B-6].co.copy(); remache(p,V((-.5,-.85,.1)),.04)
def rodilla():
    d=RO-CA; cil(RO+V((-.45,-.1,1.0)),RO+V((-.50,-.12,-.05)),.15,'acero2'); piv(RO+V((-.52,-.12,-.05)),X,.26,.30); caja(RO+V((-.52,-.25,-.12)),(.28,.42,.62),'acero',None,.09)
    resorte(RO+V((.05,-.40,.62)),RO+V((-.12,-.46,-.42)),.255,.050,5.4); cil(RO+V((.05,-.40,.75)),RO+V((-.12,-.46,-.5)),.13,'cromo'); 
    for t in(.62,-.42): cil(RO+V((.05 if t>0 else -.12,-.43,t)),RO+V((.05 if t>0 else -.12,-.43,t+.09)),.33,'acero',n=36)
    piv(RO,X,.34,1.0,'acero'); piv(RO+V((.30,-.42,.02)),Y,.24,.26); caja(RO+V((.30,-.24,-.25)),(.26,.20,.85),'acero',Matrix.Rotation(-.12,3,'Y'),.09); cil(RO+V((0,.1,.9)),RO+V((-.2,.1,-.9)),.21,'osc')
    tubo([RO+V((.42,-.2,.6)),RO+V((.55,-.32,.1)),RO+V((.42,-.35,-.4)),RO+V((.25,-.3,-.75))],.05,'mang',aros=.04); piston(RO+V((-.15,.42,.7)),RO+V((-.3,.45,-.6)),.13,.5)
def pantorrilla():
    # armadura: pantorrilla verde alta, con aleta por dentro
    sec=[(-1.98,.12,1.80,.50,.52,2.8),(-1.93,.12,2.2,.72,.74,2.8),(-1.80,.12,2.75,.94,.92,2.8),(-1.72,.12,3.3,1.00,.94,2.8),(-1.74,.12,3.85,.93,.84,2.8),(-1.82,.12,4.38,.80,.66,2.8)]
    arr=lambda th: .985-.34*max(0,-math.sin(th))**3
    o=loft(sec,'verde',n=130,m=44,v1=arr,grosor=.075,bisel=.02,nom='pantorrilla'); borde(o,'arriba',.024,'cromo'); borde(o,'abajo',.024,'cromo'); 
    # aleta interior con dos vivos blancos
    vs=o.data.vertices; W=o['W']
    s2=[(a+.05,b-.03,c,d_+.06,e+.06,f) for a,b,c,d_,e,f in sec[1:]]; q=loft(s2,'verde',n=44,m=34,arco=(-PI*.40,PI*.16),v0=lambda th:.06+.22*max(0,-math.sin(th)),v1=lambda th:.90-.26*max(0,-math.sin(th)),grosor=.06,bisel=.018,nom='aleta'); borde(q,'arriba',.026,'blanco'); vq=q.data.vertices; B=q['W']
    tubo([vq[17*B+k].co*1+V((.012,-.012,0)) for k in range(0,B,2)],.024,'blanco',8,s=3)
    tubo([vq[j*B].co.copy() for j in range(35)][::3],.02,'cromo',8,s=3)
    rueda(V((-2.38,-.72,3.10)),V((-.72,-.69,-.02)),.2,1.14,.74); cil(V((-2.1,-.35,3.1)),V((-1.8,.1,3.15)),.32,'acero')
    cil(V((-1.85,.15,4.1)),TO+V((.1,.05,.2)),.24,'osc'); piston(V((-1.55,-.12,2.55)),V((-1.66,-.20,1.45)),.12,.45); piston(V((-1.50,.25,2.5)),V((-1.62,.35,1.35)),.12,.5); piston(V((-2.2,.75,2.5)),V((-2.3,.85,1.2)),.14,.5)
    tubo([(-1.45,.05,2.5),(-1.32,-.05,2.0),(-1.42,-.1,1.6),(-1.6,-.1,1.3)],.05,'mang',aros=.04)
def pie():
    piv(TO,X,.30,1.15,'acero'); piv(V((-1.53,-.30,1.42)),V((.5,-.85,0)),.17,.22); piv(V((-1.56,-.38,1.06)),V((.5,-.85,0)),.22,.26)
    F=V((-2.42,0,0)); g=.13; ro=Matrix.Rotation(-.10,3,'Z')
    def T(p): q=ro@(p-V((F.x,.3,0)))+V((F.x,.3,0)); return q
    fo=lambda p,t,v: T(p)
    # suela con tacos, banda cromada, capellada con franja, tobillera
    def huella(a,b,y): return lambda: None
    loft([(-2.36,-.55,.0,1.12,1.52,4.2),(-2.36,-.55,.04,1.15,1.55,4.2),(-2.36,-.55,.17,1.15,1.55,4.2),(-2.36,-.55,.20,1.12,1.52,4.2)],'negro',n=110,m=8,tapas=True,forma=fo)
    for i in range(16):
        a=PI+PI*i/15; caja(T(V((-2.36+1.10*math.copysign(abs(math.cos(a))**.5,math.cos(a)),-.55+1.50*math.copysign(abs(math.sin(a))**.5,math.sin(a)),.08))),(.30,.24,.16),'negro',Matrix.Rotation(a+PI/2-.1,3,'Z'),.03)
    b=loft([(-2.36,-.55,.19,1.17,1.57,4.2),(-2.36,-.55,.215,1.20,1.60,4.2),(-2.36,-.55,.36,1.20,1.60,4.2),(-2.36,-.55,.40,1.15,1.55,4.2)],'cromo',n=140,m=10,tapas=True,forma=fo,nom='banda')
    for i in range(9): a=PI*1.04+PI*.92*i/8; c_,s_=math.cos(a),math.sin(a); p=V((-2.36+1.20*math.copysign(abs(c_)**(2/4.2),c_),-.55+1.60*math.copysign(abs(s_)**(2/4.2),s_),.288)); perno(T(p),ro@V((c_*.5,s_,0)).normalized(),.038)
    loft([(-2.40,-.70,.38,.98,1.34,3.4),(-2.40,-.70,.55,.98,1.34,3.2),(-2.40,-.66,.80,.90,1.20,3.0),(-2.41,-.60,.98,.74,.92,2.8),(-2.42,-.46,1.06,.56,.62,2.6),(-2.42,-.3,1.08,.30,.30,2.4)],'pie',n=110,m=30,tapas=True,forma=fo,nom='capellada')
    for x,z in((-3.22,.52),(-1.60,.52)): remache(T(V((x,-1.52,z))),V((0,-1,.1)),.035)
    o=loft([(-2.40,-.12,1.08,.86,1.02,3.4),(-2.40,-.10,1.16,.87,1.02,3.4),(-2.38,-.04,1.45,.79,.92,3.4),(-2.36,.02,1.70,.70,.80,3.4)],'pie',n=110,m=16,grosor=.08,bisel=.02,forma=fo,nom='tobillera'); borde(o,'arriba',.02,'cromo'); borde(o,'abajo',.02,'cromo')
    for x in(-3.02,-1.76): remache(T(V((x,-.86,1.27))),V((0,-1,.1)),.035)
    loft([(-1.95,.62,.38,.72,.62,3.2),(-1.95,.62,.75,.70,.58,3.0),(-1.96,.60,1.02,.52,.42,2.8)],'verde',n=80,m=16,tapas=True,nom='talon')
def motor():
    # V8 en la espalda: bloque azul, dos bancos, filtro redondo, poleas, alternador
    yb=1.35; caja(V((0,yb,8.35)),(1.75,1.0,1.35),'azul',bisel=.12); caja(V((0,yb+.05,7.72)),(1.62,.95,.62),'azul',bisel=.10); loft([(0,yb,7.38,.70,.38,5),(0,yb,7.44,.78,.46,5),(0,yb,7.9,.80,.48,5)],'azul',n=60,m=8,tapas=True)
    for i in range(9): perno(V((-.72+.18*i,yb+.50,7.98)),Y,.032)
    for s in(-1,1):
        q=Matrix.Rotation(s*.62,3,'Y'); c=V((s*1.02,yb,9.15)); caja(c-(q@Z)*.42,(.92,1.05,.75),'azul',q,.09); caja(c-(q@Z)*.02,(1.0,1.12,.10),'alu',q,.03)
        o=loft([(0,0,0,.52,.58,6),(0,0,.10,.50,.56,6),(0,0,.30,.44,.50,5),(0,0,.40,.36,.42,4.5),(0,0,.43,.2,.25,4)],'cromo',n=90,m=22,tapas=True,forma=lambda p,t,v,c=c,q=q:c+q@(V((p.x,p.y,p.z+.03))),nom='tapaval')
        for k in(-.28,-.09,.10,.29): caja(c+q@V((k*.9,.0,.455)),(.05,.72,.045),'negro',q,.015)
        m,_=eje(c+q@V((-s*.15,.25,.42)),c+q@V((-s*.15,.25,2))); lat([(.12,0),(.12,.10),(.17,.10),(.17,.22),(.15,.25),(0,.25)],'cromo',m,28)
        for k in range(5): perno(c+q@V((-.42+.21*k,.585,.06)),Y,.028)
        # múltiples cromados que van hacia los brazos
        for k in range(3):
            y=yb+.25-.25*k; tubo([(s*(1.10),y,8.75-.10*k),(s*(1.42),y+.14,8.66-.14*k),(s*(1.66),y+.12,8.36-.13*k),(s*(1.92),y+.06,8.30-.13*k),(s*(2.14),y+.02,8.10-.12*k),(s*(2.24),y,7.84-.10*k)],.105,'cromo',18,tapa=False).modifiers.new('g','SOLIDIFY').thickness=.02
            cil(V((s*1.02,y,8.80-.10*k)),V((s*1.14,y+.02,8.72-.10*k)),.17,'acero')
        for k in range(4): # cables de bujías
            tubo([(s*.10,yb+.42,9.02),(s*(.30+.07*k),yb+.62,9.12-.05*k),(s*(.62+.05*k),yb+.55,8.95-.14*k),(s*(.95+.04*k),yb+.35,8.70-.12*k)],.026,'mang')
        for p,r in(([(s*.55,yb-.1,10.1),(s*1.0,yb+.1,9.95),(s*1.75,yb-.2,9.75),(s*2.1,yb-.5,9.0)],.09),([(s*.5,yb-.2,10.5),(s*1.1,yb-.1,10.5),(s*1.7,yb-.3,10.1),(s*2.3,yb-.6,9.6)],.075),([(s*.6,yb,9.9),(s*1.3,yb+.15,9.7),(s*1.75,yb,9.2),(s*1.7,yb-.2,8.5)],.075),([(s*1.9,.6,9.9),(s*2.05,.95,9.3),(s*1.9,1.0,8.7),(s*1.55,.8,8.0)],.10),([(s*1.6,.8,8.9),(s*1.75,1.0,8.3),(s*1.4,.95,7.8),(s*1.2,.6,7.3)],.09),([(s*.95,1.0,8.0),(s*1.1,1.2,7.6),(s*.95,1.0,7.3),(s*.8,.7,7.1)],.07)): tubo(p,r,'mang',aros=.055)
        piston(V((s*.95,.75,7.35)),V((s*1.45,.9,8.3)),.13,.5)
    caja(V((0,yb,9.30)),(.80,.85,.65),'alu',bisel=.10); caja(V((0,yb,9.72)),(.52,.52,.30),'alu',bisel=.05); 
    for s in(-1,1): caja(V((s*.36,yb,9.72)),(.18,.36,.20),'laton',bisel=.05); cil(V((s*.40,yb+.2,9.62)),V((s*.40,yb+.34,9.62)),.05,'laton')
    m=Matrix.Translation(V((0,yb-.05,9.92))); lat([(0,0),(.55,0),(.80,.06),(.90,.09),(.92,.12),(.90,.15),(.80,.15)],'cromo',m,120); lat([(.80,.13),(.80,.40)],'papel',m,120); 
    for i in range(120): a=i/120*2*PI; caja(m@V((.815*math.cos(a),.815*math.sin(a),.265)),(.045,.016,.26),'papel',Matrix.Rotation(a,3,'Z'),0)
    lat([(.82,.39),(.90,.39),(.92,.42),(.90,.455),(.78,.47),(.70,.50),(.55,.52),(.50,.50),(.30,.51),(.12,.52),(0,.52)],'cromo',m,120); lat([(0,.52),(.07,.52),(.05,.60),(.03,.62),(.03,.70),(0,.70)],'cromo',m,20); caja(m@V((0,0,.67)),(.26,.04,.05),'cromo',Matrix.Rotation(.7,3,'Z'),.015)
    # distribuidor
    m=Matrix.Translation(V((0,yb+.42,8.72))); lat([(.12,0),(.12,.2),(.19,.22),(.20,.40),(.15,.44),(0,.45)],'mang',m,28)
    for i in range(8): a=i/8*2*PI; cil(m@V((.12*math.cos(a),.12*math.sin(a),.40)),m@V((.12*math.cos(a),.12*math.sin(a),.54)),.034,'mang',n=12)
    # bomba de agua, poleas, alternador, correa
    fy=yb+.55
    caja(V((0,fy,8.42)),(.80,.18,.62),'alu',Matrix.Rotation(.2,3,'Y'),.09); [perno(V((.36*math.cos(a),fy+.10,8.42+.28*math.sin(a))),Y,.035) for a in np.linspace(0,2*PI,8)[:-1]]
    def polea(c,r,g=1): 
        m=Matrix.Translation(c)@Matrix.Rotation(-PI/2,4,'X'); lat([(0,0),(r*.92,0),(r,.03),(r,.07),(r*.88,.12),(r,.17),(r,.21),(r*.93,.23),(r*.80,.22),(r*.74,.13),(r*.40,.12),(r*.34,.20),(0,.20)],'negro',m,72); lat([(0,.20),(r*.24,.20),(r*.22,.24),(0,.25)],'acero2',m,30); perno(c+Y*.245,Y,.05)
    A=V((0,fy+.12,8.44)); Bp=V((0,fy+.12,7.83)); C_=V((.92,fy+.12,8.86)); polea(A,.34); polea(Bp,.46); polea(C_,.24)
    m=Matrix.Translation(V((.92,fy-.20,8.86)))@Matrix.Rotation(-PI/2,4,'X'); lat([(0,-.25),(.36,-.25),(.44,-.18),(.45,.12),(.40,.22),(.30,.28),(0,.28)],'alu',m,60)
    for i in range(16): a=i/16*2*PI; caja(m@V((.33*math.cos(a),.33*math.sin(a),.29)),(.22,.035,.09),'alu',(m.to_3x3()@Matrix.Rotation(a,3,'Z')),.012)
    def correa(p,r1,q,r2): 
        d=(q-p); L=d.length; a=math.atan2(d.z,d.x); b=math.acos((r1-r2)/L); P1=[]
        for t in np.linspace(a+b,a-b+2*PI,40): P1.append(p+V((r1*math.cos(t),.12,r1*math.sin(t))))
        for t in np.linspace(a-b,a+b,30): P1.append(q+V((r2*math.cos(t),.12,r2*math.sin(t))))
        tubo(P1,.035,'goma',8,s=1,cerr=True)
    correa(A,.33,Bp,.45); correa(Bp+Y*.0,.40,C_,.23)
    tubo([(-.35,fy-.05,8.95),(-.62,fy+.12,8.98),(-.78,fy+.12,8.75),(-.76,fy+.05,8.35),(-.55,fy+.02,8.25)],.105,'mang',18); cil(V((-.70,fy+.12,8.97)),V((-.62,fy+.12,8.98)),.125,'acero2')
    m=Matrix.Translation(V((-1.02,fy-.10,7.95))); lat([(0,-.12),(.10,-.12),(.13,0),(.24,.02),(.26,.10),(.24,.18),(.16,.20),(.14,.34),(.08,.36),(.05,.46),(0,.46)],'alu',m,40)
    caja(V((0,.80,9.05)),(3.9,.35,1.8),'osc',bisel=.12)
def motor_g():
    a=set(todos()); motor(); m=Matrix.Translation(V((0,.95,7.36)))@Matrix.Scale(1.17,4)@Matrix.Translation(V((0,-.95,-7.36)))
    for o in todos():
        if o not in a: o.matrix_world=m@o.matrix_world
def construye():
    limpia(); materiales()
    franjas=[(-.38,.265),(.38,.265)]
    verde('casco',('x',[(-.02,.19)],('y',-9,9))); verde('franjas',('x',[(-.38,.265),(.38,.265)],None)); verde('hombro',('uvx',[(.41,.155)],None)); verde('franja1',('x',[(0,.20)],None)); verde('pie',('x',[(-2.41,.25)],None,(1,-.10))); verde('muslo',('x',[(-1.02,.055)],('y',-9,-.1),(2,.14)))
    # la franja del muslo se inclina: x + .14*z
    for nd in M['muslo'].node_tree.nodes:
        if nd.type=='MATH' and nd.operation=='SUBTRACT': nd.inputs[1].default_value=-.98+.14*5.5
    parte('cabeza',cabeza,False); parte('torso',base_cuello); parte('torso',pecho,False); parte('torso',capo_mitad); parte('torso',hombrera); parte('brazo',rueda_hombro); parte('brazo',brazo); parte('antebrazo',ante); parte('mano',puno); parte('cintura',cintura,False); parte('cintura',cintura_lado); parte('cadera',pelvis,False); parte('cadera',cadera); parte('muslo',muslo); parte('pierna',rodilla); parte('pierna',pantorrilla); parte('pie',pie); parte('torso',motor_g,False)
def grados(x=0,y=0,z=0): return (Matrix.Rotation(math.radians(z),4,'Z')@Matrix.Rotation(math.radians(y),4,'Y')@Matrix.Rotation(math.radians(x),4,'X'))
def gira(c,r): return Matrix.Translation(c)@r@Matrix.Translation(-c)
def pose(p):
    'mueve cada pieza rígida alrededor de su articulación, como un muñeco de verdad'
    m={}; E=lambda v,l: V((-v.x,v.y,v.z)) if l=='d' else v; CI=V((0,.25,7.3)); g=lambda k: p.get(k,Matrix())
    m['cadera']=g('cadera'); m['cintura']=m['cadera']@gira(CI,g('cintura')); m['torso']=m['cadera']@gira(CI,g('torso')); m['cabeza']=m['torso']@gira(V((0,0,11.1)),g('cabeza'))
    for l in 'id':
        for k in('torso','cintura','cadera'): m[k+'_'+l]=m[k]
        m['brazo_'+l]=m['torso']@gira(E(HO,l),g('brazo_'+l)); m['antebrazo_'+l]=m['brazo_'+l]@gira(E(CO,l),g('codo_'+l)); m['mano_'+l]=m['antebrazo_'+l]@gira(E(MU,l),g('mano_'+l))
        m['muslo_'+l]=m['cadera']@gira(E(CA,l),g('muslo_'+l)); m['pierna_'+l]=m['muslo_'+l]@gira(E(RO,l),g('rodilla_'+l)); m['pie_'+l]=m['pierna_'+l]@gira(E(TO,l),g('pie_'+l))
    ob=[o for o in todos() if 'parte' in o]; bpy.context.view_layer.update(); lo=9
    for o in ob: o.matrix_world=m[o['parte']]@o.matrix_world
    for o in ob:
        if o['parte'][:3]=='pie':
            for q in o.bound_box: lo=min(lo,(o.matrix_world@V(q)).z)
    for o in ob: o.matrix_world=Matrix.Translation((0,0,-lo))@o.matrix_world
GOLPE=dict(cadera=grados(x=5,z=10),torso=grados(x=8,z=24),cabeza=grados(x=-8,z=-26),brazo_i=grados(x=-80,z=-22),codo_i=grados(x=-10,z=0),mano_i=grados(),brazo_d=grados(x=-30,y=-4,z=-6),codo_d=grados(x=-98,z=20),mano_d=grados(x=-8),muslo_i=grados(x=24,y=8),rodilla_i=grados(x=5),pie_i=grados(x=-28,y=-6),muslo_d=grados(x=-40,y=-9),rodilla_d=grados(x=40),pie_d=grados(x=-6,y=7))
def foto(sal,**k): estudio(**k); bpy.context.scene.render.filepath=sal; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    import time; t=time.time(); construye(); print('construido',round(time.time()-t,1),len(todos()))
    a=sys.argv; esc=float(a[3]); spp=int(a[4]); r=(int(1200*esc),int(1312*esc))
    VI={'frente':{},'atras':dict(frente=False),'lado':dict(cam=(-21.5,-27,8.5),mira=(0,0,6.25)),'pecho':dict(cam=(0,-15,9.6),mira=(0,0,9.6)),'pies':dict(cam=(-5,-15,4),mira=(-1.8,0,2.4)),'brazo':dict(cam=(-7,-14,9),mira=(-3.8,0,8)),'mano':dict(cam=(-7,-13,7.5),mira=(-3.9,0,6.8)),'motor':dict(cam=(0,16,9.4),mira=(0,0,9),frente=False)}
    VI['golpe']=dict(cam=(12,-40,4.4),mira=(.5,-2,5.8))
    base=set(todos())
    for v in a[2].split(','):
        for o in todos():
            if o not in base: bpy.data.objects.remove(o,do_unlink=True)
        if v=='golpe': pose(GOLPE)
        foto(a[1]+'_'+v+'.png',res=r,spp=spp,**VI[v]); print(v,round(time.time()-t,1),flush=True)
