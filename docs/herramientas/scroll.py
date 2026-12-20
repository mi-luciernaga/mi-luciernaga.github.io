import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5,service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort()); c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    g=c.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e))); J=g.evaluate; W=g.wait_for_timeout
    g.goto(f'http://127.0.0.1:{P}/index.html?ia=0'); W(6000)
    J("NW_CUADUI.sumar()"); W(800); g.set_input_files('input[data-f=file]','/home/claude/t/apuntes/anatomia.pdf'); J("document.querySelector('[data-nwc=leer]').click()"); W(5000)
    J("document.querySelector('#nwc-ov .nwc-sc').scrollTop=400"); W(200); J("document.querySelector('[data-nwc=tab][data-t=temas]').click()"); W(400)
    print('revisar: tras pestaña, scroll =',J("document.querySelector('#nwc-ov .nwc-sc').scrollTop"))
    J("document.querySelector('[data-nwc=listo]').click()"); W(2000)
    J("NW_CJUEGOS.abrir('rit')"); W(800); J("document.querySelector('#nwj-ov .nwj-sc').scrollTop=300"); W(200); y0=J("document.querySelector('#nwj-ov .nwj-sc').scrollTop")
    J("document.querySelector('#nwj-ov [data-nwj=calm]').click()"); W(400)
    print('tu ritmo: antes',y0,'después de modo tranquilo',J("document.querySelector('#nwj-ov .nwj-sc').scrollTop"))
    J("NW_CJUEGOS.cerrar()"); J("try{v34Go('aprender')}catch(e){}"); W(1200); J("scrollTo(0,500)"); W(300)
    J("(()=>{const b=[...document.querySelectorAll('.nwo-seg button')].find(x=>/Estudiar/.test(x.textContent));b&&b.click()})()"); W(600)
    print('aprender: tras pestaña Camino/Estudiar, scrollY =',J("scrollY"))
    print('errores',errs); b.close()
