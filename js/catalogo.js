/* Mi Luciérnaga · CATÁLOGO ÚNICO (Etapa A)
   Todos los objetos de la app en un solo lugar, con UNA escala de rareza (1 a 7).
   En la Etapa A solo LEE lo que ya existe (no cambia precios, rarezas ni dibujos):
   reproduce exactamente la rareza que hoy muestra cada tarjeta.

   Códigos (los mismos de siempre; viajan en regalos y perfiles, NO cambiarlos):
     o:<id> accesorio (cabeza)   r:<id> ropa       w:<id> alas        p:<id> objeto premium
     f:<id> marco                b:<id> fondo (viejo: desde el 8/12 se lee como su luz)      s:<id> regalo de cariño / sticker
     l:<id> luz (el foquito de la luciérnaga, 8/12)
     fr:<id> frase de apoyo      h:<id> hechizo de arena (todavía no se venden: Etapa G)

   Uso:
     NW_CAT.all()          → lista completa [{code,t,id,n,p,q,slot,gift,regalable,...}]
     NW_CAT.get('o:crown') → un objeto      NW_CAT.q('o:crown') → rareza 1–7
     NW_CAT.rar(6)         → {q:6,n:'Legendaria',c:'#FFC23D',tk:'var(--rar-6)',mv:'l'}
     NW_CAT.byType('r')    → solo ropa       NW_CAT.check() → reporte de consistencia
   Rareza: 1 Común · 2 Poco común · 3 Especial · 4 Rara · 5 Épica · 6 Legendaria · 7 Mítica
   mv = cuánto se mueve: '' quieto · e (épica, poquito) · l (legendaria, más) · m (mítica, completo) */
(function(){'use strict';
if(window.NW_CAT)return;
var RAR=[null,
 {q:1,k:'comun',n:'Común',c:'#B9C7C0',mv:''},
 {q:2,k:'poco',n:'Poco común',c:'#D9A46B',mv:''},
 {q:3,k:'especial',n:'Especial',c:'#5AD594',mv:''},
 {q:4,k:'rara',n:'Rara',c:'#6CCBFF',mv:''},
 {q:5,k:'epica',n:'Épica',c:'#C38BFF',mv:'e'},
 {q:6,k:'legendaria',n:'Legendaria',c:'#FFC23D',mv:'l'},
 {q:7,k:'mitica',n:'Mítica',c:'#FF85B4',mv:'m'},
 {q:8,k:'trascendental',n:'Trascendental',c:'#7FE8FF',mv:'m'}];   /* g69 · por encima de Mítica */
RAR.forEach(function(r){if(r)r.tk='var(--rar-'+r.q+')'});
/* nombres viejos de rareza que siguen en el código (se traducen acá, una sola vez) */
var OLD={Gris:1,'Marrón':2,Verde:3,Azul:4,Morado:5,Dorado:6,Legendario:7};
var TYPES={
 o:{n:'Accesorios',slot:'cabeza'},r:{n:'Ropa',slot:'cuerpo'},w:{n:'Alas',slot:'alas'},p:{n:'Objetos premium',slot:'premium'},
 f:{n:'Marcos',slot:'marco'},b:{n:'Fondos',slot:'fondo'},l:{n:'Luces',slot:'luz'},s:{n:'Regalos de cariño',slot:'regalo'},
 fr:{n:'Frases de apoyo',slot:'frase'},h:{n:'Hechizos de arena',slot:'hechizo'}};
/* Hechizos de arena (Etapa G, entrega 2). Fuente única: las Arenas (arenas/index.html) los dibujan y
   js/arenas-datos.js guarda cuáles tiene cada luciérnaga (cofres). [id, nombre, rareza 1–7, 'u' si es Definitivo]
   Todavía no se compran ni se regalan (regalable:false). */
var SPELLS=[['confeti','Tormenta de confeti',2],['abrazo','Abrazo de luz',2],['rayo','Rayo del cielo',3],['oleada','Ola devastadora',3],['hongo','Hongo gigante',3],
 ['hielo','Ráfaga de hielo',4],['fuego','Ráfaga de fuego',4],['avispitas','Enjambre real',7],['celestial','Lanza celestial',7],['estrellas','Lluvia de estrellas · Danza celestial',8],
 ['tornado','Tornado de alas',5],['risa','Polvo de risa',5],['siesta','Canción de cuna',5],['clones','Clones de luz',5],['espejo','Espejo de luna',6],['sapo','¡Sapo!',6],
 ['cometa','Cometa',6,'u'],['luna','Luna llena',6,'u'],['fenix','Renacer de Fénix',7,'u'],['dragon','Dragón de papel',7,'u'],
 ['fantasma','Lanza fantasma',5],['petalos','Lluvia de pétalos',2],['rocio','Gota de rocío',2],['polen','Nube de polen',2],['semilla','Semilla saltarina',2],['zarza','Zarza',3],['viento','Ráfaga de viento',3],['brasas','Brasas',3],['granizo','Granizo',3],['enjambre','Enjambre de luz',3],['martillo','Martillo alado',6],['relampago','Relámpago encadenado',4],['niebla','Niebla del lago',4],['raices','Raíces',4],['ola','Ola del lago',4],['musgo','Manto de musgo',4],['agujero','Agujero negro',4],['rodamiento','Rodamiento espinoso',3],['infierno','Entrada al infierno',8],['meteoros','Lluvia de meteoros',5],['vendaval','Vendaval',5],['ortigas','Ortigas',5],['telarana','Tela de araña',5],['prisma','Prisma',5],['trueno','Trueno',6],['latigo','Latigazo infernal',6],['sombra','Paso de sombra',6],['hada','Polvo de hada',6],['arcoiris','Arcoíris',7],['cristal','Lanza de cristal',7],['aurora','Aurora boreal',7,'u'],['arbol','Árbol ancestral',7,'u'],
 /* g45 · habilidades especiales (al final: el orden no importa acá, pero sí en HB de torneo-datos.js) */
 ['chasquido','Chasquido · Triple juicio',6],['esponja','Esponja de luz',4],['espada','Espada sagrada',7],['atrapadora','Burbuja atrapadora',5],['bombas','Bombas saltarinas de luz',4],
 /* g46 · poderes nuevos */
 ['tormenta','Tormenta de rayos',6],['canon','Cañón del alma',6],['roca','Roca gigante',5],['muro','Muro de piedra',5],['planta','Planta carnívora',5],['torreta','Torreta de cristal · Pulso de la vida',6],['supernova','Supernova',7],['vortice','Vórtice del vacío',6],['reloj','Reloj de arena',6],['caldero','Caldero burbujeante',4],['prision','Prisión de cristal',6],['solar','Semilla solar',4],['pluma','Haz de los Eones',7],['flechas','Lluvia de flechas de luz',6],['abanico','Abanico de luz',5],['sagrado','Árbol sagrado',7],['odin','Lanza de Odín',7],['nova','Nova celestial',6]];
/* Los regalos de bienvenida (o:apr, f:apr) no tienen rareza: q = 0.
   Rarezas asignadas a mano (Etapa B). Vacío = se usa la rareza de hoy. Ej.: {'o:grad':3} */
var RQ={};

var cache=null,stamp='';
function qOf(x){if(!x)return 0;if(typeof x.q==='number'&&x.q>=1&&x.q<=7)return x.q;if(x.r&&OLD[x.r])return OLD[x.r];return 0}
function add(L,o){o.q=RQ[o.code]||o.q||0;o.q0=o.q0||o.q;L.push(o)}
function build(){var L=[],S=window.NW_SOCIAL,src=null;
 try{src=S&&S.src?S.src():null}catch(e){}
 if(src){
  (src.o||[]).forEach(function(i){var f=S.find('o:'+i.id);add(L,{code:'o:'+i.id,t:'o',id:i.id,n:i.n,p:i.p||0,q:qOf(f&&f.x),slot:'cabeza',gift:!!i.gift,regalable:!i.gift&&i.p>0})});
  ((window.NWART3&&NWART3.ropa)||[]).forEach(function(r){var f=S.find('r:'+r[0]);add(L,{code:'r:'+r[0],t:'r',id:r[0],n:r[1],cat:r[2],p:r[4]||0,q:qOf(f&&f.x),slot:'cuerpo',gift:!(r[4]>0),regalable:r[4]>0})});
  (src.w||[]).forEach(function(x){add(L,{code:'w:'+x.id,t:'w',id:x.id,n:x.n,p:x.p||0,q:qOf(x),slot:'alas',gift:!!x.earn,earn:x.earn||'',regalable:x.p>0})});
  (src.p||[]).filter(function(x){return!/^wing/.test(x.id)}).forEach(function(x){add(L,{code:'p:'+x.id,t:'p',id:x.id,n:x.n,p:x.p||0,q:qOf(x),slot:x.slot||'premium',gift:!!x.gift,regalable:!x.gift&&x.p>0})});
  (src.f||[]).forEach(function(x){add(L,{code:'f:'+x.id,t:'f',id:x.id,n:x.n,p:x.p||0,q:qOf(x),slot:'marco',gift:!!x.gift,regalable:!x.gift&&x.p>0})});
  (src.b||[]).forEach(function(x){add(L,{code:'b:'+x.id,t:'b',id:x.id,n:x.n,p:x.p||0,q:qOf(x),slot:'fondo',gift:!!x.gift,regalable:!x.gift&&x.p>0})});
  (src.l||[]).forEach(function(x){add(L,{code:'l:'+x.id,t:'l',id:x.id,n:x.n,p:x.p||0,q:x.q||1,slot:'luz',regalable:x.p>0})});
 }
 var A=window.NWACC;
 try{if(A&&A.stkKeys)A.stkKeys().forEach(function(k){var s=A.stk(k);if(!s)return;var g=s[5]==='g';add(L,{code:'s:'+k,t:'s',id:k,n:s[0],p:g&&A.stkCost?A.stkCost(k):0,q:s[1]||1,slot:'regalo',ctx:s[4]||'',carino:g,regalable:true})})}catch(e){}
 try{if(A&&A.phrases){var P=A.phrases();Object.keys(P).forEach(function(k){add(L,{code:'fr:'+k,t:'fr',id:k,n:P[k][0],tono:P[k][1],p:0,q:1,slot:'frase',regalable:true})})}}catch(e){}
 SPELLS.forEach(function(x){add(L,{code:'h:'+x[0],t:'h',id:x[0],n:x[1],p:0,q:x[2],def:x[3]==='u',slot:'hechizo',regalable:false})});
 return L}
function ready(){return !!(window.NW_SOCIAL&&NW_SOCIAL.src&&window.NWACC&&NWACC.stkKeys)}
function all(){var s=(ready()?'1':'0')+Object.keys(RQ).length;if(!cache||stamp!==s){cache=build();stamp=s}return cache}
function get(code){var L=all();for(var i=0;i<L.length;i++)if(L[i].code===code)return L[i];return null}
function check(){var L=all(),S=window.NW_SOCIAL,bad=[],byT={};
 L.forEach(function(o){byT[o.t]=byT[o.t]||{n:0,q:[0,0,0,0,0,0,0,0]};byT[o.t].n++;byT[o.t].q[o.q]++;
  if(/^[orwpfb]$/.test(o.t)&&S){var f=null;try{f=S.find(o.code)}catch(e){}var q=qOf(f&&f.x);if(q!==o.q0)bad.push(o.code+' catálogo='+o.q0+' app='+q)}
  if(o.t!=='h'&&!(o.gift&&!o.p)&&!(o.q>=1&&o.q<=7))bad.push(o.code+' sin rareza')});
 return{listo:ready(),total:L.length,porTipo:byT,diferencias:bad}}
window.NW_CAT={RAR:RAR,TYPES:TYPES,all:all,get:get,
 q:function(code){var o=get(code);return o?o.q:0},
 rar:function(q){return RAR[q]||null},
 byType:function(t){return all().filter(function(o){return o.t===t})},
 old:function(name){return OLD[name]||0},
 setQ:function(code,q){if(q>=1&&q<=7)RQ[code]=q;else delete RQ[code];cache=null},
 check:check};
if(window.NW_BUS)NW_BUS.emit('catalogo:listo',{});
})();
