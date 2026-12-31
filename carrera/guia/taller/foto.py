import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter as gf
L=lambda n:np.load('/home/claude/must/h_%s.npy'%n)
col,rm,pos,nob,nor,ao=[L(n) for n in('col','rm','pos','nob','nor','ao')]; TA=col.shape[0]; ao=np.array(Image.fromarray(ao[:,:,0]).resize((TA,TA),Image.BICUBIC))
X,Y,Z=pos[...,0],pos[...,1],pos[...,2]; ax=np.abs(X); r,g,b=col[...,0],col[...,1],col[...,2]; lum=col@np.array([.3,.55,.15]); ro,me=rm[...,1],rm[...,2]; hay=np.abs(pos).sum(-1)>0
ss=lambda a,b_,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b_-a),0,1))
print('hay',hay.mean())
rojo=(r>1.7*g)&(r>.22)
vid=(me>.62)&(ro<.22)&(lum<.36)&(Z>.84)&(Y>-.85)&(Y<1.75)
blanco=(lum>.66)&(me<.30)
negro=(lum<.17)&(ro>.45)
cromo=(me>.42)&(lum>.40)&~vid|(me>.5)&(Z<.62)&(lum>.25)
verde=(g>r+.025)&(ro<.62)&(lum>.085)&~vid&~rojo&(me<.62)
# letras inventadas del guardafango: vuelven a ser pintura
le=(ax>.70)&(Y>-1.02)&(Y<-.62)&(Z>.50)&(Z<.80); le2=(ax>.70)&(Z>.42)&(Z<.80)&(Y>-1.02)&(Y<1.0)&(blanco|cromo)
pin=(verde|blanco&(ax<.22)&(Z>.30)|le|le2); pin&=~negro|le; pin|=(nob[...,2]>.25)&(ax<.24)&(lum>.40)&(((Y<-.80)&(Z>.76))|((Y>-.22)&(Z>.80)&(Y<2.24)&~vid)); 
# tapa de gasolina, placas
pin|=(Y>-2.2)&(Y<-.80)&(Z>.76)&(nob[...,2]>.2)&(lum>.2); par=(Y<-1.98)&(ax<.50)&(Z>.565)&(Z<.785)&(lum<.33)&~pin
cap=(Y>2.0)&(np.hypot(X,Z-.638)<.092); pla=((Y>2.0)|(Y<-2.0))&(ax<.19)&(Z>.30)&(Z<.452); pin|=pla; pin&=~cap; 
cromo&=~pin; vid&=~pin
# suaviza los bordes entre materiales
f=lambda m,s=.8:gf(m.astype(np.float32),s)
mP,mV,mC,mR,mN=f(pin),f(vid),f(cromo|cap),f(rojo&~pin,.6),None; S=mP+mV+mC+mR; ot=np.clip(1-S,0,1); mG=f(par); mP*=1-mG; mV*=1-mG; mC*=1-mG; ot*=1-mG; S=S*(1-mG)+mG; q=1/np.maximum(S+ot,1e-4)
raya=ss(.040,.0425,ax)*(1-ss(.1525,.155,ax))*(nob[...,2]>-.75)
sua=gf(lum,14); som=np.clip(lum/np.maximum(sua,.02),.25,1.0); som=np.where(le|le2|pla|blanco,1,som); som=1-(1-som)*np.clip((1-ss(.86,.97,som))*1.15,0,1); som=som.astype(np.float32)
A=np.clip(ao,0,1); A=.25+.75*A**.8
al=np.zeros_like(col)
def pon(m,c): 
    global al; al+=(m*q)[...,None]*np.broadcast_to(np.asarray(c,np.float32),col.shape)
sP=(som*(.45+.55*A))[...,None]; blanca=np.array([.80,.80,.765]); pon(mP,sP*(raya[...,None]*blanca+(1-raya[...,None])*1.0)); pon(mV,(.10,.115,.12)); pon(mC,(.86*A)[...,None]*np.array([1,1,1.01])); pon(mR,np.stack([np.clip(r*1.25,0,1)*.9,g*.25,b*.25],-1)); pon(ot,np.clip(col*.85,0,1)*A[...,None])
rj=lambda v,p:1-ss(.0016,.0034,np.abs((v/p+.5)%1-.5)*p)
rej=np.maximum(rj(X,.022),rj(Z,.018)); cen=np.exp(-(ax/.02)**2)*0; pon(mG,(.035+.30*rej)[...,None]*np.array([1,1,1.02]))
R_=mP*q*(1-raya); G_=(mP*.30+mV*.05+mC*.13+mR*.16+ot*np.clip(ro,.35,.95)+mG*(.85-.45*rej))*q; B_=(mC*1.0+ot*np.where((me>.5)&(lum>.2),.8,0)+mG*rej*.8)*q
N=nor.copy(); w=f((le|le2)&pin|pla|(Y>2.0)&(np.hypot(X,Z-.638)<.070),2.0)[...,None]; N=N*(1-w)+np.array([.5,.5,1])*w
def rellena(a): # el borde de cada pedacito se riega hacia afuera para que no salgan rayitas negras
    a=a.copy(); h=hay.copy()
    for _ in range(10):
        s=np.zeros_like(a); n=np.zeros(h.shape,np.float32)
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): hh=np.roll(h,(dy,dx),(0,1)); s+=np.roll(a,(dy,dx),(0,1))*hh[...,None]; n+=hh
        w=~h&(n>0); a[w]=s[w]/n[w][:,None]; h|=w
    return a
im=lambda a:Image.fromarray((np.clip(rellena(a),0,1)*255+.5).astype(np.uint8))
c=im(al); o=im(np.stack([R_,G_,B_],-1)); n=im(N); c.save('f_col.png'); o.save('f_rmm.png'); n.save('f_nor.png')
import os
c.save('must-color.webp',quality=86,method=6); o.save('must-brillo.webp',quality=82,method=6); n.save('must-relieve.webp',quality=84,method=6); print([os.path.getsize(x)//1024 for x in('must-color.webp','must-brillo.webp','must-relieve.webp')])
s=Image.new('RGB',(2000,1000)); s.paste(c.resize((1000,1000)),(0,0)); s.paste(o.resize((1000,1000)),(1000,0)); s.save('/tmp/m.jpg',quality=88)
