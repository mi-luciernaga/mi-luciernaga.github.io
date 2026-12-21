import sys,base64,subprocess,time,json,io,os
from playwright.sync_api import sync_playwright
from PIL import Image
# uso: pose.py modelo.glb spec.json salida_dir [hoja.jpg]
m,spec,out=sys.argv[1],sys.argv[2],sys.argv[3]; os.makedirs(out,exist_ok=True)
J=json.load(open(spec))
srv=subprocess.Popen(['python3','-m','http.server','8779'],cwd='/home/claude/render',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
ims=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); g=b.new_page(viewport={'width':1024,'height':1024})
  g.on('console',lambda x: print('JS',x.type,x.text[:200])); g.on('pageerror',lambda e: print('PAGEERR',str(e)[:300]))
  g.goto(f'http://localhost:8779/p.html?m=./{m}&r='+(sys.argv[5] if len(sys.argv)>5 else '0')); g.wait_for_function('window.info',timeout=240000); print(g.evaluate('window.info'))
  for it in J:
    R=g.evaluate('([P,a,z])=>window.render(P,a,z)',[it.get('p',{}),it.get('a'),it.get('z')]); u=R['u']; it['ox']=R['ox']; it['oy']=R['oy']
    im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); im.save(f"{out}/{it['n']}.png"); ims.append((it['n'],im))
  b.close()
srv.kill()
json.dump(J,open(out+'/meta.json','w'))
if len(sys.argv)>4:
  n=len(ims); c=min(n,8); rws=(n+c-1)//c
  S=Image.new('RGBA',(c*256,rws*256),(48,70,62,255))
  for i,(k,im) in enumerate(ims): S.alpha_composite(im.resize((256,256)),((i%c)*256,(i//c)*256))
  S.convert('RGB').save(sys.argv[4])
