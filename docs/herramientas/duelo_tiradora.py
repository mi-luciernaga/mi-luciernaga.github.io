"""g157 · Tiradora (mantis): ráfagas de aire, Filo del viento, Salto del viento, Ráfaga cortante contra el pilar, Guadaña, Frenesí, Vendaval y estelar. Uso: duelo_tiradora.py PUERTO pab|cel"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/tiradora/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click('.ch[data-k=mantis]'); g.wait_for_timeout(500); g.screenshot(path=O+'0ficha.png')
    g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,4); J.el.pos.set(0,0,-2); J.el.hp=999; J.el.hpMax=999; J.el.libre(); J.avanza(30,1/60)")
    print('kit', g.evaluate("J.yo.def.kit"))
    use="(i,x,z)=>{J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(x,0,z); J.yo.aimDir=J.yo.aimPt.clone().sub(J.yo.pos).setY(0).normalize(); const ok=J.dbg.usarHab(J.yo,J.el,i); J.yo.aimPt=null; J.yo.aimDir=null; return ok}"
    # 3 virotes: plata
    h0=g.evaluate("J.el.hp")
    for i in range(3): g.evaluate("J.yo.libre(); J.yo.cds.atk=0; J.yo.aimDir=J.el.pos.clone().sub(J.yo.pos).setY(0).normalize(); J.dbg.atk(J.yo,J.el); J.yo.aimDir=null; J.avanza(14,1/60)")
    g.screenshot(path=O+'1virotes.png',timeout=120000); print('3 virotes daño', h0-g.evaluate("J.el.hp"), '(8+8+8+12 plata = 36)')
    print('voltereta', g.evaluate(f"({use})(0,3,4)")); g.evaluate("J.avanza(20,1/60)"); print('pos tras rodar', g.evaluate("[+J.yo.pos.x.toFixed(1), +J.yo.pos.z.toFixed(1)]"), 'potenciado', g.evaluate("J.yo.virote"))
    # condena contra pilar: pilar en (-4.2,-5); rival delante del pilar, tiradora en línea
    g.evaluate("J.avanza(60,1/60); J.el.libre(); J.el.tenaz=0; J.el.pos.set(-4.2,0,-3.2); J.yo.pos.set(-4.2,0,3)")
    print("condena", g.evaluate(f"({use})(1,-4.2,-3.2)")); g.evaluate("J.avanza(52,1/60)"); print("contra el pilar: aturdida", g.evaluate("+(J.el.aturT||0).toFixed(2)"), g.evaluate("J.dbg.MOTOR.reg.slice(-8).map(e=>e.tipo+':'+(e.h||e.quien||e.a||''))"), g.evaluate("[J.el.pos.x.toFixed(1),J.el.pos.z.toFixed(1),J.yo.pos.x.toFixed(1),J.yo.pos.z.toFixed(1)]")); g.screenshot(path=O+'2condena.png',timeout=120000)
    # guadaña
    g.evaluate("J.avanza(120,1/60); J.el.libre(); J.el.tenaz=0; J.el.pos.set(3,0,-2); J.yo.pos.set(0,0,4)")
    h1=g.evaluate("J.el.hp"); g.evaluate("J.yo.pos.set(3,0,1)"); print('guadaña', g.evaluate(f"({use})(2,3,-2)")); g.evaluate("J.avanza(30,1/60)"); print('guadaña daño', h1-g.evaluate("J.el.hp")); g.screenshot(path=O+'2b-guadana.png',timeout=120000)
    # hora final + voltereta invisible
    g.evaluate("J.avanza(90,1/60)"); print('hora final', g.evaluate(f"({use})(3,0,0)")); g.evaluate("J.avanza(25,1/60)"); g.evaluate(f"({use})(0,-3,4)"); g.evaluate("J.avanza(6,1/60)"); print('invisible', g.evaluate("J.yo.oculta>0")); g.screenshot(path=O+'3hora.png',timeout=120000)
    # ulti
    g.evaluate("J.avanza(90,1/60); J.el.libre(); J.el.pos.set(0,0,-3); J.yo.pos.set(0,0,5); J.yo.libre(); J.yo.sup=100; J.yo.aimDir=J.dbg.V3(0,0,-1); J.dbg.KITS.tiradora.sup(J.yo,J.el); J.yo.aimDir=null"); h0=g.evaluate("J.el.hp")
    g.wait_for_timeout(500); g.evaluate("J.avanza(8,1/60)"); g.screenshot(path=O+'4saeta.png',timeout=120000); g.evaluate("J.avanza(30,1/60)"); print('saeta daño', h0-g.evaluate("J.el.hp"))
    print('ERR',errs[:8]); c.close(); b.close()
