"""g144 · prueba de las 3 habilidades + ultimate de cada clase. Uso: duelo_kit.py PUERTO [clases...] (HQ=1 para bloom)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
from PIL import Image
P=int(sys.argv[1]); CL=sys.argv[2:] or ['escarabajo','libelula','mariposa','polilla','luciernaga']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/kit/'; os.makedirs(D,exist_ok=True); errs=[]; filas=[]
q='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for ch in CL:
        c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5)
        g=c.new_page(); g.on('pageerror',lambda e:errs.append(ch+' JS '+str(e)[:300])); g.on('console',lambda m: errs.append(ch+' C '+m.text[:200]) if m.type=='error' else None)
        riv='escarabajo' if ch!='escarabajo' else 'mariposa'
        g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={riv}{q}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
        g.click(f'.ch[data-k={ch}]'); g.screenshot(path=D+f'{ch}-ini.png')
        g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
        J="window.__duelo"; E=lambda s: g.evaluate(s)
        E(J+".botOff=1;"+J+".pausa=true;"+J+".el.hp=5000;"+J+".el.hpMax=5000;"+J+".yo.pos.set(0,0,4);"+J+".el.pos.set(0,0,0.6);"+J+".yo.cara=Math.PI;"+J+".avanza(20)")
        fila=[]
        for i in range(4):
            E(J+".el.pos.set(0,0,1.2);"+J+".el.libre();"+J+".yo.libre();"+J+".yo.pos.set(0,0,4);"+J+".yo.cara=Math.PI;"+J+".avanza(4)")
            h0=E(J+".el.hp")
            if i<3: ok=E(f"{J}.dbg.usarHab({J}.yo,{J}.el,{i})")
            else: E(J+".yo.sup=100"); E(f"{J}.dbg.KITS[{J}.yo.def.kit].sup({J}.yo,{J}.el)"); ok=E(J+".yo.sup<100")
            E(J+".avanza(14)"); g.screenshot(path=D+f'{ch}-{i}a.png',clip={'x':250,'y':40,'width':760,'height':480})
            E(J+".avanza(40)"); g.screenshot(path=D+f'{ch}-{i}b.png',clip={'x':250,'y':40,'width':760,'height':480})
            g.wait_for_timeout(1400); E(J+".avanza(60)")
            print(ch,'hab' if i<3 else 'ult',i,'salió',ok,'daño',round(h0-E(J+".el.hp")),'escudo',round(E(J+".yo.escudo||0")))
            fila+= [D+f'{ch}-{i}a.png',D+f'{ch}-{i}b.png']
        filas.append(fila); c.close()
    b.close()
print('ERR',errs[:6])
S=Image.new('RGB',(8*240,len(filas)*152))
for r,f in enumerate(filas):
    for i,x in enumerate(f): S.paste(Image.open(x).resize((240,152)),(i*240,r*152))
S.save(D+'kit.jpg',quality=85)
