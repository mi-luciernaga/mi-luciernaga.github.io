"""OBSOLETO desde g153 (ya no hay clic para moverse): usar duelo_apunta_pc.py. Duelo con controles de ratón estilo LoL. Uso: duelo_raton.py PUERTO"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/raton-'; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5); c.add_init_script("localStorage.setItem('nw:duelo:ctl','raton')")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html'); g.wait_for_timeout(800); g.screenshot(path=D+'0ini.png')
    g.click('.ch[data-k=escarabajo]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.mouse.click(400,300,button='right'); g.wait_for_timeout(700); g.screenshot(path=D+'1mueve.png')
    print('pos',g.evaluate("window.__duelo.yo.pos.toArray().map(v=>+v.toFixed(2))"))
    for i in range(10):
        xy=g.evaluate("(()=>{const J=window.__duelo;return J.scr?J.scr(J.el):null})()")
        if xy: g.mouse.click(xy[0],xy[1],button='right')
        g.wait_for_timeout(400)
    g.screenshot(path=D+'2persigue.png'); g.keyboard.press('KeyW'); g.wait_for_timeout(400); g.keyboard.press('KeyE'); g.wait_for_timeout(500)
    g.evaluate("window.__duelo.yo.sup=100"); g.keyboard.press('KeyR'); g.wait_for_timeout(900); g.screenshot(path=D+'3super.png')
    print('estado',g.evaluate("[window.__duelo.yo.hp,window.__duelo.el.hp,window.__duelo.yo.st]"))
    print('ERR',errs); b.close()
