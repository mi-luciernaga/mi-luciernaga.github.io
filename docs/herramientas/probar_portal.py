import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
P=int(sys.argv[1]); srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g105/po-'
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for tag,w,h,m in(('cel',390,844,True),('pc',1440,860,False)):
        e=[]; c=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort()); g=c.new_page(); g.on('pageerror',lambda x:e.append(str(x)[:200])); g.on('response',lambda r:r.status>=400 and e.append(r.url)); g.goto(f'http://127.0.0.1:{P}/index.html?liviano=0'); g.wait_for_timeout(5000); g.screenshot(path=O+tag+'-1.png')
        H=g.evaluate("document.querySelector('#nw-portal').scrollHeight"); print(tag,H,'desborde',g.evaluate("document.querySelector('#nw-portal').scrollWidth-innerWidth"))
        n=1
        for sel in('.pz-s.es','.vt-c.es','.hs','.vt-c.ar','.pz-l'):
            n+=1; g.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block:'center'}})"); g.wait_for_timeout(700)
            if sel=='.vt-c.es': g.evaluate("document.querySelector('.vt-c.es [data-vi=\"3\"]').click()")
            if sel=='.hs': g.evaluate("document.querySelector('[data-hi=\"2\"]').click()")
            if sel=='.vt-c.ar': g.evaluate("document.querySelector('.vt-c.ar [data-vm=\"1\"]').click()") 
            g.wait_for_timeout(900); g.screenshot(path=O+f'{tag}-{n}.png')
        print(e); c.close()
    b.close()
