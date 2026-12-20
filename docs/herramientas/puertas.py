import cv2,numpy as np,pickle,os
from PIL import Image
R='/home/claude/repo/img/'; D=pickle.load(open('/home/claude/ins/rec/poses.pkl','rb')); O=R+'portal/'; os.makedirs(O,exist_ok=True)
def rd(p): return cv2.cvtColor(np.array(Image.open(p).convert('RGBA')),cv2.COLOR_RGBA2BGRA)
def pega(bg,im,h,cx,py,flip=False,som=.5,luz=1):
    s=h/im.shape[0]; im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_LANCZOS4); im=im[:,::-1] if flip else im; H,W=im.shape[:2]; x=int(cx-W/2); y=int(py-H)
    ov=bg.copy(); cv2.ellipse(ov,(int(cx),int(py-4)),(int(W*.36),int(W*.07)),0,0,360,(10,16,24),-1,16); ov=cv2.GaussianBlur(ov,(0,0),7); m=np.zeros(bg.shape[:2],np.float32); cv2.ellipse(m,(int(cx),int(py-4)),(int(W*.42),int(W*.1)),0,0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),6)[...,None]*som; bg=(bg*(1-m)+ov*m).astype(np.uint8)
    x0,y0=max(x,0),max(y,0); x1,y1=min(x+W,bg.shape[1]),min(y+H,bg.shape[0]); p=im[y0-y:y1-y,x0-x:x1-x]; a=p[...,3:]/255.; bg[y0:y1,x0:x1]=np.clip(bg[y0:y1,x0:x1]*(1-a)+np.clip(p[...,:3]*float(luz),0,255)*a,0,255); return bg
def vin(bg,c=.62):
    h,w=bg.shape[:2]; y,x=np.mgrid[0:h,0:w]; r=np.hypot((x-w/2)/(w/2),(y-h/2)/(h/2)); return np.clip(bg*(1-c*np.clip(r-.55,0,1))[...,None],0,255).astype(np.uint8)
S=640
n=rd(R+'arenas/portada_noche.webp')[:,:,:3]; k=S/560; n=cv2.resize(n,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4); cx=int(.635*n.shape[1]); cy=int(.625*n.shape[0]); y0=min(max(cy-int(S*.72),0),n.shape[0]-S); a=n[y0:y0+S,cx-S//2:cx+S//2].copy(); base=cy-y0
a=pega(a,D[('mariposa','vuela')]['im'],255,135,base-70,luz=.95); a=pega(a,D[('libelula','vuela')]['im'],245,S-130,base-75,True,luz=.95); a=pega(a,D[('mantis','quieta')]['im'],255,S-165,base+38,True); a=pega(a,D[('polilla','quieta')]['im'],250,165,base+38); a=pega(a,D[('escarabajo','quieta')]['im'],345,S//2,base+62); a=vin(a)
e=rd(R+'escenarios/a_dia.webp')[:,:,:3]; k=S/e.shape[0]*1.0; e=cv2.resize(e,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); c=e.shape[1]//2; b=e[:S,c-S//2:c+S//2].copy(); b=cv2.GaussianBlur(b,(0,0),2.2); g=np.full_like(b,(70,150,225)); b=cv2.addWeighted(b,.82,g,.18,0)
lib=rd(R+'ff/pose_libros.webp'); kk,lb,st,_=cv2.connectedComponentsWithStats((lib[...,3]>30).astype(np.uint8)); lib[...,3]=np.where(lb==1+np.argmax(st[1:,4]),lib[...,3],0)
b=pega(b,lib,455,S//2,S-62); b=vin(b,.5)
for nm,im in(('arenas',a),('estudio',b)): Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).save(O+nm+'.webp',quality=82,method=6); print(nm,os.path.getsize(O+nm+'.webp')//1024,'KB')
for k in('escarabajo','mariposa','libelula','mantis','polilla','luciernaga'):
    im=D[(k,'quieta')]['im']; s=min(250/im.shape[0],240/im.shape[1]); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); q=np.zeros((256,256,4),np.uint8); h,w=im.shape[:2]; q[256-h-2:254,(256-w)//2:(256-w)//2+w]=im; Image.fromarray(cv2.cvtColor(q,cv2.COLOR_BGRA2RGBA)).save(O+'l_'+k+'.webp',quality=82,method=6)
cv2.imwrite('/home/claude/cap/g104/puertas.jpg',np.hstack([b,a]))
