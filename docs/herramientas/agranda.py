import ncnn,numpy as np,sys,time
from PIL import Image
M='/home/claude/up/esr/models/realesrgan-x4plus-anime'
net=ncnn.Net(); net.opt.use_vulkan_compute=False; net.opt.num_threads=2; net.opt.use_fp16_packed=net.opt.use_fp16_storage=net.opt.use_fp16_arithmetic=net.opt.use_bf16_storage=False; net.load_param(M+'.param'); net.load_model(M+'.bin')
def x4(im,T=180,P=12):
    a=np.asarray(im.convert('RGB')); h,w=a.shape[:2]; b=np.pad(a,((P,P),(P,P),(0,0)),'reflect'); o=np.zeros((h*4,w*4,3),np.uint8)
    for y in range(0,h,T):
        for x in range(0,w,T):
            t=b[y:y+min(T,h-y)+2*P,x:x+min(T,w-x)+2*P]; arr=np.ascontiguousarray(t.transpose(2,0,1).astype(np.float32)/255); m=ncnn.Mat(arr).clone()
            e=net.create_extractor(); e.input('data',m); _,r=e.extract('output'); r=np.array(r,copy=True); r=(np.clip(r,0,1)*255+.5).astype(np.uint8).transpose(1,2,0)[P*4:-P*4,P*4:-P*4]; o[y*4:y*4+r.shape[0],x*4:x*4+r.shape[1]]=r
    return Image.fromarray(o)
if __name__=='__main__':
    t=time.time(); im=Image.open('/home/claude/repo/img/perfil/p_volcan.webp').convert('RGB').crop((300,14,600,144)); o=x4(im); print(o.size,time.time()-t); s=Image.new('RGB',(1200,1050)); s.paste(im.resize((1200,520),3),(0,0)); s.paste(o,(0,530)); s.save('t.png')
