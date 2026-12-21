exec(open('bas.py').read().split("G=[")[0])
im=np.array(Image.open('/mnt/user-data/uploads/9e8d3a63-image.png').convert('RGB')); H,Wd=im.shape[:2]; cw,ch=Wd//3,H//4
cells=[im[r*ch:(r+1)*ch,c*cw:(c+1)*cw] for r in range(4) for c in range(3)]
strip('circulo',cells[:6],260); strip('suelo',cells[6:],280)
print(json.dumps(META))
