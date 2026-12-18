'use strict';
/* =====================================================================
   Tienda de la Arena (etapa G3): desde la etapa 3 todo se paga con puntos de batalla.
   - 3 peleas más con experiencia en la Copa (hasta 2 veces por día).
   - Segunda oportunidad en la Copa del día (si te eliminaron, una vez por día).
   - Poción de luz para el Duelo.
   - «Ver otros 2 premios» al subir de nivel en la Copa (una vez por nivel). H1 · 13/12/2026.
   - Ya NO vende cofres ni hechizos (H1): los hechizos salen en la caja del día, en cofres y subiendo de nivel.
   Se abre desde la portada de las Arenas y desde la Copa del Tocón.
   ===================================================================== */
const Tienda = (() => {
  let desde = 'menu', ocupado = false;
  const scr = document.createElement('div'); scr.id = 'sTienda'; scr.className = 'scr pg';
  scr.innerHTML = `<div class="hd"><button type="button" class="back glass" id="tiAtras" aria-label="Volver"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1 style="font-size:26px">Tienda de la Arena</h1><span class="saldo glass pbchip" id="tiSaldo"><i class="pbi"></i> 0</span></div>
<p class="hint" style="margin:-2px 0 0">Todo con <b style="color:#FFC46B">puntos de batalla</b>, los que ganas peleando. Los hechizos ya no se venden: salen en la <b>caja del día</b>, en los cofres y al subir de nivel. Toca el precio y después confirma: nunca se cobra sin querer.</p>
<div id="tiList" style="display:flex;flex-direction:column;gap:12px"></div>`;
  PH.appendChild(scr);
  { const st2 = document.createElement('style'); st2.textContent = `.ti-b.off,.ti-b:disabled{background:#4A4238!important;color:#CDBFA6!important;box-shadow:none!important;cursor:default;font-size:12px}.ti-b.seg{background:linear-gradient(180deg,#FFE27A,#F2B630)!important;color:#4A2A00!important}
.ti-ves{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:0;border-radius:18px;background:linear-gradient(120deg,#3B2A6E,#6E3FA8 60%,#B48BFF);color:#fff;text-align:left;cursor:pointer;box-shadow:0 5px 0 #2A1A50,0 0 18px rgba(180,139,255,.35);margin-bottom:6px}.tv-im{display:flex;flex:none}.tv-im img{width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}.tv-im img+img{margin-left:-14px;width:44px}.tv-tx{flex:1;display:flex;flex-direction:column;gap:2px}.tv-tx b{font:900 16px 'Bricolage Grotesque'}.tv-tx small{font:600 12px/1.25 'Bricolage Grotesque';color:#EADCFF}.ti-ves em{font:900 14px 'Bricolage Grotesque';font-style:normal;background:#FFD45A;color:#4A2A00;padding:6px 12px;border-radius:999px}
.ti-st{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:6px}.ti-st .ti-b{font-size:12.5px;padding:7px 6px;width:100%}.ti-st .ti-sb:not(.off){background:#fff;color:var(--sc);box-shadow:0 0 0 2px var(--sc),0 3px 0 var(--sc);font-weight:900}
.ti-cos{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.1)}.ti-cos>b{font:800 15px 'Bricolage Grotesque';color:#FFF3DC}.ti-cos>small{color:#CFE3D2;font-size:12px}
.ti-cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin-top:6px}.ti-c{display:flex;flex-direction:column;align-items:center;gap:5px;padding:9px 6px;border-radius:14px;background:rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.1);text-align:center}.ti-c.on{border-color:var(--cc);box-shadow:0 0 12px var(--cc)}
.ti-c span{font:700 12.5px 'Bricolage Grotesque';color:#FFF3DC;min-height:30px;display:flex;align-items:center}.ti-c .ti-b{width:100%;font-size:12.5px;padding:6px}
.ti-c .swi{display:block;object-fit:contain}.ti-c .swi.m{width:72px;height:72px}.ti-c .swi.e{width:60px;height:78px}.ti-c .swi.p{width:100%;height:44px;object-fit:cover;border-radius:8px}.ti-c.gp{grid-column:span 2}.ti-c.on{--cc:#FFD45A}
.ti-c .sw{width:42px;height:42px;border-radius:50%;display:block}.ti-c .sw.a{background:radial-gradient(circle,#fff 0 18%,var(--cc) 40%,transparent 72%);box-shadow:0 0 16px var(--cc)}.ti-c .sw.m{border-radius:12px;border:4px solid var(--cc);background:radial-gradient(circle,#1C2F37,#0E1A1F);box-shadow:inset 0 0 8px var(--cc)}.ti-c .sw.t{border-radius:8px;height:22px;width:64px;background:linear-gradient(90deg,#9A5BD6,#C59BFF);margin:10px 0}`; document.head.appendChild(st2); }

  /* íconos */
  const IC = {
    peleas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M14 5h5v5M5 5l14 14M5 14v5h5" fill="none" stroke="#FFE7B0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    revancha: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8" fill="none" stroke="#FFD45A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 15a4 4 0 1 1-1.2-2.8M20 11v2.6h-2.6" fill="none" stroke="#7CC243" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pocion: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v5L5.5 16a4 4 0 0 0 3.5 6h6a4 4 0 0 0 3.5-6L14 8V3" fill="none" stroke="#EDF4F0" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 15h10l1 2a3 3 0 0 1-2.6 4.4H8.6A3 3 0 0 1 6 17z" fill="#7BE3A6"/><path d="M12 13.5s-2-1.2-2-2.4a1.1 1.1 0 0 1 2-.6 1.1 1.1 0 0 1 2 .6c0 1.2-2 2.4-2 2.4z" fill="#FF85B4"/></svg>',
    cofre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19z" fill="#6A3F9C" stroke="#1E1438" stroke-width="1.4"/><path d="M3 11a9 6 0 0 1 18 0z" fill="#B48BFF" stroke="#1E1438" stroke-width="1.4"/><path d="M3 12.5h18M7 11v9.5M17 11v9.5" stroke="#FFD45A" stroke-width="1.6"/><rect x="10" y="12" width="4" height="4.5" rx="1" fill="#FFD45A" stroke="#1E1438" stroke-width="1.2"/></svg>',
    otros: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="8" height="12" rx="2" fill="none" stroke="#FFE7B0" stroke-width="1.8"/><rect x="13" y="6" width="8" height="12" rx="2" fill="none" stroke="#FFE7B0" stroke-width="1.8"/><path d="M9 3.5a6 6 0 0 1 6 0M14 2v2.2h-2.2" fill="none" stroke="#7CC243" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grim: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z" fill="none" stroke="#FFE7B0" stroke-width="1.8" stroke-linejoin="round"/><path d="M17 8l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z" fill="#FFD45A"/></svg>'
  };
  const sec = t => `<h3 class="sec">${t}</h3>`;
  /* una fila de la tienda: gema con el ícono, nombre, explicación, estado y el botón del precio */
  function item(o) {
    const btn = o.link ? `<button type="button" class="ti-b alt" data-k="${o.k}">Ver</button>`
      : o.no ? `<button type="button" class="ti-b off" disabled>${esc(o.no).replace(/§/g, window.PBI)}</button>`
        : `<button type="button" class="ti-b" data-k="${o.k}" data-p="${o.p}">${window.PBI} ${o.p}</button>`;
    return `<div class="ti-it${o.no && !o.link ? ' apag' : ''}"><span class="gm on q${o.q || 4}" style="--rc:${o.rc || RCOL[o.q || 4]};--ec:${o.ec || '#FFD45A'}" aria-hidden="true">${IC[o.ic]}<i class="rq"></i></span>
<span class="ti-tx"><b>${esc(o.n)}</b><small>${esc(o.d)}</small>${o.est ? `<em>${esc(o.est)}</em>` : ''}</span>${btn}</div>`;
  }
  async function pintar() {
    let t = null, c = null; try { [t, c] = await Promise.all([api('torneo', 'estado'), api('cofreTienda')]); } catch (e) {}
    const saldo = (c && c.saldo) || (t && t.tienda && t.tienda.saldo) || 0, ti = (t && t.tienda) || null;
    $('tiSaldo').innerHTML = window.PBI + ' ' + saldo;
    const L = [];
    L.push(sec('Para la Copa del Tocón'));
    if (ti) {
      const pq = ti.peleas, falta = pq.p > saldo;
      L.push(item({ k: 'peleas', ic: 'peleas', q: 4, ec: '#FFE7B0', n: pq.n + ' peleas más', d: 'Suman experiencia hoy, aunque ya hayas usado las del día.', est: 'Hoy: ' + pq.hoy + ' de ' + pq.de + (t.hoy ? ' · te quedan ' + t.hoy.quedan + ' peleas con experiencia' : ''), p: pq.p, no: pq.hoy >= pq.de ? 'Mañana hay más' : falta ? 'Te faltan § ' + (pq.p - saldo) : '' }));
      const rv = ti.revancha;
      const ot = ti.otros;
      if (ot) L.push(item({ k: 'otros', ic: 'otros', q: 5, ec: '#B48BFF', n: 'Ver otros 2 premios', d: 'Al subir de nivel, cambia las 2 opciones una vez.', est: ot.puede ? '¡Tienes un premio para elegir!' : ot.usado ? 'Ya los cambiaste en este nivel' : 'Se usa cuando subes de nivel', p: ot.p, no: !ot.puede ? 'Al subir de nivel' : ot.p > saldo ? 'Te faltan § ' + (ot.p - saldo) : '' }));
      L.push(item({ k: 'revancha', ic: 'revancha', q: 6, ec: '#FFD45A', n: 'Segunda oportunidad', d: 'Si te eliminaron de la Copa del día, vuelves y sigues desde la ronda en la que quedaste.', est: rv.hoy ? 'Ya la usaste hoy' : rv.puede ? 'Te eliminaron hoy: puedes volver' : 'Se usa solo si te eliminan', p: rv.p, no: rv.hoy ? 'Mañana de nuevo' : !rv.puede ? 'No hace falta' : rv.p > saldo ? 'Te faltan § ' + (rv.p - saldo) : '' }));
    }
    if (t && t.stP) {   /* g81 · entrenamiento extra: +1 atributo para siempre */
      const ya = t.stHoy, nf = t.stP > saldo;
      L.push(`<div class="ti-it${ya ? ' apag' : ''}"><span class="gm on q5" style="--rc:${RCOL[5]};--ec:#FF9A5A" aria-hidden="true"><img src="../img/ui/pesa.webp" alt="" style="width:80%;height:80%;object-fit:contain;position:relative;z-index:1"><i class="rq"></i></span><span class="ti-tx"><b>Entrenamiento extra</b><small>+1 al atributo que elijas, para siempre. Uno por día; cada vez cuesta un poco más.</small><em>${ya ? 'Ya entrenaste hoy · vuelve mañana' : nf ? 'Cuesta ' + window.PBI + ' ' + t.stP + ' puntos de batalla · te faltan ' + (t.stP - saldo) : 'Cuesta ' + window.PBI + ' ' + t.stP + ' puntos de batalla · elige qué entrenar'}</em>
        ${ya ? '' : `<span class="ti-st">${[['fu', 'Fuerza', '#E5533D'], ['ag', 'Agilidad', '#3F8FD8'], ['ra', 'Rapidez', '#E0A526'], ['vi', 'Vida', '#43A047']].map(([k, n, c]) => `<button type="button" data-k="stat:${k}" data-p="${t.stP}" data-h="+1 ${n}" ${nf ? 'disabled' : ''} class="ti-b ti-sb${nf ? ' off' : ''}" style="--sc:${c}">+1 ${n}</button>`).join('')}</span>`}</span></span></div>`);   /* g99 · el precio va una vez arriba: el botón dice qué sube, no parece que se paga con fuerza
    }
    if (t && t.cos) {   /* g95 · todo lo que se luce está en un solo lugar: el vestidor del perfil */
      L.unshift(`<button type="button" class="ti-ves" data-k="vestidor"><span class="tv-im"><img src="../img/perfil/m_rey.webp" alt=""><img src="../img/perfil/e_copa.webp" alt=""></span><span class="tv-tx"><b>Vestidor: para lucirte</b><small>Marcos, portadas, estandartes, auras para la pelea y títulos. Se ven en tu perfil y todas los ven.</small></span><em>Abrir ›</em></button>`);
    }
    L.push(sec('Para el Duelo'));
    if (c) L.push(item({ k: 'pocion', ic: 'pocion', q: 3, ec: '#7BE3A6', n: 'Poción de luz', d: 'Te cura 35 de vida en medio de un duelo (hasta 2 por duelo).', est: 'Tienes ' + c.poc, p: c.pocP, no: c.pocP > saldo ? 'Te faltan § ' + (c.pocP - saldo) : '' }));
    L.push(sec('Tus hechizos'));
    L.push(item({ k: 'grim', ic: 'grim', q: 6, ec: '#FFD45A', n: 'Grimorio', d: 'Tu colección de hechizos. Los que faltan salen en la caja del día, en los cofres y al subir de nivel.', link: 1 }));
    if (!t && !c) L.push('<p class="vacio">No se pudo cargar la tienda. Prueba de nuevo en un rato.</p>');
    $('tiList').innerHTML = L.join('');
  }
  async function comprar(k, b) {
    if (k === 'grim') { $('goGrim').click(); return; }
    if (k === 'vestidor') { if (window.TZPERFIL) window.TZPERFIL(null, 'ves'); return; }
    if (k.startsWith('pon:')) { const [, g, x] = k.split(':'); const r0 = await api('torneo', 'cosPoner', g, x).catch(() => null); if (r0 && r0.ok) { vib(15); await refrescar(); pintar(); } return; }
    if (ocupado) return;
    /* primer toque: pide confirmar */
    if (!b.dataset.ok) {
      document.querySelectorAll('#tiList .ti-b.seg').forEach(x => { delete x.dataset.ok; x.classList.remove('seg'); x.innerHTML = x.dataset.h || window.PBI + ' ' + x.dataset.p; });
      b.dataset.h = b.innerHTML; b.dataset.ok = 1; b.classList.add('seg'); b.textContent = '¿Comprar? Toca otra vez';
      setTimeout(() => { if (b.isConnected && b.dataset.ok) { delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = b.dataset.h || window.PBI + ' ' + b.dataset.p; } }, 3200);
      return;
    }
    ocupado = true; b.disabled = true;
    let r = null;
    try {
      if (k === 'peleas' || k === 'revancha' || k === 'otros') r = await api('torneo', 'comprar', k);
      else if (k === 'pocion') r = await api('pocion');
      else if (k === 'cofre') r = await api('cofreComprar');
      else if (k.startsWith('stat:')) r = await api('torneo', 'comprarStat', k.slice(5));
      else if (k.startsWith('cos:')) { const [, g, x] = k.split(':'); r = await api('torneo', 'cosComprar', g, x); }
    } catch (e) {}
    ocupado = false;
    if (k === 'cofre' && r && !r.no) { vib([20, 30, 60]); Cofre.abrirCon(r); await refrescar(); pintar(); return; }
    if (k === 'otros' && r && r.ok) { vib(30); await refrescar(); if (typeof Torneo !== 'undefined') Torneo.abrir(); return; }   /* la Copa muestra las 2 opciones nuevas */
    if (r && r.ok) {
      vib(30); toast(k.startsWith('stat:') ? '¡+1 entrenado para siempre!' : k.startsWith('cos:') ? '¡Es tuyo! Ya lo tienes puesto' : { peleas: '¡3 peleas más para hoy!', revancha: '¡Vuelves a la Copa del día!', pocion: '¡Una poción más! Tienes ' + r.poc }[k] || '¡Listo!');
      await refrescar(); pintar(); return;
    }
    b.disabled = false; delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = b.dataset.h || window.PBI + ' ' + b.dataset.p;
    toast(r && r.falta ? 'Te faltan § ' + r.falta : r && r.no === 'hoy' ? 'Por hoy ya está' : 'No se pudo comprar');
  }
  $('tiList').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) comprar(b.dataset.k, b); });
  function abrir(de) { desde = de || 'menu'; mostrar('sTienda'); $('tiList').innerHTML = '<p class="hint">Cargando…</p>'; pintar(); }
  function salir() { mostrar(desde); if (desde === 'sTorneo' && typeof Torneo !== 'undefined' && Torneo.pintar) Torneo.pintar(); }
  function atras() { if (!scr.classList.contains('on')) return false; salir(); return true; }
  $('tiAtras').onclick = salir;

  /* entrada desde la portada de las Arenas: un cartel de madera debajo de «Tu colección» */
  (function () {
    const dos = document.querySelector('#menu .dos'); if (!dos || $('goTienda')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cofre tiendab'; b.id = 'goTienda';
    b.innerHTML = `<span class="ic" aria-hidden="true" style="background:none;box-shadow:none;width:58px;height:58px"><img class="uiimg" src="../img/ui/tienda.webp?v=g50" alt="" style="width:58px;height:58px"></span><span style="flex:1;min-width:0"><b>Tienda de la Arena</b><small>Peleas extra, segunda oportunidad y pociones</small></span><span style="font-size:22px;color:#FFD45A" aria-hidden="true">›</span>`;
    b.onclick = () => abrir('menu');
    dos.insertAdjacentElement('afterend', b);
  })();
  /* después de abrir un cofre comprado, la tienda se actualiza */
  $('cfOk').addEventListener('click', () => { if (scr.classList.contains('on')) setTimeout(pintar, 50); });
  return { abrir, atras, pintar };
})();
