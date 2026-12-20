"""g110 · juegos: Lluvia cae y tiene 3 velocidades, vidas en Cartas y Ordena, Escuchar solo en idiomas, ¿Qué practicas?, IA corrige «Dilo en voz alta». Uso: est110.py PUERTO cel|pab|pc"""
import sys,threading,http.server,functools,os,json
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g110/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'
V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]; A='/home/claude/t/apuntes/'
MOCK=json.load(open('/home/claude/t/mock_ia.json'))
EVAL={'ok':True,'nota':78,'bien':'Dijiste que es el hueso más largo y que está en el muslo.','falta':'Podrías sumar que es un hueso largo de la pierna.','modelo':'El fémur es el hueso más largo del cuerpo; está en el muslo, entre la cadera y la rodilla.'}
def gapi(r):
    u=r.request.url
    if 'generateContent' in u:
        body=r.request.post_data or ''
        j=EVAL if 'dijo el alumno' in body else MOCK['mate' if 'Pitágoras' in body else 'ana']
        return r.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'role':'model','parts':[{'text':json.dumps(j,ensure_ascii=False)}]},'finishReason':'STOP'}]}))
    if 'appcheck' in u.lower(): return r.fulfill(status=200,content_type='application/json',body=json.dumps({'token':'t','ttl':'3600s'}))
    return r.abort()
FAKE="window.grecaptcha={enterprise:{ready:function(f){f()},render:function(e,o){window.__rc=o;return 'w1'},execute:function(){window.__rc&&window.__rc.callback&&window.__rc.callback('ok');return Promise.resolve('rc')}}};"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',gapi); c.route('**/*gstatic*/**',lambda r:r.abort()); c.route('**/recaptcha/enterprise.js*',lambda r:r.fulfill(status=200,content_type='text/javascript',body=FAKE))
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:240])); g.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and '403' not in m.text and errs.append('C '+m.text[:200]))
    sh=lambda n:g.screenshot(path=O+n+'.png'); J=g.evaluate; W=g.wait_for_timeout
    g.goto(f'http://127.0.0.1:{P}/index.html?liviano=0&ia=0'); W(6000)
    for n in ['anatomia','ingles']:
        J("NW_CUADUI.sumar()"); W(800); g.set_input_files('input[data-f=file]',A+n+'.pdf'); J("document.querySelector('[data-nwc=leer]').click()"); W(5000); J("document.querySelector('[data-nwc=listo]').click()"); W(2000)
    ids=J("NW_CUAD.list().map(x=>x.id)"); ana,ing=ids[0],ids[1]
    J(f"NW_CUAD.setActive('{ana}')"); J("try{v34Go('juegos')}catch(e){}"); W(1500); sh('01juegos')
    print('hub anatomía: escucha?',J("!!document.querySelector('#nwj-sec [data-g=esc]')"),'| selector práctica:',J("!!document.getElementById('nwj-prac')"))
    t2=J(f"NW_CUAD.get('{ana}').temas[1].id"); g.select_option('#nwj-prac',t2); W(500)
    print('prac guardada:',J(f"NW_RITMO.practica('{ana}')"),'| elegir solo ese tema:',J(f"(()=>{{const c=NW_CUAD.get('{ana}');return [...new Set(NW_RITMO.elegir(c,8).map(k=>k.tema))]}})()"),'esperado',t2)
    g.select_option('#nwj-prac','todo'); W(300)
    # Estudiar sin Escuchar
    J("NW_CJUEGOS.abrir('est')"); W(1200); print('estudiar anatomía tiene Escuchar:',J("!!document.querySelector('#nwj-ov [data-nwj=voz]')")); J("NW_CJUEGOS.cerrar()"); W(400)
    # Lluvia
    J("NW_CJUEGOS.abrir('llu')"); W(600)
    y0=J("(()=>{const b=document.querySelector('#nwj-ov .nwj-drop');return b.getBoundingClientRect().top})()"); W(1500)
    y1=J("(()=>{const b=document.querySelector('#nwj-ov .nwj-drop');return b.getBoundingClientRect().top})()")
    print('lluvia: la carta baja',round(y1-y0),'px en 1,5 s | botones velocidad',J("document.querySelectorAll('#nwj-ov .nwj-vel button').length")); sh('02lluvia')
    J("document.querySelector('#nwj-ov [data-nwj=llvel][data-v=rapida]').click()"); W(300)
    a0=J("(()=>{const a=document.querySelector('#nwj-ov .nwj-drop').getAnimations()[0];return a?a.effect.getTiming().duration:0})()"); print('lluvia rápida dura',a0,'ms | guardada',J("localStorage.getItem('nwj:llvel')"))
    J("localStorage.removeItem('nwj:llvel');NW_CJUEGOS.cerrar()"); W(400)
    # Cartas con vidas: forzar fallas
    J("NW_CJUEGOS.abrir('car')"); W(2500)
    v=J("""(()=>{const r=NW_CJUEGOS.estado().r;const d=r.deck;const pares={};d.forEach((x,i)=>{(pares[x.k.id]=pares[x.k.id]||[]).push(i)});
      const k=Object.keys(pares);const a=pares[k[0]],bb=pares[k[1]];
      const tap=i=>document.querySelector('#nwj-ov .nw3-cm[data-i="'+i+'"]').click();
      return {vmax:r.vmax,a:a,b:bb}})()"""); print('cartas: vidas',v['vmax'])
    # ver todas: abrir a[0] y b[0] (no pareja), luego otra vez a[0] y b[1]? -> falla porque pareja de a[0] ya vista? hacemos ver a[1] y b[0]... simplificado: marcar todas vistas
    J("(()=>{const r=NW_CJUEGOS.estado().r;r.deck.forEach((x,i)=>r.seen[i]=1)})()")
    a,bb=v['a'],v['b']
    for k in range(6):
        J(f"document.querySelector('#nwj-ov .nw3-cm[data-i=\"{a[0]}\"]').click()"); W(150); J(f"document.querySelector('#nwj-ov .nw3-cm[data-i=\"{bb[0]}\"]').click()"); W(250)
        if k==1: sh('03cartas-vidas')
    print('  después de 6 fallas sabidas: vidas',J("(NW_CJUEGOS.estado().r||{}).vidas"),'| pantalla:',J("(document.getElementById('nwj-ov')||{}).innerText?.replace(/\\s+/g,' ').slice(0,90)")); W(1800)
    print('  terminó:',J("NW_CJUEGOS.estado().v")); J("NW_CJUEGOS.cerrar()"); W(400)
    # Ordena con vidas
    J("NW_CJUEGOS.abrir('ord')"); W(2500)
    for k in range(3):
        J("(()=>{const r=NW_CJUEGOS.estado().r,x=r.q[r.i];x.slots=x.partes.map(()=>null);x.pila=[];x.res=null;const ids=x.chips.filter(c=>c.pos>=0).map(c=>c.id).reverse();ids.forEach((id,i)=>{x.slots[i]=id});NW_CJUEGOS.pintar&&0})()")
        J("(()=>{const b=document.querySelector('#nwj-ov [data-nwj=o-rev]');if(b){b.disabled=false;b.click()}})()"); W(400)
        if k==0: sh('04ordena-vidas')
    print('ordena: vidas',J("(NW_CJUEGOS.estado().r||{}).vidas"),'| estado',J("NW_CJUEGOS.estado().v")); W(1600); J("NW_CJUEGOS.cerrar()"); W(400)
    # Dilo en voz alta con IA (escrito)
    J("history.replaceState(null,'',location.pathname+'?liviano=0')"); 
    J("NW_CJUEGOS.abrir('dec')"); W(2500)
    print('dec pestañas (anatomía):',J("[...document.querySelectorAll('#nwj-ov .nwv-tabs button')].map(b=>b.textContent)"))
    J("(()=>{const r=NW_CJUEGOS.estado().r;r.escribir=1})()"); J("NW_CJUEGOS.cerrar()"); W(300); J("NW_CJUEGOS.abrir('dec')"); W(800)
    J("(()=>{const b=document.querySelector('#nwj-ov [data-nwj=v-esc]');b&&b.click()})()"); W(400)
    g.fill('#nwj-in','Es el hueso más largo del cuerpo y está en el muslo'); J("document.querySelector('#nwj-ov [data-nwj=v-rev]').click()"); W(300); sh('05dilo-esperando'); W(2500)
    print('dec IA:',J("(document.querySelector('#nwj-ov .nwv-ia')||{}).innerText?.replace(/\\s+/g,' ').slice(0,200)")); sh('06dilo-ia')
    J("NW_CJUEGOS.cerrar()"); W(400)
    # Brave: error network
    J("NW_CJUEGOS.abrir('dec')"); W(800)
    # Inglés: escuchar sí
    J(f"NW_CUAD.setActive('{ing}')"); W(800); J("try{v34Go('juegos')}catch(e){}"); W(1000)
    print('hub inglés: escucha?',J("!!document.querySelector('#nwj-sec [data-g=esc]')"))
    J("NW_CJUEGOS.abrir('est')"); W(1200); print('estudiar inglés tiene Escuchar:',J("!!document.querySelector('#nwj-ov [data-nwj=voz]')")); J("NW_CJUEGOS.cerrar()"); W(400)
    print('ERR',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]; b.close()
