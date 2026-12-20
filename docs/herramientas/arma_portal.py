import re
P='/home/claude/repo/js/portal.js'; s=open(P,encoding='utf8').read(); H=open('/home/claude/t/hist.js',encoding='utf8').read(); C=open('/home/claude/t/hist.css',encoding='utf8').read()
H=re.sub(r'(\d\.\d)00(?!\d)',r'\1',H); C=re.sub(r'(\d?\.\d+?)0+(?=[a-z%,);\s])',r'\1',C)
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
i=s.index('/* ---- nadie estudia solo'); j=s.index('function toca(t)'); s=s[:i]+H+s[j:]
k=s.index(" +'.hs{display:flex"); e=s.index(" +'@media(max-width:860px){.pz-s.pz-s"); s=s[:k]+s[e:]
s=re.sub(r"\.hs\{padding:17px 13px.*?gap:8px\}\}@media",'}@media',s); s=s.replace(',.hs-x.en{animation:none}','{animation:none}')
r("function puerta(","var NCSS="+repr(C.replace('\n','')).replace("\\'","'")+";\nfunction puerta(") if "'" not in C else None
r("function q(s){return root","EST+=NCSS;\nfunction q(s){return root")
r("if(b=t.closest('[data-hi]')){verH(b.closest('.hs'),+b.getAttribute('data-hi'));return 1}","if(b=t.closest('[data-na]')){naIr(b.getAttribute('data-na'));return 1}if(b=t.closest('[data-lc]')){var y=b.getAttribute('data-lc').split('.');LU_.m=1;LU_.v[+y[0]]=+y[1];lcPinta(+y[0]);return 1}")
r("g.src=vfo(L[i][0]);g.alt=L[i][1];g.classList.add('en');","lcPone(c,L[i][0]==='lucir');if(L[i][0]!=='lucir')g.src=vfo(L[i][0]);g.alt=L[i][1];g.classList.add('en');")
r("var p=new Image();p.src=vfo(L[(i+1)%n][0])","if(L[(i+1)%n][0]!=='lucir'){var p=new Image();p.src=vfo(L[(i+1)%n][0])}")
r("'Portadas, marcos, íconos y estandartes para tu tarjeta de jugador.'","'Portada, marco, ícono y estandarte: toca cualquiera y mira cómo cambia tu tarjeta.'")
r("+vit('es')+historia()+","+vit('es')+"); r(" +'<div class=\"pz-cu\">"," +historia()+'<div class=\"pz-cu\">")
r("<section class=\"pz-s ar\"><div class=\"pz-hh\"><span>Arenas</span><h2>Pelea, colecciona y lúcete</h2></div>'","<section class=\"pz-s ar\">'+cartel()+torre()")
r("width=\"640\" height=\"640\"></span><span class=\"pz-x\">","width=\"640\" height=\"640\">'+(cls==='es'?'<span class=\"pz-av\"></span>':'')+'</span><span class=\"pz-x\">")
r("<button type=\"button\" class=\"pz-go2\" data-act=\"arenas\">Entrar a las Arenas '+FL+'</button></section></div>'}","<button type=\"button\" class=\"pz-go2\" data-act=\"arenas\">Entrar a las Arenas '+FL+'</button></section></div>'}")
r("act(t.getAttribute('data-act'))});view('home')}","act(t.getAttribute('data-act'))});view('home');mira()}")
s=s.replace("'.webp?v=g104\" alt=\"\" width=\"640\"","'.webp?v=g106\" alt=\"\" width=\"640\"")
r("'m_'+x[0]","'m_'+x[0]") if "'m_'+x[0]" in s else None
s=s.replace("img/portal/m_'+x[0]+'.webp?v=g105","img/portal/m_'+x[0]+'.webp?v=g106")
s=s.replace("Sube un PDF, fotos o texto:","Sube un PDF, un texto o una planilla:")
s=s.replace("y la historia del apoyo entre amigos)","y la historia del apoyo entre amigos ·\n   g106: la historia se cuenta sola, cartel grande de Arenas y Lúcete por piezas)",1)
s=s.replace("LIVIANO a propósito: sin desenfoques, mezclas de luz ni animaciones que no terminan","LIVIANO a propósito: sin desenfoques ni mezclas de luz; lo que se mueve usa solo transform y opacity, y se frena si no se ve")
open(P,'w',encoding='utf8').write(s)
