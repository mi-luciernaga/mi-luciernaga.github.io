"""Portal → Estudio / Arenas → volver, perfil, rivales, selector y pelea. Uso: mundos.py SITIO SALIDA PUERTO cel|pc [liviano 0|1]"""
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
root,out,port,tag=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; liv=sys.argv[5] if len(sys.argv)>5 else '0'; os.makedirs(out,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=root)); threading.Thread(target=srv.serve_forever,daemon=True).start()
errs=[];mob=tag.startswith('cel')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); ctx=b.new_context(viewport={'width':390,'height':844} if mob else {'width':1440,'height':860},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob,service_workers='block')
    ctx.route('**/*googleapis*/**',lambda r:r.abort()); ctx.route('**/*gstatic*/**',lambda r:r.abort())
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append('JS '+str(e)[:250]+' @ '+(e.stack or '')[:300])); pg.on('response',lambda r:r.status>=400 and errs.append(f'HTTP {r.status} {r.url}'))
    shot=lambda n:pg.screenshot(path=f'{out}/{tag}-{n}.png'); U=f'http://127.0.0.1:{port}/index.html?liviano={liv}'
    ok=lambda n,c:print(('✓ ' if c else '✗ ')+n)
    pg.goto(U); pg.wait_for_timeout(6000); shot('1portal'); pg.evaluate("document.querySelector('#nw-portal').scrollTo(0,9999)"); pg.wait_for_timeout(900); shot('1portal-b'); pg.evaluate("document.querySelector('#nw-portal').scrollTo(0,0)")
    ok('portal sin desborde',pg.evaluate("document.querySelector('#nw-portal').scrollWidth<=innerWidth"))
    pg.evaluate("document.querySelector('#nw-portal [data-act=probar]').click()"); pg.wait_for_timeout(700); shot('2elegir'); pg.evaluate("document.querySelector('#nw-portal [data-act=empezar]').click()"); pg.wait_for_timeout(1800); shot('3estudio')
    ok('entra a estudio',pg.evaluate("!document.getElementById('nw-portal')&&!document.getElementById('hub').hidden"))
    pg.evaluate("v34Go('juegos')"); pg.wait_for_timeout(900); pg.click('#nwarena'); pg.wait_for_timeout(8000)
    fr=[f for f in pg.frames if 'arenas/index.html' in f.url][0]
    fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent)&&x.closest('.pb-bono,.hoja,[class*=hoja]')); b&&b.click()})()"); pg.wait_for_timeout(1500); shot('4arenas')
    ok('arenas tapa los menús',pg.evaluate("(()=>{const e=document.elementFromPoint(20,innerHeight-20);return !!e.closest('#nwa-box')})()"))
    fr.evaluate("document.getElementById('salirApp').click()"); pg.wait_for_timeout(1500); ok('Estudiar vuelve a Juegos',pg.evaluate("v34Nav()==='juegos'&&document.getElementById('arenas').hidden&&!document.body.classList.contains('nwa-lock')")); shot('5vuelta')
    pg.click('#nwarena'); pg.wait_for_timeout(2500); pg.evaluate("history.back()"); pg.wait_for_timeout(1500); ok('la flecha de atrás sale de Arenas',pg.evaluate("document.getElementById('arenas').hidden"))
    pg.evaluate("NW_ARENAS.abrir()"); pg.wait_for_timeout(1500)
    fr.evaluate("Torneo.abrir()"); pg.wait_for_timeout(3000); shot('6elige')
    pg.evaluate("(()=>{const T=NW_TORNEO,s=T._st();s.lv=12;s.fu=9;s.ag=8;s.ra=9;s.vi=11;s.ty='guardiana';s.tyT=Date.now();s.w=34;s.l=9;s.copas=3;s.pet=['abeja','raton'];s.hs=['espada','raices','meteoros','tormenta','rodamiento'];T.estado();s.entNuevo=1;s.pend=null;localStorage.setItem('a1:nw:torneo',JSON.stringify(s));})()")
    fr.evaluate("document.querySelector('#tzTipo')&&document.querySelector('#tzTipo').classList.remove('on')"); fr.evaluate("Torneo.abrir()"); pg.wait_for_timeout(2500); shot('7tocon')
    fr.evaluate("document.getElementById('tzVerPf').click()"); pg.wait_for_timeout(1800); shot('8perfil')
    for t,n in(('hec','b'),('tro','c'),('ves','d')): fr.evaluate(f"document.querySelector('.pf-tabs [data-tab={t}]').click()"); pg.wait_for_timeout(900); shot('8perfil-'+n)
    fr.evaluate("document.querySelector('.pf .cer').click()"); pg.wait_for_timeout(800)
    fr.evaluate("[...document.querySelectorAll('#sTorneo button')].filter(b=>b.offsetParent).find(x=>/pelear/i.test(x.textContent)).click()"); pg.wait_for_timeout(2500); shot('9rivales')
    fr.evaluate("document.querySelector('#tzRivL .tzr .por').click()"); pg.wait_for_timeout(1500); shot('9perfil-rival'); fr.evaluate("document.querySelector('.pf .cer').click()"); pg.wait_for_timeout(600)
    fr.evaluate("document.querySelector('#tzRivL .tzr>button').click()"); pg.wait_for_timeout(5500); shot('10pelea'); pg.wait_for_timeout(3500); shot('10pelea-b'); pg.wait_for_timeout(3500); shot('10pelea-c')
    fr.evaluate("document.getElementById('tzSkip').click()"); pg.wait_for_timeout(8500); shot('11fin')
    fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(x=>/^Volver$/.test(x.textContent.trim())); b&&b.click()})()"); pg.wait_for_timeout(1200); ok('después de pelear sigue en Arenas',pg.evaluate("document.getElementById('nwa-box').classList.contains('mundo')"))
    pg.reload(); pg.wait_for_timeout(7000); ok('al recargar vuelve a Arenas',pg.evaluate("!!document.querySelector('#nwa-box.mundo')")); print('liviano:',pg.evaluate("document.documentElement.dataset.liv||'no'"))
    b.close()
print('ERRORES',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]
