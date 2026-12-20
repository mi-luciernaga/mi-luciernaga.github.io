# si las láminas no bajan, tiene que pelear la luciérnaga de siempre
import threading,http.server,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8210),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
    for u in ('**/*googleapis*/**','**/*gstatic*/**','**/img/campeones/**'): c.route(u,lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:200])); g.goto('http://127.0.0.1:8210/index.html?arenas'); g.wait_for_timeout(7000); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]
    fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent)&&x.closest('.pb-bono,.hoja,[class*=hoja]')); b&&b.click()})()"); g.wait_for_timeout(700)
    g.evaluate("(()=>{const T=NW_TORNEO,s=T._st();s.lv=8;s.ty='maga';T.estado();s.entNuevo=1;s.pend=null;localStorage.setItem('a1:nw:torneo',JSON.stringify(s));})()")
    fr.evaluate("Torneo.abrir()"); g.wait_for_timeout(2500); fr.evaluate("[...document.querySelectorAll('#sTorneo button')].filter(b=>b.offsetParent).find(x=>/pelear/i.test(x.textContent)).click()"); g.wait_for_timeout(2500); fr.evaluate("document.querySelector('#tzRivL .tzr button').click()")
    g.wait_for_timeout(3500); g.screenshot(path='/home/claude/cap/sl1.png'); g.wait_for_timeout(9000); g.screenshot(path='/home/claude/cap/sl2.png'); print('figura',fr.evaluate("CAMP.figura()")); b.close()
print('errores sin láminas',errs)
