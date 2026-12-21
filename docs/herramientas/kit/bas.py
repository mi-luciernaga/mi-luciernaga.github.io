import cv2,numpy as np,json
from PIL import Image, ImageSequence
O='/home/claude/repo/img/basicos/'
def alpha(c):
    c=c.astype(np.float32)/255; a=np.clip(c.max(2)*1.7,0,1); a[c.max(2)<0.05]=0
    rgb=np.where(a[...,None]>0,np.clip(c/np.maximum(a[...,None],1e-3),0,1),0)
    return (np.dstack([rgb,a])*255).astype(np.uint8)
META={}
def strip(name,frames,maxd=200):
    m=np.zeros(frames[0].shape[:2],bool)
    for f in frames: m|=f.max(2)>22
    ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    fr=[f[y0:y1,x0:x1] for f in frames]; h,w=fr[0].shape[:2]; k=min(1,maxd/max(h,w)); W,H=max(1,round(w*k)),max(1,round(h*k))
    out=np.zeros((H,W*len(fr),4),np.uint8)
    fx=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/(W*.14),0,1); fy=np.clip(np.minimum(np.arange(H),H-1-np.arange(H))/(H*.14),0,1); FE=(np.outer(fy,fx)**1.2)
    for i,f in enumerate(fr):
        a=alpha(cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA)); a[...,3]=(a[...,3]*FE).astype(np.uint8); out[:,i*W:(i+1)*W]=a   # g131 · bordes que se desvanecen: nunca se ve el recorte cuadrado
    cv2.imwrite(O+name+'.webp',cv2.cvtColor(out,cv2.COLOR_RGBA2BGRA),[cv2.IMWRITE_WEBP_QUALITY,82]); META[name]=[W,H,len(fr)]
G=[('6268bb7a','chispa','impacto'),('db36414b','choque','rebote'),('85c828d1','dash','polvo'),('019ff86a','tajo','puno'),('bc08ef3d','aletazo','critico'),('07f451fc','rayos','ganador')]
for f,a,b in G:
    fr=[np.array(x.convert('RGB')) for x in ImageSequence.Iterator(Image.open(f'/mnt/user-data/uploads/{f}-image.gif'))]
    strip(a,fr[:6]); strip(b,fr[6:])
im=np.array(Image.open('/mnt/user-data/uploads/56313c37-image.png').convert('RGB'))
for name,(y0,y1) in [('escudo',(230,580)),('reflejo',(700,1060))]:
    row=im[y0:y1]; m=(row.max(2)>25).astype(np.uint8); m=cv2.dilate(m,np.ones((9,25),np.uint8))
    k,l,st,c=cv2.connectedComponentsWithStats(m); bs=sorted([s for s in st[1:] if s[4]>3000],key=lambda s:s[0])
    print(name,[tuple(b[:4]) for b in bs])
    # frames: equal-size boxes centered on each component center, size = max w/h
    S=max(max(b[2],b[3]) for b in bs)
    fr=[]
    for b in bs:
        cx,cy=b[0]+b[2]//2,b[1]+b[3]//2; x0=max(0,cx-S//2); yy0=max(0,cy-S//2); f=np.zeros((S,S,3),np.uint8); p=row[yy0:yy0+S,x0:x0+S]; f[:p.shape[0],:p.shape[1]]=p; fr.append(f)
    strip(name,fr)
print(json.dumps(META))
