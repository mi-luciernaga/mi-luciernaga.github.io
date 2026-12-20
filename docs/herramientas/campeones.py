"""Recorta las hojas de GPT de los 6 campeones → poses sueltas RGBA (sin fondo) + datos. Uso: campeones.py SALIDA"""
import cv2, numpy as np, sys, os, json, pickle
U='/mnt/user-data/uploads/'; OUT=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
A8='quieta paso0 paso1 prepara golpe esquiva duele cae'.split(); B8='carga lanza invoca cura cubre vuela pica festeja'.split()
H={'escarabajo':[('1b977436',A8),('3183b089',B8)],
 'mariposa':[('063ac4da',['quieta','paso0','paso1','prepara']+[None]*4),('e9423ee1',['carga','lanza','invoca','cura',None,'vuela','pica','festeja']),('9a297f11',['golpe','esquiva','duele','cae','cubre','levanta'])],
 'libelula':[('63596e13',['quieta','paso0','paso1','golpe','prepara','esquiva','duele','cae']),('d46018b0',[None,None,'vuela',None,None,None,None,'festeja']),('2b48ea8e',['carga','lanza','invoca','cura','cubre','pica'])],
 'mantis':[('53ff9acd',['quieta','carga','invoca','cura','cubre','vuela','pica','festeja']),('23dd1e11',['paso0','paso1','prepara','golpe','esquiva','duele','cae','lanza'])],
 'polilla':[('76a7b73e',['quieta','paso0',None,'prepara','golpe','esquiva','duele','cae']),('7190417b',B8)],
 'luciernaga':[('43f7db2c',['quieta','paso0',None,'prepara','golpe','esquiva','duele','cae']),('c51156e8',B8)]}
def clave(f):
    im=cv2.imread(U+f+'-image.png',-1)
    if im.shape[2]==4: a=im[:,:,3].astype(np.float32)/255; c=im[:,:,:3].astype(np.float32); a[a<.06]=0; return c,a
    c=im.astype(np.float32); bg=np.median(c[:12].reshape(-1,3),0); B,G,R=c[...,0],c[...,1],c[...,2]
    ex=(np.minimum(R,B)-G) if bg[1]<100 else (G-np.maximum(R,B)); exb=(min(bg[0],bg[2])-bg[1]) if bg[1]<100 else bg[1]-max(bg[0],bg[2])
    a=1-np.clip(ex,0,None)/exb; a=np.clip((a-.12)/.84,0,1); a3=np.maximum(a,.05)[...,None]; fg=np.clip((c-(1-a3)*bg)/a3,0,255)
    B,G,R=fg[...,0],fg[...,1],fg[...,2]   # limpia el tinte que queda
    if bg[1]<100: e=np.clip(np.minimum(R,B)-G,0,None); fg[...,0]-=e; fg[...,2]-=e
    else: e=np.clip(G-np.maximum(R,B),0,None); fg[...,1]-=e
    return fg,a
D={}
for n,hs in H.items():
    for h,(f,ps) in enumerate(hs):
        c,a=clave(f); m=(a>.3).astype(np.uint8); k,lab,st,cen=cv2.connectedComponentsWithStats(m)
        col=4 if len(ps)==8 else 3; main=sorted([i for i in range(1,k) if st[i,4]>9000],key=lambda i:st[i,4],reverse=True)[:len(ps)]
        assert len(main)==len(ps),(n,f,len(main)); orden=sorted(main,key=lambda i:((st[i,1]+st[i,3])>620,cen[i][0]))
        dueno=np.zeros(k,int)
        for i in range(1,k):
            if i in main: dueno[i]=i; continue
            if st[i,4]<14: continue
            x,y=cen[i]; d=[(max(st[j,0]-x,0,x-st[j,0]-st[j,2])+max(st[j,1]-y,0,y-st[j,1]-st[j,3]),j) for j in main]; dd,j=min(d)
            if dd<6 and st[i,4]>=60: dueno[i]=j
        for p,i in zip(ps,orden):
            if not p: continue
            mk=np.isin(lab,np.where(dueno==i)[0]).astype(np.uint8); zona=cv2.dilate(mk,np.ones((5,5),np.uint8)); aa=a*zona
            ys,xs=np.where(aa>.1); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
            D[(n,p)]={'h':h,'im':np.dstack([c[y0:y1,x0:x1],aa[y0:y1,x0:x1]*255]).astype(np.uint8),'x0':int(x0),'y0':int(y0)}
pickle.dump(D,open(OUT+'/poses.pkl','wb')); print(len(D))
# hoja de control sobre gris
for n in H:
    P=[q for q in D if q[0]==n]; W=8*330; hoja=np.full((2*470+(470 if len(P)>16 else 0),W,3),(96,84,70),np.uint8)
    for j,q in enumerate(P):
        im=D[q]['im']; s=min(.8,310/im.shape[1]); im2=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=im2.shape[:2]; x=(j%8)*330+10; y=(j//8)*470+440-h; a=im2[...,3:]/255.; hoja[y:y+h,x:x+w]=hoja[y:y+h,x:x+w]*(1-a)+im2[...,:3]*a; cv2.putText(hoja,q[1],(x,(j//8)*470+30),0,.8,(255,255,255),2)
        for gx in range(0,im.shape[1],50): cv2.line(hoja,(int(x+gx*s),(j//8)*470+442),(int(x+gx*s),(j//8)*470+(452 if gx%100 else 466)),(255,255,255),1)
    cv2.imwrite(f'{OUT}/control_{n}.jpg',hoja)
