"""g143 · vitrina de efectos: dispara cada efecto junto al jugador y saca cuadros en el tiempo. Uso: duelo_vfx.py PUERTO"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
from PIL import Image
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/vfx/'; os.makedirs(D,exist_ok=True); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5)
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?liviano=0&fijo=1&rival=mariposa'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=libelula]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    J="window.__duelo"; E=lambda s: g.evaluate(s); W=g.wait_for_timeout
    E(J+".botOff=1;"+J+".el.pos.set(3,0,3.5);"+J+".el.hp=9999;"+J+".yo.pos.set(0,0,5.5)")
    W(1500)
    pruebas={
      'impacto': "const d=window.__duelo.dbg,V=d.V3; d.VFX.impacto(V(1.5,1.1,5.5),V(1,.35,0),0x7fd8ff,false)",
      'fuerte': "const d=window.__duelo.dbg,V=d.V3; d.VFX.impacto(V(1.5,1.1,5.5),V(1,.35,0),0xffd45c,true)",
      'explosion': "const d=window.__duelo.dbg,V=d.V3; d.VFX.explosion(V(2,0,4.5),0xff7a2a,2.4)",
      'parada': "const d=window.__duelo.dbg,V=d.V3; d.VFX.parada(V(1.2,1.1,5.5))",
      'rayo': "const d=window.__duelo.dbg,V=d.V3; d.VFX.rayo(V(2,12,4.5),V(2,.1,4.5),0xbfe8ff,1.2)",
    }
    E(J+".pausa=true"); E(J+".avanza(30)")
    for k,js in pruebas.items():
        E(js); hecho=0
        for i,fr in enumerate([2,5,10,20]):
            E(f"{J}.avanza({fr-hecho})"); hecho=fr; g.screenshot(path=D+f'{k}{i}.png',clip={'x':330,'y':80,'width':600,'height':420})
        E(J+".avanza(90)")
    E(J+".pausa=false")
    # cinta: combo del Ágil
    E(J+".el.pos.set(1.3,0,5.5)"); 
    E(J+".pausa=true")
    for i in range(3):
        E("window.__duelo.dbg.atk(window.__duelo.yo,window.__duelo.el)"); E(J+".avanza(9)"); g.screenshot(path=D+f'cinta{i}.png',clip={'x':330,'y':80,'width':600,'height':420}); E(J+".avanza(14)")
    print('ERR',errs[:5]); c.close(); b.close()
    ks=list(pruebas)+['cinta']
    rows=[]
    for k in ks:
        n=4 if k!='cinta' else 3
        ims=[Image.open(D+f'{k}{i}.png').resize((300,210)) for i in range(n)]
        rows.append(ims)
    S=Image.new('RGB',(1200,210*len(rows)))
    for r,ims in enumerate(rows):
        for i,im in enumerate(ims): S.paste(im,(i*300,r*210))
    S.save(D+'vitrina.jpg',quality=85)
