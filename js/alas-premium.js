/* Mi Luciérnaga · Alas premium para la luciérnaga grande de la portada · NW_PWING  (pedido del 7–8/12, maqueta: lienzo Escalera de calidad › Pedidos del 7–8/12)
   Usa el dibujo real de las alas de la app (NW_WINGS) y les suma capas:
   brillo que respira en el borde, nervaduras finas, brillo nacarado que cambia con el aleteo,
   destellos en las puntas, chispas que siguen al ala y partículas propias de cada ala.
   Todo se anima con transform/opacity sobre capas HTML (la GPU las baraja; los dibujos no se repintan). */
(function(root){'use strict';
var VBH='-74 -88 268 268',VX=-74,VY=-88,VW=268,K=1.36;
function setVB(vb){VBH=vb;var a=vb.split(/[\s,]+/).map(Number);VX=a[0];VY=a[1];VW=a[2]}          /* caja común; el ala (0..120) se agranda K veces alrededor del centro */
/* puntas de cada ala (lado izquierdo, unidades del ala), calculadas con tips.py */
var TIPS={vitral:[[-24,-4],[-19.8,2.8],[-2.6,-5.5],[-8,102],[20.9,6.6]],luna:[[-35.4,-13.4],[-33.8,-3.1],[-4.9,-9],[-22.3,26.8]],ocaso:[[-36.4,-11.7],[-5.2,-9],[-27.3,19],[-35.1,-12.1]],espiritu:[[-24,-4],[-19.4,4.5],[1.7,-6],[-8,102],[-10.6,83]],rocio:[[-22,-10],[3,3.5],[-24,64],[-3.3,18.6]],brisa:[[-27.5,-13.3],[-26.2,-1.9],[-5.5,-9.5],[-12.2,28.8]],fenix:[[-35.8,-10.7],[-31.6,-12],[-5.5,-9],[-26.4,19.4]],aurora:[[-35.4,-13.4],[-33.8,-3.1],[-4.9,-9],[-22.3,26.8]],constelacion:[[-21.2,-1.7],[-17.4,6],[1.7,-5.2],[-2.2,101.6],[24.7,7.4]],eclipse:[[-35.9,-12.6],[-34.2,-2.2],[-5,-9],[-22.2,27.6]],cristal:[[-34.4,-13.4],[-31.9,1.2],[-1.6,-3.6],[-20,28.9]],fragmento:[[-43.4,-17],[-5,-9],[-29.5,23.7],[-42.1,-12]],sol:[[-35.4,-13.4],[-33.8,-3.1],[-4.9,-9],[-22.3,26.8]],dragon:[[-23.8,-9.9],[-23.9,4.8],[-23.8,22.3],[7.4,-5.7],[-21.5,43.9]],palabras:[[-33.5,-15.3],[-32.4,-5.1],[-7.6,-12.2],[-22,24.5]]};
/* colores: borde, nácar A, nácar B, polvo, partícula propia */
var TH={
 fenix:{n:'Alas del Fénix',q:7,rim:'#FF7A2A',na:['#FFF1B0','#FF9A3D','#FF4A2A'],nb:['#FFD45C','#FFFFFF','#FF7A2A'],dust:['#FFE08A','#FFB347'],fx:'ember',aura:['#FF8A3D','#FFD45C'],tip:'#FFF1B0'},
 aurora:{n:'Alas de Aurora',q:6,rim:'#5DFFB8',na:['#5DFFB8','#7AE8FF','#C38BFF'],nb:['#FF9AD5','#FFFFFF','#5DFFB8'],dust:['#C9FFE8','#D9C2FF'],fx:'veil',aura:['#5DFFB8','#C38BFF'],tip:'#E8FFF6'},
 constelacion:{n:'Alas de Constelación',q:7,rim:'#8FA8FF',na:['#DDE6FF','#8FA8FF','#C38BFF'],nb:['#FFFFFF','#B8C4FF','#FFE7A8'],dust:['#FFFFFF','#C9D6FF'],fx:'star',aura:['#6F86FF','#C38BFF'],tip:'#FFFFFF'},
 eclipse:{n:'Alas del Eclipse',q:7,rim:'#FFD98A',na:['#FFE7A8','#C9A24A','#FF9F43'],nb:['#FFFFFF','#FFD98A','#8A6BFF'],dust:['#FFE7A8','#FFC56B'],fx:'corona',aura:['#FFB347','#6B4BC4'],tip:'#FFF3C8'},
 cristal:{n:'Alas de Cristal rúnico',q:6,rim:'#7EE8FF',na:['#FFFFFF','#7EE8FF','#C38BFF'],nb:['#FFD3EE','#FFFFFF','#7EF0FF'],dust:['#E6FBFF','#FFD3EE'],fx:'prism',aura:['#7EE8FF','#C38BFF'],tip:'#FFFFFF'},
 fragmento:{n:'Alas de Fragmento',q:7,rim:'#FF2A3A',na:['#FF6A6A','#2A2A33','#FF2A3A'],nb:['#FFFFFF','#FF4A55','#2A2A33'],dust:['#FF6A6A','#FFB0B0'],fx:'shard',aura:['#FF2A3A','#3A1020'],tip:'#FFD0D0'},
 sol:{n:'Alas del Sol',q:6,rim:'#FFD45C',na:['#FFF4C4','#FFD45C','#E0A22C'],nb:['#FFFFFF','#FFE38A','#FF9A1E'],dust:['#FFF1B8','#FFD45C'],fx:'ray',aura:['#FFD45C','#FF9A1E'],tip:'#FFFBE0'},
 dragon:{n:'Alas de Dragón',q:6,rim:'#FF5A3D',na:['#FF8A5A','#8A1530','#E23A3A'],nb:['#FFD0A0','#FF6B5A','#2A0A1A'],dust:['#FF8A5A','#FFD08A'],fx:'ember',aura:['#E23A3A','#8A1530'],tip:'#FFE0C0'},
 vitral:{n:'Alas de Vitral',q:5,rim:'#C38BFF',na:['#C38BFF','#FFC93C','#7AE8FF'],nb:['#FFFFFF','#FFC93C','#C38BFF'],dust:['#E6D4FF','#FFE9A8'],fx:'prism',aura:['#C38BFF','#FFC93C'],tip:'#FFFFFF'},
 luna:{n:'Alas de Luna',q:5,rim:'#DCE8FF',na:['#FFFFFF','#DCE8FF','#9FB4E6'],nb:['#FFFFFF','#C9D6FF','#FFE7A8'],dust:['#FFFFFF','#DCE8FF'],fx:'star',aura:['#9FB4E6','#DCE8FF'],tip:'#FFFFFF'},
 ocaso:{n:'Alas de Ocaso',q:5,rim:'#FF8AC8',na:['#FFD3E8','#FF8AC8','#9B5CFF'],nb:['#FFFFFF','#FFB38A','#9B5CFF'],dust:['#FFD3E8','#E6CCFF'],fx:'veil',aura:['#FF8AC8','#9B5CFF'],tip:'#FFF0F8'},
 espiritu:{n:'Alas de Espíritu',q:5,rim:'#5DB7FF',na:['#E8F6FF','#5DB7FF','#2A4FD6'],nb:['#FFFFFF','#9EF3FF','#5DB7FF'],dust:['#E8F6FF','#9EF3FF'],fx:'star',aura:['#5DB7FF','#2A4FD6'],tip:'#FFFFFF'},
 rocio:{n:'Alas de Rocío',q:4,rim:'#8FD9FF',na:['#FFFFFF','#8FD9FF','#5AD594'],nb:['#FFFFFF','#C9F1FF','#8FD9FF'],dust:['#E6F7FF','#C9F1FF'],fx:'prism',aura:['#8FD9FF','#5AD594'],tip:'#FFFFFF'},
 brisa:{n:'Alas de Brisa',q:4,rim:'#7EE0A8',na:['#F0FFE0','#7EE0A8','#2F9E6E'],nb:['#FFFFFF','#C8F25A','#7EE0A8'],dust:['#E6FFD8','#C8F25A'],fx:'leaf',aura:['#7EE0A8','#2F9E6E'],tip:'#FFFFFF'},
 palabras:{n:'Alas de Palabras',q:6,rim:'#FFE9A8',na:['#FFF9EA','#EBD7A8','#FFFFFF'],nb:['#FFE9A8','#FFFFFF','#C99A3A'],dust:['#FFF3D0','#FFE9A8'],fx:'letter',aura:['#FFE9A8','#C99A3A'],tip:'#FFFFFF'}};
var ORDER=['fenix','aurora','constelacion','eclipse','cristal','fragmento','sol','dragon','palabras'],OTRAS=['vitral','luna','ocaso','espiritu','rocio','brisa'];
var N=0,SC={},FEW=false;
function f(v){return(+v).toFixed(1).replace(/\.0$/,'')}
/* unidades del ala -> unidades del cuerpo (0..120) -> % de la caja */
function w2b(p,side){var x=side==='r'?120-p[0]:p[0];return[60+(x-60)*K,60+(p[1]-60)*K]}
function pc(b){return[(b[0]-VX)/VW*100,(b[1]-VY)/VW*100]}
function rnd(seed){var s=seed|0;return function(){s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var WG='translate(60 60) scale('+K+') translate(-60 -60)';
function star(c){return'<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10L2.2-2.2L10 0L2.2 2.2L0 10L-2.2 2.2L-10 0L-2.2-2.2Z" fill="'+c+'"/><circle r="2.2" fill="#fff"/></svg>'}
/* capa: svg en línea, o (img) una imagen hecha una sola vez por sesión: así cambiar de ala no recalcula cientos de elementos */
/* Para la portada, cada capa quieta se pasa a una imagen PNG UNA vez por sesión (prep): así cambiar de ala cada 2 s
   no vuelve a armar ni a pintar cientos de trazos (una imagen SVG se repinta en el hilo principal; una PNG no). */
var URLS={},PNG={},COL=null;
function doc(inner,px){return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+VBH+'"'+(px?' width="'+px+'" height="'+px+'"':'')+'>'+inner+'</svg>'}
function lay(cls,inner,img,key){if(!img)return svg(cls,inner);var k=key+'|'+VBH;
 if(COL)COL.push({k:k,inner:inner});
 var u=PNG[k]||URLS[k];
 if(!u){try{u=URLS[k]=URL.createObjectURL(new Blob([doc(inner)],{type:'image/svg+xml'}))}catch(e){return svg(cls,inner)}}
 return'<img class="'+cls+'" src="'+u+'" alt="" decoding="async" draggable="false">'}
function rast(it,px){return new Promise(function(ok){if(PNG[it.k])return ok();var im=new Image(),su;
 try{su=URL.createObjectURL(new Blob([doc(it.inner,px)],{type:'image/svg+xml'}))}catch(e){return ok()}
 im.onload=function(){try{var c=document.createElement('canvas');c.width=c.height=px;c.getContext('2d').drawImage(im,0,0,px,px);
   c.toBlob(function(b){if(b)PNG[it.k]=URL.createObjectURL(b);URL.revokeObjectURL(su);ok()},'image/png')}catch(e){URL.revokeObjectURL(su);ok()}};
 im.onerror=function(){URL.revokeObjectURL(su);ok()};im.src=su})}
/* prep(id,{vb,px}): deja listas las imágenes de un ala. De a una capa por vez, sin trabar la pantalla. */
var PREP={};
function prep(id,o){o=o||{};var key=id+'|'+(o.vb||VBH);if(PREP[key])return PREP[key];
 COL=[];try{html(id,{vb:o.vb,img:true,noBelly:true})}finally{var L=COL;COL=null}
 var px=Math.min(1100,Math.round((o.px||380)*Math.min(2,(typeof devicePixelRatio!=='undefined'?devicePixelRatio:1)||1)));
 return PREP[key]=L.reduce(function(p,it){return p.then(function(){return new Promise(function(r){setTimeout(r,16)})}).then(function(){return rast(it,px)})},Promise.resolve()).then(function(){return id})}
function svg(cls,inner,st){return'<svg class="'+cls+'" viewBox="'+VBH+'" aria-hidden="true"'+(st?' style="'+st+'"':'')+'>'+inner+'</svg>'}
/* un lado: borde que respira + ala con nervaduras + dos capas de nácar + destellos y chispas que siguen el aleteo */
function side(u,id,s,draw,t,lite,img){
 var g=u+s,ox=s==='l'?44:76,sh=w2b([44,60],s),inner='';
 var veins='';if(!lite){var R=rnd(id.length*31+(s==='l'?1:2));for(var a=0;a<26;a++){var ang=(s==='l'?110:-70)+a*5.6+R()*3,rad=ang*Math.PI/180,L=70+R()*40,cx=ox+Math.cos(rad)*L*.5+(R()-.5)*8,cy=60+Math.sin(rad)*L*.5+(R()-.5)*8;veins+='M'+ox+' 60Q'+f(cx)+' '+f(cy)+' '+f(ox+Math.cos(rad)*L)+' '+f(60+Math.sin(rad)*L)}}
 var SIL='<g id="'+g+'s" transform="'+WG+'">'+silo(draw)+'</g>',
  WH='<filter id="'+g+'wh" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter>',
  TI='<filter id="'+g+'ti" x="-20%" y="-20%" width="140%" height="140%"><feFlood flood-color="'+t.rim+'"/><feComposite in2="SourceAlpha" operator="in"/></filter>',
  MK='<mask id="'+g+'m" maskUnits="userSpaceOnUse" x="-80" y="-80" width="280" height="280"><use href="#'+g+'s" filter="url(#'+g+'wh)"/></mask>',
  NA='<linearGradient id="'+g+'na" gradientUnits="userSpaceOnUse" x1="60" y1="110" x2="'+(s==='l'?-40:160)+'" y2="-20"><stop offset="0" stop-color="'+t.na[0]+'" stop-opacity="0"/><stop offset=".35" stop-color="'+t.na[0]+'" stop-opacity=".55"/><stop offset=".55" stop-color="'+t.na[1]+'" stop-opacity=".5"/><stop offset=".8" stop-color="'+t.na[2]+'" stop-opacity=".45"/><stop offset="1" stop-color="'+t.na[2]+'" stop-opacity="0"/></linearGradient>',
  NB='<linearGradient id="'+g+'nb" gradientUnits="userSpaceOnUse" x1="'+(s==='l'?-40:160)+'" y1="100" x2="'+(s==='l'?70:50)+'" y2="-30"><stop offset="0" stop-color="'+t.nb[0]+'" stop-opacity="0"/><stop offset=".4" stop-color="'+t.nb[0]+'" stop-opacity=".5"/><stop offset=".52" stop-color="'+t.nb[1]+'" stop-opacity=".7"/><stop offset=".66" stop-color="'+t.nb[2]+'" stop-opacity=".4"/><stop offset="1" stop-color="'+t.nb[2]+'" stop-opacity="0"/></linearGradient>';
 var wing='<g transform="'+WG+'">'+draw+'</g>';
 inner+=lay('pw-rim','<defs>'+TI+SIL+'</defs><use href="#'+g+'s" filter="url(#'+g+'ti)"/>',img,id+s+'rim');
 inner+=lay('pw-w','<defs>'+WH+SIL+MK+'</defs>'+wing+(veins?'<g mask="url(#'+g+'m)"><path d="'+veins+'" transform="'+WG+'" fill="none" stroke="#fff" stroke-width=".32" opacity=".42"/></g>':''),img,id+s+'w');
 if(!lite){inner+=lay('pw-n a','<defs>'+WH+SIL+MK+NA+'</defs><g mask="url(#'+g+'m)"><rect x="-80" y="-80" width="280" height="280" fill="url(#'+g+'na)"/></g>',img,id+s+'na');
  inner+=lay('pw-n b','<defs>'+WH+SIL+MK+NB+'</defs><g mask="url(#'+g+'m)"><rect x="-80" y="-80" width="280" height="280" fill="url(#'+g+'nb)"/></g>',img,id+s+'nb')}
 /* destellos en las puntas */
 var tp=TIPS[id]||[];tp.forEach(function(p,i){var q=pc(w2b(p,s));inner+='<i class="pw-tp" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--l:-'+f(i*.53+(s==='r'?.27:0))+'s">'+star(t.tip)+'</i>'});
 /* chispas a lo largo del borde de ataque (van con el ala) */
 if(!lite&&tp[0]){for(var k=1;k<=5;k++){var a2=k/6,pt=[44+(tp[0][0]-44)*a2,60+(tp[0][1]-60)*a2+Math.sin(a2*Math.PI)*-6],q2=pc(w2b(pt,s));inner+='<i class="pw-sp" style="left:'+f(q2[0])+'%;top:'+f(q2[1])+'%;--l:-'+f(k*.31+(s==='r'?.15:0))+'s;--c:'+t.tip+'"></i>'}}
 var o=pc(sh);
 return'<div class="pw-s '+s+'" style="transform-origin:'+f(o[0])+'% '+f(o[1])+'%">'+inner+'</div>'}
/* partículas propias, polvo que cae y chispas que quedan atrás */
function fx(id,t,lite){var R=rnd(id.length*977+5),h='',tl=TIPS[id]||[[-30,-10]],i,n;
 function at(p,s,j){var q=pc(w2b(p,s));return[q[0]+(R()-.5)*j,q[1]+(R()-.5)*j]}
 /* polvo de luz que cae desde las alas */
 n=lite?6:FEW?8:12;for(i=0;i<n;i++){var s=i%2?'r':'l',p=tl[i%tl.length],q=at([lerp(44,p[0],.4+R()*.6),lerp(60,p[1],.4+R()*.6)],s,6);h+='<i class="pp dust" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(3.4+R()*2.4)+'s;--l:-'+f(R()*5)+'s;--dx:'+f((R()-.5)*16)+'px;--c:'+t.dust[i%2]+'"></i>'}
 /* chispas que se desprenden de las puntas y quedan flotando atrás del aleteo */
 n=lite?4:FEW?6:8;for(i=0;i<n;i++){s=i%2?'r':'l';q=at(tl[(i>>1)%tl.length],s,4);h+='<i class="pp trail" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(1.9+R()*.8)+'s;--l:-'+f(R()*2)+'s;--dx:'+f((s==='l'?-1:1)*(6+R()*10))+'px;--c:'+t.tip+'"></i>'}
 var common=h;h='';if(lite)return{own:'',common:common};
 var k=t.fx;
 if(k==='ember'){for(i=0;i<(FEW?11:18);i++){s=i%2?'r':'l';p=tl[i%tl.length];q=at([lerp(44,p[0],R()),lerp(60,p[1],R())+10],s,10);h+='<i class="pp ember" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(2.6+R()*2.2)+'s;--l:-'+f(R()*4)+'s;--dx:'+f((R()-.5)*26)+'px;--c:'+(R()>.45?'#FFD45C':'#FF7A2A')+';--z:'+f(.6+R()*.9)+'"></i>'}}
 if(k==='veil'){['#5DFFB8','#7AE8FF','#C38BFF','#FF9AD5'].forEach(function(c,j){h+='<i class="pv" style="--c:'+c+';left:'+[8,52,20,46][j]+'%;top:'+[14,10,30,26][j]+'%;--d:'+[7,8.5,9.5,7.8][j]+'s;--l:-'+j*2.1+'s;--r:'+[-18,14,-8,22][j]+'deg"></i>'});for(i=0;i<8;i++){q=[12+R()*76,10+R()*55];h+='<i class="pp glint" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(2.2+R()*2)+'s;--l:-'+f(R()*3)+'s;--c:'+['#C9FFE8','#D9C2FF','#FFFFFF'][i%3]+'"></i>'}}
 if(k==='star'){for(i=0;i<(FEW?14:22);i++){q=[4+R()*92,4+R()*76];h+='<i class="pp twk" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(1.6+R()*2.6)+'s;--l:-'+f(R()*3)+'s;--z:'+f(.4+R()*.9)+'"></i>'}h+='<i class="pfs" style="--d:7s;--l:-2s"></i><i class="pfs b" style="--d:9s;--l:-6s"></i>'}
 if(k==='corona'){h+='<i class="pco"></i>';for(i=0;i<10;i++){var an=i*36*Math.PI/180;q=[50+Math.cos(an)*17,26+Math.sin(an)*17];h+='<i class="pp glint" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(2.4+R()*1.6)+'s;--l:-'+f(i*.3)+'s;--c:#FFE7A8"></i>'}}
 if(k==='prism'){for(i=0;i<12;i++){s=i%2?'r':'l';q=at(tl[i%tl.length],s,14);h+='<i class="pp prism" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(2+R()*1.8)+'s;--l:-'+f(R()*3)+'s;--h:'+(i*47%360)+'deg"></i>'}}
 if(k==='shard'){for(i=0;i<10;i++){s=i%2?'r':'l';q=at(tl[i%tl.length],s,6);h+='<i class="pp shard" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(2.8+R()*1.8)+'s;--l:-'+f(R()*4)+'s;--dx:'+f((s==='l'?-1:1)*(4+R()*12))+'px;--r:'+f(R()*360)+'deg"></i>'}}
 if(k==='ray'){h+='<i class="pry"></i>'}
 if(k==='leaf'){for(i=0;i<10;i++){s=i%2?'r':'l';q=at(tl[i%tl.length],s,14);h+='<i class="pp leaf" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(3.2+R()*2)+'s;--l:-'+f(R()*4)+'s;--dx:'+f((s==='l'?-1:1)*(8+R()*16))+'px;--r:'+f(R()*360)+'deg"></i>'}}
 if(k==='letter'){var LT='äßüöéÄÖÜ';for(i=0;i<10;i++){s=i%2?'r':'l';q=at(tl[i%tl.length],s,16);h+='<i class="pp letter" style="left:'+f(q[0])+'%;top:'+f(q[1])+'%;--d:'+f(3+R()*2)+'s;--l:-'+f(R()*4)+'s;--dx:'+f((R()-.5)*20)+'px">'+LT.charAt(i%LT.length)+'</i>'}}
 return{own:h,common:common}}
function lerp(a,b,t){return a+(b-a)*t}
/* silueta del ala: el grupo de contorno que arma NW_WINGS (sil). Para la máscara y el borde alcanza con eso (mucho más liviano) */
var SILC={};
function silo(draw){if(SILC[draw.length+draw.slice(0,80)])return SILC[draw.length+draw.slice(0,80)];var m=draw.match(/<g fill="#1F2D1E" stroke="#1F2D1E"[^>]*>(?:<path [^>]*\/>)+<\/g>/),r=m?m[0]:draw;return SILC[draw.length+draw.slice(0,80)]=r}
function stripWings(b){return b.replace(/<g class="ffp-w [lr]">[\s\S]*?<\/g>/g,'')}
/* html(id,{body:svgDelCuerpo, lite:bool}) */
function html(id,o){o=o||{};if(o.vb&&o.vb!==VBH)setVB(o.vb);FEW=!!o.few;var W=root.NW_WINGS;if(!W||!W.W[id]||!TH[id])return'';var img=!!o.img&&typeof Blob!=='undefined',t=TH[id],u='pw'+(++N)+'_',s=SC[id]||(SC[id]=W.sides(id,220,{lod:2})),lite=!!o.lite;
 var h='<div class="pw pw-'+id+(lite?' pw-lite':'')+'" style="--a1:'+t.aura[0]+';--a2:'+t.aura[1]+';--rim:'+t.rim+'" aria-hidden="true">';
 h+='<i class="pw-aura"></i>';
 var F=fx(id,t,lite),bk=/^(veil|corona|ray|star)$/.test(t.fx);
 h+='<div class="pw-fx pw-bkfx">'+(bk?F.own:'')+'</div>';
 if(s.back)h+=lay('pw-bk','<g transform="'+WG+'">'+s.back+'</g>',img,id+'bk');
 h+=side(img?'pi'+id+'_':u,id,'l',s.l,t,lite,img)+side(img?'pi'+id+'_':u,id,'r',s.r,t,lite,img);
 if(o.body)h+=svg('pw-body','<svg x="0" y="0" width="120" height="120" viewBox="0 0 120 120" overflow="visible">'+stripWings(o.body)+'</svg>');
 if(!o.noBelly)h+='<i class="pw-belly"></i>';
 h+='<div class="pw-fx">'+(bk?'':F.own)+F.common+'</div>';
 return h+'</div>'}
var CSS=[
'.pw{position:relative;width:var(--pw,320px);aspect-ratio:1;contain:layout style;isolation:isolate}',
'.pw>.pw-aura,.pw>.pw-fx,.pw>.pw-bk,.pw>.pw-s,.pw>.pw-body{position:absolute;inset:0}.pw svg{display:block;width:100%;height:100%;overflow:visible}',
'.pw-s>svg,.pw-s>img,.pw>img.pw-bk{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;user-select:none}',
'.pw-aura{background:radial-gradient(closest-side at 30% 42%,color-mix(in srgb,var(--a1) 34%,transparent),transparent),radial-gradient(closest-side at 70% 42%,color-mix(in srgb,var(--a2) 34%,transparent),transparent),radial-gradient(closest-side at 50% 52%,rgba(255,226,140,.22),transparent);border-radius:50%}',
'.pw-rim{filter:blur(3px);opacity:.55}',
'.pw-n{mix-blend-mode:screen;opacity:0}',
'.pw-belly{position:absolute;left:38%;top:62%;width:24%;height:24%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,253,224,.95),rgba(255,228,92,.5) 45%,transparent)}',
'.pw-tp{position:absolute;width:7%;height:7%;translate:-50% -50%;opacity:0}',
'.pw-tp svg{width:100%;height:100%}',
'.pw-sp{position:absolute;width:1.3%;height:1.3%;translate:-50% -50%;border-radius:50%;background:#fff;box-shadow:0 0 6px 2px var(--c);opacity:0}',
'.pw-fx{pointer-events:none}',
'.pp{position:absolute;display:block;width:1.4%;height:1.4%;border-radius:50%;background:var(--c,#fff);box-shadow:0 0 5px 1px var(--c,#fff);opacity:0;translate:-50% -50%}',
'.pp.dust{width:1%;height:1%}',
'.pp.ember{width:calc(1.5% * var(--z,1));height:calc(1.5% * var(--z,1));background:radial-gradient(circle,#FFF6C8,var(--c) 60%);box-shadow:0 0 8px 2px var(--c)}',
'.pp.glint{width:1.1%;height:1.1%}',
'.pp.twk{width:calc(1.2% * var(--z,1));height:calc(1.2% * var(--z,1));background:#fff;box-shadow:0 0 6px 1px #C9D6FF;border-radius:1px;rotate:45deg}',
'.pp.prism{width:2.2%;height:2.2%;border-radius:0;background:conic-gradient(from var(--h),#FF7AD9,#FFE27A,#7EF0FF,#C38BFF,#FF7AD9);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);box-shadow:none}',
'.pp.leaf{width:2.4%;height:1.3%;border-radius:0 100% 0 100%;background:linear-gradient(90deg,#2F9E6E,#C8F25A);box-shadow:none}',
'.pp.shard{width:2.6%;height:3.4%;border-radius:0;background:#141419;clip-path:polygon(50% 0,100% 70%,20% 100%);box-shadow:none;outline:1px solid #FF4A55;outline-offset:-1px}',
'.pp.letter{width:auto;height:auto;background:none;box-shadow:none;border-radius:0;color:#FFE9A8;font:italic 700 calc(var(--pw,320px)*.04) Georgia,serif;text-shadow:0 0 6px #FFE9A8}',
'.pv{position:absolute;width:46%;height:20%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) 55%,transparent),transparent);opacity:0;rotate:var(--r)}',
'.pfs{position:absolute;left:8%;top:10%;width:22%;height:.8%;border-radius:4px;background:linear-gradient(90deg,transparent,#fff);opacity:0;rotate:18deg;transform-origin:100% 50%}.pfs.b{left:64%;top:6%;rotate:162deg}',
'.pco{position:absolute;left:22%;top:-2%;width:56%;height:56%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 20%,rgba(255,231,168,.55) 28%,transparent 36% 60%,rgba(255,159,67,.45) 70%,transparent 80%);-webkit-mask:radial-gradient(closest-side,transparent 62%,#000 66%,#000 74%,transparent 80%);mask:radial-gradient(closest-side,transparent 62%,#000 66%,#000 74%,transparent 80%)}',
'.pry{position:absolute;inset:8%;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,228,140,.16) 0 4deg,transparent 4deg 18deg);-webkit-mask:radial-gradient(closest-side,#000 30%,transparent 78%);mask:radial-gradient(closest-side,#000 30%,transparent 78%)}',
'@media (prefers-reduced-motion:no-preference){',
' .pw-run .pw-s.l{animation:pwFL var(--fl,2.4s) ease-in-out infinite alternate}',
' .pw-run .pw-s.r{animation:pwFR var(--fl,2.4s) ease-in-out infinite alternate}',
' .pw-run .pw-n.a{animation:pwNa var(--fl,2.4s) ease-in-out infinite alternate}',
' .pw-run .pw-n.b{animation:pwNb var(--fl,2.4s) ease-in-out infinite alternate}',
' .pw-run .pw-rim{animation:pwRim 3.2s ease-in-out infinite}',
' .pw-run .pw-aura{animation:pwAu 4.8s ease-in-out infinite}',
' .pw-run .pw-belly{animation:pwBe 2.4s ease-in-out infinite}',
' .pw-run .pw-bk{animation:pwBk 4.4s ease-in-out infinite}',
' .pw-run .pw-tp{animation:pwTp 2.2s ease-in-out infinite var(--l)}',
' .pw-run .pw-sp{animation:pwSp 1.6s ease-in-out infinite var(--l)}',
' .pw-run .pp{animation:pwUp var(--d) ease-out infinite var(--l)}',
' .pw-run .pp.dust{animation-name:pwFall;animation-timing-function:ease-in}',
' .pw-run .pp.trail{animation-name:pwTrail}',
' .pw-run .pp.glint,.pw-run .pp.twk,.pw-run .pp.prism{animation-name:pwTw;animation-timing-function:ease-in-out}',
' .pw-run .pp.shard,.pw-run .pp.leaf{animation-name:pwShard;animation-timing-function:ease-in}',
' .pw-run .pv{animation:pwVeil var(--d) ease-in-out infinite var(--l)}',
' .pw-run .pfs{animation:pwFs var(--d) ease-in infinite var(--l)}',
' .pw-run .pco{animation:pwRot 16s linear infinite}',
' .pw-run .pry{animation:pwRot 40s linear infinite}',
'}',
'@keyframes pwFL{from{transform:rotate(7deg)}to{transform:rotate(-11deg) scale(.96,1)}}',
'@keyframes pwFR{from{transform:rotate(-7deg)}to{transform:rotate(11deg) scale(.96,1)}}',
'@keyframes pwNa{from{opacity:.6}to{opacity:0}}',
'@keyframes pwNb{from{opacity:0}to{opacity:.7}}',
'@keyframes pwRim{0%,100%{opacity:.3}50%{opacity:.85}}',
'@keyframes pwAu{0%,100%{opacity:.75;transform:scale(.96)}50%{opacity:1;transform:scale(1.04)}}',
'@keyframes pwBe{50%{opacity:.6;transform:scale(.92)}}',
'@keyframes pwBk{50%{opacity:.8;transform:scale(1.03)}}',
'@keyframes pwTp{0%,55%,100%{opacity:0;transform:scale(.2) rotate(0)}70%{opacity:1;transform:scale(1) rotate(45deg)}85%{opacity:.3;transform:scale(.5) rotate(80deg)}}',
'@keyframes pwSp{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}',
'@keyframes pwUp{0%{opacity:0;transform:translate(0,0) scale(.5)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx,0px),calc(var(--pw,320px)*-.32)) scale(1)}}',
'@keyframes pwFall{0%{opacity:0;transform:translate(0,0)}15%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,0px),calc(var(--pw,320px)*.3))}}',
'@keyframes pwTrail{0%{opacity:0;transform:translate(0,0) scale(1)}10%{opacity:1}100%{opacity:0;transform:translate(var(--dx,0px),calc(var(--pw,320px)*.05)) scale(.3)}}',
'@keyframes pwTw{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1.1)}}',
'@keyframes pwShard{0%{opacity:0;transform:translate(0,0) rotate(var(--r))}12%{opacity:1}100%{opacity:0;transform:translate(var(--dx,0px),calc(var(--pw,320px)*.26)) rotate(calc(var(--r) + 220deg))}}',
'@keyframes pwVeil{0%,100%{opacity:0;transform:translate(0,0) scaleX(.9)}50%{opacity:.9;transform:translate(4%,-6%) scaleX(1.12)}}',
'@keyframes pwFs{0%,70%{opacity:0;transform:translateX(0) scaleX(.2)}78%{opacity:1;transform:translateX(calc(var(--pw,320px)*.12)) scaleX(1)}100%{opacity:0;transform:translateX(calc(var(--pw,320px)*.3)) scaleX(.4)}}',
'@keyframes pwRot{to{transform:rotate(360deg)}}'
].join('\n');
root.NW_PWING={ids:ORDER,otras:OTRAS,th:TH,html:html,prep:prep,css:CSS,K:K};
})(typeof window!=='undefined'?window:globalThis);
