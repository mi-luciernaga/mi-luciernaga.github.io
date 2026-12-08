/* Mi Luciérnaga · Etapa G (primera entrega) · Entrada a las Arenas.
   Cartel grande arriba de Juegos que abre las Arenas (arenas/index.html) a pantalla completa.
   Por ahora los rivales son de ejemplo y no se usa Firestore (no hay que publicar reglas). */
(function () {
  'use strict';
  var D = document, OV = null;
  function nav() { try { return window.v34Nav ? v34Nav() : ''; } catch (e) { return ''; } }
  function pintar() {
    var v = D.getElementById('v34-view'), b = D.getElementById('nwa-ban');
    if (!v || nav() !== 'juegos') { if (b) b.remove(); return; }
    if (b && v.contains(b)) return;
    b = D.createElement('button'); b.type = 'button'; b.id = 'nwa-ban'; b.setAttribute('aria-label', 'Entrar a las Arenas');
    b.innerHTML = '<img src="arenas/img/ff-tomi.png" alt="" class="nwa-r"><img src="arenas/img/ff-ana.png" alt="" class="nwa-l"><span class="nwa-t"><i>NUEVO</i><b>Arenas</b><small>Duelos con las luciérnagas de la comunidad</small><em>Entrar</em></span>';
    var h = v.querySelector('.v34-head'); if (h) h.insertAdjacentElement('afterend', b); else v.insertBefore(b, v.firstChild);
  }
  function abrir() {
    if (OV) return;
    OV = D.createElement('div'); OV.id = 'nwa-ov'; OV.setAttribute('data-nw-ov', '1');
    OV.innerHTML = '<button type="button" data-nw-close aria-label="Cerrar Arenas" style="position:absolute;width:1px;height:1px;opacity:0"></button><iframe src="arenas/index.html" title="Arenas" allow="vibrate"></iframe>';
    OV.querySelector('[data-nw-close]').addEventListener('click', cerrar);
    D.body.appendChild(OV); D.body.style.overflow = 'hidden';
  }
  function cerrar() { if (!OV) return; OV.remove(); OV = null; D.body.style.overflow = ''; }
  addEventListener('message', function (e) { if (e.data === 'nw-arenas-cerrar') cerrar(); });
  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#nwa-ban')) abrir(); });
  var st = D.createElement('style');
  st.textContent = '#nwa-ban{position:relative;display:block;width:100%;height:170px;margin:6px 0 18px;padding:0;border-radius:26px;overflow:hidden;cursor:pointer;border:1px solid #B48BFF66;background:radial-gradient(circle at 80% 40%,#FF8A5B33,transparent 50%),radial-gradient(circle at 20% 60%,#6FE3C133,transparent 50%),linear-gradient(135deg,#2A1E5E,#14243A);color:#EDF4F0;font-family:inherit;transition:transform .15s}' +
    '#nwa-ban:active{transform:scale(.98)}#nwa-ban img{position:absolute;bottom:-6px;width:150px}.nwa-r{right:-14px;transform:scaleX(-1)}.nwa-l{left:-14px}' +
    '.nwa-t{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;width:210px;text-align:center;text-shadow:0 2px 10px #000}' +
    '.nwa-t i{font-style:normal;padding:2px 10px;border-radius:999px;background:#FFCB3D;color:#0E1A1F;font-size:11px;font-weight:800;text-shadow:none}.nwa-t b{font:800 28px "Bricolage Grotesque",system-ui}.nwa-t small{font-size:13px;line-height:1.3}' +
    '.nwa-t em{margin-top:4px;font-style:normal;padding:8px 22px;border-radius:14px;background:#FFCB3D;color:#0E1A1F;font:800 15px "Bricolage Grotesque",system-ui;text-shadow:none}' +
    '#nwa-ov{position:fixed;inset:0;z-index:9000;background:#070D10}#nwa-ov iframe{width:100%;height:100%;border:0;display:block}';
  D.head.appendChild(st);
  if (window.NWDOM && NWDOM.watch) NWDOM.watch('arenas', pintar, { delay: 150 }); else setInterval(pintar, 1200);
  pintar();
  window.NW_ARENAS = { abrir: abrir, cerrar: cerrar };
})();
