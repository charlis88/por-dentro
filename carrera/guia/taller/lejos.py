# a los modelos livianos les pone fotos pequeñas, para no tener que bajar los pesados
import json,base64,struct,io
from PIL import Image
def abre(f):
    b=base64.b64decode(json.load(open(f))['glb']); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[20+n+8:]
for k in ['carroceria','chasis','rueda','aleron','motor']:
    J,B=abre(k+'.json'); L,C=abre(k+'-lejos.json'); print(k,[ (i.get('mimeType')) for i in J.get('images',[])],len(L.get('images',[])),J['materials'][0].get('pbrMetallicRoughness',{}).keys(),len(C),end=' ')
    D=bytearray(C[:L['buffers'][0]['byteLength']]); L['images']=[]; T=512 if k!='rueda' else 384
    for im in J['images']:
        v=J['bufferViews'][im['bufferView']]; o=v.get('byteOffset',0); p=Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB'); s0=p.size; p=p.resize((T,T),Image.LANCZOS); q=io.BytesIO(); p.save(q,'JPEG',quality=82); d=q.getvalue()
        while len(D)%4: D+=b'\0'
        L['bufferViews'].append(dict(buffer=0,byteOffset=len(D),byteLength=len(d))); D+=d; L['images'].append(dict(mimeType='image/jpeg',bufferView=len(L['bufferViews'])-1))
    print(s0)
    while len(D)%4: D+=b'\0'
    L['textures']=J['textures']; L['materials']=J['materials']; 
    if 'samplers' in J: L['samplers']=J['samplers']
    for m in L['meshes']:
        for pr in m['primitives']: pr['material']=0
    L['buffers'][0]['byteLength']=len(D); j=json.dumps(L,separators=(',',':')).encode()
    while len(j)%4: j+=b' '
    g=struct.pack('<III',0x46546C67,2,12+8+len(j)+8+len(D))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(D),0x004E4942)+bytes(D); json.dump(dict(glb=base64.b64encode(g).decode()),open(k+'-lejos.json','w'))
