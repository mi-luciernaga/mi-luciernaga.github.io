"""Torre: cuadro 3 de la guía de la espada (Pablo, 20/12) sin el rótulo, sangre pasada a energía violeta, agrandado y con más contraste."""
import sys; sys.path.insert(0,'/home/claude/up')
from agranda import x4; from PIL import Image,ImageEnhance; import numpy as np,cv2
im=Image.open('/mnt/user-data/uploads/6b4d24db-image.png').convert('RGB').crop((955+72,64,955+717,460))
a=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2HSV).astype(np.float32); h=a[...,0]*2; s=a[...,1]/255; v=a[...,2]/255
red=((h<16)|(h>330))&(s>.45)&(v>.18); H,W=red.shape; red[150-64:205-64, 590-72:705-72]=False
k=cv2.GaussianBlur(red.astype(np.float32),(0,0),1.2)
n=a.copy(); n[...,0]=285/2; n[...,1]=np.clip(a[...,1]*.85,0,255); n[...,2]=np.clip(a[...,2]*1.15,0,255)
b=cv2.cvtColor(n.astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32); o=np.asarray(im).astype(np.float32); o=o*(1-k[...,None])+b*k[...,None]
im=Image.fromarray(o.astype(np.uint8)); g=x4(im).resize((1440,round(1440*im.height/im.width)),Image.LANCZOS)
g=ImageEnhance.Contrast(g).enhance(1.08); g=ImageEnhance.Color(g).enhance(1.08)
w,h2=g.size; yy,xx=np.mgrid[0:h2,0:w]; vig=1-.38*np.clip(((xx/w-.55)**2/.32+(yy/h2-.45)**2/.45),0,1); g=Image.fromarray(np.clip(np.asarray(g)*vig[...,None],0,255).astype(np.uint8))
g.save('/home/claude/repo/img/portal/torre.webp',quality=82,method=6); g.save('/home/claude/cap/torre.png'); print(g.size)
g.crop((round(w*.28),0,round(w*.28)+round(h2*.8),h2)).resize((640,800),Image.LANCZOS).save('/home/claude/repo/img/portal/torre_cel.webp',quality=82,method=6)
