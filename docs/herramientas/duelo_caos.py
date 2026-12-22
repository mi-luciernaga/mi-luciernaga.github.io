"""Prueba del modo caos del Duelo: cartas, jaula, caja, tormenta y meteoros. Uso: duelo_caos.py PUERTO pab|cel"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/'; os.makedirs(D,exist_ok=True); O=D+'caos-'+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),record_video_dir=D+'vidcaos_'+tag,record_video_size={'width':V[0],'height':V[1]})
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html'+('?liviano=0&fijo=1' if os.environ.get('HQ') else '')); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=libelula]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000); g.wait_for_timeout(400)
    J="window.__duelo"
    # munición: martillar el ataque
    for i in range(8): g.keyboard.press('KeyJ'); g.wait_for_timeout(90)
    print('mun tras martillar',g.evaluate(J+".yo.mun")); g.screenshot(path=O+'1mun.png')
    g.evaluate(J+".el.hp=9999;"+J+".el.hpMax=9999;"+J+".botOff=1")
    for k in ['espadazo','meteoro','gigante','rayo','ladrona']: g.evaluate(f"{J}.dbg.darCarta({J}.yo,'{k}')")
    g.evaluate(f"{J}.dbg.darCarta({J}.el,'tornado')"); g.wait_for_timeout(500); g.screenshot(path=O+'2cartas.png')
    g.evaluate(f"for(const c of {J}.yo.cartas)c.cd=0")
    g.keyboard.press('Digit1'); g.wait_for_timeout(450); g.screenshot(path=O+'3espadazo.png'); print('espadazo: dibujos',g.evaluate(J+'.dbg.R.info.render.calls'),'particulas',g.evaluate(J+'.dbg.NUBE.a.n+'+J+'.dbg.NUBE.n.n')); g.wait_for_timeout(700)
    g.keyboard.press('Digit2'); g.wait_for_timeout(700); g.screenshot(path=O+'4meteoroaviso.png'); g.wait_for_timeout(700); g.screenshot(path=O+'5meteoro.png')
    g.keyboard.press('Digit3'); g.wait_for_timeout(900); g.screenshot(path=O+'6gigante.png'); print('gigante',g.evaluate('['+J+'.yo.buf.gigante,'+J+'.yo.esc,'+J+'.yo.root.scale.x]'))
    g.keyboard.press('Digit5'); g.wait_for_timeout(500); print('cartas yo',g.evaluate(J+".yo.cartas.map(c=>c.k)"),'el',g.evaluate(J+".el.cartas.map(c=>c.k)"))
    g.evaluate(J+".botOff=0"); g.evaluate(J+".dbg.jaula()"); g.wait_for_timeout(1500); g.screenshot(path=O+'7jaula.png')
    g.evaluate(J+".dbg.caja()"); g.wait_for_timeout(900); g.screenshot(path=O+'8caja.png')
    g.evaluate(J+".dbg.CLIMA.t=44.5"); g.wait_for_timeout(2600); g.screenshot(path=O+'9tormenta.png')
    g.evaluate(J+".dbg.CLIMA.t=79.5"); g.wait_for_timeout(3500); g.screenshot(path=O+'10meteoros.png'); print('dibujos por cuadro',g.evaluate(J+'.dbg.R.info.render.calls'),'particulas vivas',g.evaluate(J+'.dbg.NUBE.a.n+'+J+'.dbg.NUBE.n.n'),'pr',g.evaluate(J+'.dbg.R.getPixelRatio()'))
    print('botin',g.evaluate(J+".dbg.BOTIN.map(b=>b.tipo)"),'hp',g.evaluate("["+J+".yo.hp,"+J+".el.hp]"))
    print('ERR',errs[:8]); c.close(); b.close()
