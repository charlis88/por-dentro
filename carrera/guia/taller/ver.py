# ver.py archivo.bin salida.png "pieza,pieza|*" camx,camy,camz mirax,y,z lente  (ejes del juego: y arriba)
import sys; sys.path.insert(0,'/home/claude/must')
import bpy,struct,json,math,numpy as np
from mathutils import Vector as V, Matrix
def lee(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[:4])[0]; H=json.loads(b[4:4+n]); d=b[4+n:]; R={}
    for k,h in H.items():
        o=h['o']; N=h['n']; al=lambda x:(x+3)//4*4
        q=np.frombuffer(d,'<i2',N*3,o).reshape(-1,3)/32767*h['e']+np.array(h['c']); o+=al(N*6); no=np.frombuffer(d,'i1',N*3,o).reshape(-1,3)/127; o+=al(N*3); c=np.frombuffer(d,'u1',N*8,o).reshape(-1,8)/255; o+=al(N*8); i=np.frombuffer(d,'<u2',h['t'],o); o+=al(h['t']*2)
        R[k]=dict(p=q,n=no,c=c,i=i,uv=np.frombuffer(d,'<u2',N*2,o).reshape(-1,2)/65535 if h.get('u') else None)
    return R
def malla(k,z,mt,m=Matrix()):
    me=bpy.data.meshes.new(k); me.from_pydata([tuple(v) for v in z['p']],[],z['i'].reshape(-1,3).tolist()); me.normals_split_custom_set_from_vertices([tuple(v) for v in z['n']]) 
    for nm,cc in(('col',z['c'][:,:3]**2.2),('mat',z['c'][:,4:7])):
        a=me.color_attributes.new(nm,'FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[cc,np.ones(len(cc))].ravel())
    a=me.color_attributes.new('ao','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.repeat(z['c'][:,7:8],4,1).ravel())
    if z['uv'] is not None:
        u=me.uv_layers.new(name='uv'); li=np.array([l.vertex_index for l in me.loops]); u.data.foreach_set('uv',np.c_[z['uv'][li,0],1-z['uv'][li,1]].ravel())
    ob=bpy.data.objects.new(k,me); ob.data.materials.append(mt); ob.matrix_world=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))@m; bpy.context.scene.collection.objects.link(ob); return ob
def material(foto=None):
    m=bpy.data.materials.new('m'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']; a=N.new('ShaderNodeVertexColor'); a.layer_name='col'; c=N.new('ShaderNodeVertexColor'); c.layer_name='mat'; s=N.new('ShaderNodeSeparateColor'); L.new(c.outputs[0],s.inputs[0]); src=a.outputs[0]
    if foto:
        t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(foto); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; L.new(a.outputs[0],x.inputs[6]); L.new(t.outputs[0],x.inputs[7]); src=x.outputs[2]
    L.new(src,b.inputs['Base Color']); L.new(s.outputs[0],b.inputs['Roughness']); L.new(s.outputs[1],b.inputs['Metallic']); L.new(s.outputs[2],b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value=.05
    # las caras al revés salen rosadas
    g=N.new('ShaderNodeNewGeometry'); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,0,.6,1); mx=N.new('ShaderNodeMixShader'); L.new(g.outputs['Backfacing'],mx.inputs[0]); L.new(b.outputs[0],mx.inputs[1]); L.new(e.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],N['Material Output'].inputs[0]); return m
def escena(cam,mira,lente,sal,res=(1000,620),spp=48):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=res; sc.view_settings.view_transform='AgX'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; t=n.new('ShaderNodeTexSky'); 
    try: t.sky_type='MULTIPLE_SCATTERING'
    except Exception: pass
    t.sun_elevation=.75; t.sun_rotation=2.4; l.new(t.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=.09
    f=lambda p:V((p[0],-p[2],p[1])); c=bpy.data.cameras.new('c'); c.lens=lente; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.location=f(cam); o.rotation_euler=(f(mira)-f(cam)).to_track_quat('-Z','Y').to_euler(); sc.camera=o
    bpy.ops.mesh.primitive_plane_add(size=80); sc.render.filepath=sal; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); A=sys.argv; R=lee(A[1]); mt=material(); v=lambda s:[float(x) for x in s.split(',')]
    if A[3]=='rueda':
        for i,k in enumerate(R): malla(k,R[k],mt,Matrix.Translation(V((i*2.3-1.15,1,0)))); 
        malla('x',R['cerca'],mt,Matrix.Translation(V((3.6,1,0)))@Matrix.Rotation(math.pi/2.2,4,'Y'))
        escena((1.2,1.6,7),(1.2,.95,0),50,A[2])
