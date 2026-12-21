exec(open('piezas.py').read().split("for i,n in [(5,'btn_verde')")[0])
for i,n in [(14,'r_plata'),(15,'r_verde'),(16,'r_azul'),(17,'r_morado'),(18,'r_naranja'),(19,'r_oro'),(20,'r_arcoiris')]:
    x,y,w,h=BBS['s1'][i]; c=crop('s1',x,y,w,h,3); cf=c.astype(np.float32)/255; mx=cf.max(2)
    a=np.clip((mx-.22)/.25,0,1); print(n,save(n,rgba(c,a)))
