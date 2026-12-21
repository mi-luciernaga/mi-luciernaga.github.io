exec(open('bas.py').read().split("G=[")[0])
fr=[np.array(x.convert('RGB')) for x in ImageSequence.Iterator(Image.open('/mnt/user-data/uploads/cc7f7209-image.gif'))]
strip('chasq',fr[:6]); strip('rayo_cae',fr[6:],260)
print(json.dumps(META))
