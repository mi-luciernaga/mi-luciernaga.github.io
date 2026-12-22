"""g155 · Cadena estelar y poderes estelares de las 5 clases. Uso: duelo_estelar.py PUERTO pab|cel [clase ...]  (HQ=1 calidad completa)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; CHS=sys.argv[3:] or ['mariposa','escarabajo','libelula','polilla','luciernaga']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/estelar/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
HQ='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for CH in CHS:
        c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
        g=c.new_page(); g.on('pageerror',lambda e:errs.append(CH+' JS '+str(e)[:300])); g.on('console',lambda m: errs.append(CH+' C '+m.text[:200]) if m.type=='error' else None)
        riv='mariposa' if CH!='mariposa' else 'escarabajo'
        g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={riv}{HQ}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
        g.click(f'.ch[data-k={CH}]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
        g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,4); J.el.pos.set(0,0,-3); J.el.hp=999; J.el.hpMax=999; J.el.libre()")
        # cadena: 4 eslabones
        g.evaluate("for(let i=0;i<4;i++) J.dbg.eslabon(J.yo,J.el); J.avanza(2,1/60)")
        print(CH,'estelar listo', g.evaluate("+J.yo.estelar.toFixed(1)"), 'botón', g.evaluate("document.getElementById('bSuper').classList.contains('estelar')"), 'medidor', g.evaluate("document.getElementById('cadena').className"))
        if CH=='mariposa': g.screenshot(path=D+tag+'-0listo.png',timeout=120000)
        h0=g.evaluate("J.el.hp"); g.evaluate("J.yo.aimPt=J.el.pos.clone(); J.yo.aimDir=J.el.pos.clone().sub(J.yo.pos).setY(0).normalize(); window._ok=J.dbg.usarEstrella(J.yo,J.el); J.yo.aimPt=null; J.yo.aimDir=null; J.pausa=false")
        g.wait_for_timeout(900); g.evaluate("J.pausa=true"); g.screenshot(path=D+tag+'-'+CH+'-1.png',timeout=120000); g.evaluate("J.pausa=false")
        g.wait_for_timeout(2600); g.evaluate("J.pausa=true; J.avanza(90,1/60)"); g.screenshot(path=D+tag+'-'+CH+'-2.png',timeout=120000)
        print(CH,'usada', g.evaluate("window._ok"), 'daño', h0-g.evaluate("J.el.hp"), 'eventos', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='estelar').map(e=>e.n)"))
        c.close()
    print('ERR',errs[:8]); b.close()
