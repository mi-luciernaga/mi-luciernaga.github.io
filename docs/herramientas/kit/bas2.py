exec(open('bas.py').read().split("G=[")[0])
im=np.array(Image.open('/mnt/user-data/uploads/56313c37-image.png').convert('RGB'))
for name,(y0,y1),cs,W in [('escudo',(240,560),[105,310,510,715,915,1120],204),('reflejo',(730,1040),[88,288,483,683,903],210)]:
    fr=[]
    for cx in cs:
        f=np.zeros((y1-y0,W,3),np.uint8); x0=max(0,cx-W//2); p=im[y0:y1,x0:x0+W]; f[:,:p.shape[1]]=p
        # soften edges to hide neighbor glow
        ramp=np.clip(np.minimum(np.arange(W),W-1-np.arange(W))/18,0,1)[None,:,None]; fr.append((f*ramp).astype(np.uint8))
    strip(name,fr)
print(json.dumps(META))
