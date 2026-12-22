"""g146 · apuntar (indicadores), pisotón que levanta, escudo de guardia y pociones. Uso: duelo_apunta.py PUERTO pab|cel (HQ=1 con bloom)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
from PIL import Image
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/apunta/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]; fs=[]
q='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for ch in ['escarabajo','mariposa']:
        c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3])); g=c.new_page()
        g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300]))
        g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=libelula{q}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
        g.click(f'.ch[data-k={ch}]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
        J="window.__duelo"; E=lambda s:g.evaluate(s); K=g.keyboard; W=g.wait_for_timeout
        E(J+".botOff=1;"+J+".yo.pos.set(0,0,4);"+J+".el.pos.set(1,0,0);"+J+".el.hp=3000;"+J+".el.hpMax=3000")
        W(600)
        keys=['KeyU','KeyI','KeyO','KeyL'] 
        for i,kk in enumerate(keys):
            if kk=='KeyL': E(J+".yo.sup=100")
            E(J+".yo.cds.h0=0;"+J+".yo.cds.h1=0;"+J+".yo.cds.h2=0;"+J+".yo.libre();"+J+".el.libre();"+J+".el.pos.set(1,0,0);"+J+".yo.pos.set(0,0,4)")
            if tag=='cel':
                bid=['bSkill','bH1','bH2','bSuper'][i]; bb=g.locator('#'+bid).bounding_box(); x0=bb['x']+bb['width']/2; y0=bb['y']+bb['height']/2
                g.mouse.move(x0,y0); g.mouse.down(); g.mouse.move(x0-40,y0-60,steps=4); W(350); f=D+f'{tag}-{ch}-{i}ind.png'; g.screenshot(path=f,timeout=120000); g.mouse.up()
            else:
                K.down(kk); W(350); f=D+f'{tag}-{ch}-{i}ind.png'; g.screenshot(path=f,timeout=120000); K.up(kk)
            W(260); f2=D+f'{tag}-{ch}-{i}fx.png'; g.screenshot(path=f2,timeout=120000); fs+=[f,f2]
            print(ch,i,'cd', [round(E(J+f".yo.cds.h{k}"),1) for k in range(3)],'sup',round(E(J+".yo.sup")),'rival y',round(E(J+".el.y"),2),'aire',E("!!"+J+".el.enAire"))
            W(1500)
        if ch=='escarabajo':
            W(1500); E(J+'.yo.libre()'); K.down('ShiftLeft'); W(150); print('guardia st',E(J+'.yo.st'),'esc3d',E('!!'+J+'.yo.esc3d && '+J+'.yo.esc3d.visible')); f=D+f'{tag}-guardia.png'; g.screenshot(path=f,timeout=120000); K.up('ShiftLeft'); fs.append(f)
            E(J+".dbg.objeto && 0"); 
        c.close()
    b.close()
print('ERR',errs[:6])
S=Image.new('RGB',(4*320, ((len(fs)+3)//4)*200))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((320,200)),((i%4)*320,(i//4)*200))
S.save(D+f'hoja-{tag}.jpg',quality=85)
