/* Mi Luciérnaga · RAREZA (Etapa B, escalera aprobada el 7/12/2026)
   1 · Rareza elegida a mano y precio por franja para los accesorios (antes salía del precio).
       Lo que cada persona ya compró sigue siendo suyo: solo cambian rareza y precio de tienda.
   2 · El accesorio se mueve según su rareza, en su propia capa:
         Rara respira · Épica flota y titila una chispa · Legendaria se mece y suben chispas ·
         Mítica flota, se mece, suben chispas y dos luces orbitan.
       Solo en tarjetas de tienda/armario y en la luciérnaga en grande (72 px o más). En chico, quieto.
       Al tocarlo reacciona (Poco común en adelante). Fuera de pantalla se pausa. Con "reducir movimiento", quieto.
   3 · Aura y brillo de color desde Épica (antes desde Especial).
   Estilos: css/rareza.css. Enganches en index.html: ITEMS() → NW_RAR_ITEMS, nwFx → NW_RARFIG y NW_RARQ. */
(function(){'use strict';
var OLD=['','Gris','Marrón','Verde','Azul','Morado','Dorado','Legendario'];
var QN={'Gris':1,'Marrón':2,'Verde':3,'Azul':4,'Morado':5,'Dorado':6,'Legendario':7};
/* id: [rareza 1–7, precio ◆] — franjas: Común 6–15 · Poco común 18–30 · Especial 35–60 · Rara 60–100 ·
   Épica 110–170 · Legendaria 200–320 · Mítica 380–600 */
var ACC={
 wool:[1,6],bow:[1,10],cap:[1,12],glass:[1,15],
 daisy:[2,18],party:[2,20],sun:[2,24],safari:[2,28],night:[2,30],
 ninja:[3,35],scarf:[3,40],beret:[3,45],chef:[3,50],cowboy:[3,55],grad:[3,60],
 cat:[4,65],phones:[4,70],laurel:[4,80],pirate:[4,90],flowers:[4,100],
 ice:[5,120],magic:[5,135],halo:[5,150],helm:[5,170],
 crown:[6,220],moon:[6,260],horns:[6,300],
 fire:[7,400],crystal:[7,450],stars:[7,500],ffcrown:[7,600]};
window.NW_RAR_ACC=ACC;
window.NW_RARQ=function(r){return QN[r]||0};
window.NW_RAR_ITEMS=function(base){
 base.forEach(function(i){var o=ACC[i.id];if(o&&!i.gift){i.r=OLD[o[0]];i.p=o[1]}});
 base.sort(function(a,b){return(b.gift?1:0)-(a.gift?1:0)||a.p-b.p});return base};

/* figura con accesorio: clases de rareza, capa propia que se mueve y chispas */
window.NW_RARFIG=function(f,it){var q=QN[it&&it.r]||0;if(!q||typeof f!=='string')return f;
 f=f.replace('<span class="v65-fig ','<span class="v65-fig nwq nwq-'+q+' ');
 var i=f.indexOf('<svg class="v65-prop"');if(i>-1){var j=f.indexOf('</svg>',i);if(j>-1)f=f.slice(0,i)+'<x-mv class="nwpw">'+f.slice(i,j+6)+'</x-mv>'+f.slice(j+6)}
 if(q>=5){var p='<x-mv class="nwq-p" aria-hidden="true">'+(q===5?'<x-mv class="nwq-s nwq-t"></x-mv>':'<x-mv class="nwq-s"></x-mv><x-mv class="nwq-s"></x-mv><x-mv class="nwq-s"></x-mv>')+(q===7?'<x-mv class="nwq-o"></x-mv><x-mv class="nwq-o nwq-o2"></x-mv>':'')+'</x-mv>',k=f.lastIndexOf('</span>');if(k>-1)f=f.slice(0,k)+p+f.slice(k)}
 return f};

/* reacción al tocar (solo donde se mueve) */
var D=document,MOVE='.nwav-mv,.v76-i';
D.addEventListener('pointerdown',function(e){var fg=e.target&&e.target.closest?e.target.closest('.v65-fig.nwq'):null;
 if(!fg||fg.classList.contains('nwq-1')||!fg.closest(MOVE))return;
 fg.classList.remove('nwq-tap');void fg.offsetWidth;fg.classList.add('nwq-tap');clearTimeout(fg._nwq);
 fg._nwq=setTimeout(function(){fg.classList.remove('nwq-tap')},900)},{passive:true,capture:true});

/* pausa fuera de pantalla */
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('nwq-off',!e.isIntersecting)})},{rootMargin:'80px'}):null;
function scan(){if(!io)return;var L=D.querySelectorAll('.v65-fig.nwq:not([data-nwq])');for(var n=0;n<L.length;n++){L[n].setAttribute('data-nwq','1');io.observe(L[n])}}
function start(){if(window.NWDOM&&NWDOM.watch)NWDOM.watch('rareza',scan,{delay:250});else setInterval(scan,1000);scan()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
