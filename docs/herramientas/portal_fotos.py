"""Arma las fotos del portal (img/portal/v_*.webp, f_*.webp) a partir de capturas REALES de la app.
   Las capturas las sacan fotos.py / est3.py / alas2.py / defensa.py (carpeta CAP)."""
import os
from PIL import Image,ImageDraw,ImageFilter
CAP='/home/claude/cap/g105/'; R='/home/claude/repo/img/'; O=R+'portal/'; W,H=1200,750
def cover(im,w=W,h=H,cy=.5):
    s=max(w/im.width,h/im.height); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS); x=(im.width-w)//2; y=round((im.height-h)*cy); return im.crop((x,y,x+w,y+h))
def fondo(a,b,foto=None):
    if foto: g=cover(Image.open(foto).convert('RGB')).filter(ImageFilter.GaussianBlur(10)); return Image.blend(g,Image.new('RGB',(W,H),a),.62)
    g=Image.new('RGB',(1,H)); [g.putpixel((0,y),tuple(int(a[i]+(b[i]-a[i])*y/H) for i in range(3))) for y in range(H)]; return g.resize((W,H))
def tel(bg,foto,x,y,w,ang=0,recorte=None):
    im=Image.open(foto).convert('RGB'); im=im.crop(recorte) if recorte else im; h=round(w*im.height/im.width); m=12; r=40
    im=im.resize((w,h),Image.LANCZOS); t=Image.new('RGBA',(w+2*m,h+2*m),(0,0,0,0)); d=ImageDraw.Draw(t); d.rounded_rectangle((0,0,w+2*m-1,h+2*m-1),r+m,fill=(10,16,18,255),outline=(96,120,112,255),width=3)
    ms=Image.new('L',(w,h),0); ImageDraw.Draw(ms).rounded_rectangle((0,0,w-1,h-1),r,fill=255); t.paste(im,(m,m),ms); t=t.rotate(ang,Image.BICUBIC,expand=True)
    s=Image.new('RGBA',bg.size,(0,0,0,0)); s.paste((0,0,0,150),(x+10,y+22),t.getchannel('A')); bg=Image.alpha_composite(bg.convert('RGBA'),s.filter(ImageFilter.GaussianBlur(20))); bg.alpha_composite(t,(x,y)) if y>=0 else bg.paste(t,(x,y),t); return bg.convert('RGB')
def guarda(im,n,q=80): im.convert('RGB').save(O+n+'.webp',quality=q,method=6); print(n,os.path.getsize(O+n+'.webp')//1024,'KB')
c=lambda n:CAP+n
# ---- Arenas
guarda(cover(Image.open(c('f-m-18.jpg')),cy=.0),'v_pelea',78); guarda(cover(Image.open(c('f-j-27.jpg')),cy=0),'v_jefe',78)
b=fondo((18,14,34),(8,22,18),R+'arenas/portada_noche.webp'); b=tel(b,c('def-cel-3-20.png'),60,90,330,5); b=tel(b,c('def-cel-18-20.png') if os.path.exists(c('def-cel-18-20.png')) else c('def-cel-9-20.png'),800,90,330,-5); b=tel(b,c('def-cel-3-jefe.png'),412,34,350); guarda(b,'v_defensa')
import glob
b=fondo((40,24,72),(10,18,32)).convert('RGBA'); COL=['#6FA3FF','#B48BFF','#FFCB3D','#FF6FA0','#7FE8FF','#55C27C']
K='infierno espada odin meteoros estrellas raices supernova tormenta agujero sagrado hielo prision latigo martillo arcoiris planta fuego celestial torreta rayo bombas roca caldero nova'.split(); K=[k for k in K if os.path.exists(R+'hechizos/ic/'+k+'.webp')]; print(len(K),'hechizos')
for i in range(18):
    k=K[i%len(K)]; cl,fi=i%6,i//6; big=176; x=36+cl*191; y=72+fi*204; cc=COL[(i*5+fi)%6]; t=Image.new('RGBA',(big+80,big+80),(0,0,0,0)); d=ImageDraw.Draw(t); d.rounded_rectangle((40,40,big+40,big+40),38,fill=cc); t=t.filter(ImageFilter.GaussianBlur(18)); b.alpha_composite(t,(x-40,y-40)) if x>=40 else b.paste(t,(x-40,y-40),t)
    d=ImageDraw.Draw(b); d.rounded_rectangle((x,y,x+big,y+big),34,fill='#101C2A',outline=cc,width=6); ic=Image.open(R+'hechizos/ic/'+k+'.webp').convert('RGBA').resize((146,146),Image.LANCZOS); b.alpha_composite(ic,(x+15,y+15))
guarda(b,'v_hechizos')
b=fondo((60,34,22),(16,24,26)).convert('RGBA'); P=lambda n:Image.open(R+'perfil/'+n+'.webp').convert('RGBA')
def red(im,w,h,r=26): im=cover(im.convert('RGB'),w,h); m=Image.new('L',(w,h),0); ImageDraw.Draw(m).rounded_rectangle((0,0,w-1,h-1),r,fill=255); o=Image.new('RGBA',(w,h),(0,0,0,0)); o.paste(im,(0,0),m); ImageDraw.Draw(o).rounded_rectangle((1,1,w-2,h-2),r,outline='#FFE38A',width=4); return o
for n,y,mk,ic,e in (('aurora',54,'estelar','fenix','estrella'),('volcan',280,'brasa','dragon','llama'),('otono',506,'rey','sol','sol')):
    b.alpha_composite(red(P('p_'+n),1080,190),(60,y)); q=150; b.alpha_composite(P('i_'+ic).resize((q-14,q-14),Image.LANCZOS),(100+7,y+27)); b.alpha_composite(P('m_'+mk).resize((196,196),Image.LANCZOS),(77,y-3)); es=P('e_'+e); h=212; es=es.resize((round(h*es.width/es.height),h),Image.LANCZOS); b.alpha_composite(es,(1130-es.width-20,y-10))
guarda(b,'v_lucir')
im=Image.open(c('pc2-6perfil.png')); guarda(cover(im.crop((430,90,1490,810)),cy=.3),'v_perfil'); guarda(cover(Image.open(c('f-copa.png')).crop((40,40,1200,780)),cy=.2),'v_copa')
# ---- Estudio
V=((16,46,38),(10,24,28)); b=fondo(*V); b=tel(b,c('e-3.png'),740,70,350,-4); b=tel(b,c('e-subir.png'),130,50,370,3); guarda(b,'v_apuntes')
b=fondo((30,24,60),(10,24,28)); b=tel(b,c('e-g-car.png'),70,90,330,5); b=tel(b,c('e-g-llu.png'),800,90,330,-5); b=tel(b,c('e-g-due.png'),420,34,345); guarda(b,'v_juegos')
b=fondo((14,34,58),(10,24,28)); b=tel(b,c('e-g-ave.png'),150,50,370,3); b=tel(b,c('e-g-rom.png'),720,70,350,-4); guarda(b,'v_aventuras')
b=Image.blend(fondo((40,26,74),(12,28,34)),cover(Image.open(R+'portal/estudio.webp').convert('RGB')).filter(ImageFilter.GaussianBlur(26)),.16).convert('RGBA')
def ala(n): im=Image.open(c('w-t-'+n+'.png')); return im.crop(im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox())
for n,x,y,w in (('Alas_del_Fénix',30,60,360),('Alas_de_Dragón',800,50,380),('Alas_de_Vitral',20,430,370),('Alas_de_Espíritu',810,420,370),('Alas_de_Aurora',330,150,560)):
    if not os.path.exists(c('w-t-'+n+'.png')): print('falta',n); continue
    im=ala(n); im=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS); b.alpha_composite(im,(x,y))
guarda(b,'v_alas')
for n,o in (('Alas_de_Aurora','f_aurora'),('sin','f_sin')):
    im=Image.open(c('w-t-'+n+'.png')); im=im.crop((0,90,780,610)); im.resize((600,400),Image.LANCZOS).save(O+o+'.webp',quality=84,method=6); print(o,os.path.getsize(O+o+'.webp')//1024)
import glob
for f in glob.glob(O+'v_*.webp'): Image.open(f).resize((200,125),Image.LANCZOS).save(f.replace('/v_','/m_'),quality=74,method=6)
