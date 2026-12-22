"""g141 · movimiento y combate: frenada, giro brusco, búfer de golpes y K.O. en cámara lenta. Uso: duelo_mov.py PUERTO pab|cel"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/'; O=D+'mov-'+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),record_video_dir=D+'vidmov_'+tag,record_video_size={'width':V[0],'height':V[1]})
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=escarabajo]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    J="window.__duelo"; E=lambda s: g.evaluate(s); K=g.keyboard
    E(J+".botOff=1;"+J+".el.pos.set(0,0,-7)")
    K.down('KeyD'); g.wait_for_timeout(1600); print('corre vel',round(E(J+".yo.vel.length()"),2),E(J+".yo.anA"))
    K.up('KeyD'); g.wait_for_timeout(120); print('frena',round(E(J+".yo.frena||0"),2)); g.screenshot(path=O+'1frena.png'); g.wait_for_timeout(900)
    K.down('KeyA'); g.wait_for_timeout(1400); K.up('KeyA'); K.down('KeyD'); g.wait_for_timeout(120); print('pivota',round(E(J+".yo.pivota||0"),2)); g.screenshot(path=O+'2pivota.png'); g.wait_for_timeout(600); K.up('KeyD'); g.wait_for_timeout(800)
    E(J+".el.pos.copy("+J+".yo.pos).add({x:0,y:0,z:-1.6, isVector3:true})" if False else J+".el.pos.set("+J+".yo.pos.x,0,"+J+".yo.pos.z-1.6)")
    combos=[]
    for i in range(3): K.press('KeyJ'); g.wait_for_timeout(120); combos.append(E(J+".yo.combo"))
    g.wait_for_timeout(900); print('combo con toques tempranos',combos)
    E(J+".el.hp=1"); g.wait_for_timeout(900)
    for i in range(12):
        K.press('KeyJ')
        try: g.wait_for_function(J+".ko",timeout=300)
        except Exception: pass
        if E("!!"+J+".ko"): break
    g.screenshot(path=O+'3ko.png'); g.wait_for_timeout(900); g.screenshot(path=O+'4ko2.png'); g.wait_for_timeout(2600); g.screenshot(path=O+'5gana.png')
    print('ko',E("!!"+J+".ko"),'gana',E(J+".yo.st"),E(J+".yo.cur&&"+J+".yo.cur.getClip().name"))
    print('ERR',errs[:6]); c.close(); b.close()
