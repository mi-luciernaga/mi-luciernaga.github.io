"""g158 · Asesina (Garrazo, Doble paso, Corte en cono, Corte dimensional + marca) y Elementalista (Bola de fuego, Ventisca, Bombas de luz, Salto de éter, Juicio final, Derretir). Uso: duelo_g158.py PUERTO pab|cel agil|elem"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; QUE=sys.argv[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/g158/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'+QUE+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
CH={'agil':'libelula','elem':'luciernaga'}[QUE]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click(f'.ch[data-k={CH}]'); g.wait_for_timeout(500); g.screenshot(path=O+'0ficha.png')
    g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,3); J.el.pos.set(0,0,-1); J.el.hp=999; J.el.hpMax=999; J.el.libre()")
    use="(i,x,z)=>{J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(x,0,z); J.yo.aimDir=J.yo.aimPt.clone().sub(J.yo.pos).setY(0).normalize(); const ok=J.dbg.usarHab(J.yo,J.el,i); J.yo.aimPt=null; J.yo.aimDir=null; return ok}"
    dmg=lambda: g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='daño'&&e.a===J.el.def.n).reduce((s,e)=>s+e.dmg,0)")
    if QUE=='agil':
        g.evaluate("J.yo.pos.set(0,0,.8)"); print('garrazo', g.evaluate(f"({use})(0,0,-1)")); g.evaluate("J.avanza(14,1/60)"); print('  daño', dmg(), 'estado', g.evaluate("J.el.st")); g.screenshot(path=O+'1garrazo.png',timeout=120000)
        g.evaluate("J.avanza(80,1/60); J.el.libre(); J.yo.pos.set(0,0,3)")
        r1=g.evaluate(f"({use})(1,4,3)"); g.evaluate("J.avanza(14,1/60)"); g.evaluate("J.avanza(12,1/60)"); r2=g.evaluate(f"({use})(1,-4,-4)"); g.evaluate("J.avanza(14,1/60)"); g.evaluate("J.avanza(12,1/60)"); r3=g.evaluate(f"({use})(1,4,0)"); print("doble paso", r1, r2, g.evaluate("[+J.yo.pos.x.toFixed(1),+J.yo.pos.z.toFixed(1)]"), 'tercero (recarga)', r3, 'cd', g.evaluate("+J.yo.cds.h1.toFixed(1)"))
        g.evaluate("J.avanza(30,1/60); J.yo.pos.set(0,0,3); J.el.libre(); J.el.pos.set(0,0,-1)"); h=dmg(); print('corte en cono', g.evaluate(f"({use})(2,0,-1)")); g.evaluate("J.avanza(20,1/60)"); print('  daño', dmg()-h); g.screenshot(path=O+'2cono.png',timeout=120000)
        g.evaluate("J.avanza(60,1/60); J.el.libre(); J.el.inv=0; J.el.tenaz=0; J.yo.pos.set(0,0,6); J.yo.libre(); J.yo.sup=100"); h=dmg(); g.evaluate("J.yo.aimPt=J.el.pos.clone(); J.dbg.KITS.agil.sup(J.yo,J.el); J.yo.aimPt=null"); g.evaluate("J.avanza(8,1/60)"); g.screenshot(path=O+'3dimensional.png',timeout=120000)
        print('corte dimensional daño', dmg()-h, 'pos', g.evaluate("[+J.yo.pos.x.toFixed(1),+J.yo.pos.z.toFixed(1)]")); h=dmg(); g.evaluate("J.avanza(300,1/60)"); print('detonación a los 5 s daño', dmg()-h)
    else:
        g.evaluate("J.yo.pos.set(0,0,5)"); h=dmg(); print('bola de fuego', g.evaluate(f"({use})(0,0,-1)")); g.evaluate("J.avanza(45,1/60)"); print('  daño', dmg()-h, 'zonas', g.evaluate("J.dbg.ZONAS.length")); g.screenshot(path=O+'1bola.png',timeout=120000)
        g.evaluate("J.avanza(200,1/60); J.el.libre(); J.el.tenaz=0; J.el.pos.set(0,0,-1)"); print('ventisca', g.evaluate(f"({use})(1,0,-1)")); g.evaluate("J.avanza(80,1/60)"); g.screenshot(path=O+'2ventisca.png',timeout=120000); g.evaluate("J.avanza(96,1/60)"); print('  congelada', g.evaluate("+(J.el.congT||0).toFixed(2)"))
        h=dmg(); g.evaluate(f"J.yo.cds.h0=0; ({use})(0,0,-1)"); g.evaluate("J.avanza(45,1/60)"); print('derretir daño', dmg()-h, g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='eslabon').length"))
        g.evaluate("J.avanza(120,1/60); J.el.libre(); J.el.pos.set(0,0,-1)"); h=dmg(); print('bombas de luz', g.evaluate(f"({use})(2,0,-1)")); g.evaluate("J.avanza(30,1/60)"); g.screenshot(path=O+'3bombas.png',timeout=120000); g.evaluate("J.avanza(50,1/60)"); print('  daño', dmg()-h)
        print('salto de éter', g.evaluate(f"({use})(3,5,5)"), g.evaluate("[+J.yo.pos.x.toFixed(1),+J.yo.pos.z.toFixed(1)]"))
        g.evaluate("J.avanza(60,1/60); J.el.libre(); J.el.inv=0; J.el.pos.set(0,0,-1); J.yo.pos.set(0,0,6); J.yo.libre(); J.yo.sup=100"); h=dmg(); g.evaluate("J.yo.aimPt=J.el.pos.clone(); J.dbg.KITS.domadora.sup(J.yo,J.el); J.yo.aimPt=null"); g.evaluate("J.avanza(70,1/60)"); g.screenshot(path=O+'4juicio.png',timeout=120000)
        g.evaluate("J.avanza(90,1/60)"); g.wait_for_timeout(1500); g.evaluate("J.avanza(4,1/60)"); print('juicio final daño', dmg()-h)
    print('estado juego', g.evaluate("[J.on, J.fin, J.prep, +J.dbg.centralT.toFixed(1)]")); g.evaluate("J.el.hp=999; J.yo.hp=J.yo.hpMax; J.yo.pos.set(4,0,4)"); n=0
    for k in range(40):
        g.evaluate("J.avanza(30,1/60)")
        if g.evaluate("J.dbg.CAIDAS.some(o=>o.central)"): n=1; break
    g.evaluate("J.avanza(40,1/60)"); print('orbe central cayó', n, g.evaluate("[J.on, J.fin, J.prep, +J.dbg.centralT.toFixed(1)]")); g.screenshot(path=O+'5orbe.png',timeout=120000)
    print('ERR',errs[:8]); c.close(); b.close()
