"""Primer plano del Duelo: la cámara cerca del Tanque para juzgar la animación. Graba video. Uso: duelo_cerca.py PUERTO"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/cerca/'; os.makedirs(D,exist_ok=True); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':960,'height':540})
    g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=300000)
    g.click('#bIni'); g.evaluate("(()=>{const J=window.__duelo;J.zoom=.42;J.el.pos.set(0,0,-1.6);J.el.def.vel=0;J.el.cds.atk=99;J.el.cds.hab=99;J.yo.pos.set(0,0,1.2);})()")
    g.evaluate("window.__duelo.el.hpMax=window.__duelo.el.hp=9999")
    K=g.keyboard; n=[0]
    def foto(k):
        g.screenshot(path=D+f'{n[0]:03d}_{k}.jpg',type='jpeg',quality=80); n[0]+=1
    def seq(k,cnt,ms):
        for i in range(cnt): foto(k); g.wait_for_timeout(ms)
    g.wait_for_timeout(600); seq('quieto',4,120)
    K.down('KeyD'); seq('corre',8,70); K.up('KeyD'); seq('frena',3,70)
    K.down('KeyA'); seq('corre2',6,70); K.up('KeyA')
    g.evaluate("(()=>{const J=window.__duelo;J.yo.pos.set(0,0,0);J.el.pos.set(0,0,-1.6)})()"); g.wait_for_timeout(300)
    for i in range(3): K.press('KeyJ'); seq('combo',3,60)
    seq('combo_f',4,60); g.evaluate("(()=>{const J=window.__duelo;J.yo.pos.set(0,0,2.5)})()"); g.wait_for_timeout(200)
    K.press('KeyK'); seq('embiste',8,60)
    K.press('Space'); seq('rueda',6,60)
    g.evaluate("window.__duelo.yo.sup=100"); K.press('KeyL'); seq('salto',12,70)
    g.evaluate("window.__duelo.el.recibir(20,window.__duelo.yo,'fuerte')"); seq('golpe_maga',5,60)
    print(g.evaluate('''(()=>{const J=window.__duelo;return [J.yo,J.el].map(y=>[y.st,y.cur&&y.cur.getClip().name,y.root.position.toArray().map(v=>+v.toFixed(2)),y.B.Hip.getWorldPosition(new y.root.position.constructor()).toArray().map(v=>+v.toFixed(2)),y.hp])})()'''))
    print('ERR',errs[:5]); c.close(); b.close()
