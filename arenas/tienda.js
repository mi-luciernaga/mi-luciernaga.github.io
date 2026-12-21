'use strict';
/* =====================================================================
   Tienda de las Arenas (g105: es uno de los cinco lugares del menú). Todo con puntos de batalla.
   - Arriba, «Para lucirte»: tu tarjeta de muestra y las portadas, marcos, íconos, estandartes, títulos y auras (el mismo vestidor del perfil).
   - Abajo, «Para pelear»: peleas extra, segunda oportunidad, otros 2 premios y entrenamiento extra.
   Los hechizos no se venden: salen en la caja del día, en los cofres y subiendo de nivel.
   ===================================================================== */
const Tienda = (() => {
  let ocupado = false;
  const scr = document.createElement('div'); scr.id = 'sTienda'; scr.className = 'scr pg';
  scr.innerHTML = `${TITU('Tienda', 'Todo con puntos de batalla, los que ganas peleando.')}<div id="tiHead"></div><h3 class="sec">Para lucirte <small class="ti-sub">se ve en tu tarjeta, tu perfil y el ranking</small></h3><div id="tiVes"></div><h3 class="sec">Cofres <small class="ti-sub">caros y con tope semanal: la forma principal de ganarlos sigue siendo pelear</small></h3><div id="tiCof"></div><h3 class="sec">Para pelear <small class="ti-sub">ayudas para hoy y para siempre</small></h3><div id="tiList"></div>`;
  PH.appendChild(scr);
  { const st2 = document.createElement('style'); st2.textContent = `.ti-hd{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:4px 0 12px;padding:12px 14px;border-radius:18px;background:linear-gradient(120deg,rgba(255,203,61,.18),rgba(255,203,61,.05));border:1px solid rgba(255,203,61,.35)}
.ti-sal{display:flex;align-items:baseline;gap:6px;flex:none;padding:6px 14px;border-radius:14px;background:#2A1C0C;color:#FFE9B8}.ti-sal img{width:22px;height:22px;align-self:center}.ti-sal b{font:800 26px 'Bricolage Grotesque';color:#FFD866}.ti-sal small{font-size:13px;font-weight:700}
.ti-pasos{display:flex;gap:10px;flex:1;min-width:260px;margin:0;padding:0;list-style:none}.ti-pasos li{flex:1;display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.35;color:#E8DDC6}.ti-pasos li b{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:#FFCB3D;color:#3A2A00;font:800 12px 'Bricolage Grotesque'}
.sec .ti-sub{display:block;margin-top:2px;font:600 12.5px 'Nunito',system-ui;letter-spacing:0;text-transform:none;opacity:.75}
@media(max-width:700px){.ti-pasos{flex-direction:column;gap:6px;min-width:0}}
.ti-cf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:6px}.ti-cf1{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 8px 12px;border-radius:18px;text-align:center;background:radial-gradient(circle at 50% 30%,rgba(var(--cc),.28),rgba(0,0,0,.2) 70%);border:2px solid rgba(var(--cc),.55)}
.ti-cf1 img{width:min(120px,100%);aspect-ratio:1;object-fit:contain;animation:cf3flota 3s ease-in-out infinite}.ti-cf1 b{font:900 15px 'Bricolage Grotesque';color:var(--cg)}.ti-cf1 small{font-size:11.5px;color:#D9E6DE;min-height:28px}.ti-cf1 .ti-b{width:100%}.ti-cf1.apag img{filter:grayscale(.7) brightness(.7);animation:none}
@media(max-width:520px){.ti-cf{gap:6px}.ti-cf1{padding:8px 4px 10px}.ti-cf1 b{font-size:13px}.ti-cf1 .ti-b{font-size:12px;padding:6px 4px}}
.ti-b.off,.ti-b:disabled{background:#4A4238!important;color:#CDBFA6!important;box-shadow:none!important;cursor:default;font-size:12px}.ti-b.seg{background:linear-gradient(180deg,#FFE27A,#F2B630)!important;color:#4A2A00!important}
.ti-ves{display:flex;align-items:center;gap:12px;width:100%;padding:12px 14px;border:0;border-radius:18px;background:linear-gradient(120deg,#3B2A6E,#6E3FA8 60%,#B48BFF);color:#fff;text-align:left;cursor:pointer;box-shadow:0 5px 0 #2A1A50,0 0 18px rgba(180,139,255,.35);margin-bottom:6px}.tv-im{display:flex;flex:none}.tv-im img{width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}.tv-im img+img{margin-left:-14px;width:44px}.tv-tx{flex:1;display:flex;flex-direction:column;gap:2px}.tv-tx b{font:900 16px 'Bricolage Grotesque'}.tv-tx small{font:600 12px/1.25 'Bricolage Grotesque';color:#EADCFF}.ti-ves em{font:900 14px 'Bricolage Grotesque';font-style:normal;background:#FFD45A;color:#4A2A00;padding:6px 12px;border-radius:999px}
.ti-st{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:6px}.ti-st .ti-b{font-size:12.5px;padding:7px 6px;width:100%}.ti-st .ti-sb:not(.off){background:#fff;color:var(--sc);box-shadow:0 0 0 2px var(--sc),0 3px 0 var(--sc);font-weight:900}
.ti-cos{display:flex;flex-direction:column;gap:3px;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.1)}.ti-cos>b{font:800 15px 'Bricolage Grotesque';color:#FFF3DC}.ti-cos>small{color:#CFE3D2;font-size:12px}
.ti-cg{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin-top:6px}.ti-c{display:flex;flex-direction:column;align-items:center;gap:5px;padding:9px 6px;border-radius:14px;background:rgba(0,0,0,.18);border:2px solid rgba(255,255,255,.1);text-align:center}.ti-c.on{border-color:var(--cc);box-shadow:0 0 12px var(--cc)}
.ti-c span{font:700 12.5px 'Bricolage Grotesque';color:#FFF3DC;min-height:30px;display:flex;align-items:center}.ti-c .ti-b{width:100%;font-size:12.5px;padding:6px}
.ti-c .swi{display:block;object-fit:contain}.ti-c .swi.m{width:72px;height:72px}.ti-c .swi.e{width:60px;height:78px}.ti-c .swi.p{width:100%;height:44px;object-fit:cover;border-radius:8px}.ti-c.gp{grid-column:span 2}.ti-c.on{--cc:#FFD45A}
.ti-c .sw{width:42px;height:42px;border-radius:50%;display:block}.ti-c .sw.a{background:radial-gradient(circle,#fff 0 18%,var(--cc) 40%,transparent 72%);box-shadow:0 0 16px var(--cc)}.ti-c .sw.m{border-radius:12px;border:4px solid var(--cc);background:radial-gradient(circle,#1C2F37,#0E1A1F);box-shadow:inset 0 0 8px var(--cc)}.ti-c .sw.t{border-radius:8px;height:22px;width:64px;background:linear-gradient(90deg,#9A5BD6,#C59BFF);margin:10px 0}`; document.head.appendChild(st2); }

  /* íconos pintados (img/ui) */
  const IC = { peleas: 'espadas', revancha: 'copa', otros: 'regalo' };
  const sec = t => `<h3 class="sec">${t}</h3>`;
  /* una fila de la tienda: gema con el ícono, nombre, explicación, estado y el botón del precio */
  function item(o) {
    const btn = o.link ? `<button type="button" class="ti-b alt" data-k="${o.k}">Ver</button>`
      : o.no ? `<button type="button" class="ti-b off" disabled>${esc(o.no).replace(/§/g, window.PBI)}</button>`
        : `<button type="button" class="ti-b" data-k="${o.k}" data-p="${o.p}">${window.PBI} ${o.p}</button>`;
    return `<div class="ti-it${o.no && !o.link ? ' apag' : ''}"><span class="gm on q${o.q || 4}" style="--rc:${o.rc || RCOL[o.q || 4]};--ec:${o.ec || '#FFD45A'}" aria-hidden="true"><img src="../img/ui/${IC[o.ic]}.webp" alt=""><i class="rq"></i></span>
<span class="ti-tx"><b>${esc(o.n)}</b><small>${esc(o.d)}</small>${o.est ? `<em>${esc(o.est)}</em>` : ''}</span>${btn}</div>`;
  }
  const ves = () => { if (window.TZVEST) $('tiVes').innerHTML = `<div class="ti-mu">${TZVEST.tarjeta()}<small>Así te ven los demás: en tu perfil, en el ranking y al elegir rival.</small></div>${TZVEST.html()}`; };
  async function pintar() {
    let t = null; try { t = window.TZVEST ? await TZVEST.cargar() : await api('torneo', 'estado'); } catch (e) {}
    ves(); const saldo = (t && t.tienda && t.tienda.saldo) || 0, ti = (t && t.tienda) || null, L = [];
    /* g111 · arriba, en una línea: cuánto tienes, de dónde salen y qué puedes hacer (sin leer toda la página) */
    $('tiHead').innerHTML = `<div class="ti-hd"><span class="ti-sal">${window.PBI}<b>${saldo}</b><small>puntos de batalla</small></span>
      <ol class="ti-pasos"><li><b>1</b>Gánalos peleando: Pelea, Copa, Jefe y Defensa.</li><li><b>2</b>Cámbialos por algo para lucirte o para pelear.</li><li><b>3</b>Lo que compras se pone solo y lo ven todos.</li></ol></div>`;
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
        ${ya ? '' : `<span class="ti-st">${[['fu', 'Fuerza', '#E5533D'], ['ag', 'Agilidad', '#3F8FD8'], ['ra', 'Rapidez', '#E0A526'], ['vi', 'Vida', '#43A047']].map(([k, n, c]) => `<button type="button" data-k="stat:${k}" data-p="${t.stP}" data-h="+1 ${n}" ${nf ? 'disabled' : ''} class="ti-b ti-sb${nf ? ' off' : ''}" style="--sc:${c}">+1 ${n}</button>`).join('')}</span>`}</span></span></div>`);   /* g99 · el precio va una vez arriba: el botón dice qué sube, no parece que se paga con fuerza */
    }
    if (!t) L.push('<p class="vacio">No se pudo cargar la tienda. Prueba de nuevo en un rato.</p>');
    $('tiList').innerHTML = L.join('');
    /* g113 · cofres a la venta: se compran y se abren en el momento */
    const TC = window.TZCOF, tc = t && t.tcof;
    $('tiCof').innerHTML = TC && tc ? `<div class="ti-cf">${tc.map(c => { const N = TC.COFN[c.k], lleno = c.ya >= c.sem, nf = c.p > saldo;
      return `<div class="ti-cf1${lleno ? ' apag' : ''}" style="--cg:${N[1]};--cc:${N[2]}"><img src="${TC.COFI(c.k)}" alt="" loading="lazy"><b>${TC.cofNom(c.k)}</b><small>${c.ya} de ${c.sem} esta semana${c.k !== 'epico' ? ' · puede traer cosméticos' : ''}</small>${lleno ? '<button type="button" class="ti-b off" disabled>La semana que viene</button>' : nf ? `<button type="button" class="ti-b off" disabled>${window.PBI} ${c.p} · te faltan ${c.p - saldo}</button>` : `<button type="button" class="ti-b" data-k="cof:${c.k}" data-p="${c.p}">${window.PBI} ${c.p}</button>`}</div>`; }).join('')}</div>` : '';
  }
  async function comprar(k, b) {
    if (ocupado) return;
    /* primer toque: pide confirmar */
    if (!b.dataset.ok) {
      document.querySelectorAll('#tiList .ti-b.seg, #tiCof .ti-b.seg').forEach(x => { delete x.dataset.ok; x.classList.remove('seg'); x.innerHTML = x.dataset.h || window.PBI + ' ' + x.dataset.p; });
      b.dataset.h = b.innerHTML; b.dataset.ok = 1; b.classList.add('seg'); b.textContent = '¿Comprar? Toca otra vez';
      setTimeout(() => { if (b.isConnected && b.dataset.ok) { delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = b.dataset.h || window.PBI + ' ' + b.dataset.p; } }, 3200);
      return;
    }
    ocupado = true; b.disabled = true;
    let r = null;
    try {
      if (k === 'peleas' || k === 'revancha' || k === 'otros') r = await api('torneo', 'comprar', k);
      else if (k.startsWith('stat:')) r = await api('torneo', 'comprarStat', k.slice(5));
      else if (k.startsWith('cof:')) { r = await api('torneo', 'comprarCofre', k.slice(4)); if (r && r.ok) { const r2 = await api('torneo', 'abrirCaja', k.slice(4)).catch(() => null); ocupado = false; await refrescar(); pintar(); if (r2 && r2.ok && window.TZCOF) TZCOF.mostrar(r2.premio, 'TIENDA'); return; } }
      else if (k.startsWith('cos:')) { const [, g, x] = k.split(':'); r = await api('torneo', 'cosComprar', g, x); }
    } catch (e) {}
    ocupado = false;
    if (k === 'otros' && r && r.ok) { vib(30); await refrescar(); mostrar('menu'); Torneo.pintar(); return; }   /* la Copa muestra las 2 opciones nuevas */
    if (r && r.ok) {
      vib(30); toast(k.startsWith('stat:') ? '¡+1 entrenado para siempre!' : k.startsWith('cos:') ? '¡Es tuyo! Ya lo tienes puesto' : { peleas: '¡3 peleas más para hoy!', revancha: '¡Vuelves a la Copa del día!'}[k] || '¡Listo!');
      await refrescar(); pintar(); return;
    }
    b.disabled = false; delete b.dataset.ok; b.classList.remove('seg'); b.innerHTML = b.dataset.h || window.PBI + ' ' + b.dataset.p;
    toast(r && r.falta ? 'Te faltan § ' + r.falta : r && r.no === 'hoy' ? 'Por hoy ya está' : 'No se pudo comprar');
  }
  $('tiCof').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) comprar(b.dataset.k, b); });
  $('tiList').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && !b.disabled) comprar(b.dataset.k, b); });
  $('tiVes').addEventListener('click', async e => { const g = e.target.closest('[data-vg]'); if (g) { TZVEST.cat(g.dataset.vg); ves(); return; } const b = e.target.closest('[data-cos]'); if (!b || b.disabled || ocupado) return; ocupado = true; await TZVEST.tocar(b.dataset.cos); ocupado = false; const y = scr.scrollTop; ves(); scr.scrollTop = y; });
  function abrir() { mostrar('sTienda'); pintar(); }
  function atras() { return false; }
  return { abrir, atras, pintar };
})();
