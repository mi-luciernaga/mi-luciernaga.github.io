"""g151 · Prueba de celdas, pilares, motor de reglas, aguante, torreta. Uso: duelo_celdas.py PUERTO cel|pab [personaje]"""
import sys,threading,http.server,functools,os,json
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; CH=sys.argv[3] if len(sys.argv)>3 else 'mariposa'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/celdas/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'+CH+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
HQ='&liviano=0&fijo=1' if os.environ.get('HQ') else ''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]))
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=escarabajo{HQ}'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click(f'.ch[data-k={CH}]'); g.wait_for_timeout(300); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(20,1/60)")
    r=g.evaluate("""(()=>{const J=window.__duelo,d=J.dbg; const ok=d.usarHab(J.yo,J.el,0); return {prep:+J.prep.toFixed(2), habEnPrep:ok, yo:[J.yo.pos.x,J.yo.pos.z].map(v=>+v.toFixed(1)), el:[J.el.pos.x,J.el.pos.z].map(v=>+v.toFixed(1)), pilares:d.ROCAS.length}})()""")
    print('prep',r); g.screenshot(path=O+'1celda.png',timeout=120000)
    # intenta salir de la celda caminando 1,5 s
    g.evaluate("J.yo.pos.z-=6; J.avanza(2,1/60)"); print('celda frena', g.evaluate("+J.yo.pos.distanceTo(J.dbg.CELDA.yo).toFixed(2)"))
    g.evaluate("J.avanza(170,1/60)"); print('abre', g.evaluate("[+J.prep.toFixed(2), J.dbg.MOTOR.reg.filter(e=>e.tipo==='abre').length]"))
    g.screenshot(path=O+'2abre.png',timeout=120000)
    # línea de visión: pilar (6,-4) entre (6,-1) y (6,-7)
    print('vista', g.evaluate("[J.dbg.vista({x:6,z:-1},{x:6,z:-7}), J.dbg.vista({x:0,z:-1},{x:0,z:-7})]"))
    # bala contra pilar: jugadora detrás de un pilar, la rival dispara
    g.evaluate("J.botOff=true; J.yo.pos.set(6,0,-1); J.el.pos.set(6,0,-7); J.el.cara=0; const h0=J.yo.hp; window._h0=h0; J.dbg.atk(J.el,J.yo); J.avanza(60,1/60)")
    print('bala tapada (vida igual)', g.evaluate("[window._h0, J.yo.hp]"))
    # cooldown estricto y gcd
    g.evaluate("for(const k in J.yo.cds) J.yo.cds[k]=0; J.yo.gcd=0; J.yo.libre(); J.yo.pos.set(0,0,3); J.el.pos.set(0,0,-3)")
    print('cd', g.evaluate("[J.dbg.usarHab(J.yo,J.el,0), J.dbg.usarHab(J.yo,J.el,1), +J.yo.gcd.toFixed(2), +J.yo.cds.h0.toFixed(1)]"))
    g.evaluate("J.avanza(60,1/60)"); print('reusar h0 en recarga', g.evaluate("J.dbg.usarHab(J.yo,J.el,0)"))
    # torreta (maga h3)
    if CH=='mariposa':
        g.evaluate("J.avanza(40,1/60); J.yo.gcd=0; J.yo.libre(); J.yo.aimPt=J.dbg.V3(2,0,0); window._ok=J.dbg.usarHab(J.yo,J.el,3); J.yo.aimPt=null; J.avanza(40,1/60)")
        print('torreta', g.evaluate("[window._ok, J.dbg.INVOC.length, J.yo.cds.h3>10]"))
        g.evaluate("window._e0=J.el.hp; J.avanza(120,1/60)"); print('torreta pega', g.evaluate("[window._e0, J.el.hp]"))
        g.screenshot(path=O+'3torreta.png',timeout=120000)
        g.evaluate("J.avanza(300,1/60)"); print('torreta se va', g.evaluate("J.dbg.INVOC.length"))
    # aguante: 4 golpes fuertes seguidos quiebran
    g.evaluate("J.el.libre(); J.el.tenaz=0; J.el.ag=0; J.el.aturT=0; J.el.hp=999; for(let i=0;i<4;i++){J.el.inv=0; J.el.recibir(1,J.yo,'fuerte')} J.avanza(2,1/60)")
    print('aguante', g.evaluate("[Math.round(J.el.ag), +(J.el.aturT||0).toFixed(2), +(J.el.tenaz||0).toFixed(2)]"))
    g.screenshot(path=O+'4quebrada.png',timeout=120000)
    g.evaluate("J.el.aturT=0; J.el.libre(); J.el.inv=0; J.dbg.aturdir(J.el,1,J.yo)"); print("tenaz: aturdida de 1 s queda en", g.evaluate("+(J.el.aturT||0).toFixed(2)"))
    print('registro', g.evaluate("(()=>{const r=J.dbg.MOTOR.reg; const c={}; r.forEach(e=>c[e.tipo]=(c[e.tipo]||0)+1); return c})()"))
    print('ERR',errs[:8]); c.close(); b.close()
