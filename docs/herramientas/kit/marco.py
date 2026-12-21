exec(open('kit.py').read())
def marco(sh, TL,TR,BL,BR, top,bot,lef,rig, reg, Wc=360,Hc=340, name='x'):
    im=S[sh]; rx,ry,rw,rh=reg; cv=np.zeros((Hc,Wc,3),np.uint8)
    def put(img,x,y):
        h,w=img.shape[:2]; x=int(x); y=int(y); sub=cv[y:y+h,x:x+w]; np.maximum(sub,img[:sub.shape[0],:sub.shape[1]],out=sub)
    def c(b): x,y,w,h=b; return im[y:y+h,x:x+w]
    # bars
    x,y,w,h=top; put(cv2.resize(c(top),(Wc-160,h)),80,y-ry)
    x,y,w,h=bot; put(cv2.resize(c(bot),(Wc-160,h)),80,Hc-(ry+rh-y))
    x,y,w,h=lef; put(cv2.resize(c(lef),(w,Hc-160)),x-rx,80)
    x,y,w,h=rig; put(cv2.resize(c(rig),(w,Hc-160)),Wc-(rx+rw-x),80)
    x,y,w,h=TL; put(c(TL),x-rx,y-ry)
    x,y,w,h=TR; put(c(TR),Wc-(rx+rw-x),y-ry)
    x,y,w,h=BL; put(c(BL),x-rx,Hc-(ry+rh-y))
    x,y,w,h=BR; put(c(BR),Wc-(rx+rw-x),Hc-(ry+rh-y))
    a=lum(cv,2.4); out=rgba(cv,a); print(name,save(name,out)); cv2.imwrite(name+'_prev.jpg',cv)
marco('s5',(13,19,133,123),(415,19,129,123),(13,353,133,120),(416,353,128,119),(155,41,254,29),(152,425,259,28),(28,151,28,198),(502,151,28,198),(13,19,531,457),name='marco_madera')
marco('s5',(570,27,101,110),(884,27,101,110),(569,355,102,105),(884,356,100,104),(679,45,198,19),(679,425,198,19),(579,151,19,197),(955,150,20,198),(569,27,416,434),Wc=320,Hc=300,name='marco_oro')
# texturas
x,y,w,h=1027,16,213,217; save('tex_noche',S['s5'][y+6:y+h-6,x+6:x+w-6])
x,y,w,h=1027,254,213,222; save('tex_bosque',S['s5'][y+6:y+h-6,x+6:x+w-6])
