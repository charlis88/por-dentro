import sys; sys.path.insert(0,'/home/claude/must'); import bpy,math
from mathutils import Vector as V, Matrix
import ver
A=sys.argv; bpy.ops.wm.read_factory_settings(use_empty=True); R=ver.lee('mustang.bin'); suf='_l' if 'lejos' in A else ''; sin=[a[1:] for a in A if a.startswith('-')]
mv=ver.material(); mf=ver.material(); N=mf.node_tree.nodes; L=mf.node_tree.links; b=N['Principled BSDF']
def tx(f,srgb): t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load('/home/claude/must/'+f); t.image.colorspace_settings.name='sRGB' if srgb else 'Non-Color'; return t
c=tx('f_col.png',1); o=tx('f_rmm.png',0); n=tx('f_nor.png',0); s=N.new('ShaderNodeSeparateColor'); L.new(o.outputs[0],s.inputs[0])
x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; L.new(s.outputs[0],x.inputs[0]); L.new(c.outputs[0],x.inputs[6]); x.inputs[7].default_value=(.0035,.040,.0155,1); L.new(x.outputs[2],b.inputs['Base Color']); L.new(s.outputs[1],b.inputs['Roughness']); L.new(s.outputs[2],b.inputs['Metallic'])
nm=N.new('ShaderNodeNormalMap'); L.new(n.outputs[0],nm.inputs[1]); L.new(nm.outputs[0],b.inputs['Normal'])
for l in list(b.inputs['Coat Weight'].links): L.remove(l)
b.inputs['Coat Weight'].default_value=1
for k in('casco','capo','pdel','ptra','espI','espD'):
    if k not in sin: ver.malla(k,R[k+suf],mf)
for k in('fondo','motor'): ver.malla(k,R[k],mv)
for q,x,y in(('d',-1.381,.330),('t',1.281,.334)):
    for z in(1,-1): ver.malla('r',R['rueda_'+q+suf],mv,Matrix.Translation(V((x,y,z*.735)))@Matrix.Rotation(0 if z>0 else math.pi,4,'Y'))
CA=[((-5.0,1.7,4.6),(0,.6,0),45),((5.2,1.9,-4.4),(0,.6,0),45),((-4.6,1.0,1.3),(-1.6,.6,.3),55),((-3.6,2.6,2.0),(-1.4,.6,0),50),((.8,1.2,5.5),(.3,.6,0),42),((4.6,1.0,1.0),(1.6,.6,0),55)]
for i,(ca,m,l) in enumerate(CA):
    if str(i) not in A[2]: continue
    for q in list(bpy.data.objects):
        if q.type=='CAMERA' or q.name.startswith('Plane'): bpy.data.objects.remove(q,do_unlink=True)
    ver.escena(ca,m,l,A[1]+str(i)+'.png',(900,560),24)
