"""g161 · Cuerpos 3D de las habilidades en la arena: lanza cada habilidad y saca una foto a mitad de vuelo y otra en el impacto.
Uso: duelo_cuerpos.py PUERTO pab|cel clase  (HQ=1 para calidad completa con fuego MengTo)"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; CH=sys.argv[3]; HQ=os.environ.get('HQ')=='1'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/g161/'; os.makedirs(D,exist_ok=True); V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
# (índice o 'sup'/'seg', fotos [cuadros], punto de mira relativo)
PLAN={'mariposa':[('atk',[8]),(0,[24,12]),(1,[14,10]),(2,[20]),(3,[20]),('sup',[30,30])],
      'luciernaga':[('atk',[10]),(0,[18,16]),(1,[60,90]),(2,[30,22]),('seg',[14,10]),('sup',[70,25])],
      'polilla':[('atk',[10]),(0,[30]),(1,[40]),(2,[16,8]),(3,[16]),('sup',[44,16])],
      'escarabajo':[('atk',[10]),(0,[12,12]),(1,[16,16]),(2,[14]),(3,[14])],
      'libelula':[('atk',[8]),(0,[10]),(2,[14]),(3,[10]),('sup',[10,40])],
      'mantis':[('atk',[8]),(1,[18]),(2,[10]),('seg',[10]),('sup',[38])]}[CH]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3])); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    riv='mantis' if CH=='escarabajo' else 'escarabajo'
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival={riv}'+('&liviano=0&fijo=1' if HQ else '')); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.click(f'.ch[data-k={CH}]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.el.hp=J.el.hpMax=9999")
    print('cuerpos cargados', g.evaluate("J.dbg.VFX.hayCuerpos()"), 'fuego', g.evaluate("!!J.dbg.FUEGO"))
    for n,(k,frs) in enumerate(PLAN):
        g.evaluate("J.yo.pos.set(-2.2,0,3.4); J.el.pos.set(2.2,0,-1.6); J.el.libre(); J.el.inv=0; J.yo.libre(); J.yo.gcd=0; J.yo.cds={}; J.yo.cds.esq=0; J.yo.segCd=0; J.yo.mun=9; J.yo.sup=100; J.yo.mirarA(J.el)")
        aim="J.yo.aimPt=J.el.pos.clone(); J.yo.aimDir=J.el.pos.clone().sub(J.yo.pos).setY(0).normalize();"
        if k=='atk': g.evaluate(aim+"J.yo.cds.atk=0; J.dbg.atk(J.yo,J.el); J.yo.aimPt=null; J.yo.aimDir=null")
        elif k=='sup': g.evaluate(aim+"J.dbg.KITS[J.yo.def.kit].sup(J.yo,J.el); J.yo.aimPt=null; J.yo.aimDir=null")
        elif k=='seg': g.evaluate(aim+"J.dbg.usarSeg(J.yo,J.el); if(J.yo.cargaS>0){J.yo.cargaS=4; J.yo.bloq=false; J.dbg.SEG.maga.suelta(J.yo,J.el,1); J.yo.cargaS=0;} J.yo.aimPt=null; J.yo.aimDir=null")
        else: g.evaluate(aim+f"J.dbg.usarHab(J.yo,J.el,{k}); J.yo.aimDir=null")
        for m,fr in enumerate(frs):
            g.evaluate(f"J.avanza({fr},1/60)"); g.screenshot(path=D+f'{tag}-{CH}{"-hq" if HQ else ""}-{n}{"abc"[m]}.png',timeout=180000)
        g.evaluate("J.yo.aimPt=null; J.avanza(90,1/60)")
    print('ERR',errs[:6]); c.close(); b.close()
