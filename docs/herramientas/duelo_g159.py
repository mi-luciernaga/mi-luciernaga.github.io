"""g159 · Sanadora de apoyo (Semillas, Santuario, Bendición, Juicio y gracia), Tanque imparable con Pisotón de fuego y nitidez. Uso: duelo_g159.py PUERTO pab|cel san|tan  (HQ=1: calidad completa con fuego)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; QUE=sys.argv[3]; HQ=os.environ.get('HQ')=='1'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/g159/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'+QUE+('-hq' if HQ else '')+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
CH={'san':'polilla','tan':'escarabajo'}[QUE]; RIV={'san':'escarabajo','tan':'mariposa'}[QUE]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={RIV}'+('&liviano=0&fijo=1' if HQ else '')); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click(f'.ch[data-k={CH}]'); g.wait_for_timeout(500); g.screenshot(path=O+'0ficha.png')
    g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,3); J.el.pos.set(0,0,-1); J.el.hp=999; J.el.hpMax=999; J.el.libre()")
    print('nitidez: pixelRatio', g.evaluate("J.dbg.PR"), 'MSAA', g.evaluate("J.dbg.MSAA"), 'fuego', g.evaluate("!!J.dbg.FUEGO"))
    use="(i,x,z)=>{J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(x,0,z); J.yo.aimDir=J.yo.aimPt.clone().sub(J.yo.pos).setY(0).normalize(); const ok=J.dbg.usarHab(J.yo,J.el,i); J.yo.aimPt=null; J.yo.aimDir=null; return ok}"
    dmg=lambda: g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='daño'&&e.a===J.el.def.n).reduce((s,e)=>s+e.dmg,0)")
    if QUE=='san':
        g.evaluate("J.yo.hp=60"); print('semillas', g.evaluate(f"({use})(0,4,3)"), 'en el piso', g.evaluate("J.dbg.SEMILLAS.length")); g.evaluate("J.avanza(20,1/60)"); g.screenshot(path=O+'1semillas.png',timeout=120000)
        p0=g.evaluate("J.dbg.SEMILLAS.map(s=>[s.p.x,s.p.z])"); hp=g.evaluate("J.yo.hp"); g.evaluate(f"J.yo.pos.set({p0[0][0]},0,{p0[0][1]}); J.avanza(4,1/60)"); print('  pisar una: cura', round(g.evaluate("J.yo.hp")-hp), 'quedan', g.evaluate("J.dbg.SEMILLAS.length"))
        g.evaluate(f"J.el.pos.set({p0[1][0]},0,{p0[1][1]}); J.avanza(4,1/60)"); print('  la rival pisa otra: quedan', g.evaluate("J.dbg.SEMILLAS.length"))
        g.evaluate("J.el.pos.set(0,0,-3); J.yo.pos.set(0,0,3); J.yo.hp=60; J.avanza(30,1/60)"); hp=g.evaluate("J.yo.hp"); print('santuario', g.evaluate(f"({use})(1,0,0)")); g.evaluate("J.avanza(200,1/60)"); g.screenshot(path=O+'2santuario.png',timeout=120000); g.evaluate("J.avanza(5,1/60)"); print('  cura en 3,4 s', round(g.evaluate("J.yo.hp")-hp))
        g.evaluate("J.avanza(30,1/60); J.el.libre(); J.el.inv=0; J.el.pos.set(0,0,-1)"); h=dmg(); g.evaluate(f"({use})(2,0,-1)"); g.evaluate("J.avanza(30,1/60)"); base=dmg()-h; print('lanza sola', base)
        g.evaluate("J.avanza(200,1/60); J.el.libre(); J.el.inv=0"); print('bendición', g.evaluate(f"({use})(3,0,0)"), 'escudo', g.evaluate("J.yo.escudo"), 'veloz', g.evaluate("+J.yo.buf.veloz.toFixed(1)")); g.screenshot(path=O+'3bendicion.png',timeout=120000)
        g.evaluate("J.yo.cds.h2=0"); h=dmg(); g.evaluate(f"({use})(2,0,-1)"); g.evaluate("J.avanza(30,1/60)"); print('  lanza con bendición', dmg()-h)
        g.evaluate("J.avanza(200,1/60); J.el.libre(); J.el.inv=0; J.el.pos.set(0,0,-1); J.yo.pos.set(0,0,5); J.yo.hp=50; J.yo.escudo=0; J.yo.libre(); J.yo.sup=100"); h=dmg(); hp=g.evaluate("J.yo.hp")
        g.evaluate("J.yo.aimPt=J.el.pos.clone(); J.dbg.KITS.sanadora.sup(J.yo,J.el); J.yo.aimPt=null; J.avanza(58,1/60)"); g.screenshot(path=O+'4juicio.png',timeout=120000); g.evaluate("J.avanza(30,1/60)")
        print('juicio y gracia: daño', dmg()-h, 'cura', round(g.evaluate("J.yo.hp")-hp), 'escudo', g.evaluate("J.yo.escudo"))
    else:
        g.evaluate("J.yo.pos.set(0,0,2); J.el.pos.set(0,0,-.5)"); h=dmg(); print('pisotón', g.evaluate(f"({use})(1,0,-2)")); g.evaluate("J.avanza(5,1/60)")
        print('  ¿imparable lanzando?', g.evaluate("J.yo.st"), end=' '); g.evaluate("J.dbg.aturdir(J.yo,1.5,J.el)"); print('aturdir →', g.evaluate("[J.yo.st, +(J.yo.aturT||0).toFixed(2)]"), end=' ')
        g.evaluate("J.yo.recibir(10,J.el,'derriba',{})"); print('derribar →', g.evaluate("J.yo.st"))
        g.evaluate("J.avanza(16,1/60)"); g.screenshot(path=O+'1pisoton.png',timeout=120000); g.evaluate("J.avanza(30,1/60)"); print('  daño', dmg()-h, 'zonas de fuego', g.evaluate("J.dbg.ZONAS.length"))
        g.evaluate("J.avanza(60,1/60); J.yo.libre()"); g.evaluate("J.dbg.aturdir(J.yo,1,J.el)"); print('quieto (sin lanzar) sí se aturde:', g.evaluate("J.yo.st"))
    print('ERR',errs[:8]); c.close(); b.close()
