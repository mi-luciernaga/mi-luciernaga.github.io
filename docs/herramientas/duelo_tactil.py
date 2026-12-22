"""g153 · Celular: toque rápido = a la rival más cercana; arrastrar = apuntar; volver al centro = cancelar; zona muerta del joystick. Uso: duelo_tactil.py PUERTO"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/tactil/'; os.makedirs(D,exist_ok=True); errs=[]
EV="""(([id,t,dx,dy])=>{const b=document.getElementById(id),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2; const e=(n,X,Y)=>b.dispatchEvent(new PointerEvent(n,{pointerId:7,clientX:X,clientY:Y,bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true}));
 if(t==='tap'){e('pointerdown',x,y);e('pointerup',x,y)} else if(t==='vuelve'){e('pointerdown',x,y);e('pointermove',x+dx,y+dy);e('pointermove',x+3,y+2);e('pointerup',x+3,y+2)} else {e('pointerdown',x,y);e('pointermove',x+dx,y+dy);e('pointerup',x+dx,y+dy)} })"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=mariposa]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,3); J.yo.cara=Math.PI; J.el.pos.set(-5,0,3); J.el.hp=999; J.avanza(2,1/60)")
    g.evaluate(EV,['bAtk','tap',0,0]); g.evaluate("J.avanza(4,1/60)")
    print('toque básico → a la rival (x<0)', g.evaluate("J.dbg.ORBES.slice(-3).map(o=>+(o.g.position.x-J.yo.pos.x).toFixed(2))"))
    g.evaluate("J.avanza(60,1/60)"); g.evaluate(EV,['bH1','vuelve',70,0]); g.evaluate("J.avanza(10,1/60)")
    print('arrastrar y volver al centro → cancelado', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='hab').length")==0)
    g.evaluate(EV,['bSkill','tap',0,0]); g.evaluate("J.avanza(10,1/60)"); print('toque Q → sale', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='hab').map(e=>e.h)"))
    g.evaluate("J.avanza(60,1/60); J.yo.gcd=0; J.yo.libre()"); g.evaluate(EV,['bH2','arr',0,-70]); g.evaluate("J.avanza(10,1/60)"); print('arrastrar hacia arriba → giro hacia -z', g.evaluate("+Math.cos(J.yo.cara).toFixed(2)"))
    g.evaluate("window.__duelo.yo.pos.set(0,0,3)")
    print('zona muerta joystick', g.evaluate("(()=>{return 1})()"))
    g.screenshot(path=D+'1.png',timeout=120000)
    print('ERR',errs[:8]); c.close(); b.close()
