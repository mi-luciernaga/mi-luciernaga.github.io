import sys,threading,http.server,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
P=int(sys.argv[1]); srv=http.server.ThreadingHTTPServer(('127.0.0.1',P),functools.partial(Q,directory='/home/claude/repo')); threading.Thread(target=srv.serve_forever,daemon=True).start(); O='/home/claude/cap/g106/po-'
import os; os.makedirs('/home/claude/cap/g106',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for tag,w,h,m,z in(('cel',390,844,True,2),('pab',1265,599,False,1.5),('pc',1440,860,False,1)):
        if len(sys.argv)>2 and tag not in sys.argv[2:]: continue
        e=[]; c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=z,is_mobile=m,has_touch=m,service_workers='block'); c.route('**/*googleapis*/**',lambda r:r.abort()); c.route('**/*gstatic*/**',lambda r:r.abort()); g=c.new_page(); g.on('pageerror',lambda x:e.append(str(x)[:200])); g.on('response',lambda r:r.status>=400 and e.append(r.url)); g.goto(f'http://127.0.0.1:{P}/index.html?liviano=0'); g.wait_for_timeout(5000); g.screenshot(path=O+tag+'-1.png')
        print(tag,g.evaluate("document.querySelector('#nw-portal').scrollHeight"),'desborde',g.evaluate("document.querySelector('#nw-portal').scrollWidth-innerWidth"))
        J=lambda s:g.evaluate(s); V=lambda s,b='center':(J(f"document.querySelector('{s}').scrollIntoView({{block:'{b}'}})"),g.wait_for_timeout(700))
        V('.na')
        J("document.querySelector('[data-na=\"0\"]').click()"); g.wait_for_timeout(1300); g.screenshot(path=O+tag+'-na0.png')
        for k,t in(('1',2900),('2',3600),('3',4600),('5',6500),('7',7400),('8',5000)): g.wait_for_timeout(t); g.screenshot(path=O+f'{tag}-na{k}.png')
        V('.ah'); g.wait_for_timeout(2600); g.screenshot(path=O+tag+'-ah.png')
        V('.vt-c.ar'); J("document.querySelector('.vt-c.ar [data-vi=\"6\"]').click()"); g.wait_for_timeout(2700); V('.vt-c.ar'); g.screenshot(path=O+tag+'-lu.png'); g.wait_for_timeout(1700)
        if tag=='pc': g.locator('.lc').screenshot(path=O+'lucir.png')
        print(e); c.close()
    b.close()
