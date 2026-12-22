"""g154 · Combos de la Maga Invocadora (Fénix → Rayo celestial; Prisión de hielo → ulti) y remates de otras clases. Uso: duelo_combos.py PUERTO cel|pab (HQ=1 calidad completa)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/combos/'; os.makedirs(D,exist_ok=True); O=D+tag+('hq' if os.environ.get('HQ') else '')+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
HQ='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
def shot(g,n): g.screenshot(path=O+n+'.png',timeout=180000)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo{HQ}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    shot(g,'0seleccion')
    g.click('.ch[data-k=mariposa]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.yo.pos.set(0,0,4); J.el.pos.set(0,0,-3); J.el.hp=999; J.el.hpMax=999; J.el.libre()")
    print('kit', g.evaluate("J.yo.def.kit"), g.evaluate("(window.__duelo.dbg.HABS||{}).maga ? 1 : 0"))
    use="(i,x,z)=>{J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(x,0,z); J.yo.aimDir=J.yo.aimPt.clone().sub(J.yo.pos).setY(0).normalize(); const ok=J.dbg.usarHab(J.yo,J.el,i); J.yo.aimPt=null; J.yo.aimDir=null; return ok}"
    print('fénix', g.evaluate(f"({use})(0,0,-3)"))
    g.evaluate("J.avanza(40,1/60)"); shot(g,'1fenix_vuela')
    g.evaluate("J.avanza(32,1/60)"); print('fénix cae: estado', g.evaluate("[J.el.st, 999-J.el.hp]")); shot(g,'2fenix_cae')
    h0=g.evaluate("J.el.hp"); print('rayo', g.evaluate(f"({use})(1,J.el.pos.x,J.el.pos.z)")); g.evaluate("J.avanza(36,1/60)")
    print('rayo sobre derribada: daño', h0-g.evaluate("J.el.hp"), 'combos', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='combo').map(e=>e.estado+'>'+e.hab)")); shot(g,'3rayo_combo')
    g.evaluate("J.avanza(120,1/60); J.el.libre(); J.el.tenaz=0; J.el.pos.set(0,0,-3)")
    print('prisión', g.evaluate(f"({use})(2,0,-3)")); g.evaluate("J.avanza(62,1/60)"); print('congelada', g.evaluate("+(J.el.congT||0).toFixed(2)"), g.evaluate("J.dbg.MOTOR.reg.slice(-6).map(e=>e.tipo+':'+(e.a||e.quien||'')+':'+(e.dmg||''))"), g.evaluate("[J.el.inv, J.el.st, J.el.pos.z.toFixed(1)]")); shot(g,'4congelada')
    h0=g.evaluate("J.el.hp"); g.evaluate("J.yo.libre(); J.yo.gcd=0; J.yo.sup=100; J.yo.aimPt=J.el.pos.clone(); J.dbg.usarCarta && 0; J.dbg.KITS.maga.sup(J.yo,J.el); J.yo.remate={x:1.6,t:3.5,n:'Lluvia de estrellas',ya:0}; J.yo.aimPt=null")
    for i in range(10): g.evaluate("J.avanza(6,1/60)"); g.wait_for_timeout(120)
    g.wait_for_timeout(1500); g.evaluate("J.avanza(30,1/60)"); print('ulti sobre congelada: daño', h0-g.evaluate("J.el.hp")); shot(g,'5ulti')
    print('combos', g.evaluate("J.dbg.MOTOR.reg.filter(e=>e.tipo==='combo').length"))
    print('ERR',errs[:8]); c.close(); b.close()
