"""g113 · cofres, desafíos, misiones y tienda. Uso: ar113.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g113/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
ST="""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:11,xp:9,fu:11,ag:12,ra:6,vi:14,ty:'guardiana',tyT:1,talUni:1,w:73,l:40,copas:0,pet:['mariquita','abeja'],hs:['muro','espejo','meteoros','rayo','hielo','abrazo','bombas','fuego','ola','prisma'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:290,best:0,racha:1,gan:130,cam:1},hist:[],cj:{madera:2,plata:1,oro:3},ll:{n:7,d:'',hoy:0},rc:4,rmax:6,jefN:2,cos:{m:'estelar',t:'faro',a:'campeona',p:'aurora',e:'estrella',i:'fenix',ya:['m:estelar','t:faro','p:aurora','e:estrella','i:fenix','a:campeona']}}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,pb:900,pbb:{n:50,visto:1}}))}}catch(e){}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}"); c.add_init_script(ST)
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200])); W=g.wait_for_timeout
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas'); W(9000)
    f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(500)
    E("document.querySelector('#anav [data-tab=sPrem]').click()"); W(1800); g.screenshot(path=O+'01premios.png'); g.screenshot(path=O+'01premios-full.png',full_page=True)
    print('cajas migradas:',E("JSON.parse(localStorage.getItem('a1:nw:torneo')).cj"))
    print('desafios listos:',E("document.querySelectorAll('[data-des]').length"))
    E("(()=>{const d=document.querySelector('.tzdes');d&&d.scrollIntoView({block:'center'})})()"); W(500); g.screenshot(path=O+'02desafios.png')
    E("document.querySelector('[data-des]').click()"); W(1800); g.screenshot(path=O+'03tus-cofres.png')
    E("document.querySelector('.cf3-t[data-cv=epico]').click()"); W(900); g.screenshot(path=O+'04epico.png')
    E("document.querySelector('[data-fu]:not([disabled])')?.click()"); W(1200); g.screenshot(path=O+'05unido.png')
    print('tras unir:',E("JSON.parse(localStorage.getItem('a1:nw:torneo')).cj"))
    E("document.querySelector('[data-ab]:not([disabled])').click()"); W(700); g.screenshot(path=O+'06abriendo.png')
    W(1200); g.screenshot(path=O+'07carga.png'); W(1400); g.screenshot(path=O+'08boom.png'); W(2500); g.screenshot(path=O+'09cartas.png')
    print('cartas:',E("[...document.querySelectorAll('.cf3-k')].map(k=>k.innerText.replace(/\\s+/g,' '))"))
    E("document.querySelector('.cf3-ok')?.click()"); W(800)
    E("document.querySelector('#hyCof')?.click()"); W(1200); g.screenshot(path=O+'10llaves.png')
    E("document.querySelector('[data-ll]:not([disabled])')?.click()"); W(5200); g.screenshot(path=O+'11cofre-llaves.png')
    E("document.querySelector('.cf3-ok')?.click()"); W(800)
    # celestial: forzar con premio fake para ver el efecto máximo
    E("TZCOF.mostrar({tier:'celestial',pb:260,hech:'meteoros',stat:'fu',cos:{g:'a',k:'dorada',n:'Aura dorada'}},'DESAFÍO')"); W(1500); g.screenshot(path=O+'12celestial-carga.png'); W(2200); g.screenshot(path=O+'13celestial-boom.png'); W(2500); g.screenshot(path=O+'14celestial-cartas.png')
    E("document.querySelector('.cf3-ok')?.click()"); W(600)
    E("(()=>{const d=document.querySelector('.tzcomo');if(d){d.open=true;d.scrollIntoView({block:'center'})}})()"); W(500); g.screenshot(path=O+'15como.png')
    E("(()=>{const d=document.querySelector('.tzmis');d&&d.scrollIntoView({block:'center'})})()"); W(400); g.screenshot(path=O+'16misiones.png')
    E("document.querySelector('#anav [data-tab=sTienda]').click()"); W(1800); E("document.getElementById('tiCof').scrollIntoView({block:'center'})"); W(600); g.screenshot(path=O+'17tienda.png')
    E("(()=>{const b=document.querySelector('#tiCof .ti-b[data-k]');b.click();b.click()})()"); W(5000); g.screenshot(path=O+'18compra.png')
    print('tienda tras compra:',E("document.getElementById('tiCof').innerText.replace(/\\s+/g,' ')"))
    print('ERR',errs); b.close()
