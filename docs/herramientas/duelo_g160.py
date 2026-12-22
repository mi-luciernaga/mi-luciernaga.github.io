"""g160 · Casteo estilo Lost Ark: preparación, cortar la preparación, dash que cancela, inamovible, espalda, levantarse rodando, skills que avanzan y clips nuevos. Uso: duelo_g160.py PUERTO pab|cel"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/g160/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]
def abrir(b,ch,riv='escarabajo'):
    errs=[]; c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3])); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={riv}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click(f'.ch[data-k={ch}]'); g.wait_for_timeout(400); g.screenshot(path=D+f'{tag}-{ch}-ficha.png')
    g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,2); J.el.pos.set(0,0,0); J.el.hp=J.el.hpMax=999; J.el.libre(); J.yo.mirarA(J.el)")
    return c,g,errs
use="(i,x,z)=>{J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(x,0,z); J.yo.aimDir=J.yo.aimPt.clone().sub(J.yo.pos).setY(0).normalize(); const ok=J.dbg.usarHab(J.yo,J.el,i); J.yo.aimPt=null; J.yo.aimDir=null; return ok}"
dmg="J.dbg.MOTOR.reg.filter(e=>e.tipo==='daño'&&e.a===J.el.def.n).reduce((s,e)=>s+e.dmg,0)"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c,g,errs=abrir(b,'libelula')
    print('clips', g.evaluate("Object.keys(J.yo.A).length"), 'zarpazo', g.evaluate("!!J.yo.A.Zombie_Scratch"), 'dash espada', g.evaluate("!!J.yo.A.Sword_Dash_RM"))
    g.evaluate("J.yo.pos.set(0,0,1.3)"); h=g.evaluate(dmg); print('garrazo', g.evaluate(f"({use})(0,0,0)"), '· preparando', g.evaluate("!!(J.yo.acc&&J.yo.acc.prep)"), 'inm', g.evaluate("J.yo.acc&&J.yo.acc.inm"), '· daño antes', g.evaluate(dmg)-h, end=' ')
    g.evaluate("J.avanza(3,1/60)"); g.screenshot(path=D+f'{tag}-prep-garrazo.png',timeout=120000); g.evaluate("J.avanza(20,1/60)"); print('· después', g.evaluate(dmg)-h)
    g.evaluate("J.avanza(90,1/60); J.el.libre(); J.el.inv=0; J.yo.pos.set(0,0,2.5); J.yo.mirarA(J.el)"); z0=g.evaluate("J.yo.pos.z"); g.evaluate(f"({use})(2,0,0)"); g.evaluate("J.avanza(40,1/60)"); print('corte en cono avanza', round(z0-g.evaluate("J.yo.pos.z"),2), 'm')
    # espalda
    g.evaluate("J.avanza(60,1/60); J.el.libre(); J.el.inv=0; J.el.pos.set(0,0,0); J.el.cara=0; J.yo.pos.set(0,0,-1.2); J.yo.libre()"); h=g.evaluate(dmg); g.evaluate("J.el.recibir(10,J.yo,'leve',{})"); print('golpe por la espalda (Asesina, 10)', g.evaluate(dmg)-h)
    # levantarse
    g.evaluate("J.avanza(30,1/60); J.yo.cds.esq=0; J.yo.libre(); J.yo.inv=0; J.yo.recibir(5,J.el,'derriba',{}); J.avanza(30,1/60)"); st=g.evaluate("J.yo.st"); g.evaluate("J.dbg.rueda(J.yo, J.dbg.V3(1,0,0))"); print('derribada', st, '→ dash', g.evaluate("J.yo.st"), 'levanta', g.evaluate("J.dbg.MOTOR.reg.some(e=>e.tipo==='levanta')"))
    print('ERR',errs[:4]); c.close()
    c,g,errs=abrir(b,'luciernaga')
    print('ventisca', g.evaluate(f"({use})(1,0,0)"), end=' '); g.evaluate("J.avanza(5,1/60)"); g.screenshot(path=D+f'{tag}-prep-ventisca.png',timeout=120000); g.evaluate("J.dbg.aturdir(J.yo,1,J.el)"); print('· aturdida en la preparación → cd', round(g.evaluate("J.yo.cds.h1"),1), 'cortada', g.evaluate("J.dbg.MOTOR.reg.some(e=>e.tipo==='cortada')"), 'ventisca no salió', not g.evaluate("J.dbg.MOTOR.reg.some(e=>e.tipo==='hab')"))
    g.evaluate("J.avanza(120,1/60); J.yo.libre(); J.yo.cds={}; J.yo.cds.esq=0"); print('bola de fuego', g.evaluate(f"({use})(0,0,0)"), end=' '); g.evaluate("J.avanza(4,1/60)"); x0=g.evaluate("J.yo.pos.x"); g.evaluate("J.dbg.rueda(J.yo, J.dbg.V3(1,0,0)); J.avanza(20,1/60)"); print('· dash en la preparación → se movió', round(g.evaluate("J.yo.pos.x")-x0,2), 'cd', round(g.evaluate("J.yo.cds.h0"),1))
    print('ERR',errs[:4]); c.close()
    c,g,errs=abrir(b,'polilla')
    g.evaluate("J.yo.pos.set(0,0,3)"); print('lanza de luz', g.evaluate(f"({use})(2,0,0)"), end=' '); g.evaluate("J.avanza(13,1/60)"); print('· estado', g.evaluate("[J.yo.st, J.yo.acc&&J.yo.acc.inm]"), end=' ')
    g.evaluate("J.yo.recibir(10,J.el,'derriba',{emp:9})"); print('· derribar →', g.evaluate("J.yo.st"), end=' '); g.screenshot(path=D+f'{tag}-inamovible.png',timeout=120000); print('· semillas', g.evaluate("J.avanza(60,1/60); 1") and g.evaluate(f"({use})(0,0,0)"))
    g.evaluate("J.avanza(30,1/60)"); print('  semillas en el piso', g.evaluate("J.dbg.SEMILLAS.length"))
    print('ERR',errs[:4]); c.close(); b.close()
