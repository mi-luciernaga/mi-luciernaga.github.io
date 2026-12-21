"""g113 · cofres, desafíos, misiones y tienda. Uso: ar113.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g132/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
ST="""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:11,xp:9,fu:11,ag:12,ra:6,vi:14,ty:'guardiana',tyT:1,talUni:1,w:73,l:40,copas:0,pet:['mariquita','abeja'],hs:['muro','espejo','meteoros','rayo','hielo','abrazo','bombas','fuego','ola','prisma'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:290,best:0,racha:1,gan:130,cam:1},hist:[],cj:{madera:2,plata:1,oro:3},ll:{n:7,d:'',hoy:0},rc:4,rmax:6,jefN:2,cos:{m:'estelar',t:'faro',a:'campeona',p:'aurora',e:'estrella',i:'fenix',ya:['m:estelar','t:faro','p:aurora','e:estrella','i:fenix','a:campeona']}}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,pb:900,pbb:{n:50,visto:1}}))}}catch(e){}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}"); c.add_init_script(ST)
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200])); W=g.wait_for_timeout
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas'); W(9000)
    f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(500)
    E("window.__snd={};const p0=SND.play;SND.play=(n,o)=>{__snd[n]=(__snd[n]||0)+1;return p0(n,o)}")
    E("document.querySelector('#anav [data-tab=sPrem]').click()"); W(1800)
    E("document.querySelector('[data-des]')?.click()"); W(1800)
    print('tiers:',E("[...document.querySelectorAll('.cf3-t')].map(x=>x.dataset.cv+':'+(x.querySelector('[data-ab]:not([disabled])')?1:0))"))
    for cv in ['legendario','mitico','epico','raro','comun']:
        ok=E(f"(()=>{{const t=document.querySelector('.cf3-t[data-cv={cv}]');if(!t)return 0;t.click();return 1}})()"); W(700)
        if E("!!document.querySelector('[data-ab]:not([disabled])')"): break
    E("document.querySelector('[data-ab]:not([disabled])').click()")
    for i,ms in enumerate([350,500,500,450,350,500,900,1500]):
        W(ms); g.screenshot(path=O+f'cof{i}.png')
    print('sonidos:',E("JSON.stringify(window.__snd)"))
    print('ERR',errs); b.close()
