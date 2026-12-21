import cv2,numpy as np,sys
U='/mnt/user-data/uploads/'; O='/home/claude/repo/img/kit/'
S={k:cv2.imread(U+v+'-image.png') for k,v in dict(s1='d935bd4a',s2='1d4b941f',s3='7a9fb6cd',s4='3f55fe0b',s5='f90506a6').items()}
def lum(c,k=1.8):
    c=c.astype(np.float32)/255; a=np.clip(c.max(2)*k,0,1); a[c.max(2)<0.05]=0; return a
def rgba(c,a):
    cf=c.astype(np.float32)/255; rgb=np.where(a[...,None]>0,np.clip(cf/np.maximum(a[...,None],1e-3),0,1),0)
    rgb=np.where(a[...,None]>=.999,cf,rgb)
    return (np.dstack([rgb,a])*255).astype(np.uint8)
def matte(c,k=1.8,pad=0):
    m=(c.max(2)>28).astype(np.uint8)
    h,w=m.shape; ff=np.pad(m,1); mask=np.zeros((h+4,w+4),np.uint8)
    inv=ff.copy(); cv2.floodFill(inv,mask,(0,0),2)
    filled=((inv!=2)).astype(np.uint8)[1:-1,1:-1]
    filled=cv2.erode(filled,np.ones((3,3),np.uint8)); fa=cv2.GaussianBlur(filled.astype(np.float32),(3,3),0)
    return np.maximum(lum(c,k),fa)
def save(name,img,scale=1):
    if scale!=1: img=cv2.resize(img,(round(img.shape[1]*scale),round(img.shape[0]*scale)),interpolation=cv2.INTER_AREA)
    cv2.imwrite(O+name+'.webp',img,[cv2.IMWRITE_WEBP_QUALITY,88]); return img.shape[:2]
def crop(s,x,y,w,h,p=3): im=S[s]; return im[max(0,y-p):y+h+p,max(0,x-p):x+w+p]
