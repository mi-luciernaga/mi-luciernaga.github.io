/* Mi Luciérnaga · Hechizos para regalar (etapa 3 · 10/12/2026)
   - Tienda › pestaña «Hechizos para regalar»: las 50 cartas de la Arena, por rareza. Tocar una abre el mismo
     regalo de siempre (elegir amigo/a, pagar con ◆ o con ♥). Código del regalo: «h:<id>» (entra en el campo
     «c» de users/{uid}/notes, que ya acepta hasta 20 letras: sin reglas nuevas).
   - Al abrirlo, quien recibe lo suma a los hechizos de su luchador. Si ya lo tenía, recibe la mitad del precio en puntos de
     batalla: un regalo nunca se pierde.
   - NW_SOCIAL (find, label, preview, has, give) aprende los códigos «h:», así la hoja de regalo, la ceremonia
     al abrirlo y la vitrina funcionan sin tocar su código.
   - H1 (13/12/2026) · límite para que dos cuentas no se llenen entre sí: cada persona puede sumar
     1 hechizo de regalo por semana, y de un mismo amigo, 1 cada 4 semanas. Si llega uno más, se convierte en
     puntos de batalla (la mitad del precio), igual que un repetido. Se lleva en «a1:nw:hreg» (viaja con la partida).
   - Las Arenas (js/arenas-datos.js) se cargan recién al entrar: si no están, se escribe directo en su guardado
     (a1:nw:arena), que ellas leen al abrir. */
(function () {
  'use strict';
  var D = document, K = 'a1:nw:arena';
  var PRE = { 1: 30, 2: 40, 3: 70, 4: 120, 5: 200, 6: 320, 7: 480 };
  var RN = { 1: 'Común', 2: 'Poco común', 3: 'Especial', 4: 'Rara', 5: 'Épica', 6: 'Legendaria', 7: 'Mítica', 8: 'Trascendental' };
  var RC = { 1: '#B1C4BC', 2: '#C48E63', 3: '#5AD594', 4: '#6CCBFF', 5: '#B48BFF', 6: '#FFCB3D', 7: '#FF85B4' };
  function lista() { try { return ((window.NW_CAT && NW_CAT.byType('h')) || []).filter(function (x) { return !x.def; }); } catch (e) { return []; } }
  function hx(id) { var L = lista(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function precio(x) { return PRE[x && x.q] || 200; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function img(id, w) { w = Math.round(w); return '<img class="nwh-img" src="img/hechizos/' + esc(id) + '.webp" width="' + w + '" height="' + Math.round(w * 1.4) + '" alt="" loading="lazy" decoding="async">'; }
  function idDe(code) { var m = /^h:([a-z0-9_-]{1,16})/.exec(String(code || '')); return m ? m[1] : ''; }

  /* ---------- guardado de las Arenas ---------- */
  function rd() { try { return JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { return {}; } }
  function wr(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} }
  function tiene(id) { if (window.NW_ARENA && NW_ARENA.tiene) return NW_ARENA.tiene(id); var t = {}; try { t = JSON.parse(localStorage.getItem('a1:nw:torneo') || '{}') || {}; } catch (e) {} return (t.hs || []).indexOf(id) >= 0 || (rd().reg || []).indexOf(id) >= 0; }   /* g105 · los hechizos del luchador; «reg» = regalos que esperan a que abra las Arenas */
  var KR = 'a1:nw:hreg', SEM = 7 * 864e5, MISMO = 28 * 864e5;
  function log() { try { var o = JSON.parse(localStorage.getItem(KR) || '{}') || {}; o.r = Array.isArray(o.r) ? o.r : []; return o; } catch (e) { return { r: [] }; } }
  function limite(from, ahora) {
    if (!from) return '';
    var L = log().r;
    if (L.some(function (x) { return ahora - x.t < SEM; })) return 'semana';
    if (L.some(function (x) { return x.f === from && ahora - x.t < MISMO; })) return 'mismo';
    return '';
  }
  function anotar(from, id, ahora) { if (!from) return; var o = log(); o.r.push({ f: String(from).slice(0, 40), id: id, t: ahora }); o.r = o.r.filter(function (x) { return ahora - x.t < MISMO; }).slice(-12); try { localStorage.setItem(KR, JSON.stringify(o)); } catch (e) {} }
  function dar(id, from) {
    var x = hx(id); if (!x) return null;
    var ahora = Date.now(), lim = tiene(id) ? '' : limite(from, ahora);
    if (tiene(id) || lim) {
      var n = Math.floor(precio(x) / 2);
      if (window.NW_ARENA && NW_ARENA.pbAdd) NW_ARENA.pbAdd(n, 'Regalo de un hechizo que ya tenías');
      else { var s = rd(); s.pb = Math.max(0, +s.pb || 0) + n; s.pbh = (+s.pbh || 0) + n; wr(s); }
      return { nuevo: false, pb: n, x: x, lim: lim };
    }
    anotar(from, id, ahora);
    if (window.NW_ARENA && NW_ARENA.dar) NW_ARENA.dar(id);
    else { var t = rd(); t.reg = (t.reg || []).concat(id); wr(t); }
    try { window.NW_BUS && NW_BUS.emit && NW_BUS.emit('arena:regalo', { id: id }); } catch (e) {}
    return { nuevo: true, x: x };
  }
  function aviso(t) {
    var d = D.createElement('div'); d.className = 'nwh-toast'; d.setAttribute('role', 'status'); d.innerHTML = t;
    D.body.appendChild(d); setTimeout(function () { d.classList.add('on'); }, 30);
    setTimeout(function () { d.classList.remove('on'); setTimeout(function () { d.remove(); }, 400); }, 4200);
  }

  /* ---------- NW_SOCIAL aprende «h:» ---------- */
  function enseñar() {
    var S = window.NW_SOCIAL; if (!S || S._nwh) return !!S;
    S._nwh = 1;
    var f0 = S.find, l0 = S.label, p0 = S.preview, h0 = S.has, g0 = S.give;
    S.find = function (code) { var id = idDe(code); if (id || /^h:/.test(String(code || ''))) { var x = hx(id); return x ? { t: 'h', x: { id: x.id, n: x.n, p: precio(x), q: x.q } } : null; } return f0.apply(this, arguments); };
    S.label = function (code) { var id = idDe(code); if (id) { var x = hx(id); return x ? 'Hechizo «' + x.n + '»' : ''; } return l0.apply(this, arguments); };
    S.preview = function (code, px) { var id = idDe(code); if (id) return hx(id) ? '<span class="nwh-pv">' + img(id, Math.max(60, (px || 150) * ((px || 150) >= 200 ? .52 : .72))) + '</span>' : ''; return p0.apply(this, arguments); };
    S.has = function (code) { var id = idDe(code); if (id) return tiene(id); return h0.apply(this, arguments); };
    var w0 = S.wear; if (typeof w0 === 'function') S.wear = function (code) { if (idDe(code)) return false; return w0.apply(this, arguments); };
    S.give = function (code, from) {
      var id = idDe(code); if (!id) return g0.apply(this, arguments);
      var r = dar(id, from); if (!r) return 'bad';
      var pbs = ' Te llegaron <span class="nwh-pbn">+' + r.pb + ' <i class="nwh-pbi" aria-hidden="true"></i></span> puntos de batalla para la Arena.';
      if (!r.nuevo) setTimeout(function () { aviso(r.lim === 'semana' ? '<b>Esta semana ya sumaste un hechizo de regalo.</b> «' + esc(r.x.n) + '» se convirtió en puntos:' + pbs
        : r.lim === 'mismo' ? '<b>Ya recibiste un hechizo de esta persona hace poco.</b> «' + esc(r.x.n) + '» se convirtió en puntos:' + pbs
        : '<b>Ya tenías «' + esc(r.x.n) + '».</b>' + pbs); }, 1600);
      return 'ok';
    };
    return true;
  }
  if (!enseñar()) D.addEventListener('DOMContentLoaded', enseñar);
  /* en la ceremonia de un regalo de hechizo: «Ver mi luchador» en vez de «Ponérmelo» */
  function ajustar(it) {
    if (!it || typeof it.art !== 'string' || it.art.indexOf('nwh-pv') < 0 || !Array.isArray(it.acts)) return it;
    it.acts = it.acts.map(function (a) { return a && a.k === 'p' ? { t: 'Ver mi luchador', k: 'p', fn: function () { try { window.NW_ARENAS && NW_ARENAS.luchador(); } catch (e) {} } } : a; });
    return it;
  }
  function cer() {
    var C = window.NW_CER; if (!C || C._nwh) return !!C; C._nwh = 1;
    var s0 = C.show, q0 = C.queue;
    if (typeof s0 === 'function') C.show = function (it) { return s0.call(this, ajustar(it)); };
    if (typeof q0 === 'function') C.queue = function (L) { return q0.call(this, (L || []).map(ajustar)); };
    return true;
  }
  if (!cer()) D.addEventListener('DOMContentLoaded', cer);

  /* ---------- pestaña de la Tienda ---------- */
  function html(T) {
    enseñar();
    var L = lista().slice().sort(function (a, b) { return a.q - b.q || a.n.localeCompare(b.n, 'es'); });
    var con = !!(T && window.NWACC && NWACC.me && NWACC.me());
    var h = '<div class="nwh"><div class="nwh-in"><span class="nwh-st" aria-hidden="true">' + img('fuego', 46) + img('arcoiris', 46) + img('rayo', 46) + '</span><div><b>Regala un hechizo de la Arena</b><small>Le llega a sus Avisos y va directo a los hechizos de su luchador. Lo pagas con ◆ o con ♥. Cada persona suma 1 hechizo de regalo por semana (y de un mismo amigo, 1 cada 4 semanas). Si ya lo tenía o ya recibió uno, le llega la mitad en puntos de batalla: nunca se pierde.</small></div></div>';
    if (!con) h += '<p class="nwh-no">' + (window.NWACC && NWACC.me && NWACC.me() ? 'Abre la Tienda desde Amigos para elegir a quién regalarle.' : 'Crea tu cuenta y suma amigos para regalar hechizos.') + '</p>';
    var q = 0;
    L.forEach(function (x) {
      if (x.q !== q) { if (q) h += '</div>'; q = x.q; h += '<h4 class="nwh-rq" style="--rc:' + RC[q] + '">' + RN[q] + '<span>◆ ' + PRE[q] + '</span></h4><div class="nwh-g">'; }
      h += con
        ? '<button type="button" class="nwh-c" data-a="gift" data-code="h:' + esc(x.id) + '" aria-label="Regalar ' + esc(x.n) + ', ' + RN[x.q] + ', ' + precio(x) + ' puntos">' + img(x.id, 104) + '<span class="nwh-r"><i aria-hidden="true">🎁</i> Regalar</span></button>'
        : '<span class="nwh-c off">' + img(x.id, 104) + '</span>';
    });
    if (q) h += '</div>';
    return h + '</div>';
  }
  window.NW_HREG = { html: html, dar: dar, tiene: tiene, precio: function (id) { return precio(hx(id)); }, PRE: PRE };

  var PB = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23FFC46B'/%3E%3Cstop offset='1' stop-color='%23F0703A'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M12 2.2 20.2 5.3v6.1c0 5.1-3.7 8.8-8.2 10.4-4.5-1.6-8.2-5.3-8.2-10.4V5.3z' fill='url(%23g)' stroke='%235A2A0E' stroke-width='1.7' stroke-linejoin='round'/%3E%3Cpath d='M13 6.2 8.8 12.8h3.1l-.9 5.1 4.3-6.6h-3.1z' fill='%23FFF6D2'/%3E%3C/svg%3E";
  var st = D.createElement('style'); st.id = 'nwh-css';
  st.textContent =
    '.nwh{display:flex;flex-direction:column;gap:12px}' +
    '.nwh-in{display:flex;align-items:center;gap:14px;padding:14px;border-radius:20px;background:radial-gradient(circle at 12% 50%,rgba(180,139,255,.22),transparent 60%),#152A20;border:1px solid #3E5234}' +
    '.nwh-in b{display:block;font:800 17px/1.2 "Bricolage Grotesque",system-ui;color:#F6F1DC}.nwh-in small{display:block;margin-top:4px;font-size:14px;line-height:1.4;color:#C9D2B4}' +
    '.nwh-st{flex:none;position:relative;width:86px;height:70px}.nwh-st img{position:absolute;top:2px;width:46px;height:auto;border-radius:6px;box-shadow:0 4px 10px rgba(0,0,0,.4)}' +
    '.nwh-st img:nth-child(1){left:0;transform:rotate(-12deg)}.nwh-st img:nth-child(2){left:20px;top:0;z-index:1}.nwh-st img:nth-child(3){left:40px;transform:rotate(12deg)}' +
    '.nwh-no{margin:0;padding:10px 12px;border-radius:12px;background:rgba(255,212,90,.1);color:#FFE9A0;font-size:14px}' +
    '.nwh-rq{display:flex;align-items:center;gap:10px;margin:8px 0 0;font:800 14px "Bricolage Grotesque",system-ui;color:var(--rc);letter-spacing:.04em}' +
    '.nwh-rq::after{content:"";flex:1;height:1px;background:color-mix(in srgb,var(--rc) 40%,transparent)}.nwh-rq span{order:2;color:#9FD8FF;font-size:13px}' +
    '.nwh-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}' +
    '.nwh-c{display:flex;flex-direction:column;align-items:center;gap:6px;padding:4px 4px 8px;border-radius:16px;border:2px solid transparent;background:transparent;cursor:pointer;font:inherit;color:inherit;touch-action:manipulation}' +
    '.nwh-c img{width:100%;max-width:120px;height:auto;display:block;transition:transform .15s}.nwh-c:hover img{transform:translateY(-3px)}.nwh-c:active img{transform:scale(.97)}' +
    '.nwh-c:focus-visible{border-color:#FFD45A}.nwh-c.off{cursor:default;opacity:.85}' +
    '.nwh-r{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:999px;background:#F6F1DC;color:#173008;font:800 13px "Atkinson Hyperlegible Next",system-ui}' +
    '.nwh-pv{display:flex;justify-content:center}.nwh-pv img{height:auto;filter:drop-shadow(0 8px 18px rgba(0,0,0,.45))}' +
    '.nwh-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 64px);z-index:2147483000;transform:translate(-50%,-16px);opacity:0;width:max-content;max-width:min(92vw,420px);box-sizing:border-box;padding:12px 16px;border-radius:16px;background:#1C2F25;border:1px solid #FFB35A;color:#F6F1DC;font-size:15px;line-height:1.4;box-shadow:0 12px 30px rgba(0,0,0,.45);transition:opacity .3s,transform .3s}' +
    '.nwh-toast.on{opacity:1;transform:translate(-50%,0)}.nwh-pbn{color:#FFC46B;font-weight:800;white-space:nowrap}' +
    '.nwh-pbi{display:inline-block;width:1.1em;height:1.1em;vertical-align:-.2em;background:url("' + PB + '") center/contain no-repeat}' +
    '@media (prefers-reduced-motion:reduce){.nwh-c img,.nwh-toast{transition:none}}';
  (D.head || D.documentElement).appendChild(st);
})();
