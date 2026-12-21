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
    E("document.querySelector('#anav [data-tab=menu]').click()"); W(1200); E("document.getElementById('anCopa').click()"); W(3500); g.screenshot(path=O+'copa.png')
    print('pantalla:',E("document.querySelector('.scr.on')?.id"), 'ver:',E("document.querySelectorAll('[data-ver]').length"))
    g.evaluate("(()=>{const s=JSON.parse(localStorage.getItem('a1:nw:torneo'));s.copa.out=1;s.copa.r=1;localStorage.setItem('a1:nw:torneo',JSON.stringify(s))})()")
    g.reload(); W(9000); g.evaluate(MOCK); f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(600); E("document.querySelector('#anav [data-tab=menu]').click()"); W(1200); E("document.getElementById('anCopa').click()"); W(3500)
    print('pantalla2:',E("document.querySelector('.scr.on')?.id"), 'ver:',E("document.querySelectorAll('[data-ver]').length"))
    g.screenshot(path=O+'cuadro.png')
    E("document.querySelector('[data-ver]')?.scrollIntoView({block:'center'})"); W(400); bx=f.frame_element().bounding_box(); r=E("(()=>{const b=document.querySelector('[data-ver]').getBoundingClientRect();return [b.x,b.y]})()")
    try: g.mouse.move(bx['x']+r[0]+15,bx['y']+r[1]+15); W(700)
    except Exception as x: print(x)
    g.screenshot(path=O+'boton.png',clip={'x':bx['x']+r[0]-110,'y':bx['y']+r[1]-110,'width':250,'height':170})
    g.screenshot(path=O+'cuadro2.png')
    n=E("document.querySelectorAll('[data-ver]').length")
    if n:
        E("document.querySelectorAll('[data-ver]')[document.querySelectorAll('[data-ver]').length-1].click()"); W(6000); g.screenshot(path=O+'mira.png')
        print('log:',E("(document.getElementById('tzLog')||{}).innerText?.slice(0,200)"))
        E("document.getElementById('tzSkip')?.click()"); W(5000); g.screenshot(path=O+'mira-fin.png'); print('fin:',E("[document.getElementById('tzFt')?.textContent,document.getElementById('tzFh')?.textContent]"))
    print('ERR',errs); b.close()
