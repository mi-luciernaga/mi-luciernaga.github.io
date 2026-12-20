"""g105 · regresión: pelea, jefe, Copa, premios, recarga, vuelta a estudiar y persona nueva. Uso: reg.py PUERTO cel|pc"""
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; mob=tag=='cel'; VP={'pab':{'width':1265,'height':599}}.get(tag,{'width':1440,'height':860})
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g106/r-'+tag+'-'
errs=[]; mb=[0]; ok=lambda n,c:print(('✓ ' if c else '✗ ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':390,'height':844} if mob else VP,is_mobile=mob,has_touch=mob,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200]+' @ '+(e.stack or '')[:300])); g.on('response',lambda r:r.status>=400 and errs.append(f'HTTP {r.status} {r.url}')); g.on('requestfinished',lambda r:mb.__setitem__(0,mb[0]+(r.sizes()['responseBodySize'] if '127.0.0.1' in r.url else 0)))
    g.goto(f'http://127.0.0.1:{P}/index.html'); g.wait_for_timeout(5000); print('MB portal',round(mb[0]/1e6,1)); g.evaluate("document.querySelector('#nw-portal [data-act=arenas]').click()"); g.wait_for_timeout(8000); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]; print('MB con Arenas',round(mb[0]/1e6,1)); g.screenshot(path=O+'1nuevo.png')
    ok('persona nueva: primero elige luchador, sin otros carteles',fr.evaluate("!!document.querySelector('#tzTipo.on')&&!document.querySelector('#sh.on')"))
    fr.evaluate("document.querySelector('#tzTipo [data-ty=maga]').click()"); g.wait_for_timeout(500); fr.evaluate("document.querySelector('#tzTipo .acc .ok').click()"); g.wait_for_timeout(1500); g.screenshot(path=O+'2inicio.png')
    ok('inicio listo',fr.evaluate("document.querySelector('.scr.on').id==='menu'&&!!document.getElementById('tzPelear')"))
    fr.evaluate("document.querySelector('#anav [data-tab=sPrem]').click()"); g.wait_for_timeout(900); fr.evaluate("document.getElementById('hCajaAb').click()"); g.wait_for_timeout(700); fr.evaluate("document.getElementById('cfBox').click()"); g.wait_for_timeout(2200); g.screenshot(path=O+'3caja.png'); h0=fr.evaluate("document.getElementById('cfQ').textContent"); fr.evaluate("document.getElementById('cfOk').click()"); g.wait_for_timeout(900)
    ok('caja del día da un hechizo del luchador: '+h0,g.evaluate("NW_TORNEO._st().hs.length===4")); fr.evaluate("document.getElementById('hyCal').click()"); g.wait_for_timeout(700); fr.evaluate("document.querySelector('#tzCof button').click()"); g.wait_for_timeout(900)
    for i in range(3):
        fr.evaluate("document.querySelector('#anav [data-tab=menu]').click()"); g.wait_for_timeout(600); fr.evaluate("document.getElementById('tzPelear').click()"); g.wait_for_timeout(1500); fr.evaluate("document.querySelector('#tzRivL .tzr>button').click()"); g.wait_for_timeout(5000)
        if i==0: g.screenshot(path=O+'4pelea.png')
        fr.evaluate("document.getElementById('tzSkip').click()"); g.wait_for_timeout(6500)
        if i==0: g.screenshot(path=O+'5fin.png')
        fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(x=>/^Volver$/.test(x.textContent.trim())); b&&b.click()})()"); g.wait_for_timeout(1500)
        if fr.evaluate("document.getElementById('tzNiv').classList.contains('on')"): g.screenshot(path=O+'6nivel.png'); fr.evaluate("document.querySelector('#tzNiv button').click()"); g.wait_for_timeout(1200)
    ok('después de pelear vuelve al inicio: '+fr.evaluate("document.querySelector('.scr.on').id"),fr.evaluate("document.querySelector('.scr.on').id==='menu'"))
    print('  ',g.evaluate("JSON.stringify((s=>({lv:s.lv,xp:s.xp,w:s.w,l:s.l,far:s.en&&s.en.n,ll:s.ll}))(NW_TORNEO._st()))"))
    fr.evaluate("document.getElementById('anCopa').click()"); g.wait_for_timeout(5000); g.screenshot(path=O+'7copa.png'); fr.evaluate("document.getElementById('tzCdrGo').click()"); g.wait_for_timeout(6000); ok('la Copa empieza a pelear',fr.evaluate("document.querySelector('.scr.on').id==='sTzPel'")); fr.evaluate("document.getElementById('tzSkip').click()"); g.wait_for_timeout(6500); fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(x=>/^Volver$/.test(x.textContent.trim())); b&&b.click()})()"); g.wait_for_timeout(1500)
    fr.evaluate("document.querySelectorAll('#tzNiv.on button')[0]&&document.querySelectorAll('#tzNiv.on button')[0].click()"); g.wait_for_timeout(700)
    fr.evaluate("document.getElementById('hyJef').click()"); g.wait_for_timeout(1200); g.screenshot(path=O+'8jefe.png'); fr.evaluate("document.querySelector('#tzCof button').click()"); g.wait_for_timeout(5500); ok('el jefe pelea',fr.evaluate("document.querySelector('.scr.on').id==='sTzPel'")); fr.evaluate("document.getElementById('tzSkip').click()"); g.wait_for_timeout(6500); g.reload(); g.wait_for_timeout(8000)
    ok('al recargar vuelve a Arenas',g.evaluate("!!document.querySelector('#nwa-box.mundo')")); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]; fr.evaluate("document.getElementById('salirApp').click()"); g.wait_for_timeout(1500); ok('Estudiar vuelve a estudio',g.evaluate("document.getElementById('arenas').hidden"))
    ok('regalo de hechizo llega al luchador',g.evaluate("(()=>{const r=NW_HREG.dar('supernova','amiga1');return r&&r.nuevo&&NW_TORNEO.tieneHech('supernova')})()"))
    g.evaluate("NW_ARENAS.luchador()"); g.wait_for_timeout(2500); ok('«Ver mi luchador» abre su pestaña',fr.evaluate("document.querySelector('.scr.on').id==='sLuch'"))
    print('ERR',len(errs)); [print('  ',e) for e in dict.fromkeys(errs)]; b.close()
