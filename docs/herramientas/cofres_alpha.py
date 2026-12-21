"""g113 · transparencia de los 8 cofres para fondos oscuros: brillo + borde radial suave. Uso: cofres_alpha.py CARPETA_RECORTES"""
import numpy as np, sys
from PIL import Image
src=sys.argv[1] if len(sys.argv)>1 else '/home/claude/t/cofres/'   # carpeta con c_<tier>.png recortados de la hoja de Pablo (celdas 384x512, cofre en y0+4..y0+384); dst='/home/claude/repo/img/cofres/'
S=380
for n in ['comun','raro','epico','mitico','legendario','divino','astral','celestial']:
    c=Image.open(src+'c_'+n+'.png').convert('RGB'); base=Image.new('RGB',(S,S),(4,6,12)); base.paste(c,((S-c.size[0])//2,(S-c.size[1])//2))
    a=np.asarray(base).astype(np.float32); lum=a.max(axis=2)
    yy,xx=np.mgrid[0:S,0:S]; r=np.hypot(xx-S/2+.5,yy-S/2+.5)/(S/2)
    ss=lambda e0,e1,x: (lambda t: t*t*(3-2*t))(np.clip((x-e0)/(e1-e0),0,1))
    core=1-ss(.55,.88,r)                 # cuerpo del cofre: opaco
    outer=1-ss(.62,.99,r)                # todo se apaga antes del borde
    la=np.clip((lum-14)/70,0,1)**.9      # el fondo oscuro desaparece, el brillo queda
    al=np.maximum(core*np.clip((lum-6)/30,0,1)**.5, outer*la)
    # quitar el tinte oscuro del borde: des-multiplicar contra el fondo negro
    rgb=np.clip(a/np.maximum(al[...,None],1e-3)*np.minimum(1,al[...,None]*1.0+0),0,255)
    rgb=np.where(al[...,None]>.02, np.clip(a/np.maximum(al[...,None],.75),0,255), a)
    out=np.dstack([rgb,al*255]).astype(np.uint8); im=Image.fromarray(out,'RGBA')
    im.save(dst+n+'.webp',quality=86,method=6); im.resize((160,160),Image.LANCZOS).save(dst+n+'_m.webp',quality=84,method=6)
    for bg,tag in [((60,66,74),'g'),((245,235,210),'c')]:
        b=Image.new('RGB',(S,S),bg); b.paste(im,(0,0),im); b.save(f'/tmp/cf_{n}_{tag}.png')
print('ok')
