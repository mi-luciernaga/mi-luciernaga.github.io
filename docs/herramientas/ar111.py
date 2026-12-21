"""g111 · Arenas: tienda, luchador (vestidor, aura), mochila con la rama, perfil. Uso: ar111.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g111/'; O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    c.add_init_script("""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:24,xp:9,fu:12,ag:10,ra:11,vi:16,ty:'maga',tyT:1,talUni:1,w:168,l:60,copas:6,pet:['abeja','raton'],hs:['espada','raices','meteoros','tormenta','rodamiento','rayo','hielo','abrazo','bombas','muro','fuego','ola','prisma','viento','petalos','polen'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:810,best:2,racha:0,gan:130,cam:1},hist:[],cos:{m:'estelar',t:'faro',a:'',p:'aurora',e:'estrella',i:'fenix',ya:['m:estelar','t:faro','p:aurora','e:estrella','i:fenix']}}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,pb:40,pbb:{n:50,visto:1}}))}}catch(e){}""")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200])); W=g.wait_for_timeout
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas'); W(9000)
    f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent));b&&b.click()})()"); W(800)
    # elegir clase si no hay
    E("(()=>{try{parent.NW_ARENA&&parent.NW_ARENA.bonoVisto&&parent.NW_ARENA.bonoVisto()}catch(e){}})()")
    print('ty:',E("(window.T||{}).ty"), '| NW_RAMAS:',E("typeof NW_RAMAS"))
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(500)
    E("document.querySelector('#anav [data-tab=sLuch]').click()"); W(1500); g.screenshot(path=O+'01luchador.png')
    E("document.getElementById('tzMoch').scrollIntoView({block:'start'})"); W(500); g.screenshot(path=O+'02mochila.png')
    # tocar un hechizo abajo
    n=E("document.querySelectorAll('#tzMoch [data-q=h] > .fx-g .fx-s').length")
    if n:
        E("(()=>{const L=document.querySelectorAll('#tzMoch [data-q=h] > .fx-g .fx-s');const b=L[L.length-1];b.scrollIntoView({block:'end'});})()"); W(300); f.locator('#tzMoch [data-q=h] > .fx-g .fx-s').last.click(); W(400); g.screenshot(path=O+'03mochila-toque.png')
        print('ficha visible tras tocar:',E("(()=>{const d=document.querySelector('.fx-d').getBoundingClientRect();return d.top>=0&&d.bottom<=innerHeight})()"), E("document.querySelector('.fx-d b')?.textContent"))
    E("document.getElementById('tzVest')&&document.getElementById('tzVest').click()"); W(1500); g.screenshot(path=O+'04vestidor.png')
    E("(()=>{const b=document.querySelector('[data-vg=a]');b&&b.click()})()"); W(800); g.screenshot(path=O+'05auras.png'); E("(()=>{const b=document.querySelector('[data-cos^=\"usa:a:\"]');b&&b.click()})()"); W(1200); g.screenshot(path=O+'05b-aura-puesta.png')
    E("(()=>{const b=document.querySelector('[data-vg=p]');b&&b.click()})()"); W(800); g.screenshot(path=O+'06portadas.png')
    print('precio en lo que falta:',E("[...document.querySelectorAll('.vs-b.l')].slice(0,2).map(x=>x.textContent)"))
    E("(()=>{const o=[...document.querySelectorAll('.on')].find(x=>x.querySelector('.cer'));if(o){const c=o.querySelector('.cer');c.click()}})()"); W(600)
    E("document.querySelector('#anav [data-tab=sTienda]').click()"); W(1500); g.screenshot(path=O+'07tienda.png'); g.screenshot(path=O+'07tienda-full.png',full_page=True)
    E("document.querySelector('#anav [data-tab=sLuch]').click()"); W(1500); E("scrollTo(0,0);document.querySelector('#sLuch,.scr.on')&&(document.querySelector('.scr.on').scrollTop=0)"); W(300); g.screenshot(path=O+'08luchador-aura.png')
    print('aura en luchador:',E("(()=>{const p=document.getElementById('tzPor');return p&&p.classList.contains('au-on')?getComputedStyle(p).getPropertyValue('--au'):'no'})()"))
    print('ERR',errs); b.close()
