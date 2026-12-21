"""g118 · historial único de peleas con pestañas y repeticiones. Uso: ar118.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; RETO=sys.argv[3] if len(sys.argv)>3 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g118/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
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
    q=('&reto='+RETO) if RETO else ''
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas'+q); W(9000)
    print('mock',g.evaluate(MOCK))
    f=[x for x in g.frames if 'arenas/index.html' in x.url][0]; E=f.evaluate
    E("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); W(900)
    if RETO:
        W(1500); g.screenshot(path=O+'00reto.png'); print('reto:',E("(document.querySelector('.so-rc')||{}).innerText?.replace(/\\s+/g,' ').slice(0,200)")); print('url:',g.url)
        E("document.querySelector('.so-go')?.click()"); W(6000); E("document.getElementById('tzSkip')?.click()"); W(5000); g.screenshot(path=O+'00b-final-reto.png')
        print('final:',E("(document.getElementById('tzFin')||{}).innerText?.replace(/\\s+/g,' ').slice(0,200)")); print('ERR',errs); b.close(); raise SystemExit
    for k in range(2):
        E("document.querySelector('#anav [data-tab=sTzPos]').click()"); W(900); E("document.querySelector('#tzPosT [data-t=global]').click()"); W(2500)
        E("document.querySelector('.rkp1').click()"); W(1800); g.screenshot(path=O+f'2{k}perfil.png'); print('perfil:',E("(document.querySelector('.px-dsf')||{}).innerText"))
        E("document.querySelector('[data-pel]').click()"); W(4500)
        if k==1:
            if tag=='cel': f.locator('#tzBsp .tzspi').nth(1).tap()
            else: f.locator('#tzBsp .tzspi').nth(1).hover()
            W(500); g.screenshot(path=O+'3tip-hechizo.png'); print('tip:',E("(document.getElementById('tzTip')||{}).innerText?.replace(/\\s+/g,' ')"))
            if tag=='cel': f.locator('#tzAn').tap()
            else: f.locator('#tzAn').hover()
            W(500); g.screenshot(path=O+'3tip-atributos.png'); W(4000); g.screenshot(path=O+'3pelea-usados.png'); print('usados:',E("document.querySelectorAll('.tzspi.us').length"))
        E("document.getElementById('tzSkip')?.click()"); W(5500); g.screenshot(path=O+f'2{k}final.png'); E("document.getElementById('tzFin').scrollTop=9999"); W(700); g.screenshot(path=O+f'2{k}final-abajo.png'); E("document.getElementById('tzFin').scrollTop=0"); W(300)
        print('res:',E("(()=>{const r=document.getElementById('tzRes');return [r.className,r.innerHTML.length,getComputedStyle(r).display]})()")); print('h2h final:',E("(document.querySelector('.f3-sc')||{}).innerText?.replace(/\\s+/g,' ')"))
        E("document.querySelectorAll('#tzFb button')[1]?.click()"); W(1200)
    E("document.querySelector('#anav [data-tab=menu]').click()"); W(2500); E("document.querySelector('.an-ult')?.scrollIntoView({block:'center'})"); W(800); g.screenshot(path=O+'4historial.png')
    print('hist:',E("document.getElementById('hiL').innerText.replace(/\\s+/g,' ').slice(0,300)"))
    E("document.querySelector('[data-hi=reto]').click()"); W(1500); g.screenshot(path=O+'4hist-desafios.png'); print('retos:',E("document.getElementById('hiL').innerText.replace(/\\s+/g,' ').slice(0,300)"))
    E("document.querySelector('[data-hk]')?.click()"); W(4000); g.screenshot(path=O+'4hist-rep.png')
    print('ERR',errs); b.close()
