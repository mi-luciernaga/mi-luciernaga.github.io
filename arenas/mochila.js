/* g57 · Mochila del Tocón: una tabla de madera con enredaderas (estilo El Bruto) con las armas, los hechizos de la Copa
   y los compañeros en casilleros chicos. Lo que tienes brilla; lo que falta queda en sombra.
   Al pasar el mouse (o tocar en el celu) aparece una tarjetita con qué hace y su rareza.
   Uso desde torneo.js: MOCH.pintar(caja, { t, SP, ULT, ARMAS, MASC, PAS, RCOL, RNOM, ico, mini, tengo }) */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CSS = `
#phone .mo{position:relative;padding:30px 14px 14px;border-radius:16px;isolation:isolate;
  background:linear-gradient(180deg,rgba(255,214,150,.14),transparent 22%),
    repeating-linear-gradient(180deg,#9A5E2C 0 34px,#7E4A1E 34px 36px,#A5672F 36px 70px,#83501F 70px 72px);
  border:3px solid #4A2810;box-shadow:inset 0 0 0 2px #B97B3E,inset 0 3px 0 rgba(255,225,170,.35),inset 0 -10px 22px rgba(40,18,4,.35),0 8px 20px rgba(30,14,3,.45)}
#phone .mo::before{content:"";position:absolute;inset:0;border-radius:13px;pointer-events:none;z-index:-1;opacity:.5;
  background:repeating-linear-gradient(93deg,transparent 0 22px,rgba(60,28,8,.18) 22px 23px,transparent 23px 57px,rgba(255,220,160,.08) 57px 58px)}
#phone .mo .clv{position:absolute;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F4D9A6,#8C5A2A 55%,#3E200A);box-shadow:0 1px 0 rgba(0,0,0,.5);z-index:3}
#phone .mo .vid{position:absolute;left:-6px;right:-6px;top:-14px;height:52px;pointer-events:none;z-index:4;overflow:visible}
#phone .mo .vil{position:absolute;top:8px;width:34px;height:150px;pointer-events:none;z-index:4}
#phone .mo .vil.l{left:-9px}#phone .mo .vil.r{right:-9px;transform:scaleX(-1)}
#phone .mo .mo-t{position:relative;z-index:5;display:flex;justify-content:center;margin:-8px 0 8px}
#phone .mo .mo-tg{width:100%;flex-direction:column;align-items:center;gap:3px;border:0;background:none;cursor:pointer;padding:0;font:inherit}
#phone .mo .mo-res{display:none;font:700 12.5px 'Bricolage Grotesque';font-style:normal;color:#FFE9B8;opacity:.9}
#phone .mo .mo-fl{display:inline-block;width:9px;height:9px;border-right:3px solid #FFE9B8;border-bottom:3px solid #FFE9B8;transform:rotate(45deg);transition:transform .2s;margin:0 4px}
#phone .mo .mo-tg .mo-fl{position:absolute;right:14px;top:12px}
#phone .mo.cerr .mo-tg .mo-fl,#phone .mo .mo-s.cerr .mo-fl{transform:rotate(-45deg)}
#phone .mo.cerr .mo-in{display:none}#phone .mo.cerr .mo-res{display:block}#phone .mo.cerr .mo-tg{margin-bottom:0}
#phone .mo .mo-hb{width:calc(100% - 6px);border:0;background:none;cursor:pointer;padding:4px 0;font:inherit;text-align:left;align-items:center}
#phone .mo .mo-hb:hover b{color:#FFF6DA}#phone .mo .mo-hb small{margin-left:auto}
#phone .mo .mo-s.cerr .mg{display:none}
#phone .mo .mo-t span{padding:5px 18px 6px;border-radius:10px;font:800 15px 'Bricolage Grotesque';letter-spacing:.06em;text-transform:uppercase;color:#FFE9B8;
  background:linear-gradient(180deg,#5E3415,#4A2810);border:2px solid #2E1606;box-shadow:inset 0 1px 0 rgba(255,220,160,.35),0 3px 0 #2A1404;text-shadow:0 2px 0 #1E0E02}
#phone .mo .mo-s{margin:0;padding:0;border:0;background:none;box-shadow:none}#phone .mo .mo-s+.mo-s{margin-top:10px}
#phone .mo .mo-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 3px 5px}
#phone .mo .mo-h b{font:800 12.5px 'Bricolage Grotesque';letter-spacing:.07em;text-transform:uppercase;color:#FFE7B0;text-shadow:0 1px 0 #3A1C06}
#phone .mo .mo-h small{font:800 11.5px 'Bricolage Grotesque';color:#3A1C06;background:#F3D9A0;border-radius:99px;padding:1px 8px;box-shadow:inset 0 -1px 0 rgba(0,0,0,.18)}
#phone .mo .gmv.mg{grid-template-columns:repeat(auto-fill,minmax(35px,1fr));gap:5px;padding:7px;border-radius:12px}
#phone .mo .gmv.mg.mp{grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px}
#phone .mo .gm{border-radius:9px;border-width:1.5px}#phone .mo .gm::before{border-radius:7px}
#phone .mo .gm.ult,#phone .mo .gm.ult::before{border-radius:50%}
#phone .mo .gm>svg{width:66%;height:66%}
#phone .mo .gm>img,#phone .mo .gm>canvas{position:relative!important;z-index:1;width:80%!important;height:80%!important;inset:auto!important;object-fit:contain}
#phone .mo .mp .gm>img,#phone .mo .mp .gm>canvas{width:86%!important;height:86%!important}
#phone .mo .gm .rq{left:24%;right:24%;bottom:2px;height:2.5px}
#phone .mo .gm.no>img{filter:brightness(0) drop-shadow(0 0 1.5px color-mix(in srgb,var(--rc) 75%,transparent)) drop-shadow(0 0 6px color-mix(in srgb,var(--rc) 35%,transparent))!important;opacity:.9}
#phone .mo .gm.sel{outline:2px solid #FFE7B0;outline-offset:1px}
@media (hover:hover){#phone .mo .gm:hover{transform:translateY(-2px) scale(1.06);z-index:4}}
#phone .mo .mo-p{margin:9px 3px 0;font:700 12px/1.35 'Atkinson Hyperlegible Next';color:#FBE6BC;text-shadow:0 1px 0 #3A1C06}
@media (min-width:860px){#phone .mo .gmv.mg{grid-template-columns:repeat(auto-fill,minmax(37px,1fr));gap:5px}#phone .mo .gmv.mg.mp{grid-template-columns:repeat(auto-fill,minmax(56px,1fr))}}

.motip{position:fixed;z-index:60;width:min(272px,calc(100vw - 20px));padding:11px 12px 10px;border-radius:14px;pointer-events:none;opacity:0;transform:translateY(6px) scale(.97);transition:opacity .12s,transform .12s;
  background:linear-gradient(175deg,#FFF9E6,#F4E3B6);color:#4A2E14;border:2px solid #C9A66B;box-shadow:0 0 0 1px rgba(0,0,0,.12),0 12px 30px rgba(20,10,2,.45);font:500 13px/1.4 'Atkinson Hyperlegible Next'}
.motip.on{opacity:1;transform:none}
.motip.tap{pointer-events:auto}
.motip::before{content:"";position:absolute;left:10px;right:10px;top:-2px;height:4px;border-radius:0 0 4px 4px;background:var(--rc);box-shadow:0 0 10px var(--rc)}
.motip .ar{position:absolute;left:var(--ax,50%);width:12px;height:12px;background:#F7E8C0;border:2px solid #C9A66B;transform:translateX(-50%) rotate(45deg)}
.motip.ab .ar{bottom:-8px;border-top:0;border-left:0}.motip.ar0 .ar{top:-8px;border-bottom:0;border-right:0;background:#FFF9E6}
.motip .cab{display:flex;gap:10px;align-items:center}
.motip .ic{flex:none;width:44px;height:44px;border-radius:11px;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--rc) 40%,#1B3426),#0D1A13 75%);border:2px solid var(--rc)}
.motip .ic svg{width:72%;height:72%}.motip .ic img,.motip .ic canvas{width:84%!important;height:84%!important;position:static!important;object-fit:contain}
.motip.no .ic svg,.motip.no .ic img{filter:brightness(0)}
.motip b.n{display:block;font:800 15px/1.15 'Bricolage Grotesque';color:#3E220C}
.motip .rz{display:inline-block;margin-top:3px;padding:1px 8px;border-radius:99px;font:800 11px 'Bricolage Grotesque';letter-spacing:.05em;text-transform:uppercase;color:#1E1206;background:var(--rc)}
.motip .ty{display:block;font:700 12px 'Atkinson Hyperlegible Next';color:#7A5A30;margin-top:1px}.motip .rz{white-space:nowrap}.motip .rz i{font-style:normal;opacity:.75;text-transform:none;letter-spacing:0}
.motip p{margin:7px 0 0}.motip p.ex{font-size:12.5px;color:#5A3A18}
.motip .es{margin-top:8px;padding-top:6px;border-top:1px dashed #D8BE85;font:800 12px 'Bricolage Grotesque'}
.motip .es.si{color:#3E7A1E}.motip .es.nn{color:#8A5A2A}
@media (prefers-reduced-motion:reduce){.motip{transition:none}}`;

  let estiloOk = false;
  function estilo() { if (estiloOk) return; estiloOk = true; const s = document.createElement('style'); s.id = 'mochCSS'; s.textContent = CSS; document.head.appendChild(s); }

  /* enredadera dibujada: rama ondulada, hojas de dos verdes, rositas y lucecitas (sin imágenes) */
  function azar(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  const hoja = (x, y, a, s, c) => `<path d="M0 0 C ${4 * s} ${-5 * s} ${11 * s} ${-4 * s} ${14 * s} 0 C ${11 * s} ${4 * s} ${4 * s} ${5 * s} 0 0Z" fill="${c}" stroke="#1F4A14" stroke-width=".7" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"/><path d="M0 0 L ${12 * s} 0" stroke="#2C6B1C" stroke-width=".6" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"/>`;
  const rosa = (x, y, r) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${r}" fill="#C8325A" stroke="#7A1530" stroke-width=".8"/><path d="M${-r * .5} 0 A ${r * .5} ${r * .5} 0 1 1 ${r * .35} ${r * .35} A ${r * .3} ${r * .3} 0 1 1 0 ${-r * .15}" fill="none" stroke="#FF8FB0" stroke-width="1.1"/></g>`;
  const luz = (x, y) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="url(#moL)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#FFF6C8"/>`;
  function guirnalda(seed) {
    const r = azar(seed), W = 600; let p = 'M -10 20', hs = '', fl = '';
    const ys = x => 20 + Math.sin(x / 47 + seed) * 7 + Math.sin(x / 19) * 2;
    for (let x = 0; x <= W + 10; x += 10) p += ` L ${x} ${ys(x).toFixed(1)}`;
    for (let x = 4; x < W; x += 13 + r() * 10) { const y = ys(x), arriba = r() < .45; hs += hoja(x, y, (arriba ? -60 : 40) + r() * 60 - 30, .8 + r() * .45, r() < .5 ? '#4E9A2E' : '#6CBB3C'); }
    for (let x = 40 + r() * 30; x < W; x += 80 + r() * 70) fl += r() < .55 ? rosa(x, ys(x) + 1, 4.5 + r() * 2) : luz(x, ys(x) + 9 + r() * 6);
    return `<svg class="vid" viewBox="0 0 ${W} 52" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><radialGradient id="moL"><stop offset="0" stop-color="#FFE98A" stop-opacity=".95"/><stop offset="1" stop-color="#FFE98A" stop-opacity="0"/></radialGradient></defs>
      <path d="${p}" fill="none" stroke="#3B2A12" stroke-width="3.4" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#6B4A22" stroke-width="1.6" stroke-linecap="round"/>${hs}${fl}</svg>`;
  }
  function colgante(seed) {
    const r = azar(seed); let p = 'M 17 0', hs = '';
    const xs = y => 17 + Math.sin(y / 18 + seed) * 6;
    for (let y = 0; y <= 150; y += 6) p += ` L ${xs(y).toFixed(1)} ${y}`;
    for (let y = 6; y < 145; y += 11 + r() * 8) hs += hoja(xs(y), y, (r() < .5 ? 20 : 160) + r() * 40 - 20, .62 + r() * .3 * (1 - y / 200), r() < .5 ? '#4E9A2E' : '#6CBB3C');
    return `<svg viewBox="0 0 34 150" aria-hidden="true"><path d="${p}" fill="none" stroke="#3B2A12" stroke-width="2.4" stroke-linecap="round"/>${hs}${rosa(xs(12), 12, 4)}</svg>`;
  }

  /* tarjetita flotante */
  let tip = null, fijo = null;
  function tipEl() {
    if (tip) return tip;
    tip = document.createElement('div'); tip.className = 'motip'; tip.setAttribute('role', 'tooltip'); tip.id = 'mochTip'; document.body.appendChild(tip);
    const cerrar = () => ocultar(true);
    document.addEventListener('pointerdown', e => { if (fijo && !tip.contains(e.target) && !e.target.closest('.mo .gm')) cerrar(); }, true);
    window.addEventListener('scroll', cerrar, true); window.addEventListener('resize', cerrar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    return tip;
  }
  function ocultar(todo) { if (!tip) return; if (fijo && !todo) return; tip.classList.remove('on', 'tap'); if (fijo) fijo.classList.remove('sel'); fijo = null; }
  function mostrar(b, html, rc, no, tocar) {
    const p = tipEl(); p.innerHTML = html + '<i class="ar"></i>'; p.style.setProperty('--rc', rc); p.classList.toggle('no', !!no);
    p.classList.add('on'); p.classList.toggle('tap', !!tocar);
    const r = b.getBoundingClientRect(), w = p.offsetWidth, h = p.offsetHeight, vw = innerWidth;
    let x = Math.round(r.left + r.width / 2 - w / 2); x = Math.max(10, Math.min(vw - w - 10, x));
    const arriba = r.top - h - 12 > 8; const y = arriba ? r.top - h - 12 : r.bottom + 12;
    p.style.left = x + 'px'; p.style.top = Math.round(y) + 'px'; p.style.setProperty('--ax', Math.round(r.left + r.width / 2 - x) + 'px');
    p.classList.toggle('ab', arriba); p.classList.toggle('ar0', !arriba);
  }

  function pintar(box, o) {
    estilo();
    const { t, SP, ULT, ARMAS, MASC, PAS, RCOL, RNOM, ico, mini, tengo } = o;
    const ids = Object.keys(SP).sort((a, b) => SP[a].q - SP[b].q || (tengo.has(b) - tengo.has(a)));
    const arm = Object.keys(ARMAS).sort((a, b) => ARMAS[a].q - ARMAS[b].q), pet = Object.keys(MASC).sort((a, b) => MASC[a].q - MASC[b].q);
    const nH = ids.filter(i => tengo.has(i)).length, sd = (t.lv || 1) * 7 + (t.copas || 0);
    box.innerHTML = `<div class="mo">${guirnalda(sd)}<span class="vil l">${colgante(sd + 3)}</span><span class="vil r">${colgante(sd + 11)}</span>
      <i class="clv" style="left:8px;bottom:8px"></i><i class="clv" style="right:8px;bottom:8px"></i>
      <button type="button" class="mo-t mo-tg" aria-expanded="true"><span>Tu mochila</span><em class="mo-res">${nH} hechizos · ${arm.length ? t.arm.length + ' arma' + (t.arm.length === 1 ? '' : 's') + ' · ' : ''}${t.pet.length} compañero${t.pet.length === 1 ? '' : 's'}</em><i class="mo-fl" aria-hidden="true"></i></button>
      <div class="mo-in">
      ${arm.length ? `<div class="mo-s" data-s="arma"><button type="button" class="mo-h mo-hb"><b>Armas espirituales</b><small>${t.arm.length} de ${arm.length}</small><i class="mo-fl" aria-hidden="true"></i></button><div class="gmv mg" data-k="arma"></div></div>` : ''}
      <div class="mo-s" data-s="hech"><button type="button" class="mo-h mo-hb"><b>Hechizos de la Copa</b><small>${nH} de ${ids.length}</small><i class="mo-fl" aria-hidden="true"></i></button><div class="gmv mg" data-k="hech"></div></div>
      <div class="mo-s" data-s="masc"><button type="button" class="mo-h mo-hb"><b>Compañeros</b><small>${t.pet.length} de ${pet.length}</small><i class="mo-fl" aria-hidden="true"></i></button><div class="gmv mg mp" data-k="masc"></div></div>
      <p class="mo-p">${matchMedia('(hover:hover)').matches ? 'Pasa el mouse' : 'Toca'} sobre cada uno para ver qué hace. Lo que está en sombra se gana subiendo de nivel. Los hechizos de la Copa salen solos entre golpe y golpe.</p></div></div>`;
    const gA = box.querySelector('[data-k="arma"]'), gH = box.querySelector('[data-k="hech"]'), gP = box.querySelector('[data-k="masc"]');
    const DAT = new Map();
    const casilla = (g, id, x, on, kind) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gm q' + x.q + (on ? ' on' : ' no') + (kind === 'hech' && ULT[id] ? ' ult' : '');
      b.style.setProperty('--rc', RCOL[x.q]); b.style.setProperty('--ec', x.c || RCOL[x.q]);
      if (kind === 'hech') b.insertAdjacentHTML('beforeend', ico(id, x.c)); else b.appendChild(mini(kind, id, kind === 'masc' ? 52 : 40, !on));
      const rq = document.createElement('i'); rq.className = 'rq'; b.appendChild(rq);
      const nom = kind === 'hech' || on ? x.n : (kind === 'arma' ? 'Arma' : 'Compañero') + ' ' + RNOM[x.q].toLowerCase();
      b.setAttribute('aria-label', nom + (on ? '' : ', todavía no la tienes')); b.setAttribute('aria-describedby', 'mochTip');
      DAT.set(b, { id, x, on, kind }); g.appendChild(b);
    };
    if (gA) arm.forEach(id => casilla(gA, id, ARMAS[id], t.arm.includes(id), 'arma'));
    ids.forEach(id => casilla(gH, id, SP[id] || ULT[id], tengo.has(id), 'hech'));
    pet.forEach(id => casilla(gP, id, MASC[id], t.pet.includes(id), 'masc'));
    const html = (b, d) => {
      const { id, x, on, kind } = d, rc = RCOL[x.q], ic = b.querySelector('svg, img, canvas');
      let icH = ''; if (ic) { if (ic.tagName === 'CANVAS') { const c2 = document.createElement('img'); c2.src = ic.toDataURL(); icH = c2.outerHTML; } else icH = ic.outerHTML; }
      const tipo = kind === 'hech' ? (ULT[id] ? 'Definitivo' : 'Hechizo') : kind === 'arma' ? 'Arma' : 'Compañero';
      const sabe = on || kind === 'hech';
      return `<div class="cab"><span class="ic">${icH}</span><span><b class="n">${sabe ? esc(x.n) : '???'}</b>${kind === 'masc' && on && x.t ? `<small class="ty">${esc(x.t)}</small>` : ''}<span class="rz">${RNOM[x.q]} <i>· ${tipo}</i></span></span></div>
        ${sabe ? `<p>${esc(x.d)}</p>` : `<p>Todavía no sabes cuál es. ${kind === 'arma' ? 'Se gana al subir de nivel.' : 'Puede aparecer al subir de nivel: es lo más difícil de conseguir.'}</p>`}
        ${kind === 'masc' && on && PAS[id] ? `<p class="ex"><b>Ayuda «${esc(PAS[id].n)}»:</b> ${esc(PAS[id].d)}.</p>` : ''}
        ${kind === 'hech' && ULT[id] ? '<p class="ex">Los Definitivos no salen en la Copa: son para el Duelo.</p>' : ''}
        <div class="es ${on ? 'si' : 'nn'}">${on ? '✓ Lo tienes' : '🔒 Se gana subiendo de nivel en la Copa'}</div>`;
    };
    const ver = (b, tocar) => { const d = DAT.get(b); if (!d) return; if (fijo && fijo !== b) fijo.classList.remove('sel'); if (tocar) { fijo = b; b.classList.add('sel'); } mostrar(b, html(b, d), RCOL[d.x.q], !d.on && d.kind !== 'hech', tocar); };
    const raiz = box.querySelector('.mo');
    /* g81 · plegar la mochila entera o cada sección; se recuerda en este aparato */
    const KP = 'a1:moch:pleg', lee = () => { try { return JSON.parse(localStorage.getItem(KP)) || {}; } catch (e) { return {}; } }, PL = lee();
    const aplica = () => { raiz.classList.toggle('cerr', !!PL.todo); raiz.querySelector('.mo-tg').setAttribute('aria-expanded', PL.todo ? 'false' : 'true'); raiz.querySelectorAll('.mo-s[data-s]').forEach(x => { const c = !!PL[x.dataset.s]; x.classList.toggle('cerr', c); x.querySelector('.mo-hb').setAttribute('aria-expanded', c ? 'false' : 'true'); }); };
    if (PL.todo === undefined) PL.todo = true; aplica();
    raiz.addEventListener('click', e => { const tg = e.target.closest('.mo-tg, .mo-hb'); if (!tg) return; e.stopPropagation(); ocultar(true); if (tg.classList.contains('mo-tg')) PL.todo = !PL.todo; else { const sx = tg.closest('.mo-s').dataset.s; PL[sx] = !PL[sx]; } aplica(); try { localStorage.setItem(KP, JSON.stringify(PL)); } catch (e2) {} }, true);
    raiz.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.gm'); if (b && !fijo) ver(b, false); });
    raiz.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.gm'); if (b && !b.contains(e.relatedTarget)) ocultar(false); });
    raiz.addEventListener('click', e => { const b = e.target.closest('.gm'); if (!b) return; if (fijo === b) { ocultar(true); return; } ver(b, true); });
    raiz.addEventListener('focusin', e => { const b = e.target.closest('.gm'); if (b && b.matches(':focus-visible')) ver(b, false); });
    raiz.addEventListener('focusout', () => ocultar(false));
  }
  window.MOCH = { pintar, cerrar: () => ocultar(true) };
})();
