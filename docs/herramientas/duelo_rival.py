"""g154 · Rival: zona roja antes de sus poderes, interrupción, cobertura; siluetas detrás de los pilares. Uso: duelo_rival.py PUERTO cel|pab"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/rival/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=mariposa'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=escarabajo]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.yo.pos.set(0,0,2); J.el.pos.set(0,0,-4); J.yo.hp=9999")
    vio=False
    for i in range(120):
        g.evaluate("J.avanza(5,1/60)")
        if g.evaluate("!!J.el.anuncia"): vio=True; g.evaluate("J.avanza(8,1/60)"); g.screenshot(path=O+'1zona_roja.png',timeout=120000); break
    print('anuncia en rojo', vio, g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='anuncia').length"))
    g.evaluate("J.avanza(60,1/60)"); print('después lanza (habilidades)', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='hab'&&e.quien!=='Tanque').length"))
    # interrumpir: aturdirla mientras anuncia
    ok=False
    for i in range(200):
        g.evaluate("J.avanza(4,1/60)")
        if g.evaluate("!!J.el.anuncia"): g.evaluate("J.el.tenaz=0; J.dbg.aturdir(J.el,1,J.yo); J.avanza(3,1/60)"); ok=g.evaluate("!J.el.anuncia"); break
    print('interrumpida', ok)
    # silueta: la jugadora detrás de un pilar visto desde la cámara
    g.evaluate("J.botOff=true; J.avanza(60,1/60); J.yo.pos.set(-4.2,0,-6.4); J.el.pos.set(4,0,2); J.yo.libre(); J.avanza(30,1/60)")
    g.screenshot(path=O+'2silueta.png',timeout=120000)
    print('ERR',errs[:8]); c.close(); b.close()
