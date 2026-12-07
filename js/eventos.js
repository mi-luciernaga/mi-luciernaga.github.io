/* Mi Luciérnaga · CANAL DE EVENTOS (Etapa A)
   Un solo lugar por donde pasa "lo que le pasa" a la persona y a su luciérnaga.
   Los módulos nuevos (corazón de apoyo, estudio adaptable, vuelo, arenas) ESCUCHAN acá
   en vez de envolver funciones viejas.

   Uso:
     var off = NW_BUS.on('estudio:respuesta', function(d){ ... });   // off() deja de escuchar
     NW_BUS.on('*', fn)                    // todos los eventos: fn(d, nombre)
     NW_BUS.emit('mi:evento', {..})        // avisar algo
     NW_BUS.last(20)                       // últimos eventos (para pruebas)

   Eventos que ya se emiten (ver js/eventos.js → enganches):
     estudio:respuesta   {ok:true|false, juego}        cada acierto o error en un juego o lección
     estudio:minuto      {n}                           cada minuto de estudio activo (pestaña visible, en un juego)
     economia:diamantes  {antes, ahora, delta}         cambia el saldo de ◆
     economia:carino     {antes, ahora, delta}         cambia el saldo de ♥
     nav:pantalla        {de, a, juego}                cambia el lugar ('hub:juegos', 'amigos:shop'…) o entra/sale de un juego
     animo:cambia        {m, motivo, privado}          la luciérnaga cambia de ánimo (frustrada, triste, querida, orgullosa)
     social:aviso        {k, ...}                      llega un aviso (regalo, amistad, nivel, tiempo, etc.)
     nivel:sube          {lv}                          la luciérnaga sube de nivel
   Nada de esto cambia lo que la app hace: solo informa. */
(function(){'use strict';
if(window.NW_BUS)return;
var L={},LOG=[],MAX=80,depth=0;
function on(ev,fn){if(typeof fn!=='function')return function(){};(L[ev]=L[ev]||[]).push(fn);return function(){off(ev,fn)}}
function off(ev,fn){var a=L[ev];if(!a)return;var i=a.indexOf(fn);if(i>-1)a.splice(i,1)}
function once(ev,fn){var o=on(ev,function(d,n){o();fn(d,n)});return o}
function call(a,d,ev){if(!a)return;a=a.slice();for(var i=0;i<a.length;i++){try{a[i](d,ev)}catch(e){try{console.warn('[NW_BUS] '+ev,e)}catch(x){}}}}
function emit(ev,d){if(depth>8)return;depth++;try{LOG.push({e:ev,d:d,t:Date.now()});if(LOG.length>MAX)LOG.shift();call(L[ev],d,ev);call(L['*'],d,ev)}finally{depth--}}
window.NW_BUS={on:on,off:off,once:once,emit:emit,last:function(n){return LOG.slice(-(n||20))},count:function(ev){var a=L[ev];return a?a.length:0}};

/* ---------------- enganches (adaptadores) ----------------
   Se conectan cuando la página terminó de cargar (los scripts viejos ya existen). Cada uno es
   un "envoltorio transparente": llama al original, devuelve lo mismo y después avisa. */
var D=document,H=D.documentElement,done={};
function num(v){var n=Number(v);return isFinite(n)?n:0}
function hearts(v){try{var h=JSON.parse(v||'null');return h&&typeof h.b==='number'?h.b:null}catch(e){return null}}

/* 1 · economía: se mira el guardado (así se enteran todos los caminos que suman o gastan) */
var KW='a1:wallet:v1',KH='a1:v90:hearts';
try{var SP=Storage.prototype,set0=SP.setItem;
 var LS=null;try{LS=window.localStorage}catch(e){}
 SP.setItem=function(k,v){var watch=LS!==null&&this===LS&&(k===KW||k===KH),a=null;
  if(watch){try{a=this.getItem(k)}catch(e){}}
  var r=set0.apply(this,arguments);
  if(watch&&a!==String(v)){try{if(k===KW){var x=num(a),y=num(v);if(x!==y)emit('economia:diamantes',{antes:x,ahora:y,delta:y-x})}
   else{var hx=hearts(a),hy=hearts(v);if(hy!=null&&hx!==hy)emit('economia:carino',{antes:hx||0,ahora:hy,delta:hy-(hx||0)})}}catch(e){}}
  return r}}catch(e){}

/* 2 · pantalla: lugar = sección + vista (Aprender/Juegos/Mi luciérnaga… y las pantallas de Amigos/Más).
   Se revisa después de cada toque, al volver atrás y cuando la app cambia data-scr/data-game en <html>. */
function place(){var s=H.getAttribute('data-scr')||'',v='';
 try{if(s==='hub'&&window.v34Nav)v=v34Nav();else if(s==='amigos'&&window.NW_AMNAV)v=NW_AMNAV.v()}catch(e){}
 return s+(v?':'+v:'')}
var here='',game='0';
function look(){var p=place(),g=H.getAttribute('data-game')||'0';if(p!==here||g!==game){var de=here;here=p;game=g;if(de)emit('nav:pantalla',{de:de,a:p,juego:g==='1'})}}
function soon(){setTimeout(look,60)}
D.addEventListener('click',soon,true);window.addEventListener('popstate',soon);
try{new MutationObserver(soon).observe(H,{attributes:true,attributeFilter:['data-scr','data-game']})}catch(e){}
window.addEventListener('load',function(){here=place();game=H.getAttribute('data-game')||'0'});

/* 3 · minutos de estudio activo (mismo criterio que la recompensa por tiempo: foco, pestaña visible, uso reciente) */
var lastIn=0,acc=0,mins=0;
['pointerdown','keydown','touchstart','wheel'].forEach(function(ev){D.addEventListener(ev,function(){lastIn=Date.now()},{passive:true,capture:true})});
setInterval(function(){if(D.hidden||H.getAttribute('data-focus')!=='1'||Date.now()-lastIn>60000)return;acc+=15;if(acc>=60){acc-=60;mins++;emit('estudio:minuto',{n:mins})}},15000);

function curGame(){try{return typeof cur!=='undefined'?String(cur):''}catch(e){return''}}
function hook(){
 /* 4 · aciertos y errores: los sonidos de acierto/error son el punto común de todos los juegos */
 try{if(!done.snd&&typeof snd!=='undefined'&&snd){done.snd=1;var o=snd.ok,b=snd.bad;
  if(typeof o==='function')snd.ok=function(){var r=o.apply(this,arguments);emit('estudio:respuesta',{ok:true,juego:curGame()});return r};
  if(typeof b==='function')snd.bad=function(){var r=b.apply(this,arguments);emit('estudio:respuesta',{ok:false,juego:curGame()});return r};}}catch(e){}
 /* 5 · ánimo de la luciérnaga */
 try{if(!done.mood&&typeof window.NW_MOOD_SET==='function'){done.mood=1;var m0=NW_MOOD_SET;window.NW_MOOD_SET=function(m,g,q){var r=m0.apply(this,arguments);emit('animo:cambia',{m:m,motivo:g||'',privado:!!q});return r}}}catch(e){}
 /* 6 · avisos (regalos, amistad, nivel, tiempo…) */
 try{if(!done.av&&window.NW_AVISOS&&typeof NW_AVISOS.push==='function'){done.av=1;var p0=NW_AVISOS.push;NW_AVISOS.push=function(e){var r=p0.apply(this,arguments);try{emit('social:aviso',e||{});if(e&&e.k==='lv')emit('nivel:sube',{lv:e.v})}catch(x){}return r}}}catch(e){}
}
/* los avisos y el ánimo viven en el módulo de cuentas, que corre al final: por eso se reintenta */
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',hook);else hook();
window.addEventListener('load',hook);
})();
