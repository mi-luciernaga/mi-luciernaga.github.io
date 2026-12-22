"""g147 · identidad Z (Tormenta de la Ágil y las demás), 4.ª habilidad y ultimate V. Uso: duelo_iden.py PUERTO pab|cel [campeones] (HQ=1 bloom)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
from PIL import Image
P=int(sys.argv[1]); tag=sys.argv[2]; CL=sys.argv[3:] or ['libelula']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/iden/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]; fs=[]
q='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for ch in CL:
        c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3])); g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300]))
        riv='escarabajo' if ch!='escarabajo' else 'mariposa'
        g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={riv}{q}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
        g.click(f'.ch[data-k={ch}]'); f=D+f'{tag}-{ch}-0ini.png'; g.screenshot(path=f,timeout=120000); fs.append(f)
        g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
        J="window.__duelo"; E=lambda s:g.evaluate(s); K=g.keyboard; W=g.wait_for_timeout
        E(J+".botOff=1;"+J+".yo.pos.set(0,0,3);"+J+".el.pos.set(0,0,1.2);"+J+".el.hp=3000;"+J+".el.hpMax=3000;"+J+".yo.iden=100"); W(700)
        f=D+f'{tag}-{ch}-1lista.png'; g.screenshot(path=f,timeout=120000); fs.append(f)
        v0=E(J+".yo.def.vel")
        if tag=='cel': g.locator('#bIden').tap()
        else: K.press('KeyZ')
        W(250); f=D+f'{tag}-{ch}-2onda.png'; g.screenshot(path=f,timeout=120000); fs.append(f)
        print(ch,'identidad activa',round(E(J+".yo.idenT||0"),2),'rival st',E(J+".el.st"),'aire',E("!!"+J+".el.enAire"),'veloz',round(E(J+".yo.buf.veloz"),1),'boton',E("document.querySelector('#bIden small').textContent"))
        E(J+".yo.quiere=null"); K.down('KeyD'); W(900); f=D+f'{tag}-{ch}-3aura.png'; g.screenshot(path=f,timeout=120000); fs.append(f); K.up('KeyD'); W(400)
        E(J+".yo.pos.set(0,0,3);"+J+".el.pos.set(0,0,0);"+J+".el.libre();"+J+".yo.libre();"+J+".yo.cds.h3=0")
        K.press('KeyP'); W(300); f=D+f'{tag}-{ch}-4h3.png'; g.screenshot(path=f,timeout=120000); fs.append(f); print(ch,'h3 cd',round(E(J+".yo.cds.h3"),1))
        W(1200); E(J+".yo.sup=100;"+J+".yo.libre();"+J+".el.libre();"+J+".el.pos.set(0,0,0)"); K.down('KeyV'); W(300); f=D+f'{tag}-{ch}-5ultind.png'; g.screenshot(path=f,timeout=120000); fs.append(f); K.up('KeyV'); W(500)
        f=D+f'{tag}-{ch}-6ult.png'; g.screenshot(path=f,timeout=120000); fs.append(f); print(ch,'ult usada',E(J+".yo.sup<100"))
        W(2500); E(J+".yo.idenT=0"); W(300); print(ch,'boton tras fin',E("document.querySelector('#bIden small').textContent"))
        c.close()
    b.close()
print('ERR',errs[:6])
w,h=(320,200) if tag=='pab' else (160,346)
S=Image.new('RGB',(7*w, ((len(fs)+6)//7)*h))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((w,h)),((i%7)*w,(i//7)*h))
S.save(D+f'hoja-{tag}.jpg',quality=85)
