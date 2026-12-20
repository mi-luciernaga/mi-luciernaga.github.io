"""Mide cuánto trabaja la página quieta (Aprender y Juegos) con una materia cargada. Uso: perf110.py PUERTO [x4]"""
import sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); thr=4 if 'x4' in sys.argv else 1
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
HOOK="""(()=>{window.__T={iv:{},to:0,raf:0,mo:0,moCalls:0};const si=setInterval,st=setTimeout,raf=requestAnimationFrame,MO=MutationObserver;
window.setInterval=function(f,ms){const s=(new Error().stack||'').split('\\n')[2]||'';const k=ms+' '+s.trim().slice(0,110);__T.iv[k]=(__T.iv[k]||0)+1;return si.apply(this,arguments)};
window.setTimeout=function(f,ms){__T.to++;return st.apply(this,arguments)};
window.requestAnimationFrame=function(f){__T.raf++;return raf.call(this,f)};
window.MutationObserver=function(cb){__T.mo++;return new MO(function(){__T.moCalls++;return cb.apply(this,arguments)})};window.MutationObserver.prototype=MO.prototype;
try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}})()"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5,service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort()); c.add_init_script(HOOK)
    g=c.new_page(); g.goto(f'http://127.0.0.1:{P}/index.html?liviano=0&ia=0'); g.wait_for_timeout(6000)
    J=g.evaluate
    J("NW_CUADUI.sumar()"); g.wait_for_timeout(800); g.set_input_files('input[data-f=file]','/home/claude/t/apuntes/anatomia.pdf'); J("document.querySelector('[data-nwc=leer]').click()"); g.wait_for_timeout(6000); J("document.querySelector('[data-nwc=listo]').click()"); g.wait_for_timeout(2500)
    cd=c.new_cdp_session(g); cd.send('Emulation.setCPUThrottlingRate',{'rate':thr}); cd.send('Performance.enable')
    m=lambda:{x['name']:x['value'] for x in cd.send('Performance.getMetrics')['metrics']}
    for vista in ['aprender','juegos','inicio']:
        J(f"try{{v34Go('{vista}')}}catch(e){{}}"); g.wait_for_timeout(2500)
        J("__T.moCalls=0;__T.raf=0;__T.to=0")
        a=m(); fps=J("new Promise(ok=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>8000?ok(n/8):requestAnimationFrame(f)};f()})"); z=m()
        d=lambda k:round(z[k]-a[k],3)
        print(f"{vista:9} fps {fps:5.1f} | JS {d('ScriptDuration')*1000/8:6.1f} ms/s | tareas {d('TaskDuration')*1000/8:6.1f} ms/s | estilos {d('RecalcStyleCount')/8:5.1f}/s ({d('RecalcStyleDuration')*1000/8:.1f} ms/s) | layout {d('LayoutCount')/8:5.1f}/s ({d('LayoutDuration')*1000/8:.1f} ms/s) | rAF {J('__T.raf')/8:.0f}/s | MO {J('__T.moCalls')/8:.1f}/s | timeouts {J('__T.to')/8:.1f}/s | DOM {int(z['Nodes'])}")
    # desplazarse por Aprender
    J("try{v34Go('aprender')}catch(e){}"); g.wait_for_timeout(1500)
    a=m(); fps=J("new Promise(ok=>{let n=0,t=performance.now(),y=0;const f=()=>{n++;y=(y+25)%4000;scrollTo(0,y);const sc=document.querySelector('#v34-view,.v34-main,main');if(sc)sc.scrollTop=y;performance.now()-t>6000?ok(n/6):requestAnimationFrame(f)};f()})"); z=m()
    print('scroll aprender fps',round(fps,1),'tareas ms/s',round((z['TaskDuration']-a['TaskDuration'])*1000/6,1),'layout ms/s',round((z['LayoutDuration']-a['LayoutDuration'])*1000/6,1),'estilos ms/s',round((z['RecalcStyleDuration']-a['RecalcStyleDuration'])*1000/6,1))
    # juego abierto
    J("NW_CJUEGOS.abrir('pre')"); g.wait_for_timeout(1500); J("__T.raf=0")
    a=m(); fps=J("new Promise(ok=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t>6000?ok(n/6):requestAnimationFrame(f)};f()})"); z=m()
    print('juego abierto fps',round(fps,1),'tareas ms/s',round((z['TaskDuration']-a['TaskDuration'])*1000/6,1),'rAF/s',J('__T.raf')/6)
    J("NW_CJUEGOS.cerrar()")
    # pesos: capas con blur / backdrop
    print('blur/backdrop visibles:',J("[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return (s.backdropFilter&&s.backdropFilter!=='none')||/blur/.test(s.filter)}).map(e=>(e.id||e.className||e.tagName)+'').slice(0,20)"))
    print('iframes:',J("[...document.querySelectorAll('iframe')].map(f=>f.src+' '+(f.offsetParent?'visible':'oculto'))"))
    iv=J("__T.iv"); print('setInterval vivos:'); [print('  ',v,k) for k,v in sorted(iv.items(),key=lambda x:-x[1])[:25]]
    print('MutationObservers creados:',J('__T.mo'))
    # animaciones CSS infinitas visibles
    print('animaciones corriendo:',J("document.getAnimations().filter(a=>a.playState==='running').length"))
    print(J("Object.entries(document.getAnimations().filter(a=>a.playState==='running').reduce((o,a)=>{const e=a.effect&&a.effect.target;const k=(e?(e.id||e.className||e.tagName):'?')+'';o[String(k).slice(0,40)+' · '+(a.animationName||'')]=(o[String(k).slice(0,40)+' · '+(a.animationName||'')]||0)+1;return o},{})).sort((a,b)=>b[1]-a[1]).slice(0,20)"))
    b.close()
