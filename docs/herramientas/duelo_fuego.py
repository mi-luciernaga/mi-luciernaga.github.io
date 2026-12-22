"""g156 · Fuego real: Espadón celestial con cráter de lava, Fénix con estallido de fuego, meteoros. Uso: duelo_fuego.py PUERTO [tanque|maga] (fuerza calidad completa)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); QUE=sys.argv[2] if len(sys.argv)>2 else 'tanque'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/fuego/'; os.makedirs(D,exist_ok=True); errs=[]
CH={'tanque':'escarabajo','maga':'mariposa'}[QUE]; RIV='mariposa' if QUE=='tanque' else 'escarabajo'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5); g=c.new_page()
    g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:300]) if m.type in ('error','warning') else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={RIV}'+('' if os.environ.get('LIV') else '&liviano=0&fijo=1')); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=240000)
    g.click(f'.ch[data-k={CH}]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    print('fuego real', g.evaluate("!!window.__duelo.dbg.FUEGO"))
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,5); J.el.pos.set(0,0,-2); J.el.hp=999; J.el.hpMax=999; J.el.libre()")
    if QUE=='tanque':
        g.evaluate("J.yo.aimPt=J.el.pos.clone(); J.yo.sup=100; J.dbg.KITS.tanque.sup(J.yo,J.el); J.yo.aimPt=null")
        for n,fr in [('1cae',50),('2impacto',6),('3lava',70)]:
            g.evaluate(f"J.avanza({fr},1/60)"); g.screenshot(path=D+QUE+'-'+n+'.png',timeout=240000)
        print('daño', 999-g.evaluate("J.el.hp"), 'zonas', g.evaluate("J.dbg.ZONAS.length"))
    else:
        g.evaluate("J.yo.aimPt=J.el.pos.clone(); J.yo.libre(); J.yo.gcd=0; J.dbg.usarHab(J.yo,J.el,0); J.yo.aimPt=null")
        for n,fr in [('1fenix',68),('2fuego',40)]:
            g.evaluate(f"J.avanza({fr},1/60)"); g.screenshot(path=D+QUE+'-'+n+'.png',timeout=240000)
        print('daño', 999-g.evaluate("J.el.hp"), 'zonas', g.evaluate("J.dbg.ZONAS.length"))
    print('ERR',errs[:8]); b.close()
