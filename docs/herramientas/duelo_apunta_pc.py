"""g153 · Controles de PC: el básico, Q E R F y V salen hacia el puntero (raycast al piso); W A S D mueven; retícula; Espacio dash. Uso: duelo_apunta_pc.py PUERTO [personaje]"""
import sys,threading,http.server,functools,os,math
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); CH=sys.argv[2] if len(sys.argv)>2 else 'mariposa'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/pc/'; os.makedirs(D,exist_ok=True); errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':1265,'height':599},device_scale_factor=1.5)
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    print('selector viejo', g.evaluate("!!document.getElementById('ctl')"))
    g.click(f'.ch[data-k={CH}]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,3); J.yo.cara=Math.PI; J.el.pos.set(6,0,-3); J.el.hp=999; J.el.hpMax=999; J.avanza(2,1/60)")
    def mira(x,z):
        sx,sy=g.evaluate(f"J.scrP({x},{z})"); g.mouse.move(sx,sy); return sx,sy
    def ang(x,z): return g.evaluate(f"(()=>{{const y=J.yo; return +Math.abs(((Math.atan2({x}-y.pos.x,{z}-y.pos.z)-y.cara+Math.PI*3)%(Math.PI*2))-Math.PI).toFixed(2)}})()")
    # puntero a la izquierda, lejos de la rival (que está a la derecha)
    sx,sy=mira(-6,3); g.evaluate("J.avanza(2,1/60)")
    print('raycast', g.evaluate(f"(()=>{{const p=J.dbg.piso({sx},{sy}); return [+p.x.toFixed(2),+p.z.toFixed(2)]}})()"))
    n0=g.evaluate("J.dbg.ORBES.length"); g.mouse.down(); g.evaluate("J.avanza(3,1/60)"); g.mouse.up(); g.evaluate("J.avanza(2,1/60)")
    print('balas hacia el puntero (x<0)', g.evaluate("J.dbg.ORBES.slice(-3).map(o=>+(o.g.position.x-J.yo.pos.x).toFixed(2))"), 'giro (rad)', ang(-6,3))
    g.screenshot(path=D+'1basico_izq.png',timeout=120000)
    # mantener clic: dispara seguido
    g.evaluate("J.yo.mun=3"); mira(0,-6); g.mouse.down()
    for i in range(30): g.evaluate("J.avanza(4,1/60)")
    g.mouse.up(); print('mantener clic: munición gastada', g.evaluate("3-J.yo.mun"), 'tiros', g.evaluate("J.dbg.MOTOR.reg.length"))
    # Q hacia el puntero (bomba arcana: círculo donde apunta)
    g.evaluate("J.avanza(60,1/60); J.yo.gcd=0; for(const k in J.yo.cds) J.yo.cds[k]=0"); mira(-4,-2); g.keyboard.press('KeyQ'); g.evaluate("J.avanza(20,1/60)")
    print('Q usada', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='hab').map(e=>e.h)"), 'giro', ang(-4,-2)); g.screenshot(path=D+'2Q.png',timeout=120000)
    # W ya no es habilidad: mueve
    g.evaluate("J.avanza(60,1/60)"); z0=g.evaluate("J.yo.pos.z"); g.keyboard.down('KeyW'); g.evaluate("J.avanza(30,1/60)"); g.keyboard.up('KeyW'); print('W mueve hacia arriba', round(z0-g.evaluate("J.yo.pos.z"),2), 'habilidades', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='hab').length"))
    # F = Torreta hacia el puntero
    g.evaluate("J.yo.gcd=0; J.yo.libre()"); mira(3,1); g.keyboard.press('KeyF'); g.evaluate("J.avanza(40,1/60)")
    print('F torreta en', g.evaluate("J.dbg.INVOC.map(o=>[+o.p.x.toFixed(1),+o.p.z.toFixed(1)])"))
    # Espacio quieta: hacia el puntero
    g.evaluate("J.avanza(30,1/60); J.yo.cds.esq=0; J.yo.libre()"); x0=g.evaluate("J.yo.pos.x"); mira(-8,J_z:=0) if False else mira(-8,g.evaluate("J.yo.pos.z")); g.keyboard.press('Space'); g.evaluate("J.avanza(25,1/60)"); print('dash quieta hacia el puntero (x baja)', round(g.evaluate("J.yo.pos.x")-x0,2))
    # retícula
    mira(2,-1); g.evaluate("J.avanza(2,1/60)"); g.screenshot(path=D+'3reticula.png',timeout=120000)
    print('ERR',errs[:8]); c.close(); b.close()
