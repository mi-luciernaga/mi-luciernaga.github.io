"""Regresión: perfil, jefe del día, Copa del día y Duelo con los campeones puestos"""
import threading,http.server,functools,sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8133),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); errs=[]; O='/home/claude/cap/g103b/o-'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:250]+(e.stack or '')[:250])); pg.on('response',lambda r:r.status>=400 and errs.append(f'HTTP {r.status} {r.url}'))
    pg.goto('http://127.0.0.1:8133/index.html?arenas'); pg.wait_for_timeout(8000); fr=[f for f in pg.frames if 'arenas/index.html' in f.url][0]
    fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent)&&x.closest('.pb-bono,.hoja,[class*=hoja]')); b&&b.click()})()"); pg.wait_for_timeout(800)
    # persona nueva, sin tipo
    fr.evaluate("Torneo.abrir()"); pg.wait_for_timeout(3000); pg.screenshot(path=O+'nueva.png'); fr.evaluate("(()=>{const b=document.querySelector('#tzTipo .acc .ok'); b&&b.click()})()"); pg.wait_for_timeout(1500)
    pg.evaluate("(()=>{const T=NW_TORNEO,s=T._st();s.lv=8;s.fu=8;s.ag=8;s.ra=8;s.vi=8;s.ty='maga';s.w=9;T.estado();s.entNuevo=1;s.pend=null;localStorage.setItem('a1:nw:torneo',JSON.stringify(s));})()")
    fr.evaluate("Torneo.abrir()"); pg.wait_for_timeout(2500); pg.screenshot(path=O+'tocon.png'); fr.evaluate("document.getElementById('tzVerPf').click()"); pg.wait_for_timeout(1800); pg.screenshot(path=O+'perfil.png'); fr.evaluate("(()=>{const b=[...document.querySelectorAll('.pf-tabs button')].find(x=>/Vestidor/.test(x.textContent)); b&&b.click()})()"); pg.wait_for_timeout(1500); pg.screenshot(path=O+'vestidor.png')
    fr.evaluate("(()=>{const b=document.querySelector('.cer'); b&&b.click()})()"); pg.wait_for_timeout(700)
    fr.evaluate("document.getElementById('hyJef').click()"); pg.wait_for_timeout(1200); fr.evaluate("document.querySelector('#tzCof [data-dif=\"facil\"]').click()"); pg.wait_for_timeout(8000); pg.screenshot(path=O+'jefe.png')
    fr.evaluate("document.getElementById('tzSkip').click()"); pg.wait_for_timeout(8500); pg.screenshot(path=O+'jefe-fin.png'); fr.evaluate("(()=>{document.querySelectorAll('#tzCof.on button,.f2 button').forEach(b=>0);const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(x=>/^(Volver|Seguir|Cerrar|¡Genial!)/.test(x.textContent.trim())); b&&b.click()})()"); pg.wait_for_timeout(1500)
    fr.evaluate("Torneo.abrir()"); pg.wait_for_timeout(2200); fr.evaluate("document.getElementById('tzCopa').click()"); pg.wait_for_timeout(3000); pg.screenshot(path=O+'copa.png')
    # cada tipo con su cuadro: que todas las poses existan
    print('poses que faltan:',fr.evaluate("""(()=>{const F=[];const N='quieta paso0 prepara golpe esquiva duele cae carga lanza invoca cura cubre vuela pica festeja'.split(' ');for(const k in CAMP.C)for(const n of N)if(!CAMP.C[k].p[n])F.push(k+':'+n);const K=[];for(const s of ['y','v','w','x'])for(let i=0;i<32;i++)K.push(s+':'+i);return JSON.stringify([F,[...new Set(K.map(k=>CAMP.clave(k)))]])})()"""))
    b.close()
print('ERRORES',len(errs),errs[:6])
