"""g107 · talentos y mochila: Luchador, perfil, selector y textos de 300 peleas. Uso: tal_ui.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g107/'+tag+'-'
import os; os.makedirs('/home/claude/cap/g107',exist_ok=True)
V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1440,860,1,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    c.add_init_script("""try{if(!localStorage.getItem('puesto')){localStorage.setItem('puesto','1');localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:24,xp:9,fu:12,ag:10,ra:11,vi:16,ty:'maga',tyT:1,w:168,l:60,copas:6,pet:['abeja','raton'],tal:['contra','furia'],hs:['espada','raices','meteoros','tormenta','rodamiento','rayo','hielo','abrazo','bombas','muro','fuego','ola'],lg:{m:new Date().getFullYear()+String(new Date().getMonth()+1).padStart(2,'0'),h:810,best:2,racha:0,gan:130,cam:1},hist:[],cos:{m:'estelar',t:'faro',a:'',p:'aurora',e:'estrella',i:'fenix',ya:['m:estelar','t:faro','p:aurora','e:estrella','i:fenix']}}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:1,pb:222,pbb:{n:50,visto:1}}))}}catch(e){}""")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and '403' not in m.text and errs.append('C '+m.text[:200]))
    sh=lambda n:g.screenshot(path=O+n+'.png')
    g.goto(f'http://127.0.0.1:{P}/index.html?arenas&liviano=0'); g.wait_for_timeout(9000); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]
    sh('0aviso'); print('aviso:',fr.evaluate("(document.querySelector('.sheet.on h2')||{}).textContent||''"), '| cajas', g.evaluate("JSON.parse(localStorage.getItem('a1:nw:torneo')).cj"))
    fr.evaluate("document.querySelectorAll('.sheet.on [data-x=ok]').forEach(b=>b.click())"); g.wait_for_timeout(600)
    fr.evaluate("document.querySelector('#anav [data-tab=sLuch]').click()"); g.wait_for_timeout(1500); sh('1luch')
    fr.evaluate("document.querySelector('[data-tc=\"7\"]').click()"); g.wait_for_timeout(300); fr.evaluate("document.getElementById('tzTal').scrollIntoView({block:'start'})"); g.wait_for_timeout(300); sh('2tal')
    fr.evaluate("document.getElementById('tzMoch').scrollIntoView({block:'start'})"); g.wait_for_timeout(300); fr.evaluate("document.querySelectorAll('#tzMoch .fx-s')[3].click()"); g.wait_for_timeout(300); sh('3moch')
    fr.evaluate("document.querySelector('#tzMoch [data-p=m]').click()"); g.wait_for_timeout(300); fr.evaluate("document.querySelector('#tzMoch details').open=true"); g.wait_for_timeout(300); sh('4pets')
    fr.evaluate("document.querySelector('#tzVerPf').click()"); g.wait_for_timeout(1500); sh('5perfil'); fr.evaluate("document.querySelector('.pf-tabs [data-tab=hec]').click()"); g.wait_for_timeout(600); sh('6perfil-h'); fr.evaluate("document.querySelector('.pf .cer').click()")
    fr.evaluate("document.querySelector('#tzTyBox').click()"); g.wait_for_timeout(1200); sh('7tipo'); fr.evaluate("document.querySelector('#tzTipo [data-ty=sanadora]').click()"); g.wait_for_timeout(800); sh('8tipo2'); fr.evaluate("document.querySelector('#tzTipo .cl').click()")
    fr.evaluate("document.querySelector('#anav [data-tab=menu]').click()"); g.wait_for_timeout(600); fr.evaluate("document.getElementById('tzPelear').click()"); g.wait_for_timeout(1500); fr.evaluate("document.querySelector('#tzRivL .tzr button').click()"); g.wait_for_timeout(6000); sh('9pelea')
    r=fr.evaluate("""(()=>{const T=Torneo,bad=[],vis={};let n=0;const C=['agil','fuerte','maga','domadora','guardiana','sanadora'];
      for(let i=0;i<300;i++){const lv=[12,25,35,50][i%4],A={ln:'Uno',f:{lv,fu:12,ag:11,ra:10,vi:14,ty:C[i%6],pet:['abeja','raton','grillo']},hs:['rayo','fuego','hielo','ola','muro']},B={ln:'Dos',f:{lv,fu:12,ag:11,ra:10,vi:14,ty:C[(i+2)%6],pet:['oruga','escorpion']},hs:['rayo','ortigas','meteoros']};
        const R=T.simular(A,B,i*31+7);T._R().res=R;for(const e of R.ev){if(e.k==='talento')vis[e.t]=(vis[e.t]||0)+1;const x=T._texto(e);n++;if(x&&/undefined|NaN|null/.test(x))bad.push(e.k+':'+(e.t||'')+' '+x.slice(0,120))}}
      return {n,bad:[...new Set(bad)].slice(0,8),vis}})()""")
    print('textos',r['n'],'malos',r['bad']); print('talentos vistos',json.dumps(r['vis']))
    print('desborde:',fr.evaluate("[...document.querySelectorAll('.scr')].map(s=>s.scrollWidth-s.clientWidth).filter(x=>x>0)"))
    print('ERR',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]; b.close()
