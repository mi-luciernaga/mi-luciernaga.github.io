"""g159 · Segundo clic de cada clase (clic derecho real del ratón) y reflejo del Tanque. Uso: duelo_seg.py PUERTO pab|cel clase..."""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; CL=sys.argv[3:]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/g159/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for ch in CL:
        errs=[]; c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3])); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300]))
        riv='mariposa' if ch=='escarabajo' else 'escarabajo'
        g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={riv}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
        g.click(f'.ch[data-k={ch}]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
        g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,1.2); J.el.pos.set(0,0,-.6); J.el.hp=J.el.hpMax=999; J.el.libre(); J.yo.mirarA(J.el)")
        dmg=lambda: g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='daño'&&e.a===J.el.def.n).reduce((s,e)=>s+e.dmg,0)")
        lbl=g.evaluate("document.querySelector('#bBloq small').textContent")
        if ch=='mariposa':
            h=dmg(); g.locator('#bBloq').dispatch_event('pointerdown') if tag=='cel' else g.keyboard.down('ShiftLeft'); g.evaluate("J.avanza(120,1/60)"); g.screenshot(path=D+f'{tag}-seg-maga-carga.png',timeout=120000); g.evaluate("J.avanza(130,1/60)")
            print('maga carga', round(g.evaluate("J.yo.cargaS||0"),2), 'apunta', g.evaluate("(()=>{const d=J.dbg.DIRA(J.yo,J.el);return [+d.x.toFixed(2),+d.z.toFixed(2)]})()"), 'yo', g.evaluate("[J.yo.pos.x.toFixed(1),J.yo.pos.z.toFixed(1),J.yo.st]"), 'el', g.evaluate("[J.el.pos.x.toFixed(1),J.el.pos.z.toFixed(1)]"), end=' '); g.locator('#bBloq').dispatch_event('pointerup') if tag=='cel' else g.keyboard.up('ShiftLeft'); g.evaluate("J.avanza(6,1/60)"); g.screenshot(path=D+f'{tag}-seg-maga-suelta.png',timeout=120000); z0=g.evaluate("J.el.pos.z"); g.evaluate("J.avanza(40,1/60)")
            print('· suelta: daño', dmg()-h, '· la rival retrocede', round(z0-g.evaluate("J.el.pos.z"),2), 'm · cd', round(g.evaluate("J.yo.segCd||0"),1))
        elif ch!='escarabajo':
            h=dmg(); 
            if tag=='pab':
                xy=g.evaluate("JUEGO=window.__duelo; JUEGO.scrP(0,-.6)"); g.mouse.move(xy['x'] if isinstance(xy,dict) else xy[0], xy['y'] if isinstance(xy,dict) else xy[1]); g.mouse.down(button='right'); g.evaluate("J.avanza(3,1/60)"); g.mouse.up(button='right')
            else: g.locator('#bBloq').dispatch_event('pointerdown'); g.evaluate("J.avanza(3,1/60)"); g.locator('#bBloq').dispatch_event('pointerup')
            g.evaluate("J.avanza(8,1/60)"); g.screenshot(path=D+f'{tag}-seg-{ch}.png',timeout=120000); g.evaluate("J.avanza(30,1/60)")
            print(ch, '·', lbl, '· usado', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='seg').length"), 'daño', dmg()-h, 'cd', round(g.evaluate("J.yo.segCd||0"),1), 'estado rival', g.evaluate("J.el.st"))
        else:
            g.locator('#bBloq').dispatch_event('pointerdown') if tag=='cel' else g.keyboard.down('ShiftLeft'); g.evaluate("J.avanza(10,1/60)"); st=g.evaluate("J.yo.st"); hy=g.evaluate("J.yo.hp"); h=dmg()
            print('  la maga lanza', g.evaluate("J.el.libre(); J.el.gcd=0; J.el.cds={}; J.el.mirarA(J.yo); J.el.aimPt=J.yo.pos.clone(); const ok=J.dbg.usarHab(J.el,J.yo,1); J.el.aimPt=null; ok")); g.evaluate("J.avanza(50,1/60)"); g.screenshot(path=D+f'{tag}-seg-tanque.png',timeout=120000)
            print('tanque ·', lbl, '· estado', st, '· recibió', round(hy-g.evaluate("J.yo.hp")), '· reflejó a la rival', dmg()-h, '·', [e for e in g.evaluate("J.dbg.MOTOR.reg.slice(-12).map(e=>e.tipo+':'+(e.a||e.quien||'')+':'+(e.dmg||''))")])
        print('  ERR', errs[:4]); c.close()
    b.close()
