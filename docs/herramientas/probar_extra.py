import threading,http.server,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8530),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g104/x-'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for tag,w,h,m in(('cel',390,844,True),('pc',1440,860,False)):
        errs=[]; c=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort()); c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
        g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:200])); g.goto('http://127.0.0.1:8530/index.html?arenas&liviano=1'); g.wait_for_timeout(8000); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]
        fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent)&&x.closest('.pb-bono,.hoja,[class*=hoja]')); b&&b.click()})()"); g.wait_for_timeout(1200); g.screenshot(path=O+tag+'-liv.png')
        fr.evaluate("document.getElementById('goDuelo').click()"); g.wait_for_timeout(2500); fr.evaluate("(()=>{const b=[...document.querySelectorAll('#rivList button')].filter(x=>x.offsetParent).find(x=>/desaf|pelear|entren/i.test(x.textContent))||document.querySelector('#rivList button'); b.click()})()"); g.wait_for_timeout(6000); d=fr.evaluate("document.querySelector('.scr.on').id"); g.screenshot(path=O+tag+'-duelo.png')
        g.evaluate("history.back()"); g.wait_for_timeout(700); fr.evaluate("(()=>{const b=document.getElementById('surSi'); if(b&&b.offsetParent)b.click()})()"); g.wait_for_timeout(2500); fr.evaluate("mostrar('menu')"); g.wait_for_timeout(800)
        fr.evaluate("document.getElementById('goCanto').click()"); g.wait_for_timeout(2000); s=fr.evaluate("document.querySelector('.scr.on').id"); fr.evaluate("mostrar('menu')"); fr.evaluate("document.getElementById('goTienda').click()"); g.wait_for_timeout(1500); t=fr.evaluate("document.querySelector('.scr.on').id"); fr.evaluate("mostrar('menu')"); g.wait_for_timeout(1200)
        fr.evaluate("document.querySelector('#menu').scrollTo(0,9999)"); g.wait_for_timeout(700); g.screenshot(path=O+tag+'-menu-b.png')
        fr.evaluate("document.querySelector('[data-cta=cuenta]')&&document.querySelector('[data-cta=cuenta]').click()"); g.wait_for_timeout(1500); print(tag,'duelo',d,'canto',s,'tienda',t,'| crear cuenta sale de Arenas:',g.evaluate("!document.querySelector('#nwa-box.mundo')"),'| clase liviana en Arenas:',fr.evaluate("NW_LIV()"),'| errores',errs); c.close()
    b.close()
