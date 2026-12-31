# Exportador del carro: cada pieza con puntos, normales, foto (uv) y color/brillo por punto
import json,struct,numpy as np
def guarda(sal,PZ):
    H={};D=bytearray()
    for n,z in PZ.items():
        A=np.asarray(z['p'],float); lo=A.min(0); hi=A.max(0); c=(lo+hi)/2; e=float((hi-lo).max()/2) or 1
        q=np.round((A-c)/e*32767).astype('<i2'); N=np.round(np.asarray(z['n'],float)*127).astype('i1'); C=np.round(np.clip(np.asarray(z['c'],float),0,1)*255).astype('u1')
        assert len(A)<65536; I=np.asarray(z['i'],dtype='<u2'); u=z.get('uv'); H[n]=dict(n=len(A),t=len(I),c=[round(float(x),5) for x in c],e=e,o=len(D),u=1 if u is not None else 0)
        L=[q.tobytes(),N.tobytes(),C.tobytes(),I.tobytes()]
        if u is not None: L.append(np.round(np.clip(np.asarray(u,float),0,1)*65535).astype('<u2').tobytes())
        for b in L:
            D+=b
            while len(D)%4: D+=b'\0'
    j=json.dumps(H,separators=(',',':')).encode()
    while len(j)%4: j+=b' '
    open(sal,'wb').write(struct.pack('<I',len(j))+j+D); print(sal,len(D)//1024,'KB',{n:H[n]['t']//3 for n in H})
