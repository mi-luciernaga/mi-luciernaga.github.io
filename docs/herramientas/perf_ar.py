import sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--enable-gpu-rasterization']); c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5,service_workers='block')
    c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    g=c.new_page(); J=g.evaluate
    cd=c.new_cdp_session(g); cd.send('Performance.enable'); cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
    m=lambda:{x['name']:x['value'] for x in cd.send('Performance.getMetrics')['metrics']}
    def med(n,s=6):
        a=m(); fps=J(f"new Promise(ok=>{{let n=0,t=performance.now();const f=()=>{{n++;performance.now()-t>{s*1000}?ok(n/{s}):requestAnimationFrame(f)}};f()}})"); z=m()
        print(f"{n:28} fps {fps:5.1f} | tareas {(z['TaskDuration']-a['TaskDuration'])*1000/s:6.1f} ms/s | JS {(z['ScriptDuration']-a['ScriptDuration'])*1000/s:6.1f} ms/s | pintar/compo {((z['TaskDuration']-a['TaskDuration'])-(z['ScriptDuration']-a['ScriptDuration'])-(z['LayoutDuration']-a['LayoutDuration'])-(z['RecalcStyleDuration']-a['RecalcStyleDuration']))*1000/s:6.1f} ms/s")
    g.goto(f'http://127.0.0.1:{P}/index.html'); g.wait_for_timeout(6000)
    med('portal/inicio')
    J("try{v34Go('aprender')}catch(e){}"); g.wait_for_timeout(2000); med('aprender sin arenas')
    J("NW_ARENAS&&NW_ARENAS.abrir?NW_ARENAS.abrir():document.querySelector('[data-v=arenas],#nwa-btn,[data-nav=arenas]')&&document.querySelector('[data-v=arenas],#nwa-btn,[data-nav=arenas]').click()"); g.wait_for_timeout(9000)
    fr=[f for f in g.frames if 'arenas/index.html' in f.url]; print('iframe arenas:',bool(fr))
    med('dentro de arenas')
    J("(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/Estudiar/.test(x.textContent)&&x.offsetParent);b&&b.click()})()")
    if fr: 
        try: fr[0].evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Estudiar/.test(x.textContent)&&x.offsetParent);b&&b.click()})()")
        except Exception as e: print(e)
    g.wait_for_timeout(3000); print('mundo arenas aún:',J("document.body.classList.contains('nwa-mundo')"))
    med('aprender DESPUÉS de arenas')
    if fr:
        print('iframe visible:',J("(()=>{const f=document.querySelector('iframe[src*=arenas]');const r=f.getBoundingClientRect();return [getComputedStyle(f).display,getComputedStyle(f.parentNode).display,f.offsetParent?'conPadre':'sinPadre',Math.round(r.width)+'x'+Math.round(r.height)]})()"))
        print('anim CSS iframe:',fr[0].evaluate("document.getAnimations().filter(a=>a.playState==='running').length"),'anim CSS página:',J("document.getAnimations().filter(a=>a.playState==='running').map(a=>((a.effect.target.id||a.effect.target.className)+'').slice(0,30)+'·'+a.animationName).slice(0,12)"))
        print('raf en iframe/s:',fr[0].evaluate("new Promise(ok=>{let n=0;const f=()=>{n++;requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>ok(n/3),3000)})"))
    b.close()
