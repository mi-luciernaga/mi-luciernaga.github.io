exec(open('bas.py').read().split("G=[")[0])
im=np.array(Image.open('/mnt/user-data/uploads/fcf22702-image.png').convert('RGB')); H,Wd=im.shape[:2]; cw,ch=Wd/6,H/5
def cell(r,c): return im[int(r*ch):int((r+1)*ch),int(c*cw):int((c+1)*cw)]
for name,(r,c) in {'t_fuego':(1,0),'t_hielo':(1,1),'t_sombra':(1,2),'t_viento':(1,3),'t_luz':(1,4),'t_rayo':(1,5),
  'i_fuego':(0,4),'i_hielo':(0,1),'i_viento':(0,3),'i_rayo':(4,2),'i_luz':(0,0),'i_sombra':(0,5),'i_roca':(4,1)}.items():
    strip(name,[cell(r,c)],180)
print(json.dumps(META))
