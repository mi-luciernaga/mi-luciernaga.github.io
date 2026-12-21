/* =====================================================================
   Arenas · g107 · MOCHILA y TALENTOS (pedido de Pablo 20/12: «lo dejamos para cuando alguien pase el cursor o clickee ahí»,
   «calidad premium»). Reemplaza a la mochila de madera (g57) y a la pantalla «Tu colección», que se borró.
   - Todo tiene la misma ficha arriba (.fx-d): al pasar el mouse se ve; al tocar, queda elegido. Nada flota ni tapa.
   - MOCH.pintar(caja, o): hechizos y compañeros (lo tuyo primero, grande; lo que falta, plegado en «Por descubrir»).
   - MOCH.talentos(caja, { ty, lv, c, rol }): el camino de 10 talentos de la clase (arenas/talentos.js), con rangos I, II y III.
   - MOCH.hechizos(caja, ids, o): solo los que tiene (perfil de cualquiera).
   ===================================================================== */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CSS = `
.fx{--fc:#FFCB3D;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:22px;background:linear-gradient(170deg,#1C2E35,#111C21 62%);border:1.5px solid #2E4650;box-shadow:0 10px 26px rgba(0,0,0,.35);color:#EDF4F0}
.fx-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.fx-h h3{margin:0;font:800 20px/1.1 'Bricolage Grotesque';color:#FFF6E2}.fx-h h3 i{font-style:normal;color:var(--fc)}.fx-h small{margin-left:auto;font:700 13.5px/1.2 'Atkinson Hyperlegible Next',system-ui;color:#A9BDB4;text-align:right}
.fx-tb{display:flex;gap:6px;padding:4px;border-radius:14px;background:#0C1519}.fx-tb button{flex:1;min-height:40px;padding:0 12px;border:0;border-radius:11px;background:none;color:#A9BDB4;font:800 15px 'Bricolage Grotesque';cursor:pointer}.fx-tb button b{margin-left:5px;font-size:13px;color:#7E958B}.fx-tb button[aria-selected=true]{background:#27414A;color:#fff}.fx-tb button[aria-selected=true] b{color:var(--fc)}
.fx-d{--rc:var(--fc);position:relative;display:grid;grid-template-columns:76px minmax(0,1fr);gap:4px 14px;align-items:center;min-height:104px;padding:13px 15px;border-radius:18px;background:linear-gradient(120deg,color-mix(in srgb,var(--rc) 20%,#16252B),#121D22 70%);border:1.5px solid color-mix(in srgb,var(--rc) 55%,#2E4650)}
.fx-i{grid-row:span 3;position:relative;width:76px;height:76px;display:grid;place-items:center;border-radius:20px;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--rc) 45%,#1B3036),#0C1519 78%);box-shadow:inset 0 0 0 2px var(--rc),0 0 18px color-mix(in srgb,var(--rc) 40%,transparent)}
.fx-i>img,.fx-i>svg,.fx-i>canvas{width:82%!important;height:82%!important;object-fit:contain;position:static!important}.fx-d.no .fx-i>img,.fx-d.no .fx-i>svg,.fx-d.no .fx-i>canvas{filter:brightness(0) drop-shadow(0 0 4px var(--rc));opacity:.85}
.fx-n{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.fx-n b{font:800 19px/1.15 'Bricolage Grotesque';color:#fff}.fx-c{padding:3px 9px;border-radius:999px;background:var(--rc);color:#10191E;font:800 12px/1.1 'Bricolage Grotesque';white-space:nowrap}.fx-c.os{background:#FFFFFF1A;color:#D6E2DC}
.fx-t{margin:0;font-size:15px;line-height:1.42;color:#DCE7E2}.fx-e{margin:0;font:700 13.5px/1.35 'Atkinson Hyperlegible Next',system-ui;color:#8FD9AE}.fx-e.no{color:#C9B48A}
.fx-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(60px,1fr));gap:8px}.fx-g.p{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}
.fx-s{--rc:#A3AEB2;position:relative;display:grid;place-items:center;aspect-ratio:1;padding:0;border:0;border-radius:16px;cursor:pointer;background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--rc) 34%,#1B3036),#0E181C 80%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--rc) 80%,#000),0 3px 8px rgba(0,0,0,.3);transition:transform .14s,box-shadow .14s}
.fx-s>img,.fx-s>svg,.fx-s>canvas{width:76%!important;height:76%!important;object-fit:contain;position:static!important;pointer-events:none}.fx-s::after{content:"";position:absolute;left:30%;right:30%;bottom:5px;height:3px;border-radius:2px;background:var(--rc)}
.fx-s:hover,.fx-s:focus-visible{transform:translateY(-2px);box-shadow:inset 0 0 0 2px var(--rc),0 0 16px color-mix(in srgb,var(--rc) 55%,transparent);outline:none}.fx-s[aria-pressed=true]{box-shadow:inset 0 0 0 3px #fff,0 0 18px color-mix(in srgb,var(--rc) 70%,transparent)}
.fx-s.no{background:#0E171B;box-shadow:inset 0 0 0 1.5px #2A3D44}.fx-s.no::after{opacity:.5}.fx-s.no>img,.fx-s.no>svg,.fx-s.no>canvas{filter:brightness(0) drop-shadow(0 0 2px color-mix(in srgb,var(--rc) 70%,transparent));opacity:.7}
.fx-m{border-top:1px solid #2A3D44;padding-top:10px}.fx-m summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;font:800 15px 'Bricolage Grotesque';color:#C9D8D1}.fx-m summary::-webkit-details-marker{display:none}.fx-m summary::before{content:"";width:8px;height:8px;border-right:2.5px solid currentColor;border-bottom:2.5px solid currentColor;transform:rotate(-45deg);transition:transform .2s}.fx-m[open] summary::before{transform:rotate(45deg)}.fx-m summary small{margin-left:auto;font:700 13px 'Atkinson Hyperlegible Next',system-ui;color:#7E958B}.fx-m .fx-g{margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:6px}.fx-m .fx-g.p{grid-template-columns:repeat(auto-fill,minmax(60px,1fr))}
.fx-v{margin:0;font-size:14px;color:#A9BDB4}
/* camino de talentos */
.tc{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:4px;position:relative;padding:4px 0 2px}.tc::before{content:"";position:absolute;left:5%;right:5%;top:31px;height:4px;border-radius:2px;background:linear-gradient(90deg,var(--fc) var(--av,0%),#2A3D44 var(--av,0%))}
.tc-n{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;padding:0;border:0;background:none;cursor:pointer;color:#A9BDB4;font:800 12.5px/1 'Bricolage Grotesque'}
.tc-o{--rc:var(--fc);position:relative;width:min(58px,100%);aspect-ratio:1;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--rc) 40%,#1B3036),#0C1519 78%);box-shadow:inset 0 0 0 2.5px var(--rc),0 0 14px color-mix(in srgb,var(--rc) 45%,transparent);transition:transform .14s}
.tc-o img{width:72%;height:72%;object-fit:contain}.tc-o u{position:absolute;right:-4px;bottom:-3px;min-width:20px;padding:2px 4px;border-radius:7px;background:var(--rc);color:#10191E;font:800 11px/1.1 'Bricolage Grotesque';text-decoration:none;text-align:center;box-shadow:0 0 0 2px #111C21}
.tc-n.no .tc-o{background:#0E171B;box-shadow:inset 0 0 0 2px #2E4650}.tc-n.no .tc-o img{filter:grayscale(1) brightness(.45)}.tc-n.no .tc-o u{display:none}
.tc-n.si{color:var(--fc);font-size:13.5px;letter-spacing:.04em}.tc-n:hover .tc-o,.tc-n:focus-visible .tc-o{transform:scale(1.08)}.tc-n:focus-visible{outline:none}.tc-n[aria-pressed=true] .tc-o{box-shadow:inset 0 0 0 3px #fff,0 0 20px color-mix(in srgb,var(--rc) 70%,transparent)}.tc-n.sg .tc-o{box-shadow:inset 0 0 0 2px #2E4650,0 0 0 3px color-mix(in srgb,var(--fc) 45%,transparent)}
.fx.ch{padding:12px;gap:9px}.fx.ch .fx-d{min-height:0;grid-template-columns:58px minmax(0,1fr);padding:10px 12px}.fx.ch .fx-i{width:58px;height:58px;border-radius:16px}.fx.ch .fx-n b{font-size:17px}.fx.ch .fx-t{font-size:14px}
@media(max-width:700px){.tc{grid-template-columns:repeat(5,minmax(0,1fr));row-gap:12px}.tc::before{display:none}.fx{padding:13px;border-radius:20px}.fx-d{grid-template-columns:62px minmax(0,1fr);gap:3px 12px;padding:11px 12px}.fx-i{width:62px;height:62px;border-radius:17px}.fx-n b{font-size:17px}.fx-t{font-size:14.5px}.fx-g{grid-template-columns:repeat(auto-fill,minmax(54px,1fr))}}
@media(prefers-reduced-motion:reduce){.fx-s,.tc-o{transition:none}}
/* g111 · en el celular la ficha se queda arriba mientras bajas por la lista: tocar un hechizo siempre muestra qué hace */
.fx-rama{margin:2px 0 10px;padding:9px 12px;border-radius:14px;background:linear-gradient(90deg,rgba(255,203,61,.16),rgba(255,203,61,.04));border:1px solid rgba(255,203,61,.35);color:#D9E5DF;font-size:13.5px;line-height:1.4}.fx-rama span{display:block;font:800 14.5px 'Bricolage Grotesque';color:#FFD866;margin-bottom:2px}.fx-rama b{color:#FFD866;white-space:nowrap}
.fx-s.rm{box-shadow:0 0 0 2px #FFCB3D inset}.fx-s.rm::before{content:"★";position:absolute;top:3px;right:6px;font-size:11px;color:#FFD866;z-index:2}.fx-c.rm{background:#FFCB3D;color:#3A2A00}
@media(pointer:coarse){.fx-d{position:sticky;top:var(--fxtop,6px);z-index:5;box-shadow:0 10px 22px rgba(0,0,0,.45)}}`;
  let ok = false; function estilo() { if (ok) return; ok = true; const s = document.createElement('style'); s.id = 'fxCSS'; s.textContent = CSS; document.head.appendChild(s); }
  /* una ficha: o = { ic (html o nodo), n, chips: [[texto, clase]], t, e, eNo, rc, no } */
  function ficha(d, o) {
    d.style.setProperty('--rc', o.rc || 'var(--fc)'); d.classList.toggle('no', !!o.no);
    d.innerHTML = `<span class="fx-i"></span><span class="fx-n"><b>${esc(o.n)}</b>${(o.chips || []).map(c => `<span class="fx-c ${c[1] || ''}">${esc(c[0])}</span>`).join('')}</span><p class="fx-t">${o.t}</p>${o.e ? `<p class="fx-e${o.eNo ? ' no' : ''}">${o.e}</p>` : ''}`;
    const i = d.querySelector('.fx-i'); if (typeof o.ic === 'string') i.innerHTML = o.ic; else if (o.ic) i.appendChild(o.ic);
  }
  /* hover muestra, tocar elige; al salir vuelve lo elegido */
  function vivo(raiz, sel, ver) {
    let fijo = raiz.querySelector(sel + '[aria-pressed=true]');
    const marca = b => { raiz.querySelectorAll(sel + '[aria-pressed=true]').forEach(x => x.setAttribute('aria-pressed', 'false')); if (b) b.setAttribute('aria-pressed', 'true'); };
    raiz.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest(sel); if (b && raiz.contains(b)) ver(b); });
    raiz.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && fijo) ver(fijo); });
    raiz.addEventListener('focusin', e => { const b = e.target.closest(sel); if (b && b.matches(':focus-visible')) ver(b); });
    raiz.addEventListener('click', e => { const b = e.target.closest(sel); if (!b || !raiz.contains(b)) return; fijo = b; marca(b); ver(b); });
    return b => { fijo = b; marca(b); ver(b); };
  }
  /* ---------------- MOCHILA ---------------- */
  let PEST = 'h';
  function pintar(box, o) {
    estilo(); const { t, SP, ULT, MASC, PAS, RCOL, RNOM, ico, mini, tengo } = o;
    const RA = window.NW_RAMAS, tyR = t.ty || '', mia = i => !!(RA && RA.esDe(i, tyR));   /* g111 · la rama de tu clase va primero */
    const ids = Object.keys(SP), mH = ids.filter(i => tengo.has(i)).sort((a, b) => (mia(b) - mia(a)) || SP[b].q - SP[a].q), fH = ids.filter(i => !tengo.has(i)).sort((a, b) => (mia(b) - mia(a)) || SP[a].q - SP[b].q);
    const nR = RA && tyR ? RA.ids(tyR).filter(i => SP[i]) : [], tR = nR.filter(i => tengo.has(i)).length;
    const pets = Object.keys(MASC), mP = pets.filter(i => t.pet.includes(i)).sort((a, b) => MASC[b].q - MASC[a].q), fP = pets.filter(i => !t.pet.includes(i)).sort((a, b) => MASC[a].q - MASC[b].q);
    const kH = (id, on) => `<button type="button" class="fx-s${on ? '' : ' no'}${mia(id) ? ' rm' : ''}" data-fx="h:${id}" style="--rc:${RCOL[SP[id].q]}" aria-pressed="false" aria-label="${esc(SP[id].n)}${on ? '' : ', todavía no lo tienes'}">${ico(id, SP[id].c)}</button>`;
    const kP = (id, on) => `<button type="button" class="fx-s${on ? '' : ' no'}" data-fx="m:${id}" style="--rc:${RCOL[MASC[id].q]}" aria-pressed="false" aria-label="${on ? esc(MASC[id].n) : 'Compañero por descubrir'}"></button>`;
    const sec = (mio, falta, k, sin) => `${mio.length ? `<div class="fx-g${k === kP ? ' p' : ''}">${mio.map(i => k(i, 1)).join('')}</div>` : `<p class="fx-v">${sin}</p>`}${falta.length ? `<details class="fx-m"><summary>Por descubrir <small>${falta.length} · se ganan al subir de nivel, en la caja del día y en los cofres</small></summary><div class="fx-g${k === kP ? ' p' : ''}">${falta.map(i => k(i, 0)).join('')}</div></details>` : ''}`;
    box.innerHTML = `<div class="fx" style="--fc:#FFCB3D"><div class="fx-h"><h3>Mochila</h3><small>Pasa el cursor o toca cualquiera</small></div>
      <div class="fx-tb" role="tablist"><button type="button" role="tab" data-p="h" aria-selected="${PEST === 'h'}">Hechizos<b>${mH.length}/${ids.length}</b></button><button type="button" role="tab" data-p="m" aria-selected="${PEST === 'm'}">Compañeros<b>${mP.length}/${pets.length}</b></button></div>
      <div class="fx-d"></div><div data-q="h" ${PEST === 'h' ? '' : 'hidden'}>${nR.length ? `<p class="fx-rama"><span>Rama de tu clase · ${esc(RA.nombre(tyR))}</span>${esc(RA.desc(tyR))} Salen más seguido y rinden un 10 % más. <b>${tR} de ${nR.length}</b></p>` : ''}${sec(mH, fH, kH, 'Todavía no tienes hechizos: la caja del día trae uno seguro.')}</div><div data-q="m" ${PEST === 'm' ? '' : 'hidden'}>${sec(mP, fP, kP, 'Pelea sola, sin compañeros: el primero llega en el nivel 2.')}</div>
      <p class="fx-v" style="font-size:13px">En cada pelea usa hasta 5 de sus hechizos, al azar; sus compañeros pelean a su lado.</p></div>`;
    box.querySelectorAll('[data-fx^="m:"]').forEach(b => { const id = b.dataset.fx.slice(2); b.appendChild(mini('masc', id, 56, !t.pet.includes(id))); });
    const D = box.querySelector('.fx-d');
    try { const ab = document.getElementById('abar'); const fijo = ab && !box.closest('.pf-body,.pf') && /fixed|sticky/.test(getComputedStyle(ab).position); D.style.setProperty('--fxtop', (fijo ? Math.round(ab.getBoundingClientRect().bottom) + 6 : 6) + 'px'); } catch (e) {}
    const ver = b => { const [k, id] = b.dataset.fx.split(':'), on = !b.classList.contains('no');
      if (k === 'h') { const s = SP[id] || ULT[id], rr = RA && RA.de(id); ficha(D, { rc: RCOL[s.q], no: !on, ic: ico(id, s.c), n: s.n, chips: [[RNOM[s.q]], mia(id) ? ['Tu clase · +10 %', 'rm'] : rr ? ['Rama ' + RA.nombre(rr), 'os'] : ['Hechizo', 'os']], t: esc(s.d), e: on ? '✓ Lo tienes: sale solo en tus peleas.' : 'Todavía no lo tienes.', eNo: !on }); return; }
      const m = MASC[id]; ficha(D, { rc: RCOL[m.q], no: !on, ic: mini('masc', id, 64, !on), n: on ? m.n : 'Compañero por descubrir', chips: [[RNOM[m.q]], [on ? m.t || 'Compañero' : 'Compañero', 'os']], t: on ? esc(m.d) + (PAS[id] ? ` <b style="color:#FFE38A">Ayuda «${esc(PAS[id].n)}»:</b> ${esc(PAS[id].d)}.` : '') : 'Puede aparecer al subir de nivel o en un cofre. Es lo más difícil de conseguir.', e: on ? '✓ Pelea a tu lado.' : '', eNo: !on }); };
    const elige = vivo(box.querySelector('.fx'), '[data-fx]', ver);
    const prim = () => { const q = box.querySelector(`[data-q="${PEST}"]`); return q.querySelector('.fx-s:not(.no)') || q.querySelector('.fx-s'); };
    box.querySelector('.fx-tb').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; PEST = b.dataset.p; box.querySelectorAll('.fx-tb button').forEach(x => x.setAttribute('aria-selected', String(x === b))); box.querySelectorAll('[data-q]').forEach(x => x.hidden = x.dataset.q !== PEST); const f = prim(); if (f) elige(f); };
    const f = prim(); if (f) elige(f);
  }
  /* ---------------- TALENTOS DE LA CLASE ---------------- */
  function talentos(box, o) {
    estilo(); const T = window.TALC; if (!T || !T.D[o.ty]) { box.innerHTML = ''; return; }
    const L = T.lista(o.ty, o.lv | 0), n = L.filter(x => x.r).length, sg = L.find(x => !x.r), ult = L.filter(x => x.r).pop();
    const av = n ? Math.min(100, (n - 1) / 9 * 100) : 0;
    box.innerHTML = `<div class="fx${o.ch ? ' ch' : ''}" style="--fc:${o.c}"><div class="fx-h"><h3>Talentos de <i>${esc(o.rol)}</i></h3><small>${n} de 10${sg ? ` · el próximo en el nivel ${sg.x.nv}` : ' · todos abiertos'}</small></div>
      <div class="fx-d"></div><div class="tc" style="--av:${av}%">${L.map((z, i) => `<button type="button" class="tc-n ${z.r ? 'si' : 'no'}${z === sg ? ' sg' : ''}" data-tc="${i}" aria-pressed="false" aria-label="${esc(z.x.n)}${z.r ? ', rango ' + z.rom : ', se abre en el nivel ' + z.x.nv}"><span class="tc-o"><img src="${T.ic(z.x)}" alt=""></span>${z.r ? z.rom : 'nv ' + z.x.nv}</button>`).join('')}</div></div>`;
    const D = box.querySelector('.fx-d');
    try { const ab = document.getElementById('abar'); const fijo = ab && !box.closest('.pf-body,.pf') && /fixed|sticky/.test(getComputedStyle(ab).position); D.style.setProperty('--fxtop', (fijo ? Math.round(ab.getBoundingClientRect().bottom) + 6 : 6) + 'px'); } catch (e) {}
    const ver = b => { const z = L[+b.dataset.tc]; ficha(D, { rc: o.c, no: !z.r, ic: `<img src="${T.ic(z.x)}" alt="">`, n: z.x.n, chips: z.r ? [['Rango ' + z.rom], ['Nivel ' + z.x.nv, 'os']] : [['Nivel ' + z.x.nv, 'os']], t: esc(z.txt),
      e: !z.r ? `Se abre en el nivel ${z.x.nv}. Sube a rango II en el ${z.x.nv + 10} y a III en el ${z.x.nv + 20}.` : z.sig ? `En el nivel ${z.sig} sube a rango ${T.ROM[z.r]}: ${esc(z.sigTxt)}` : '✓ Rango máximo.', eNo: !z.r }); };
    const elige = vivo(box.querySelector('.fx'), '[data-tc]', ver);
    elige(box.querySelector(`[data-tc="${L.indexOf(o.foco ? L.find(z => z.x.id === o.foco) || ult || L[0] : ult || L[0])}"]`));
  }
  /* ---------------- HECHIZOS DE UN PERFIL ---------------- */
  function hechizos(box, ids, o) {
    estilo(); const { SP, ULT, RCOL, RNOM, ico } = o; ids = ids.filter(id => SP[id] || ULT[id]).sort((a, b) => (SP[b] || ULT[b]).q - (SP[a] || ULT[a]).q);
    if (!ids.length) { box.innerHTML = '<p class="fx-v">Todavía no tiene hechizos.</p>'; return; }
    box.innerHTML = `<div class="fx ch"><div class="fx-d"></div><div class="fx-g">${ids.map(id => { const s = SP[id] || ULT[id]; return `<button type="button" class="fx-s" data-fx="${id}" style="--rc:${RCOL[s.q]}" aria-pressed="false" aria-label="${esc(s.n)}">${ico(id, s.c)}</button>`; }).join('')}</div></div>`;
    const D = box.querySelector('.fx-d'), ver = b => { const id = b.dataset.fx, s = SP[id] || ULT[id]; ficha(D, { rc: RCOL[s.q], ic: ico(id, s.c), n: s.n, chips: [[RNOM[s.q]]], t: esc(s.d) }); };
    vivo(box.querySelector('.fx'), '[data-fx]', ver)(box.querySelector('[data-fx]'));
  }
  window.MOCH = { pintar, talentos, hechizos, cerrar: () => {} };
})();
