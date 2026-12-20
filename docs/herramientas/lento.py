"""PC floja: Chrome sin placa, un solo núcleo y un solo hilo de pintado. Cuadros/s de cada pantalla. Uso: lento.py SITIO PUERTO"""
import sys,threading,http.server,functools,os
os.sched_setaffinity(0,{0})
from playwright.sync_api import sync_playwright
root,port=sys.argv[1],int(sys.argv[2])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=root)); threading.Thread(target=srv.serve_forever,daemon=True).start()
Q_=(sys.argv[3] if len(sys.argv)>3 else '')
FPS="new Promise(ok=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>5000?ok(n/5):requestAnimationFrame(f)};f()})"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--num-raster-threads=1','--disable-gpu'])
    for portal in (1,0):
        c=b.new_context(viewport={'width':1920,'height':890},service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
        if not portal: c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
        g=c.new_page(); g.goto(f'http://127.0.0.1:{port}/index.html'+Q_); g.wait_for_timeout(14000)
        m=lambda n:print(n,round(g.evaluate(FPS),1),flush=True)
        if portal:
            m('portal'); g.evaluate("(()=>{const b=document.querySelector('#nw-portal [data-act=probar]');b&&b.click()})()"); g.wait_for_timeout(2500); m('portal paso 2')
        else:
            m('aprender')
            for n in('juegos','recompensas','amigos'): g.evaluate(f"v34Go('{n}')"); g.wait_for_timeout(4000); m(n)
            g.evaluate("NW_ARENAS.abrir()"); g.wait_for_timeout(12000); m('arenas')
            fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]; g.evaluate("1")
            g.evaluate("(()=>{const T=NW_TORNEO,s=T._st();s.lv=8;s.fu=s.ag=s.ra=s.vi=8;s.ty='maga';T.estado();s.entNuevo=1;s.pend=null;localStorage.setItem('a1:nw:torneo',JSON.stringify(s));})()")
            fr.evaluate("document.querySelector('#tzTipo')&&document.querySelector('#tzTipo').classList.remove('on');Torneo.abrir()"); g.wait_for_timeout(3000); m('inicio Arenas'); [(fr.evaluate(f"document.querySelector('#anav [data-tab={k}]').click()"),g.wait_for_timeout(2500),m(k)) for k in ('sTienda','sLuch','sPrem','sTzPos')]; fr.evaluate("document.querySelector('#anav [data-tab=menu]').click()"); g.wait_for_timeout(800); fr.evaluate("document.getElementById('tzPelear').click()"); g.wait_for_timeout(4000); m('rivales'); fr.evaluate("document.querySelector('#tzRivL .tzr button').click()"); g.wait_for_timeout(9000); m('pelea'); m('pelea')
        c.close()
    b.close()
