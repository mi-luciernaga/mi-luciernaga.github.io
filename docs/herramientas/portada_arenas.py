"""Portada de Arenas: la imagen de GPT + mariposa violeta + la luciérnaga luchadora parada en el tocón."""
import sys,re,json,os; sys.path.insert(0,'/home/claude/up')
import numpy as np,cv2; from PIL import Image,ImageFilter,ImageDraw
from agranda import x4
R='/home/claude/repo/'; im=cv2.imread('/mnt/user-data/uploads/ee1c5bd0-image.png'); H,W=im.shape[:2]
# --- mariposa: rojos y verdes -> violeta; los dorados y la cara quedan
m=np.zeros((H,W),np.uint8); pol=np.array([[335,15],[500,20],[560,0],[650,20],[770,30],[755,120],[700,185],[640,215],[640,330],[610,385],[520,415],[480,400],[490,330],[400,300],[365,330],[335,215]],np.int32); cv2.fillPoly(m,[pol],255); cv2.ellipse(m,(588,160),(44,36),0,0,360,0,-1); m=cv2.GaussianBlur(m,(0,0),5).astype(np.float32)/255
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32); h=hsv[...,0]*2; s=hsv[...,1]/255; v=hsv[...,2]/255
def ban(a,b,f=8): return np.clip((h-a)/f,0,1)*np.clip((b-h)/f,0,1)
rojo=np.maximum(ban(-20,24),ban(322,380)); verde=ban(44,170); k=np.maximum(rojo,verde)*np.clip((s-.22)/.15,0,1)*m
n=hsv.copy(); n[...,0]=np.where(verde>rojo,268+(h-100)*.12,292+np.where(h>180,h-360,h)*.7)/2; n[...,1]=np.clip(hsv[...,1]*np.where(verde>rojo,.95,1.0),0,255); n[...,2]=np.clip(hsv[...,2]*np.where(verde>rojo,1.25,1.08),0,255)
nb=cv2.cvtColor(n.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32); im=(im*(1-k[...,None])+nb*k[...,None]).astype(np.uint8)
cv2.imwrite('/home/claude/cap/arte1.png',im)
# --- luciérnaga
b=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).convert('RGBA'); t=open(R+'arenas/campeones.js').read(); P=json.loads(re.search(r"luciernaga: \{.*?p: (\{.*?\]\}) \}",t,re.S).group(1)); a=P['prepara']
L=Image.open(R+'img/campeones/luciernaga.webp').convert('RGBA').crop((a[0],a[1],a[0]+a[2],a[1]+a[3])); al=L.getchannel('A'); bg=Image.new('RGB',L.size,(60,50,20)); bg.paste(L,(0,0),al); g=x4(bg); al=x4(Image.merge('RGB',(al,)*3)).convert('L').filter(ImageFilter.MinFilter(5)); L=g.convert('RGBA'); L.putalpha(al)
hh=300; w=round(hh*L.width/L.height); L=L.resize((w,hh),Image.LANCZOS); x,y=1118,560
A=np.asarray(L).astype(np.float32); al=A[...,3:]/255; rgb=A[...,:3]
yy,xx=np.mgrid[0:hh,0:w].astype(np.float32); pz=np.clip((rgb[...,0]-200)/40,0,1)*np.clip((rgb[...,1]-150)/40,0,1)*np.clip((110-rgb[...,2])/60,0,1)*(yy>hh*.45)*(yy<hh*.85)
rgb=rgb*np.array([1.0,.86,.78])*(1.02-.18*(yy/hh))[...,None]; rgb=(rgb-118)*1.14+118
# borde de luz: luna (arriba, fría y clara) y runas (abajo, doradas)
e=al[...,0]; up=np.clip(e-np.roll(cv2.GaussianBlur(e,(0,0),3),(5,4),(0,1)),0,1)*e; dn=np.clip(e-np.roll(cv2.GaussianBlur(e,(0,0),3),(-5,0),(0,1)),0,1)*e
rgb=rgb+up[...,None]*np.array([235,205,235])*.75+dn[...,None]*np.array([255,170,60])*.6+pz[...,None]*np.array([60,50,10]); L=Image.fromarray(np.dstack([np.clip(rgb,0,255),A[...,3]]).astype(np.uint8))
luz=Image.new('RGBA',b.size,(0,0,0,0)); d=ImageDraw.Draw(luz); cx,cy=x+w*.6,y+hh*.66; d.ellipse((cx-150,cy-140,cx+150,cy+140),fill=(255,190,70,95)); luz=luz.filter(ImageFilter.GaussianBlur(45)); b=Image.alpha_composite(b,luz)
so=Image.new('RGBA',b.size,(0,0,0,0)); d=ImageDraw.Draw(so); d.ellipse((x+10,y+hh-24,x+w-10,y+hh+14),fill=(20,8,4,210)); b=Image.alpha_composite(b,so.filter(ImageFilter.GaussianBlur(8))); b.alpha_composite(L,(x,y))
gl=Image.new('RGB',b.size); d=ImageDraw.Draw(gl); d.ellipse((cx-42,cy-46,cx+42,cy+46),fill=(150,105,20)); gl=np.asarray(gl.filter(ImageFilter.GaussianBlur(30))).astype(np.int32); o=np.clip(np.asarray(b.convert('RGB')).astype(np.int32)+gl,0,255).astype(np.uint8); Image.fromarray(o).save('/home/claude/cap/arte.png')
