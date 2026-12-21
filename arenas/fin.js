'use strict';
/* =====================================================================
   Arenas · g99 · pantalla de FIN DE PELEA premium (pedido de Pablo 18/12).
   torneo.js arma el final como siempre (textos, hojas, botones) y después llama a TZFIN.pintar(o):
   este archivo le pone encima el «escenario» de la victoria: las dos luciérnagas (la ganadora grande, con
   rayos y corona; la otra apagada), la cinta de VICTORIA / DERROTA / EMPATE, los premios que aparecen uno por
   uno contando, y el resumen como barras enfrentadas. Si algo falla, queda la pantalla de antes.
   ===================================================================== */
window.TZFIN = (() => {
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UI = n => '../img/ui/' + n + '.webp?v=g60';
  const CSS = `
#tzFin.f2{justify-content:safe center;overflow-y:auto;overscroll-behavior:contain;gap:12px;padding:18px 16px 22px;background:radial-gradient(120% 70% at 50% 0%,rgba(var(--fc),.28),transparent 60%),rgba(8,14,18,.9)}
#tzFin.f2>#tzFt,#tzFin.f2>#tzFh{display:none}
#tzFin.f2 .tzhoj .n{display:none}
#tzFin.f2 .tzhoj>*:not(.mi-ok){display:none!important}#tzFin.f2 .tzhoj{gap:6px}
.f2-hero{position:relative;width:100%;max-width:380px;height:250px;padding-top:62px;box-sizing:border-box;flex-shrink:0;display:flex;align-items:flex-end;justify-content:center;gap:0}
.f2-ray{position:absolute;left:50%;top:44%;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;pointer-events:none;
  background:repeating-conic-gradient(from 0deg,rgba(var(--fc),.34) 0deg 9deg,transparent 9deg 24deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);animation:f2gira 14s linear infinite;opacity:0;transition:opacity .6s}
.f2-hero.ok .f2-ray{opacity:1}
@keyframes f2gira{to{transform:rotate(360deg)}}
.f2-lu{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;transition:transform .55s cubic-bezier(.2,1.4,.4,1),opacity .4s,filter .4s;opacity:0;transform:translateY(24px) scale(.8)}
.f2-hero.ok .f2-lu{opacity:1;transform:none}
.f2-lu .fp{position:relative;width:var(--z);height:var(--z);display:grid;place-items:center}
.f2-lu .fp canvas{position:relative;z-index:1;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}
.f2-lu .fp .mk{position:absolute;inset:-12%;width:124%;height:124%;object-fit:contain;z-index:2;pointer-events:none}
.f2-lu .fp::before{content:'';position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle,rgba(var(--lc),.55),transparent 70%)}
.f2-lu b{font:900 15px 'Bricolage Grotesque';color:#FFF6E2;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 rgba(0,0,0,.4)}
.f2-lu small{font:800 11px 'Bricolage Grotesque';color:rgba(255,246,226,.7);letter-spacing:.04em}
.f2-lu.gana{--z:160px;z-index:2}.f2-lu.gana .fp{margin-top:30px}@media(max-width:420px){.f2-lu.gana{--z:136px}}.f2-lu.pierde{--z:92px;filter:grayscale(.75) brightness(.7);margin-bottom:6px}.f2-lu.pierde .fp .mk{inset:-6%;width:112%;height:112%}
.f2-lu.gana .cor{position:absolute;top:-16px;left:50%;width:46px;height:46px;margin-left:-23px;z-index:3;animation:f2cor 2.4s ease-in-out infinite}
@keyframes f2cor{50%{transform:translateY(-5px) rotate(-6deg)}}
.f2-lu.emp{--z:118px}
.f2-cin{position:absolute;left:50%;top:6px;transform:translateX(-50%) scale(.4);opacity:0;z-index:4;padding:7px 26px 9px;font:900 26px/1 'Bricolage Grotesque';letter-spacing:.04em;color:#3A2408;white-space:nowrap;
  background:linear-gradient(180deg,var(--c1),var(--c2));border-radius:10px;box-shadow:0 4px 0 var(--c3),0 10px 24px rgba(0,0,0,.45);transition:transform .5s cubic-bezier(.2,1.6,.4,1) .25s,opacity .3s .25s}
.f2-cin::before,.f2-cin::after{content:'';position:absolute;top:8px;width:18px;height:100%;background:var(--c3);z-index:-1;border-radius:4px}
.f2-cin::before{left:-12px;transform:skewY(18deg)}.f2-cin::after{right:-12px;transform:skewY(-18deg)}
.f2-hero.ok .f2-cin{transform:translateX(-50%) scale(1);opacity:1}
.f2-cin small{display:block;font:800 10.5px 'Bricolage Grotesque';letter-spacing:.14em;opacity:.75;margin-top:3px}
.f2-msg{max-width:360px;font-size:13.5px!important;line-height:1.35;color:#CFE3D2!important}
.f2-pr{width:100%;max-width:380px;display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.f2-pr .pz{flex:1 1 0;min-width:76px;max-width:110px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px 8px;border-radius:16px;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.04));
  border:2px solid rgba(var(--pc),.55);box-shadow:inset 0 0 18px rgba(var(--pc),.18);opacity:0;transform:translateY(14px) scale(.85)}
.f2-pr .pz.v{animation:f2pop .45s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes f2pop{to{opacity:1;transform:none}}
.f2-pr .pz img{width:38px;height:38px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))}
.f2-pr .pz b{font:900 20px/1.1 'Bricolage Grotesque';color:rgb(var(--pc));font-variant-numeric:tabular-nums}
.f2-pr .pz small{font:800 10.5px 'Bricolage Grotesque';color:rgba(255,246,226,.75);text-transform:uppercase;letter-spacing:.05em}
.f2-pr .pz.big{border-color:#FFD45A;box-shadow:0 0 22px rgba(255,212,90,.45),inset 0 0 18px rgba(255,212,90,.25)}
#tzFin.f2 .tzres.f2r{display:flex;flex-direction:column;gap:7px;max-width:380px;padding:12px 14px}
.f2r .hd{display:flex;justify-content:space-between;font:900 13px 'Bricolage Grotesque'}
.f2r .hd span{font:800 10.5px 'Bricolage Grotesque';letter-spacing:.1em;color:rgba(255,246,226,.55);text-transform:uppercase;align-self:center}
.f2r .ln{display:grid;grid-template-columns:32px 1fr auto 1fr 32px;align-items:center;gap:6px;font:800 12px 'Bricolage Grotesque';color:#CFE3D2}
.f2r .ln .v{font:900 14px 'Bricolage Grotesque';color:#FFF6E2;font-variant-numeric:tabular-nums}.f2r .ln .v.a{text-align:left}.f2r .ln .v.b{text-align:right}
.f2r .ln .t{text-align:center;min-width:64px}
.f2r .br{height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;display:flex}
.f2r .br.a{justify-content:flex-end}.f2r .br i{display:block;height:100%;width:0;border-radius:6px;transition:width .8s cubic-bezier(.2,.9,.3,1)}
.f2r .br.a i{background:linear-gradient(90deg,#B07A12,#FFCB3D)}.f2r .br.b i{background:linear-gradient(90deg,#FF85B4,#C2457A)}
.f2r .ln.gan .v{color:#FFE38A}
.f2r .jg{display:flex;align-items:center;gap:10px;margin-top:4px;padding:9px 10px;border-radius:12px;background:rgba(255,212,90,.1);border:1px solid rgba(255,212,90,.3);text-align:left}
.f2r .jg .ic{flex-shrink:0;width:40px;height:40px;display:grid;place-items:center}.f2r .jg .ic svg,.f2r .jg .ic img{width:40px;height:40px}
.f2r .jg small{display:block;font:800 10px 'Bricolage Grotesque';letter-spacing:.12em;color:#FFCB3D;text-transform:uppercase}
.f2r .jg b{font:800 13.5px 'Bricolage Grotesque';color:#FFF6E2}
.f2-cf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:30}
.f2-cf i{position:absolute;top:-12px;width:8px;height:13px;border-radius:2px;animation:f2cae linear forwards}
@keyframes f2cae{to{transform:translate3d(var(--dx),110vh,0) rotate(var(--r))}}
@media(max-width:420px){.f2-hero{height:236px}.f2-lu.gana{--z:150px}.f2-lu.pierde{--z:84px}.f2-cin{font-size:22px}}
/* g112 · cinta más premium (brillo que pasa, estrellas), aura detrás de tu luchador, liga con barra y ver perfil del rival */
.f2-cin{overflow:visible;font-size:30px;padding:9px 34px 11px;border:2px solid rgba(255,255,255,.55);text-shadow:0 1px 0 rgba(255,255,255,.6)}
.f2-cin i.sh{position:absolute;inset:0;border-radius:10px;overflow:hidden;pointer-events:none}.f2-cin i.sh::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);animation:f2sh 2.8s ease-in-out 1s infinite}
@keyframes f2sh{0%{left:-60%}55%,100%{left:130%}}
.f2-cin .st{position:absolute;top:50%;font-size:18px;color:var(--c1);text-shadow:0 0 8px var(--c2);animation:f2st 1.6s ease-in-out infinite}.f2-cin .st.l{left:-34px}.f2-cin .st.r{right:-34px;animation-delay:.8s}
@keyframes f2st{0%,100%{transform:translateY(-50%) scale(.8) rotate(0)}50%{transform:translateY(-50%) scale(1.15) rotate(20deg)}}
.f2-lu .fp.au::before{inset:-4%;background:radial-gradient(circle,color-mix(in srgb,var(--au) 70%,#fff) 0 10%,var(--au) 30%,transparent 70%);animation:f2au 2.4s ease-in-out infinite}
@keyframes f2au{50%{transform:scale(1.08);opacity:.85}}
.f2-pbi{display:grid;place-items:center;width:38px;height:38px}.f2-pbi .pbi{width:34px!important;height:34px!important}
.f2-lg{width:100%;max-width:380px;display:grid;grid-template-columns:44px 1fr;gap:4px 10px;align-items:center;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(155,224,122,.35);opacity:0;transform:translateY(10px);transition:opacity .4s,transform .4s}
.f2-lg.v{opacity:1;transform:none}.f2-lg img{grid-row:1/3;width:44px;height:44px;object-fit:contain}
.f2-lg b{font:900 14px 'Bricolage Grotesque';color:#FFF6E2;display:flex;justify-content:space-between;gap:8px}.f2-lg b span{color:#9BE07A}.f2-lg b span.n{color:#FF9A7A}
.f2-lg .bar{position:relative;height:10px;border-radius:6px;background:rgba(0,0,0,.4);overflow:hidden}.f2-lg .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;transition:width 1.1s cubic-bezier(.2,.9,.3,1)}
.f2-lg .bar i.la{background:#5C7A62}.f2-lg .bar i.lb{background:linear-gradient(90deg,#6CC636,#C2F57C);box-shadow:0 0 10px #9BE07A}
.f2-lg small{grid-column:2;font-size:11.5px;color:#CFE3D2}
.f2-vr{display:inline-flex;align-items:center;gap:6px;margin-top:2px;padding:6px 12px;border-radius:999px;border:1.5px solid rgba(255,255,255,.4);background:rgba(14,26,31,.6);color:#FFF3DC;font:800 12.5px 'Bricolage Grotesque';cursor:pointer;pointer-events:auto;position:relative;z-index:5}
.f2-vr:hover{background:rgba(14,26,31,.85)}
.f2-h2{display:block;margin-top:4px;padding:3px 10px;border-radius:999px;background:rgba(14,26,31,.7);color:#E6F0EA;font:700 11.5px 'Nunito',system-ui;white-space:nowrap;position:relative;z-index:5}.f2-h2 b{color:#FFD866;font-family:'Bricolage Grotesque'}
.f2-pq{font-size:11.5px;color:rgba(255,246,226,.6);text-align:center;margin-top:-4px}
@media(prefers-reduced-motion:reduce){.f2-ray,.f2-lu.gana .cor{animation:none}}`;
  let css = false;
  function estilos() { if (css) return; css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };
  /* número que cuenta desde 0 (o desde el signo) hasta v */
  function cuenta(el, v, pre, dur) { if (RM || !v) { el.textContent = (pre || '') + v; return; } const t0 = performance.now(), a = Math.abs(v), sg = v < 0 ? '−' : (pre || ''); const f = t => { const q = Math.min(1, (t - t0) / dur), x = Math.round(a * (1 - Math.pow(1 - q, 3))); el.textContent = sg + x; if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  function confeti(host, cols) { if (RM) return; const d = document.createElement('div'); d.className = 'f2-cf'; for (let i = 0; i < 70; i++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cols[i % cols.length]; s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); s.style.setProperty('--r', (Math.random() * 1080 - 540) + 'deg'); s.style.animationDuration = (2.2 + Math.random() * 1.8) + 's'; s.style.animationDelay = (Math.random() * .6) + 's'; s.style.transform = 'rotate(' + Math.random() * 360 + 'deg)'; d.appendChild(s); } host.appendChild(d); setTimeout(() => d.remove(), 5000); }
  /* o = { tipo: 'gana'|'pierde'|'empate', tag, sub, yo: {n, por(canvas), mk}, riv: {n, por, mk}, premios: [{ic, v, pre, t, c, big}], stats: [[título, a, b]], jug: {n, d, quien, ic} , msg } */
  const yoGanaX = o => o.tipo === 'gana';
  function pintar(o) {
    try {
      estilos(); const F = $('tzFin'); if (!F) return; F.classList.add('f2');
      const T = { gana: ['¡VICTORIA!', '#FFE38A', '#F2B630', '#B07A12', '#FFCB3D'], pierde: ['DERROTA', '#FFC2D6', '#FF85B4', '#B4456E', '#FF85B4'], empate: ['EMPATE', '#EAF6FF', '#BFE0F2', '#6C8FA3', '#BFE0F2'] }[o.tipo] || [];
      F.style.setProperty('--fc', rgb(T[4] || '#FFCB3D'));
      F.querySelectorAll('.f2-hero,.f2-pr,.f2-lg,.f2-pq').forEach(x => x.remove());
      const hero = document.createElement('div'); hero.className = 'f2-hero';
      const lu = (x, cl, lc) => { const d = document.createElement('div'); d.className = 'f2-lu ' + cl; d.style.setProperty('--lc', rgb(lc)); d.innerHTML = `<span class="fp"></span><b>${esc(x.n)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}`; const fp = d.querySelector('.fp'); if (x.por) { const z = cl === 'gana' ? (innerWidth <= 420 ? 136 : 160) : cl === 'pierde' ? (innerWidth <= 420 ? 84 : 92) : 118; fp.appendChild(x.por(z)); } if (x.mk) fp.insertAdjacentHTML('beforeend', `<img class="mk" src="${x.mk}" alt="">`); if (cl === 'gana') fp.insertAdjacentHTML('beforeend', `<img class="cor" src="${UI('corona')}" alt="">`); return d; };
      const emp = o.tipo === 'empate', yoGana = o.tipo === 'gana';
      const A = lu(o.yo, emp ? 'emp' : yoGana ? 'gana' : 'pierde', '#FFCB3D'), B = lu(o.riv, emp ? 'emp' : yoGana ? 'pierde' : 'gana', '#FF85B4');
      hero.innerHTML = `<div class="f2-ray"></div><div class="f2-cin" style="--c1:${T[1]};--c2:${T[2]};--c3:${T[3]}"><i class="sh"></i>${yoGanaX(o) ? '<span class="st l">✦</span><span class="st r">✦</span>' : ''}${T[0]}<small>${esc(o.tag || '')}</small></div>`;
      if (o.yo.au) { const fp = A.querySelector('.fp'); fp.classList.add('au'); fp.style.setProperty('--au', o.yo.au); }
      if (o.h2h) { const h = o.h2h, q = document.createElement('span'); q.className = 'f2-h2'; q.innerHTML = `Entre ustedes: <b>${h.g}</b> ganada${h.g === 1 ? '' : 's'} · <b>${h.p}</b> perdida${h.p === 1 ? '' : 's'}${h.e ? ' · <b>' + h.e + '</b> empate' + (h.e === 1 ? '' : 's') : ''}`; B.appendChild(q); }   /* g114 · historial cara a cara */
      if (o.verRiv) { const v = document.createElement('button'); v.type = 'button'; v.className = 'f2-vr'; v.textContent = 'Ver su perfil'; v.onclick = ev => { ev.stopPropagation(); o.verRiv(); }; B.appendChild(v); }
      hero.appendChild(A); hero.appendChild(B); B.style.transitionDelay = '.12s';
      F.insertBefore(hero, F.firstChild);
      const p = $('tzFp'); if (p) { p.classList.add('f2-msg'); p.style.display = /^(\+\d+ de experiencia|\+1 victoria para subir de nivel)$/.test(p.textContent.trim()) && (o.premios || []).length ? 'none' : ''; }   /* lo mismo ya está en los premios */
      /* premios */
      const pr = document.createElement('div'); pr.className = 'f2-pr';
      (o.premios || []).forEach((x, i) => { const d = document.createElement('div'); d.className = 'pz' + (x.big ? ' big' : ''); d.style.setProperty('--pc', rgb(x.c || '#FFE38A')); d.innerHTML = `${x.img ? `<img src="${x.img}" alt="">` : x.html || ''}<b>${x.txt != null ? esc(x.txt) : ''}</b><small>${esc(x.t)}</small>`; pr.appendChild(d);
        setTimeout(() => { d.classList.add('v'); if (x.txt == null) cuenta(d.querySelector('b'), x.v | 0, x.pre, 700); }, 450 + i * 170); });
      if (pr.children.length) hero.after(pr);
      if (o.pbQ != null && o.tipo === 'gana') { const q = document.createElement('p'); q.className = 'f2-pq'; q.textContent = o.pbQ > 0 ? 'Hoy te quedan ' + o.pbQ + ' victorias con puntos de batalla' : 'Ya juntaste los puntos de batalla de hoy por victorias: mañana hay más'; (pr.children.length ? pr : hero).after(q); }
      if (o.liga) { const L = o.liga, g = document.createElement('div'); g.className = 'f2-lg';
        g.innerHTML = `${L.img ? `<img src="${L.img}" alt="">` : '<span></span>'}<b>Liga ${esc(L.n)}<span class="${L.d < 0 ? 'n' : ''}">${L.d > 0 ? '+' + L.d : L.d < 0 ? '−' + Math.abs(L.d) : '±0'} hojas</span></b><span class="bar"><i class="la" style="width:${Math.min(L.a, L.b)}%"></i><i class="lb" style="width:${Math.min(L.a, L.b)}%"></i></span>
          <small>${L.sube ? '¡Subiste a ' + esc(L.n) + '!' : L.falta ? 'Te faltan ' + L.falta + ' hojas para ' + esc(L.sigN || 'subir') : 'Estás en la liga más alta'}${L.racha > 1 ? ' · racha de ' + L.racha + ' 🔥' : ''}</small>`;
        (hero.parentNode.querySelector('.f2-pq') || (pr.children.length ? pr : hero)).after(g);
        setTimeout(() => { g.classList.add('v'); setTimeout(() => { g.querySelector('.lb').style.width = L.b + '%'; if (L.b < L.a) g.querySelector('.la').style.width = L.b + '%'; }, 250); }, 500 + (o.premios || []).length * 170); }
      /* resumen en barras enfrentadas */
      const R = $('tzRes');
      if (R && o.stats && o.stats.length) { R.classList.add('f2r');
        R.innerHTML = `<div class="hd"><b style="color:#FFCB3D">${esc(o.yo.n)}</b><span>Resumen</span><b style="color:#FF85B4">${esc(o.riv.n)}</b></div>` + o.stats.map(([t, a, b]) => { const m = Math.max(1, a, b); return `<div class="ln${a > b ? ' gan' : ''}"><span class="v a">${a}</span><span class="br a"><i data-w="${a / m * 100}"></i></span><span class="t">${esc(t)}</span><span class="br b"><i data-w="${b / m * 100}"></i></span><span class="v b">${b}</span></div>`; }).join('')
          + (o.jug && o.jug.d ? `<div class="jg"><span class="ic">${o.jug.ic || `<img src="${UI('estrella')}" alt="">`}</span><span><small>Jugada de la pelea</small><b>${esc(o.jug.quien)} · ${esc(o.jug.n)}</b> · ${o.jug.d} de daño</span></div>` : '');
        setTimeout(() => R.querySelectorAll('.br i').forEach(i => { i.style.width = i.dataset.w + '%'; }), 500 + (o.premios || []).length * 170); }
      requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('ok')));
      F.scrollTop = 0;
      if (yoGana) confeti(F, ['#FFCB3D', '#FFE38A', '#FF85B4', '#7BE36A', '#8FD4FF', '#FFFFFF']);
    } catch (e) { try { console.warn('TZFIN', e); } catch (x) {} }
  }
  function limpiar() { const F = $('tzFin'); if (!F) return; F.classList.remove('f2'); F.querySelectorAll('.f2-hero,.f2-pr,.f2-cf,.f2-lg,.f2-pq').forEach(x => x.remove()); const R = $('tzRes'); if (R) R.classList.remove('f2r'); const p = $('tzFp'); if (p) p.style.display = ''; }
  return { pintar, limpiar };
})();
