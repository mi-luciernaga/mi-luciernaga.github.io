"""g150 · orbes que caen (marca, imán, recogida), marcas de cada poder y estados (aturdida, lenta, escudo). Uso: duelo_caidas.py PUERTO pab|cel (HQ=1)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
from PIL import Image
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/caidas/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]; fs=[]
q='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3])); g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300]))
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=mariposa{q}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=escarabajo]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    J="window.__duelo"; E=lambda s:g.evaluate(s); W=g.wait_for_timeout; sh=lambda n: (g.screenshot(path=D+f'{tag}-{n}.png',timeout=120000), fs.append(D+f'{tag}-{n}.png'))
    E(J+".botOff=1;"+J+".el.hp=3000;"+J+".el.hpMax=3000;"+J+".yo.pos.set(0,0,4);"+J+".el.pos.set(0,0,-1)")
    E(J+".pausa=true;"+J+".dbg.nuevaCaida();"+J+".dbg.nuevaCaida();"+J+".avanza(6,.05)"); sh('1marca'); E(J+".avanza(14,.05)"); sh('2aterriza')
    n0=E(J+".yo.hp"); E(J+".yo.hp=150")
    cs=E("window.__duelo.dbg.CAIDAS ? window.__duelo.dbg.CAIDAS.map(o=>[o.k,o.p.x,o.p.z]) : null"); print('caidas',cs)
    if cs: E(J+f".yo.pos.set({cs[0][1]+2.2},0,{cs[0][2]})"); E(J+".avanza(4,.05)"); sh('3iman'); E(J+".avanza(20,.05)"); print('tras imán', len(E("window.__duelo.dbg.CAIDAS.map(o=>o.k)")),'vida',round(E(J+'.yo.hp')),'iden',round(E(J+'.yo.iden||0')),'mun',E(J+'.yo.mun'))
    E(J+".yo.pos.set(0,0,4);"+J+".el.pos.set(0,0,-1);"+J+".yo.libre();"+J+".el.libre();"+J+".yo.cds.h3=0;"+J+".yo.gcd=0")
    E(f"{J}.yo.aimDir={J}.dbg.V3(0,0,-1); {J}.dbg.usarHab({J}.yo,{J}.el,3); {J}.yo.aimDir=null"); E(J+".avanza(3,.05)"); sh('4marcaHab'); E(J+".avanza(6,.05)"); sh('5aturdida'); print('aturT',round(E(J+'.el.aturT||0'),2))
    E(J+".avanza(20,.05)"); E(J+".yo.libre();"+J+".yo.cds.h2=0;"+J+".yo.gcd=0;"+J+".dbg.usarHab("+J+".yo,"+J+".el,2);"+J+".el.buf.lento=3"); E(J+".avanza(8,.05)"); sh('6escudo')
    print('ERR',errs[:6]); c.close(); b.close()
w,h=(400,190) if tag=='pab' else (180,390)
S=Image.new('RGB',(3*w,((len(fs)+2)//3)*h))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((w,h)),((i%3)*w,(i//3)*h))
S.save(D+f'hoja-{tag}.jpg',quality=85)
