"""Prueba del Duelo del Claro: carga, pelea con teclado simulado, capturas y video. Uso: duelo1.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os,time
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; CH=sys.argv[3] if len(sys.argv)>3 else 'escarabajo'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'+(sys.argv[3] if len(sys.argv)>3 else 'escarabajo')+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),record_video_dir=D+'vid_'+tag+(sys.argv[3] if len(sys.argv)>3 else ''),record_video_size={'width':V[0],'height':V[1]})
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click(f'.ch[data-k={CH}]'); g.wait_for_timeout(300); g.screenshot(path=O+'0ini.png'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000); g.wait_for_timeout(1500); g.screenshot(path=O+'1inicio.png')
    K=g.keyboard
    def mantener(k,ms): K.down(k); g.wait_for_timeout(ms); K.up(k)
    mantener('KeyW',900); g.screenshot(path=O+'2corre.png')
    for i in range(3): K.press('KeyJ'); g.wait_for_timeout(260)
    g.screenshot(path=O+'3combo.png'); K.press('KeyK'); g.wait_for_timeout(350); g.screenshot(path=O+'4embestida.png'); g.wait_for_timeout(500)
    K.press('Space'); g.wait_for_timeout(200); g.screenshot(path=O+'5rueda.png')
    g.evaluate("window.__duelo.yo.sup=100"); g.wait_for_timeout(200); K.press('KeyL'); g.wait_for_timeout(500); g.screenshot(path=O+'6salto.png'); g.wait_for_timeout(500); g.screenshot(path=O+'7aterriza.png')
    for r in range(14):
        mantener('KeyW' if r%3 else 'KeyA',300)
        for i in range(3): K.press('KeyJ'); g.wait_for_timeout(240)
        if r%4==0: K.press('KeyK')
    g.screenshot(path=O+'8pelea.png')
    print('estado',g.evaluate("[window.__duelo.yo.hp,window.__duelo.el.hp,window.__duelo.yo.st,window.__duelo.el.st]"))
    g.evaluate("window.__duelo.el.recibir(999,window.__duelo.yo,'fuerte')"); g.wait_for_timeout(3200); g.screenshot(path=O+'9fin.png')
    print('ERR',errs[:8]); c.close(); b.close()
