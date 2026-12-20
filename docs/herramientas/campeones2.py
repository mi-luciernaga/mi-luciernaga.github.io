"""Empareja tamaños, limpia restos de color y arma una lámina webp por campeón + campeones-datos.json. Uso: campeones2.py REC REPO"""
import cv2,numpy as np,sys,pickle,json,os
from PIL import Image
REC,REPO=sys.argv[1:3]; D=pickle.load(open(REC+'/poses.pkl','rb')); K=.7576
AX={'escarabajo':dict(quieta=138,paso0=118,paso1=117,prepara=152,golpe=130,esquiva=108,duele=128,cae=125,carga=132,lanza=118,invoca=120,cura=115,cubre=110,vuela=122,pica=92,festeja=118),
'mariposa':dict(quieta=167,paso0=140,paso1=132,prepara=128,carga=148,lanza=138,invoca=150,cura=135,vuela=150,pica=115,festeja=158,golpe=133,esquiva=148,duele=152,cae=110,cubre=115,levanta=120),
'libelula':dict(quieta=165,paso0=140,paso1=138,golpe=133,prepara=142,esquiva=152,duele=138,cae=125,vuela=142,festeja=148,carga=143,lanza=143,invoca=158,cura=143,cubre=148,pica=128),
'mantis':dict(quieta=125,carga=130,invoca=118,cura=118,cubre=125,vuela=133,pica=105,festeja=122,paso0=102,paso1=105,prepara=102,golpe=88,esquiva=125,duele=120,cae=110,lanza=102),
'polilla':dict(quieta=130,paso0=130,prepara=125,golpe=108,esquiva=145,duele=122,cae=110,carga=140,lanza=135,invoca=132,cura=125,cubre=88,vuela=112,pica=105,festeja=125),
'luciernaga':dict(quieta=122,paso0=120,prepara=108,golpe=100,esquiva=150,duele=122,cae=110,carga=130,lanza=122,invoca=135,cura=122,cubre=120,vuela=100,pica=90,festeja=130)}
CAB={'escarabajo':(.44,.9,.2,.5),'mariposa':(.67,.93,.2,.5),'libelula':(.6,.93,.19,.45),'mantis':(.41,.75,.17,.44),'polilla':(.53,1,.28,.53),'luciernaga':(.43,1,.17,.49)}
CMP={'escarabajo':{1:['carga','lanza','cubre']},'mariposa':{1:['carga','lanza','vuela'],2:['golpe']},'libelula':{1:['vuela','festeja'],2:['carga','lanza']},'mantis':{1:['paso0','paso1','lanza']},'polilla':{1:['carga','lanza']},'luciernaga':{1:['carga','lanza']}}
def gris(im): a=im[...,3:]/255.; return cv2.cvtColor((im[...,:3]*a+110*(1-a)).astype(np.uint8),cv2.COLOR_BGR2GRAY)
REFH=340; DAT={}
for n in AX:
    q=D[(n,'quieta')]['im']; h,w=q.shape[:2]; a,b,c,d=CAB[n]; T=gris(q)[int(c*h):int(d*h),int(a*w):int(b*w)]; ESC={0:1.0}
    for hj,ps in CMP[n].items():
        R=[]
        for p in ps:
            G=gris(D[(n,p)]['im']); best=(-1,0)
            for s in np.arange(.55,1.35,.01):
                t=cv2.resize(T,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
                if t.shape[0]>=G.shape[0] or t.shape[1]>=G.shape[1]: continue
                best=max(best,(float(cv2.matchTemplate(G,t,cv2.TM_CCOEFF_NORMED).max()),round(float(s),2)))
            R.append(best)
        ESC[hj]=1/max(R)[1]; print(n,'hoja',hj,R,'→',round(ESC[hj],3))
    f0=REFH/h; sub=[]
    for (m,p),o in D.items():
        if m!=n: continue
        im=o['im'].copy(); hi,wi=im.shape[:2]; sv=min(.8,310/wi)*K
        B,G_,R_=[im[...,i].astype(np.float32) for i in range(3)]; al=im[...,3]
        if n=='polilla':
            ol=(G_>R_*.9)&(R_>40)&(G_>B*1.12); al[ol&(al<215)]=0; im[...,1]=np.where(ol,R_*.82,G_); im[...,0]=np.where(ol,np.maximum(B,R_*.6),B)
            if p=='golpe':
                P=np.array([(750,110),(822,110),(832,160),(834,186),(843,203),(838,217),(818,222),(812,243),(750,243)],np.float32); P=((P-[758,332-hi*sv])/sv).astype(np.int32); mk=np.zeros((hi,wi),np.uint8); cv2.fillPoly(mk,[P],1); al[mk>0]=0
        if n=='luciernaga':
            pk=(B>G_*1.0)&(R_>G_*1.04)&(R_>90); im[...,1]=np.where(pk,R_*.88,G_); im[...,0]=np.where(pk,R_*.7,B)
        k,lab,st,_=cv2.connectedComponentsWithStats((al>40).astype(np.uint8))
        for i in range(1,k):
            if st[i,4]<40: al[lab==i]=0
        s=f0*ESC[o['h']]; W2,H2=max(1,round(wi*s)),max(1,round(hi*s)); pm=im.astype(np.float32); pm[...,:3]*=pm[...,3:]/255; pm=cv2.resize(pm,(W2,H2),interpolation=cv2.INTER_AREA); aa=pm[...,3:]; pm[...,:3]=np.where(aa>0,pm[...,:3]*255/np.maximum(aa,1),0); im2=np.clip(pm,0,255).astype(np.uint8)
        ax=AX[n][p]/sv*s; ay=H2
        if p in('vuela','pica'): ay=H2/2+REFH*.46   # en el aire: el centro del cuerpo, no los pies
        sub.append([p,im2,ax,ay])
    sub.sort(key=lambda z:-z[1].shape[0]); AN=1500; x=y=fila=0; POS={}
    for z in sub:
        hh,ww=z[1].shape[:2]
        if x+ww+4>AN: x=0; y+=fila+4; fila=0
        POS[z[0]]=(x,y); x+=ww+4; fila=max(fila,hh)
    lam=np.zeros((y+fila,AN,4),np.uint8); dat={}
    for p,im2,ax,ay in sub:
        x,y=POS[p]; hh,ww=im2.shape[:2]; lam[y:y+hh,x:x+ww]=im2; dat[p]=[x,y,ww,hh,round(ax),round(ay)]
    l=[z for z in sub if z[0]=='lanza'][0]; ys,xs=np.where(l[1][...,3]>120); my=ys[xs>xs.max()-12].mean(); mano=[round((xs.max()-10-l[2])/REFH,3),round((l[3]-my)/REFH,3)]
    os.makedirs(REPO+'/img/campeones',exist_ok=True); fn=f'{REPO}/img/campeones/{n}.webp'; Image.fromarray(cv2.cvtColor(lam,cv2.COLOR_BGRA2RGBA)).save(fn,quality=84,alpha_quality=90,method=6)
    DAT[n]={'p':dat,'mano':mano}; print(n,lam.shape,os.path.getsize(fn)//1024,'KB mano',mano)
json.dump(DAT,open(REC+'/datos.json','w'),separators=(',',':'))
