"""g139 · Botón del Duelo en el menú Pelear de Arenas y que lleve al Duelo. Uso: ar139.py PUERTO cel|pab"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g139/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
ST="""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:11,xp:9,fu:11,ag:12,ra:6,vi:14,ty:'guardiana',tyT:1,talUni:1,w:73,l:40,copas:0,pet:['mariquita','abeja'],hs:['muro','espejo','meteoros','rayo','hielo','abrazo','bombas','fuego','ola','prisma'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:290,best:0,racha:1,gan:130,cam:1},hist:[],cj:{madera:2,plata:1,oro:3},ll:{n:7,d:'',hoy:0},rc:4,rmax:6,jefN:2,cos:{m:'estelar',t:'faro',a:'campeona',p:'aurora',e:'estrella',i:'fenix',ya:['m:estelar','t:faro','p:aurora','e:estrella','i:fenix','a:campeona']}}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,pb:900,pbb:{n:50,visto:1}}))}}catch(e){}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script(ST); c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200])); W=g.wait_for_timeout
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas'); W(9000)
    f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(700)
    E("document.querySelector('#anav [data-tab=menu]').click()"); W(900)
    E("document.getElementById('anDue').scrollIntoView({block:'center'})"); W(500); g.screenshot(path=O+'1menu.png')
    E("document.getElementById('anDue').click()"); W(3000); print('url',g.url)
    print('ERR',errs[:6]); c.close(); b.close()
