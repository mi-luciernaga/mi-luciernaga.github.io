"""Portadas de perfil: saca la rayita de las que se cortaron mal y las agranda con Real-ESRGAN (agranda.py). 900x144 -> 1400x224"""
import sys; sys.path.insert(0,'/home/claude/up')
from agranda import x4; from PIL import Image; import os,subprocess,io,numpy as np
R='/home/claude/repo/'; REC={'aurora':(13,0),'volcan':(13,0),'cueva':(0,7),'otono':(0,7)}
for k in 'aurora bosque cueva otono pantano tocon tormenta volcan'.split():
    im=Image.open(io.BytesIO(subprocess.check_output(['git','-C',R,'show','3d5ffea:img/perfil/p_'+k+'.webp']))).convert('RGB'); a,b=REC.get(k,(0,0)); h=144-a-b; w=round(h*900/144); x=(900-w)//2; im=im.crop((x,a,x+w,144-b)); o=x4(im)
    n=[(np.asarray(o.resize(im.size,Image.BOX)).astype(int)-np.asarray(im)).__abs__().mean()][0]; o=o.resize((1400,224),Image.LANCZOS); f=R+'img/perfil/p_'+k+'.webp'; o.save(f,quality=80,method=6); print(k,round(n,1),os.path.getsize(f)//1024,'KB',flush=True)
