"""Peleas con los 6 campeones en la app real (Firebase cortado). Uso: camp.py SITIO SALIDA PUERTO cel|pc"""
import sys,os,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
root,out,port,tag=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; os.makedirs(out,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=root)); threading.Thread(target=srv.serve_forever,daemon=True).start()
errs=[];mob=tag=='cel'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    ctx=b.new_context(viewport={'width':390,'height':844} if mob else {'width':1366,'height':900},device_scale_factor=2 if mob else 1,is_mobile=mob,has_touch=mob,service_workers='block')
    ctx.route('**/*googleapis*/**',lambda r:r.abort()); ctx.route('**/*gstatic*/**',lambda r:r.abort())
    ctx.add_init_script("try{localStorage.setItem('a1:portal:v1',JSON.stringify({t:1,via:'x'}))}catch(e){}")
    pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append('JS '+str(e)[:250]+' @ '+(e.stack or '')[:300])); pg.on('response',lambda r:r.status>=400 and errs.append(f'HTTP {r.status} {r.url}'))
    shot=lambda n:pg.screenshot(path=f'{out}/{tag}-{n}.png')
    pg.goto(f'http://127.0.0.1:{port}/index.html?arenas'); pg.wait_for_timeout(8000)
    fr=[f for f in pg.frames if 'arenas/index.html' in f.url][0]
    fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/A pelear!/.test(x.textContent)&&x.closest('.pb-bono,.hoja,[class*=hoja]')); b&&b.click(); try{NW_ARENA.bonoVisto&&NW_ARENA.bonoVisto()}catch(e){} })()")
    PAR=[('guardiana','maga'),('agil','fuerte'),('sanadora','domadora')]
    for i,(a,c) in enumerate(PAR):
        pg.evaluate("""(a)=>{const T=NW_TORNEO,s=T._st();s.lv=10;s.fu=9;s.ag=8;s.ra=9;s.vi=9;s.ty=a;s.tyT=0;s.w=12;s.l=5;s.hs=['espada','raices','meteoros','tormenta','rodamiento','estrellas'];T.estado();s.entNuevo=1;s.pend=null;localStorage.setItem('a1:nw:torneo',JSON.stringify(s));}""",a)
        pg.wait_for_timeout(1800)
        if i==0: fr.evaluate("pintarHub&&pintarHub()"); pg.wait_for_timeout(2000); shot('0arenas')
        fr.evaluate("Torneo.abrir()"); pg.wait_for_timeout(2500)
        if i==0:
            shot('1tocon'); fr.evaluate("document.getElementById('tzTyBox').click()"); pg.wait_for_timeout(1500); shot('2tipo'); fr.evaluate("document.querySelector('#tzTipo .acc .cl').click()")
        fr.evaluate("(()=>{const b=[...document.querySelectorAll('#sTorneo button')].filter(b=>b.offsetParent).find(x=>/pelear/i.test(x.textContent)); b.click()})()"); pg.wait_for_timeout(2500)
        if i==0: shot('3rivales')
        # rival del tipo que quiero
        ok=fr.evaluate("""(c)=>{const b=[...document.querySelectorAll('#tzRivL .tzr')]; b[0].querySelector('button').click(); return b.length}""",c); pg.wait_for_timeout(3500)
        # se fuerza el tipo de la rival en el dibujo y se recorren momentos elegidos
        fr.evaluate("""([a,c])=>{const R=Torneo._R(); window.__par=[a,c]; const U=R.res.U; U.A0.ty=a; U.B0.ty=c; CAMP.pide(c);}""",[a,c]); pg.wait_for_timeout(1500); shot(f'p{i}-0')
        M=[('tiros',"e.k==='tiros'&&e.nB>=2",[700]),('golpe',"e.k==='golpe'&&e.b==='B0'&&!e.tajo&&!e.esq",[420,250]),('tajo',"e.k==='golpe'&&e.tajo===1",[350,300,400]),('onda',"e.k==='golpe'&&e.tajo===2",[700]),('hech',"e.k==='hech'&&e.a==='A0'",[900,900]),('ultiB',"e.k==='hech'&&e.a==='B0'",[900,900]),('def',"e.k==='ult'",[900,900]),('bloq',"e.bloq&&e.b==='B0'",[600])]
        for nom,cond,ts in M:
            f=fr.evaluate("""([cond,a,c])=>{const R=Torneo._R(),f=new Function('e','return '+cond),A={ln:'Tú',av:'',b:[],hs:['espada','raices','meteoros','tormenta','rodamiento','estrellas'],f:{lv:10,fu:9,ag:8,ra:9,vi:9,arm:[],pet:['abeja'],tal:[],ty:a},u:'cometa'},B={ln:'Rival',av:'',b:[],hs:['avispitas','pluma','chasquido','vortice','solar'],f:{lv:10,fu:9,ag:8,ra:9,vi:9,arm:[],pet:['raton'],tal:[],ty:c},u:'cometa'};
              for(let s=1;s<600;s++){const r=Torneo.simular(A,B,s+a.length*50);const i=r.ev.findIndex(e=>{try{return f(e)}catch(x){return 0}});if(i>0){R.res=r;R.i=i-1;R.e=null;R.hp=Object.assign({},r.ev[i-1].hp);R.ko='';R.fin=false;R.air={};R.alt={};R.ult=0;R.muroV={};R.invV={};return r.ev[i].k+':'+(r.ev[i].sp||'')}}return null}""",[cond,a,c])
            if not f: print('sin',nom); continue
            for j,ms in enumerate(ts): pg.wait_for_timeout(ms); shot(f'p{i}-{nom}{j}')
            pg.wait_for_timeout(900)
        print(a,c,fr.evaluate("JSON.stringify([Torneo._R().res.U.A0.ty,CAMP.ok(Torneo._R().res.U.A0.ty),CAMP.ok(Torneo._R().res.U.B0.ty)])"))
        fr.evaluate("document.getElementById('tzSkip').click()"); pg.wait_for_timeout(1500); shot(f'p{i}-ko'); pg.wait_for_timeout(6500); shot(f'p{i}-fin')
        fr.evaluate("(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(x=>/^Volver$/.test(x.textContent.trim())); b&&b.click()})()"); pg.wait_for_timeout(1500)
    b.close()
print('ERRORES',len(errs)); [print(' ',e) for e in dict.fromkeys(errs)]
