"""g152 · Prueba visual de poderes: marcas en el piso, escombros, torreta, meteoros de la ulti, golpe en pantalla, fuego. Uso: duelo_poderes.py PUERTO cel|pab  (HQ=1 fuerza calidad completa)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/poderes/'; os.makedirs(D,exist_ok=True); O=D+tag+('hq' if os.environ.get('HQ') else '')+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
HQ='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
def shot(g,n): g.screenshot(path=O+n+'.png',timeout=180000)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo{HQ}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=mariposa]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,4); J.el.pos.set(0,0,-2); J.el.hp=999; J.el.hpMax=999; J.yo.aug={ardiente:1}")
    # bomba arcana con tierra ardiente
    g.evaluate("J.yo.libre(); J.yo.aimPt=J.dbg.V3(0,0,-2); window._ok=J.dbg.usarHab(J.yo,J.el,0); J.yo.aimPt=null; J.avanza(66,1/60)")
    print('bomba', g.evaluate("window._ok")); g.evaluate("J.avanza(12,1/60)"); shot(g,'1bomba')
    g.evaluate("J.avanza(50,1/60)"); shot(g,'2grieta_fuego')
    # torreta
    g.evaluate("J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(3,0,1); J.dbg.usarHab(J.yo,J.el,3); J.yo.aimPt=null; J.avanza(70,1/60)"); shot(g,'3torreta')
    # ulti: lluvia de estrellas (cráteres)
    g.evaluate("J.yo.gcd=0; J.yo.libre(); J.yo.sup=100; J.dbg.KITS.maga.sup(J.yo,J.el)")
    for i in range(14): g.evaluate("J.avanza(4,1/60)"); g.wait_for_timeout(60)
    g.wait_for_timeout(700); g.evaluate("J.avanza(6,1/60)"); shot(g,'4ulti')
    g.wait_for_timeout(900); g.evaluate("J.avanza(30,1/60)"); shot(g,'5crateres')
    # golpe en pantalla
    g.evaluate("J.yo.inv=0; J.yo.libre(); J.yo.recibir(20,J.el,'fuerte'); J.avanza(3,1/60)"); shot(g,'6golpe')
    print('marcas/escombros', g.evaluate("J.dbg.MOTOR.reg.length"))
    print('ERR',errs[:8]); c.close(); b.close()
