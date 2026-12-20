import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for n,(root,port) in [('g102',('/home/claude/g102',8201)),('g103',('/home/claude/repo',8202)),('g102',('/home/claude/g102',8203)),('g103',('/home/claude/repo',8204))]:
        srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=root)); threading.Thread(target=srv.serve_forever,daemon=True).start()
        for mob in (True,False):
            c=b.new_context(viewport={'width':390,'height':844} if mob else {'width':1366,'height':900},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
            c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
            g=c.new_page(); kb=[0]; g.on('response',lambda r:kb.__setitem__(0,kb[0]+int(r.headers.get('content-length',0))))
            g.goto(f'http://127.0.0.1:{port}/index.html?arenas'); g.wait_for_timeout(7000); fr=[f for f in g.frames if 'arenas/index.html' in f.url][0]
            fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent)&&x.closest('.pb-bono,.hoja,[class*=hoja]')); b&&b.click()})()"); g.wait_for_timeout(700)
            g.evaluate("(()=>{const T=NW_TORNEO,s=T._st();s.lv=10;s.fu=s.ag=s.ra=s.vi=9;s.ty='maga';s.w=9;T.estado();s.entNuevo=1;s.pend=null;localStorage.setItem('a1:nw:torneo',JSON.stringify(s));})()")
            fr.evaluate("Torneo.abrir()"); g.wait_for_timeout(2500); fr.evaluate("[...document.querySelectorAll('#sTorneo button')].filter(b=>b.offsetParent).find(x=>/pelear/i.test(x.textContent)).click()"); g.wait_for_timeout(2500)
            fr.evaluate("document.querySelector('#tzRivL .tzr button').click()"); g.wait_for_timeout(4000)
            # misma pelea, semilla fija; costo de JS por cuadro
            fr.evaluate("""()=>{const R=Torneo._R(),A={ln:'a',av:'',b:[],hs:['rayo','hielo'],f:{lv:10,fu:9,ag:8,ra:9,vi:9,arm:[],pet:[],tal:[],ty:'maga'},u:'cometa'},B=JSON.parse(JSON.stringify(A));B.f.ty='guardiana';window.CAMP&&CAMP.pide('guardiana');const r=Torneo.simular(A,B,77);R.res=r;R.i=-1;R.e=null;R.hp={};for(const k in r.U)R.hp[k]=r.U[k].max;R.ko='';R.fin=false;R.air={};R.alt={}}"""); g.wait_for_timeout(1500)
            cd=c.new_cdp_session(g); cd.send('Emulation.setCPUThrottlingRate',{'rate':4 if mob else 1}); cd.send('Performance.enable')
            m=lambda:{x['name']:x['value'] for x in cd.send('Performance.getMetrics')['metrics']}
            a=m(); n0=fr.evaluate("new Promise(ok=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>12000?ok(n/12):requestAnimationFrame(f)};f()})"); z=m()
            print(n,'cel lento x4' if mob else 'pc','| cuadros/s',round(n0,1),'| JS ms/cuadro',round((z['ScriptDuration']-a['ScriptDuration'])*1000/(n0*12),2),'| descargado MB',round(kb[0]/1e6,1)); c.close()
    b.close()
