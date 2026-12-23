"""g161 · Barrido: lanza TODAS las habilidades (básico, Q E R F, Z, V, 2.º clic) de las 6 clases y junta errores. Uso: duelo_barrido.py PUERTO"""
import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
P=int(sys.argv[1])
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    CL=sys.argv[2:] or ['escarabajo','libelula','mariposa','luciernaga','polilla','mantis']
    for ch in CL:
        b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        errs=[]; c=b.new_context(viewport={'width':900,'height':500}); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)[:200]))
        riv='mantis' if ch=='escarabajo' else 'escarabajo'
        g.goto(f"http://127.0.0.1:{P}/duelo/index.html?rival={riv}", timeout=120000); g.wait_for_function("!document.getElementById('bIni').disabled",timeout=180000)
        g.click(f'.ch[data-k={ch}]'); g.click('#bIni'); g.wait_for_function('window.__duelo && window.__duelo.on',timeout=300000)
        g.evaluate("J=window.__duelo; J.pausa=true; J.avanza(170,1/60); J.botOff=true; J.el.hp=J.el.hpMax=9999; J.yo.hp=J.yo.hpMax=9999")
        r=g.evaluate("""(()=>{ const out=[]; const reset=()=>{J.yo.pos.set(0,0,1); J.el.pos.set(0,0,-1); J.el.libre(); J.el.inv=0; J.yo.libre(); J.yo.gcd=0; J.yo.cds={}; J.yo.cds.esq=0; J.yo.segCd=0; J.yo.mun=9; J.yo.iden=100; J.yo.sup=100; J.yo.aimPt=J.el.pos.clone(); J.yo.aimDir=J.dbg.V3(0,0,-1);};
          const dmg=()=>J.dbg.MOTOR.reg.filter(e=>e.tipo==='daño'&&e.a===J.el.def.n).reduce((s,e)=>s+e.dmg,0);
          const prueba=(n,fn)=>{ reset(); const h=dmg(); let ok; try{ ok=fn(); }catch(e){ out.push(n+': ERROR '+e.message); return; } J.yo.aimDir=null; J.avanza(150,1/60); out.push(n+' '+(dmg()-h)); J.avanza(60,1/60); };
          prueba('básico',()=>{J.yo.cds.atk=0; J.dbg.atk(J.yo,J.el);});
          for(let i=0;i<4;i++) prueba(J.dbg.HABS[J.yo.def.kit][i].n,()=>J.dbg.usarHab(J.yo,J.el,i));
          prueba('Z',()=>J.dbg.usarIden? J.dbg.usarIden(J.yo): 0);
          prueba('V',()=>J.dbg.KITS[J.yo.def.kit].sup(J.yo,J.el));
          prueba('2.º clic',()=>{ J.dbg.usarSeg(J.yo,J.el); if(J.yo.cargaS>0){J.yo.cargaS=0; J.dbg.SEG.maga.suelta(J.yo,J.el,1);} });
          return out; })()""")
        print(ch, '|', ' · '.join(r), flush=True); print('   ERR', errs[:5], flush=True); c.close(); b.close()
