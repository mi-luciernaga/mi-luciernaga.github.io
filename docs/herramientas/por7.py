import sys,threading,http.server,functools,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
P=int(sys.argv[1]); srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g108/'; os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for tag,w,h,m,z in(('cel',390,844,True,2),('pab',1265,599,False,1.5),('pc',1440,860,False,1)):
        e=[]; c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=z,is_mobile=m,has_touch=m,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort()); g=c.new_page(); g.on('pageerror',lambda x:e.append(str(x)[:200])); g.on('response',lambda r:r.status>=400 and e.append(r.url))
        g.goto(f'http://127.0.0.1:{P}/index.html?liviano=0'); g.wait_for_timeout(5000)
        J=g.evaluate; J("document.querySelector('.na').scrollIntoView({block:'center'})"); g.wait_for_timeout(800)
        sh=lambda n:g.screenshot(path=O+tag+'-'+n+'.png')
        J("document.querySelector('[data-na=\"0\"]').click()"); g.wait_for_timeout(3600); sh('a1')
        J("document.querySelector('[data-na=\"1\"]').click()"); g.wait_for_timeout(1500); sh('b1'); g.wait_for_timeout(4200); sh('b2'); g.wait_for_timeout(5000); sh('b3'); g.wait_for_timeout(3000); sh('b4'); g.wait_for_timeout(3700); sh('b5')
        J("document.querySelector('[data-na=\"3\"]').click()"); g.wait_for_timeout(4000); sh('d2')
        J("document.querySelector('.ltr').scrollIntoView({block:'center'})"); g.wait_for_timeout(2500); sh('tw')
        print(tag,'desborde',J("document.querySelector('#nw-portal').scrollWidth-innerWidth"),e); c.close()
    b.close()
