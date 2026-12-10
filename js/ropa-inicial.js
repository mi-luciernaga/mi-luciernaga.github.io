/* Mi Luciérnaga · ropa inicial (10/12/2026)
   - Fuera la Camiseta Alemania: ya no es la ropa de base, ni está en la Tienda, el Armario o el portal.
   - Ropa inicial: «Camiseta atardecer». Gratis para todas las luciérnagas: atardecer, miel, lunita, cárdigan y el cuerpito natural.
   - Quien tenía la Camiseta Alemania puesta (rp vacío o 'alemania') pasa a la Camiseta atardecer.
   - Formato de cada prenda igual que NWART3.shirt: [defs, torso, detalles, capucha, cuello, encima]. */
(function(){'use strict';

function st(n,x,y,r){return '<path style="fill:#FFD95E;stroke:none" d="M'+x+' '+(y-r)+'L'+(x+r*.32)+' '+(y-r*.32)+'L'+(x+r)+' '+y+'L'+(x+r*.32)+' '+(y+r*.32)+'L'+x+' '+(y+r)+'L'+(x-r*.32)+' '+(y+r*.32)+'L'+(x-r)+' '+y+'L'+(x-r*.32)+' '+(y-r*.32)+'Z"/>'}
var BR='<path d="M34 70Q37 67 42 66" style="fill:none;stroke:#FFFFFF;stroke-width:1.6;opacity:.4"/>';
var R={
miel:['<linearGradient id="§U§m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD36B"/><stop offset="1" stop-color="#F29A3A"/></linearGradient><radialGradient id="§U§g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF8D6"/><stop offset=".6" stop-color="#FFE48A" stop-opacity=".6"/><stop offset="1" stop-color="#FFE48A" stop-opacity="0"/></radialGradient>',
 '<rect x="20" y="58" width="80" height="44" fill="url(#§U§m)"/><rect x="20" y="95" width="80" height="7" fill="#D9822E"/><path d="M28 96.5v5M34 96.5v5M40 96.5v5M46 96.5v5M52 96.5v5M58 96.5v5M64 96.5v5M70 96.5v5M76 96.5v5M82 96.5v5M88 96.5v5" stroke="#B86A22" stroke-width="1" opacity=".6"/>'+BR,
 '<g style="stroke:none"><circle cx="60" cy="83" r="10" style="fill:url(#§U§g);stroke:none"/><path d="M60 89.5C53 85 52.5 79.5 56 78.2C58 77.5 59.4 78.6 60 80C60.6 78.6 62 77.5 64 78.2C67.5 79.5 67 85 60 89.5Z" style="fill:#FF7A6B;stroke:#B84A3C;stroke-width:1"/><path d="M56.4 80.6Q57.6 79.6 58.8 80.4" style="fill:none;stroke:#FFFFFF;stroke-width:1.2;opacity:.75"/></g>',
 '','#C9741F',''],
atardecer:['<linearGradient id="§U§a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8F7E"/><stop offset=".55" stop-color="#FFB070"/><stop offset="1" stop-color="#FFD36E"/></linearGradient>',
 '<rect x="20" y="58" width="80" height="44" fill="url(#§U§a)"/>'+BR,
 '<g style="stroke:none"><path d="M60 74v-3M51.5 77.5l-2-2M68.5 77.5l2-2M48 85h-3M72 85h3" style="fill:none;stroke:#FFF6D2;stroke-width:1.6;stroke-linecap:round"/><path d="M51 88a9 9 0 0 1 18 0Z" style="fill:#FFF3C0;stroke:none"/><path d="M47 88h26" style="stroke:#FFF3C0;stroke-width:1.6;stroke-linecap:round"/><path d="M52 92h16" style="stroke:#FFF3C0;stroke-width:1.4;stroke-linecap:round;opacity:.7"/></g>',
 '','#E2675D',''],
lunita:['<linearGradient id="§U§l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDBDFF"/><stop offset="1" stop-color="#9A83E6"/></linearGradient>',
 '<rect x="20" y="58" width="80" height="44" fill="url(#§U§l)"/>'+BR,
 '<g style="stroke:none">'+st(0,45,79,3.4)+st(0,75,84,2.8)+st(0,58,94,2.6)+st(0,83,95,2)+st(0,39,92,2)+'<path d="M66 70a6 6 0 1 0 5 9 5 5 0 1 1-5-9Z" style="fill:#FFF1B8;stroke:none"/></g>',
 '','#7D68CC',''],
cardigan:['<linearGradient id="§U§t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66DCCB"/><stop offset="1" stop-color="#2E9F94"/></linearGradient>',
 '<rect x="20" y="58" width="80" height="44" fill="url(#§U§t)"/><path d="M60 66v36" stroke="#21796F" stroke-width="1.6"/><rect x="20" y="96" width="80" height="6" fill="#23877D"/>'+BR,
 '<g style="stroke:none"><circle cx="63.5" cy="74" r="1.9" style="fill:#FFCB3D;stroke:#9A6B12;stroke-width:.8"/><circle cx="63.5" cy="82" r="1.9" style="fill:#FFCB3D;stroke:#9A6B12;stroke-width:.8"/><circle cx="63.5" cy="90" r="1.9" style="fill:#FFCB3D;stroke:#9A6B12;stroke-width:.8"/><path d="M44 84h11v8a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z" style="fill:#28928A;stroke:#1C6A62;stroke-width:1"/><path d="M49.5 89q-3.5-4 1.5-7q3 4-1.5 7z" style="fill:#FFB3C8;stroke:#C2547A;stroke-width:.7"/></g>',
 '','#23877D','']
}
var FREE=['atardecer','miel','lunita','cardigan','natural'];
var LIST=[['atardecer','Camiseta atardecer','Camisetas',1,0],['miel','Sudadera de miel','Sudaderas',1,0],['lunita','Suéter lunita','Sudaderas',1,0],['cardigan','Cárdigan turquesa','Chaquetas',1,0]];
var KEY='a1:v76:wardrobe';
window.NW_ROPA_FREE=FREE.slice();
window.NW_ROPA_DEF='atardecer';
/* prendas compradas + las gratis (las gratis van siempre, aunque la nube traiga un guardado viejo) */
window.NW_RO=function(w){var r=FREE.slice(),o=(w&&w.ro)||[];for(var i=0;i<o.length;i++)if(o[i]!=='alemania'&&r.indexOf(o[i])<0)r.push(o[i]);return r};
/* arte y catálogo */
function arte(){var A=window.NWART3;if(!A||!A.shirt)return;for(var k in R)if(!A.shirt[k])A.shirt[k]=R[k];
 if(Array.isArray(A.ropa)){A.ropa=A.ropa.filter(function(x){return x[0]!=='alemania'&&!LIST.some(function(l){return l[0]===x[0]})});
  var n=-1;A.ropa.forEach(function(x,i){if(x[0]==='natural')n=i});A.ropa.splice(n<0?0:n,n<0?0:1);
  A.ropa=LIST.concat([['natural','Cuerpito natural','Camisetas',1,0]]).concat(A.ropa)}}
arte();window.NW_ROPA_ARTE=arte;
/* guardado: rp vacío o 'alemania' → atardecer; las gratis en la lista de prendas */
function migrar(){try{var L=localStorage,s=L.getItem(KEY);if(!s)return;var w=JSON.parse(s)||{},ch=false;
 if(!w.rp||w.rp==='alemania'){w.rp='atardecer';ch=true}
 var ro=Array.isArray(w.ro)?w.ro.filter(function(x){return x!=='alemania'}):[];
 FREE.forEach(function(f){if(ro.indexOf(f)<0){ro.push(f);ch=true}});
 if(!Array.isArray(w.ro)||ro.length!==w.ro.length)ch=true;w.ro=ro;
 if(ch)L.setItem(KEY,JSON.stringify(w))}catch(e){}}
migrar();window.NW_ROPA_MIGRAR=migrar;
/* dibujo: sin ropa elegida (o la vieja) → atardecer.
   shirt === undefined: luciérnaga «decorativa» (logo, mascotas): usa la tuya.
   shirt '' o 'alemania': otra persona que tenía la camiseta vieja → atardecer. */
var rpT=0,rpV='';function rpNow(){var t=Date.now();if(t-rpT>800){rpT=t;try{rpV=(JSON.parse(localStorage.getItem(KEY)||'{}')||{}).rp||''}catch(e){rpV=''}}return rpV}
function ok(id){var A=window.NWART3;return !!(id&&A&&A.shirt&&A.shirt[id])}
window.NW_ROPA0=function(){var f=window.NW_firefly;if(typeof f!=='function'||f._nwR0)return;
 var g=function(size,o){o=o||{};var s=o.shirt;if(s===undefined||s===''||s==='alemania'){var r=s===undefined?rpNow():'';var o2={},k;for(k in o)o2[k]=o[k];o2.shirt=(r&&r!=='alemania'&&(r==='natural'||ok(r)))?r:'atardecer';o=o2}
  return f.call(this,size,o)};g._nwR0=1;g._nwNat=1;window.NW_firefly=g};
})();
