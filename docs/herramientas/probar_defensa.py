"""g105 · juega la Defensa sola (esquiva y elige mejoras). Uso: defensa.py PUERTO cel|pc NIVEL [tipo] [fuerza]"""
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
port=int(sys.argv[1]); tag=sys.argv[2]; nv=sys.argv[3]; ty=sys.argv[4] if len(sys.argv)>4 else 'guardiana'; f=int(sys.argv[5]) if len(sys.argv)>5 else 6
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O=f'/home/claude/cap/g105/def-{tag}-{nv}-'
mob=tag=='cel'; errs=[]
BOT="""()=>{window.__b=setInterval(()=>{try{const S=Canto._S();const u=document.querySelector('#ovUp.on [data-u]');if(u){u.click();return}if(!S||S.done)return;const W=innerWidth>600?document.getElementById('cv').clientWidth:innerWidth,H=document.getElementById('cv').clientHeight;let fx=(W/2-S.x)*.4,fy=(H*.66-S.y)*.4;const T=S.wasps.concat(S.spit,S.boss?[S.boss]:[]);for(const w of T){const dx=S.x-w.x,dy=S.y-w.y,d=Math.hypot(dx,dy)||1;if(d<130){const k=(130-d)*2.2;fx+=dx/d*k;fy+=dy/d*k}}S.tx=Math.max(30,Math.min(W-30,S.x+fx));S.ty=Math.max(130,Math.min(H-160,S.y+fy))}catch(e){}},60)}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':390,'height':844} if mob else {'width':1440,'height':860},is_mobile=mob,has_touch=mob,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("""try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}));localStorage.setItem('a1:nw:torneo',JSON.stringify({v:2,lv:%d,xp:1,fu:%d,ag:%d,ra:%d,vi:%d,ty:'%s',tyT:1,w:8,l:2,copas:0,pet:['abeja','raton'],hs:%s}));localStorage.setItem('a1:nw:arena',JSON.stringify({v:2,pbb:{n:50,visto:1},uni:{visto:1},cs:Object.fromEntries(Array.from({length:%s-1},(_,i)=>[i+1,2]))}))}catch(e){}"""%(max(1,int(nv)),f,f,f,f,ty,"['rayo','viento','fuego']" if int(nv)<4 else "['espada','raices','meteoros','tormenta','hielo','rayo','abrazo']",nv))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:200]+' @ '+(e.stack or '')[:300]))
    g.goto(f'http://127.0.0.1:{port}/index.html?arenas&liviano=1'); g.wait_for_timeout(7000); fr=[x for x in g.frames if 'arenas/index.html' in x.url][0]
    fr.evaluate("document.getElementById('anDef').click()"); g.wait_for_timeout(900); fr.evaluate(f"document.querySelector('[data-n=\"{nv}\"]').click()"); g.wait_for_timeout(2500); fr.evaluate(BOT)
    ups=0
    for i in range(130):
        g.wait_for_timeout(1000)
        if i in(6,20,45): g.screenshot(path=O+f'{i}.png')
        st=fr.evaluate("(()=>{const S=Canto._S();return [S.t|0,S.hp,S.max,S.kills,S.lv,S.boss?S.boss.hp|0:-1,document.getElementById('ovEnd').classList.contains('on')]})()")
        if st[5]>0 and ups==0: ups=1; g.wait_for_timeout(2500); g.screenshot(path=O+'jefe.png')
        if st[6]: break
    g.wait_for_timeout(1200); g.screenshot(path=O+'fin.png'); print(nv,ty,f,st,fr.evaluate("document.getElementById('endTag').textContent+' | '+document.getElementById('eRec').textContent")); print('ERR',list(dict.fromkeys(errs))); b.close()
