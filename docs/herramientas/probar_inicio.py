"""g105 · recorre las cinco pestañas. Uso: ini.py PUERTO cel|pc|pc2 [nuevo]"""
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); tag=sys.argv[2]; nuevo=len(sys.argv)>3
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g106/'+tag+'-'+('n-' if nuevo else '')
V={'cel':(390,844,2),'pc':(1440,860,1),'pc2':(1920,898,1),'pab':(1265,599,1.5)}[tag]; mob=tag=='cel'; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=mob,has_touch=mob,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    if not nuevo: c.add_init_script("""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:11,xp:9,fu:9,ag:8,ra:9,vi:14,ty:'guardiana',tyT:1,w:68,l:20,copas:3,pet:['abeja','raton'],hs:['espada','raices','meteoros','tormenta','rodamiento','rayo','hielo','abrazo','bombas','muro'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:810,best:2,racha:0,gan:130,cam:1},hist:[{ln:'Lumi',g:1},{ln:'Nube',g:1},{ln:'Pabilo',g:0},{ln:'Kiwi',g:1}],cos:{m:'oro',t:'faro',a:'',p:'pantano',e:'hoja',i:'fenix',ya:['m:oro','t:faro','p:pantano','e:hoja','i:fenix']}}));
      localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,tr:40,w:6,l:4,pb:222,h:{rayo:1,oleada:1,abrazo:1,cometa:1,fuego:1,hielo:1,dragon:1,espada:1},b:[{s:['rayo'],u:'dragon'}],def:0,poc:7,cof:7,pbb:{n:50,visto:1},cs:{1:3,2:3,3:2,4:1,5:2,6:1}}))}}catch(e){}""")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200]+' @ '+(e.stack or '')[:400])); g.on('response',lambda r:r.status>=400 and errs.append(f'HTTP {r.status} {r.url}')); g.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and '403' not in m.text and errs.append('C '+m.text[:200]))
    sh=lambda n:g.screenshot(path=O+n+'.png')
    g.goto(f'http://127.0.0.1:{port}/index.html?arenas&liviano=0'); g.wait_for_timeout(9000); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]; sh('0')
    fr.evaluate("document.querySelectorAll('#sh.on [data-x=ok]').forEach(b=>b.click())"); g.wait_for_timeout(500)
    if nuevo: sh('0tipo'); fr.evaluate("document.querySelector('#tzTipo .acc .ok').click()"); g.wait_for_timeout(1500)
    sh('1pelear'); fr.evaluate("document.getElementById('menu').scrollTo(0,9999)"); g.wait_for_timeout(400); sh('1pelear-b')
    [print(' ',e) for e in dict.fromkeys(errs)]
    for k,n in(('sTienda','2tienda'),('sLuch','3luch'),('sPrem','4prem'),('sTzPos','5rank')):
        fr.evaluate(f"document.querySelector('#anav [data-tab={k}]').click()"); g.wait_for_timeout(1600); sh(n); fr.evaluate(f"document.getElementById('{k}').scrollTo(0,700)"); g.wait_for_timeout(400); sh(n+'-b')
    fr.evaluate("document.querySelector('#tzPosT [data-t=copas]').click()"); g.wait_for_timeout(1200); sh('5rank-c')
    fr.evaluate("document.querySelector('#anav [data-tab=sTienda]').click()"); g.wait_for_timeout(900); fr.evaluate("document.querySelector('#sTienda [data-vg=p]').click()"); g.wait_for_timeout(900); sh('2tienda-p')
    fr.evaluate("document.querySelector('#abPerf').click()"); g.wait_for_timeout(1500); sh('6perfil'); fr.evaluate("document.querySelector('.pf-tabs [data-tab=ves]').click()"); g.wait_for_timeout(700); sh('6perfil-v'); fr.evaluate("document.querySelector('.pf .cer').click()")
    fr.evaluate("document.querySelector('#anav [data-tab=menu]').click()"); g.wait_for_timeout(700); fr.evaluate("document.getElementById('tzPelear').click()"); g.wait_for_timeout(1800); sh('7riv')
    g.evaluate("history.back()"); g.wait_for_timeout(700); print('atrás vuelve a:',fr.evaluate("document.querySelector('.scr.on').id")); fr.evaluate("document.getElementById('anDef').click()"); g.wait_for_timeout(1200); sh('8mapa')
    print('desborde:',fr.evaluate("[...document.querySelectorAll('.scr')].map(s=>s.scrollWidth-s.clientWidth).filter(x=>x>0)"))
    print('ERR',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]; b.close()
