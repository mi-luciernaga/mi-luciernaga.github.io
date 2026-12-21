"""g114 · link de desafío, repeticiones, historial y rankings. Uso: ar114.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; RETO=sys.argv[3] if len(sys.argv)>3 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g114/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]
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
    E("document.querySelector('#anav [data-tab=sLuch]').click()"); W(1500); print("ERR0",errs); E("document.querySelector('.so-lk')?.scrollIntoView({block:'center'})"); W(500); g.screenshot(path=O+'01luchador-social.png')
    E("document.getElementById('soCop').click()"); W(800); print('link:',E("document.getElementById('soIn').value"))
    # una pelea para tener repetición
    E("document.querySelector('#anav [data-tab=menu]').click()"); W(1200); E("document.getElementById('tzPelear').click()"); W(2500)
    E("document.querySelector('#tzRivL .rl-go').click()"); W(4000); E("document.getElementById('tzSkip').click()"); W(5000); g.screenshot(path=O+'02final.png')
    E("document.querySelectorAll('#tzFb button')[1]?.click()"); W(1200)
    E("document.querySelector('#anav [data-tab=sLuch]').click()"); W(1500); E("document.querySelector('.so-rp').scrollIntoView({block:'center'})"); W(500); g.screenshot(path=O+'03repeticiones.png')
    print('reps:',E("document.getElementById('soRL').innerText.replace(/\\s+/g,' ')"))
    E("document.querySelector('[data-rp]').click()"); W(5000); g.screenshot(path=O+'04repeticion.png'); E("document.getElementById('tzSkip')?.click()"); W(3500); g.screenshot(path=O+'05fin-rep.png')
    print('fin rep:',E("document.getElementById('tzFin').innerText.replace(/\\s+/g,' ').slice(0,160)"))
    E("document.querySelectorAll('#tzFb button')[1]?.click()"); W(1200)
    E("document.querySelector('#anav [data-tab=sLuch]').click()"); W(1200); E("document.querySelector('[data-st=ellos]').click()"); W(1200); E("document.querySelector('.so-rp').scrollIntoView({block:'center'})"); W(400); g.screenshot(path=O+'06desafiaron.png')
    print('ellos:',E("document.getElementById('soRL').innerText.replace(/\\s+/g,' ')"))
    E("document.querySelector('[data-dv]')?.click()"); W(4500); g.screenshot(path=O+'07rep-defensa.png'); E("document.getElementById('tzSkip')?.click()"); W(3500); E("document.querySelectorAll('#tzFb button')[1]?.click()"); W(1000)
    for k in ['global','copas','vic','rachas','clase']:
        E(f"document.querySelector('#anav [data-tab=sTzPos]').click()"); W(900); E(f"document.querySelector('#tzPosT [data-t={k}]').click()"); W(2200); E("document.querySelector('.rk-box')?.scrollIntoView({block:'start'})"); W(500); g.screenshot(path=O+f'1{k}.png')
        print(k,E("[...document.querySelectorAll('.rkp-n b')].map(b=>b.textContent).join(' | ')+' // '+[...document.querySelectorAll('.rk-l .rk-x b')].slice(0,4).map(b=>b.textContent).join(', ')"))
    g.screenshot(path=O+'1clase-full.png',full_page=True)
    print('ERR',errs); b.close()
