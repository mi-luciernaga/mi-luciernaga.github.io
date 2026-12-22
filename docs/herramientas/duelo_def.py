"""g142 · disparo caminando, guardia, parada, esquive perfecto, contra, rondas y combo. Uso: duelo_def.py PUERTO pab|cel [campeón]"""
import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; CH=sys.argv[3] if len(sys.argv)>3 else 'mariposa'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/duelo/'; O=D+'def-'+tag+'-'+CH+'-'; V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0)}[tag]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),record_video_dir=D+'viddef_'+tag,record_video_size={'width':V[0],'height':V[1]})
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:300])); g.on('console',lambda m: errs.append('C '+m.text[:200]) if m.type=='error' else None)
    g.goto(f'http://127.0.0.1:{P}/duelo/index.html?rival=libelula'); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
    g.screenshot(path=O+'0ini.png')
    g.click(f'.ch[data-k={CH}]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
    J="window.__duelo"; E=lambda s: g.evaluate(s); K=g.keyboard; W=g.wait_for_timeout
    def atq():   # g153 · el básico de PC es el clic izquierdo hacia el puntero (en celular, el botón)
        if tag=='cel': g.locator('#bAtk').dispatch_event('pointerdown',{'pointerId':3,'pointerType':'touch','isPrimary':True}); g.locator('#bAtk').dispatch_event('pointerup',{'pointerId':3,'pointerType':'touch','isPrimary':True}); return
        xy=E(J+".scrP("+J+".el.pos.x,"+J+".el.pos.z)"); g.mouse.click(xy[0],xy[1])
    E(J+".botOff=1;"+J+".el.pos.set(0,0,-4);"+J+".el.hp=9999")
    K.down('KeyD'); W(700); m0=E(J+".yo.mun"); atq(); W(60); atq(); W(200)
    print('disparo caminando: mun',m0,'->',E(J+".yo.mun"),'st',E(J+".yo.st"),'vel',round(E(J+".yo.vel.length()"),1),'balas',E(J+".dbg.R && 1"))
    g.screenshot(path=O+'1camina.png'); K.up('KeyD'); W(900)
    pon="const y="+J+".yo,e="+J+".el; e.pos.set(y.pos.x,0,y.pos.z-1.5); e.cara=0; y.cara=Math.PI; e.libre();"
    # bloqueo normal (guardia larga antes del golpe)
    E(pon); K.down('ShiftLeft'); W(500); h0=E(J+".yo.hp"); E("window.KITSx&&0"); E(J+".dbg.atk("+J+".el,"+J+".yo)"); W(700); print('bloqueo: st',E(J+".yo.st"),'daño',h0-E(J+".yo.hp"),'energía',round(E(J+".yo.gE"))); g.screenshot(path=O+'2guardia.png'); K.up('ShiftLeft'); W(800)
    # parada perfecta: el golpe sale y la guardia entra justo antes
    E(pon); h0=E(J+".yo.hp"); E(J+".dbg.atk("+J+".el,"+J+".yo)"); W(int(E(J+".el.acc?Math.max(0,("+J+".el.acc.corte-.12)*1000):150"))); K.down('ShiftLeft'); W(350); g.screenshot(path=O+'3parada.png')
    print('parada: daño',h0-E(J+".yo.hp"),'rival',E(J+".el.st"),'contra',round(E(J+".yo.contra||0"),2)); K.up('ShiftLeft'); W(1200)
    # esquive perfecto
    E(pon); E(J+".dbg.atk("+J+".el,"+J+".yo)"); W(int(E(J+".el.acc?Math.max(0,("+J+".el.acc.corte-.15)*1000):120"))); K.press('Space'); W(400); print('esquive: contra',round(E(J+".yo.contra||0"),2)); W(1000)
    # combo y rondas
    E(pon+"e.hp=60;e.hpMax=60;")
    for i in range(8): atq(); W(260)
    print('combo',E(J+".cmb")); g.screenshot(path=O+'4combo.png')
    E(J+".el.hp=1"); 
    for i in range(10):
        atq(); W(300)
        if E(J+".fin"): break
    print('marca',E(J+".marca")); W(3400)
    try:
        g.wait_for_selector('.mejoras .mj',timeout=15000); W(700); g.screenshot(path=O+'5mejoras.png',timeout=120000); print('mejoras', g.locator('.mejoras .mj b').all_inner_texts()); g.locator('.mejoras .mj').first.click()
    except Exception as ex: print('sin mejoras', str(ex)[:900])
    W(3200); print('ronda',E(J+".ronda"),'on',E(J+".on")); g.screenshot(path=O+'5ronda2.png')
    print('ERR',errs[:6]); c.close(); b.close()
