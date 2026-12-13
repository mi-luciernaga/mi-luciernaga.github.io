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
    L.push(sec('Para el Duelo'));
    if (c) L.push(item({ k: 'pocion', ic: 'pocion', q: 3, ec: '#7BE3A6', n: 'Poción de luz', d: 'Te cura 35 de vida en medio de un duelo (hasta 2 por duelo).', est: 'Tienes ' + c.poc, p: c.pocP, no: c.pocP > saldo ? 'Te faltan § ' + (c.pocP - saldo) : '' }));
    L.push(sec('Tus hechizos'));
    L.push(item({ k: 'grim', ic: 'grim', q: 6, ec: '#FFD45A', n: 'Grimorio', d: 'Tu colección de hechizos. Los que faltan salen en la caja del día, en los cofres y al subir de nivel.', link: 1 }));
    if (!t && !c) L.push('<p class="vacio">No se pudo cargar la tienda. Prueba de nuevo en un rato.</p>');
    $('tiList').innerHTML = L.join('');
  }
  async function comprar(k, b) {
    if (k === 'grim') { $('goGrim').click(); return; }
    if (ocupado) return;
    /* primer toque: pide confirmar */
    if (!b.dataset.ok) {
      document.querySelectorAll('#tiList .ti-b.seg').forEach(x => { delete x.dataset.ok; x.classList.remove('seg'); x.innerHTML = window.PBI + ' ' + x.dataset.p; });
      b.dataset.ok = 1; b.classList.add('seg'); b.textContent = '¿Seguro?';
      setTimeout(() => { if (b.isConnected && b.dataset.ok) { delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = window.PBI + ' ' + b.dataset.p; } }, 3200);
      return;
    }
    ocupado = true; b.disabled = true;
    let r = null;
    try {
      if (k === 'peleas' || k === 'revancha' || k === 'otros') r = await api('torneo', 'comprar', k);
      else if (k === 'pocion') r = await api('pocion');
      else if (k === 'cofre') r = await api('cofreComprar');
    } catch (e) {}
    ocupado = false;
    if (k === 'cofre' && r && !r.no) { vib([20, 30, 60]); Cofre.abrirCon(r); await refrescar(); pintar(); return; }
    if (k === 'otros' && r && r.ok) { vib(30); await refrescar(); if (typeof Torneo !== 'undefined') Torneo.abrir(); return; }   /* la Copa muestra las 2 opciones nuevas */
    if (r && r.ok) {
      vib(30); toast({ peleas: '¡3 peleas más para hoy!', revancha: '¡Vuelves a la Copa del día!', pocion: '¡Una poción más! Tienes ' + r.poc }[k] || '¡Listo!');
      await refrescar(); pintar(); return;
    }
    b.disabled = false; delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = window.PBI + ' ' + b.dataset.p;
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
    b.innerHTML = `<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="#3E2410" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 12.5l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="#3E2410"/></svg></span><span style="flex:1;min-width:0"><b>Tienda de la Arena</b><small>Peleas extra, segunda oportunidad y pociones</small></span><span style="font-size:22px;color:#FFD45A" aria-hidden="true">›</span>`;
    b.onclick = () => abrir('menu');
    dos.insertAdjacentElement('afterend', b);
  })();
  /* después de abrir un cofre comprado, la tienda se actualiza */
  $('cfOk').addEventListener('click', () => { if (scr.classList.contains('on')) setTimeout(pintar, 50); });
  return { abrir, atras, pintar };
})();
