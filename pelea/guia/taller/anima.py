# Trueno: guardia, golpe pesado y vuelta. Pies clavados al piso con cálculo de rodillas.
import sys; sys.path.insert(0,'/home/claude/trueno'); sys.path.insert(0,'.')
import robot as r; from h import *
from robot import grados,gira,CA,RO,TO,HO,CO,MU
FPS=24; N=88
g=lambda *a:a
# cada postura: cadera(dx,dy,dz, x,y,z) torso cabeza brazos codos manos
QUIETO=dict(cp=(0,0,-.10),cr=(0,0,0),to=(0,0,0),ca=(0,0,0),bi=(0,0,0),bd=(0,0,0),ci=(0,0,0),cd=(0,0,0),mi=(0,0,0),md=(0,0,0))
GUARDIA=dict(cp=(.05,-.05,-.62),cr=(6,0,-10),to=(9,0,-8),ca=(-9,0,17),bi=(-30,2,16),bd=(-46,-4,-10),ci=(-100,0,-22),cd=(-92,0,20),mi=(-6,0,0),md=(-8,0,0))
CARGA=dict(cp=(-.25,.42,-.86),cr=(3,2,-20),to=(5,3,-24),ca=(-4,-3,42),bi=(16,12,6),bd=(-58,-6,4),ci=(-112,0,-10),cd=(-80,0,26),mi=(-10,0,0),md=(-8,0,0))
GOLPE=dict(cp=(.18,-1.02,-.84),cr=(8,-1,14),to=(13,-2,25),ca=(-14,2,-36),bi=(-86,-2,-26),bd=(-14,-10,-10),ci=(-5,0,0),cd=(-108,0,24),mi=(4,0,0),md=(-8,0,0))
PASA=dict(cp=(.20,-1.14,-.92),cr=(9,-1,16),to=(15,-2,28),ca=(-16,2,-40),bi=(-84,-2,-28),bd=(-10,-10,-10),ci=(-9,0,0),cd=(-110,0,24),mi=(7,0,0),md=(-8,0,0))
suave=lambda u:u*u*(3-2*u); fuera=lambda u:1-(1-u)**3; dentro=lambda u:u**2.4
T_=[(0,QUIETO,None),(.12,QUIETO,suave),(.78,GUARDIA,suave),(.95,GUARDIA,suave),(1.45,CARGA,suave),(1.53,CARGA,suave),(1.70,GOLPE,dentro),(1.80,PASA,fuera),(2.02,GOLPE,suave),(2.22,GOLPE,suave),(3.0,GUARDIA,suave),(3.7,GUARDIA,suave)]
def mezcla(t,ret=None):
    ret=ret or {}
    def en(t):
        for (a,p,_),(b,q,e) in zip(T_,T_[1:]):
            if t<=b: u=e(max(0,min(1,(t-a)/(b-a)))); return {k:np.array(p[k])*(1-u)+np.array(q[k])*u for k in p}
        return {k:np.array(v,float) for k,v in T_[-1][1].items()}
    # las piezas pesadas de la punta llegan un poquito tarde
    D=dict(cp=0,cr=0,to=.03,ca=.0,bi=.05,bd=.06,ci=.07,cd=.09,mi=.10,md=.11); o={k:en(max(0,t-D[k]) if not 1.5<t<1.75 else t-D[k]*.45)[k] for k in D}
    # temblor del metal después del impacto y respiración del motor
    s=t-1.72
    if s>0: a=math.exp(-6.5*s); o['bi']=o['bi']+np.array((2.6*a*math.sin(38*s),0,1.3*a*math.sin(31*s))); o['to']=o['to']+np.array((1.3*a*math.sin(34*s),0,0)); o['ca']=o['ca']+np.array((2.2*a*math.sin(29*s),0,0)); o['cp']=o['cp']+np.array((0,0,-.10*a*math.sin(min(PI,13*s))))
    o['cp']=o['cp']+np.array((0,0,.022*math.sin(t*5.2))); o['to']=o['to']+np.array((.5*math.sin(t*5.2+.6),0,0)); return o
def paso(t,a,b): return max(0,min(1,(t-a)/(b-a)))
def pies(t):
    # (x,y,alto,giro,punta) desde la postura quieta. d=izquierdo del robot, adelante; i=derecho, atrás
    d=[.10,0,0,0,0]; i=[0,0,0,0,0]
    u=paso(t,.18,.52); d=[.18*suave(u),-1.05*suave(u),.42*math.sin(PI*u),8*suave(u),-10*math.sin(PI*u)]
    v=paso(t,.45,.80); i=[-.12*suave(v),.95*suave(v),.34*math.sin(PI*v),-26*suave(v),-8*math.sin(PI*v)]
    w=paso(t,1.44,1.69); d[1]-=.80*suave(w); d[2]+=.50*math.sin(PI*w); d[4]-=12*math.sin(PI*w)
    p=suave(paso(t,1.52,1.72))*(1-suave(paso(t,2.25,2.75))); i[3]+=16*p; i[4]+=24*p; i[2]+=.0
    z=paso(t,2.35,2.75); d[1]+=.80*suave(z); d[2]+=.34*math.sin(PI*z); d[4]-=8*math.sin(PI*z)
    return d,i
def marco(d,f): d=d.normalized(); f=(f-d*f.dot(d)).normalized(); s=d.cross(f); return Matrix((s,f,d)).transposed()
def cuadro(t):
    p=mezcla(t); M={}; G=lambda v:grados(*v); E=lambda v,l: V((-v.x,v.y,v.z)) if l=='d' else v; CI=V((0,.25,7.3))
    M['cadera']=Matrix.Translation(V(p['cp']))@gira(V((0,.1,6.9)),G(p['cr'])); M['cintura']=M['cadera']@gira(CI,G(p['to']*.5)); M['torso']=M['cadera']@gira(CI,G(p['to'])); M['cabeza']=M['torso']@gira(V((0,0,11.1)),G(p['ca']))
    fd,fi=pies(t)
    for l,pf in(('i',fi),('d',fd)):
        for k in('torso','cintura','cadera'): M[k+'_'+l]=M[k]
        M['brazo_'+l]=M['torso']@gira(E(HO,l),G(p['b'+l])); M['antebrazo_'+l]=M['brazo_'+l]@gira(E(CO,l),G(p['c'+l])); M['mano_'+l]=M['antebrazo_'+l]@gira(E(MU,l),G(p['m'+l]))
        to=E(TO,l); x,y,z,gi,pu=pf; pb=V((to.x,-1.95,0)) # punta del pie: ahí gira cuando levanta el talón
        R=Matrix.Translation(V((x,y,z)))@gira(V((to.x,0,0)),grados(z=gi if l=='i' else gi)); R=R@(gira(pb,grados(x=pu)) if pu>0 else gira(to,grados(x=pu))); M['pie_'+l]=R
        A=M['cadera']@E(CA,l); B=R@to; L1=(RO-CA).length; L2=(TO-RO).length; d=B-A; D=min(d.length,(L1+L2)*.9995); dn=d.normalized(); f=(R.to_3x3()@V((0,-1,0))+M['cadera'].to_3x3()@V((0,-1,0))*.6); f=(f-dn*f.dot(dn)).normalized()
        a=(L1*L1-L2*L2+D*D)/(2*D); h_=math.sqrt(max(0,L1*L1-a*a)); K=A+dn*a+f*h_; ca,ro=E(CA,l),E(RO,l); F=V((0,-1,0))
        q=marco(K-A,f)@marco(ro-ca,F).inverted(); M['muslo_'+l]=Matrix.Translation(A)@q.to_4x4()@Matrix.Translation(-ca)
        q=marco(B-K,f)@marco(to-ro,F).inverted(); M['pierna_'+l]=Matrix.Translation(K)@q.to_4x4()@Matrix.Translation(-ro)
        M['falta_'+l]=d.length-(L1+L2)
    return M
def arma():
    r.construye(); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); OB=[o for o in r.todos() if 'parte' in o]
    nue={o:bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg) for o in OB if o.modifiers and not o.hide_render}
    for o,m in nue.items(): o.modifiers.clear(); o.data=m
    for o in OB:
        if o.hide_render: bpy.data.objects.remove(o,do_unlink=True)
    OB=[o for o in r.todos() if 'parte' in o]; EM={}
    for k in {o['parte'] for o in OB}: e=bpy.data.objects.new('J_'+k,None); bpy.context.scene.collection.objects.link(e); e.rotation_mode='QUATERNION'; EM[k]=e
    for o in OB: m=o.matrix_world.copy(); o.parent=EM[o['parte']]; o.matrix_basis=m
    ult={}
    for f in range(-1,N+1):
        M=cuadro(max(0,f/FPS))
        for k,e in EM.items():
            l,q,_=M[k].decompose(); 
            if k in ult and ult[k].dot(q)<0: q=-q
            ult[k]=q; e.location=l; e.rotation_quaternion=q; e.keyframe_insert('location',frame=f); e.keyframe_insert('rotation_quaternion',frame=f)
        if f>=0 and max(M['falta_i'],M['falta_d'])>.03: print('pierna corta',f,round(M['falta_i'],2),round(M['falta_d'],2))
if __name__=='__main__':
    a=sys.argv; sal=a[1]; W,H=map(int,a[2].split('x')); spp=int(a[3]); cu=[int(x) for x in a[4].split(',')] if ',' in a[4] else list(range(*[int(x) for x in a[4].split(':')]))
    bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
    arma(); estudio(res=(W,H),spp=spp,cam=(-31,-33,5.6),mira=(.2,-1.2,5.75),lente=92); s=bpy.context.scene; s.render.use_motion_blur=spp>8; s.render.motion_blur_shutter=.45; s.render.use_persistent_data=True; s.cycles.adaptive_threshold=.05; s.cycles.max_bounces=5
    # la cámara siente el golpe
    c=s.camera; b=c.location.copy()
    for f in range(N): t=f/FPS-1.70; k=math.exp(-7*t)*.10 if t>0 else 0; c.location=b+V((0,0,k*math.sin(t*46))); c.keyframe_insert('location',frame=f)
    import time
    import os
    for f in cu:
        if os.path.exists(f'{sal}/{f:03d}.png'): continue
        t=time.time(); s.frame_set(f); s.render.filepath=f'{sal}/{f:03d}.png'; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); print('cuadro',f,round(time.time()-t,1),flush=True)
