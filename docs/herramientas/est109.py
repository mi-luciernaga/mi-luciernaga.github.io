"""g109 · estudio: sube varios PDF juntos, abre los juegos con cada materia. Uso: est109.py PUERTO pab|cel|pc reglas|ia"""
import sys,threading,http.server,functools,os,json,re
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]); tag=sys.argv[2]; modo=sys.argv[3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
D='/home/claude/cap/g109/'; os.makedirs(D,exist_ok=True); O=D+tag+'-'+modo+'-'
V={'cel':(390,844,2,1),'pab':(1265,599,1.5,0),'pc':(1600,900,1,0)}[tag]; errs=[]; A='/home/claude/t/apuntes/'
MOCK=json.load(open('/home/claude/t/mock_ia.json')); pedidos=[]
def gapi(r):
    u=r.request.url
    if 'generateContent' in u:
        body=r.request.post_data or ''; pedidos.append((u,len(body),r.request.headers.get('x-firebase-appcheck','')[:20]))
        key='mate' if 'Pitágoras' in body or 'función lineal' in body else 'ana'
        return r.fulfill(status=200,content_type='application/json',body=json.dumps({'candidates':[{'content':{'role':'model','parts':[{'text':json.dumps(MOCK[key],ensure_ascii=False)}]},'finishReason':'STOP'}]}))
    if 'exchangeRecaptchaEnterpriseToken' in u or 'appcheck' in u.lower():
        return r.fulfill(status=200,content_type='application/json',body=json.dumps({'token':'tok-de-prueba','ttl':'3600s'}))
    return r.abort()
FAKE="window.grecaptcha={enterprise:{ready:function(f){f()},render:function(e,o){window.__rc=o;return 'w1'},execute:function(){window.__rc&&window.__rc.callback&&window.__rc.callback('ok');return Promise.resolve('rc-token')}}};"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':V[0],'height':V[1]},device_scale_factor=V[2],is_mobile=bool(V[3]),has_touch=bool(V[3]),service_workers='block')
    c.route('**/*googleapis*/**',gapi); c.route('**/*gstatic*/**',lambda r:r.abort())
    c.route('**/recaptcha/enterprise.js*',lambda r:r.fulfill(status=200,content_type='text/javascript',body=FAKE))
    c.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    g=c.new_page(); g.on('pageerror',lambda e:errs.append('JS '+str(e)[:240])); g.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and '403' not in m.text and errs.append('C '+m.text[:200]))
    sh=lambda n:g.screenshot(path=O+n+'.png'); J=g.evaluate
    g.goto(f'http://127.0.0.1:{P}/index.html?liviano=0'+('&ia=0' if modo=='reglas' else '')); g.wait_for_timeout(7000)
    grupos=[['anatomia','biologia'],['ingles'],['matematica']] if modo=='reglas' else [['anatomia'],['matematica']]
    for gi,gr in enumerate(grupos):
        J("NW_CUADUI.sumar()"); g.wait_for_timeout(900)
        g.set_input_files('input[data-f=file]',[A+n+'.pdf' for n in gr]); g.wait_for_timeout(600)
        if gi==0: sh('01elegidos')
        print('nombre auto:',J("document.getElementById('nwc-n')&&document.getElementById('nwc-n').value"))
        J("document.querySelector('[data-nwc=leer]').click()"); g.wait_for_timeout(1200)
        if gi==0: sh('02leyendo')
        g.wait_for_timeout(7000)
        if gi==0 or modo=='ia': sh('03rev-'+gr[0])
        J("(()=>{const b=document.querySelector('[data-nwc=listo]');b&&b.click()})()"); g.wait_for_timeout(2500)
        info=J("(()=>{const L=NW_CUAD.list();const x=NW_CUAD.get(L[L.length-1].id);return {n:x.n,lang:x.lang,temas:x.temas.map(t=>t.n+':'+t.cards.length+'k/'+(t.preguntas||[]).length+'q/'+(t.pasos||[]).length+'p'+(t.ia?'·IA':'')).join(' | ')}})()")
        print(gr,json.dumps(info,ensure_ascii=False))
    sh('04aprender')
    for cid in J("NW_CUAD.list().map(x=>x.id)"):
        J(f"NW_CUAD.setActive('{cid}')"); g.wait_for_timeout(800); nm=J(f"NW_CUAD.get('{cid}').n")[:12]
        for k in ['est','par','pre','llu','car','due','ord','rom','esc','dec','ave']:
            e0=len(errs); ok=J(f"NW_CJUEGOS.abrir('{k}')"); g.wait_for_timeout(2600)
            txt=J("(()=>{const o=document.getElementById('nwj-ov')||document.querySelector('.nwj-ov');return o?o.innerText.replace(/\\s+/g,' ').slice(0,300):'(sin juego abierto)'})()")
            if k in ('pre','due','dec','ord') : sh(f'g-{cid}-{k}')
            print(' ',nm,k,ok,'|',txt[:260], '| ERR' if len(errs)>e0 else '')
            J("(()=>{try{NW_CJUEGOS.cerrar()}catch(e){}})()"); g.wait_for_timeout(500)
    print('pedidos IA:',len(pedidos),pedidos[:3])
    print('estado IA:',J("window.NW_IA?NW_IA.estado():null"))
    print('ERR',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]; b.close()
