"""Capturas de todas las pantallas de Arenas (para el kit de UI). Uso: kitcap.py PUERTO cel|pab|pc ETIQUETA"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; RETO=''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/kit/'+sys.argv[3]+'-'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
ST="""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:11,xp:9,fu:11,ag:12,ra:6,vi:14,ty:'guardiana',tyT:1,talUni:1,w:73,l:40,copas:0,pet:['mariquita','abeja'],hs:['muro','espejo','meteoros','rayo','hielo','abrazo','bombas','fuego','ola','prisma'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:290,best:0,racha:1,gan:130,cam:1},hist:[],cj:{madera:2,plata:1,oro:3},ll:{n:7,d:'',hoy:0},rc:4,rmax:6,jefN:2,cos:{m:'estelar',t:'faro',a:'campeona',p:'aurora',e:'estrella',i:'fenix',ya:['m:estelar','t:faro','p:aurora','e:estrella','i:fenix','a:campeona']}}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,pb:900,pbb:{n:50,visto:1}}))}}catch(e){}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}"); c.add_init_script(ST)
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200])); W=g.wait_for_timeout
    MOCK="""(()=>{const A=NWACC.arena,T=NW_TORNEO,c=T.codigo(),L=[];const nn=['Brisa','Ciruela','Tormenta','Pétalo','Nogal','Quimera','Ónix','Sombra','Coral','Tilo'];
      nn.forEach((n,i)=>{const p=c.split('|');p[0]=p[0].replace(/^\d+/,String(20-i));p[10]=n;p[6]=String(30-i*3);L.push({uid:'u'+i,ln:n,av:'',lv:20-i,th:2400-i*170,w:400-i*31,cp:30-i*3,rm:25-i*2,tz:p.join('|'),name:n})});
      A.ok=()=>true;A.me=()=>({uid:'yo1',name:'Pablo',id:'pablo'});A.top=(f,n)=>Promise.resolve(L.slice().sort((a,b)=>b[f]-a[f]).slice(0,n));A.get=u=>Promise.resolve(L.find(x=>x.uid===u)||null);
      A.ev=()=>Promise.resolve([{id:'e1',from:'u2',ln:'Tormenta',g:'a',gg:false,t:Date.now()-36e5,k:'liga',sd:12345,za:L[2].tz,zb:c},{id:'e2',from:'u5',ln:'Quimera',g:'d',gg:false,t:Date.now()-9e6,k:'entreno'}]);A.send=()=>Promise.resolve();localStorage.removeItem('nw:rk');return L.length})()"""
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas'); W(9000)
    g.evaluate(MOCK)
    f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(900)
    for tab in ['menu','sLuch','sTienda','sPrem','sTzPos']:
        E(f"document.querySelector('#anav [data-tab={tab}]').click()"); W(1800)
        sc=E("(()=>{const s=[...document.querySelectorAll('.scr.on,.pg.on,section.on,#'+document.querySelector('#anav button.on')?.dataset.tab)].find(x=>x&&x.scrollHeight>x.clientHeight);return s?s.id||s.className:''})()")
        for i in range(4):
            g.screenshot(path=O+f'{tab}-{i}.png')
            n=E("(()=>{const el=[...document.querySelectorAll('*')].filter(x=>x.scrollHeight>x.clientHeight+20&&getComputedStyle(x).overflowY.match(/auto|scroll/)&&x.offsetParent);const s=el.sort((a,b)=>b.clientHeight-a.clientHeight)[0]||document.scrollingElement;const b=s.scrollTop;s.scrollTop+=s.clientHeight*.85;return s.scrollTop-b})()"); W(500)
            if n<5: break
    print('ERR',errs); b.close()
