/* g126 · kit de UI: le pone a cada botón la píldora pintada que corresponde a su color original. */
(function () {
  const SALTA = /(^|\s)(cen|pt|fx-s|tc-n|rk|rkp|ds-b|hy|an-m|an-tie|an-pel|ab-chip|tzds|so-x|entb|cz-lk|tzgo|tzmok|tzson)(\s|$)/;
  const rgb = s => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(s || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  function tipo(b) {
    const cs = getComputedStyle(b); let c = rgb(cs.backgroundImage); if (!c || cs.backgroundImage === 'none') c = rgb(cs.backgroundColor); if (!c || c[3] < .3) return '';
    const [r, g, bl] = c;
    if (g > r + 30 && g > bl + 15) return 'v';
    if (r > 200 && g > 160 && bl < 150) return 'a';
    if (r > 230 && g > 225 && bl > 190) return 'm';
    if (r > 70 && r < 200 && g < r - 20 && bl < g + 10 && r > bl + 30) return 'm';
    if (bl > 110 && r > 60 && g < 90) return 'p';
    if (r > 170 && g < 100 && bl < 110) return 'r';
    if (r < 70 && g < 90 && bl < 100) return 'n';
    return '';
  }
  function pinta(raiz) {
    (raiz.querySelectorAll ? raiz.querySelectorAll('button:not(.kb):not([data-k])') : []).forEach(b => {
      if (SALTA.test(b.className) || b.closest('#anav,#abar,#tzHud,.tzhud,#sTz .tzst,.tzsps')) { b.dataset.k = '-'; return; }
      if (/^cerrar/i.test(b.getAttribute('aria-label') || '') || /^[✕×✖]$/.test((b.textContent || '').trim())) { b.classList.add('k-x'); b.dataset.k = 'x'; b.dataset.kc = b.className; return; }   /* g128 · cerrar: la X pintada sola, sin la vieja detrás */
      if (!b.offsetParent) return; const h = b.offsetHeight; if (h < 26 || h > 64) { b.dataset.k = '-'; return; }
      const t = tipo(b); b.dataset.k = t || '-'; if (t) { b.classList.add('kb', 'k-' + t); if (h < 36) b.classList.add('k-chip'); } b.dataset.kc = b.className;
    });
  }
  function repinta(b) {   /* la pantalla le cambió la clase (p. ej. «on» en una pestaña): se mide de nuevo sin el kit */
    b.classList.remove('kb', 'k-v', 'k-a', 'k-m', 'k-p', 'k-r', 'k-n', 'k-chip'); delete b.dataset.k; delete b.dataset.kc; }
  let pend = 0; const corre = () => { pend = 0; pinta(document); };
  new MutationObserver(ms => { for (const m of ms) if (m.type === 'attributes' && m.target.tagName === 'BUTTON' && m.target.dataset.kc != null && m.target.className !== m.target.dataset.kc) repinta(m.target); if (!pend) pend = requestAnimationFrame(corre); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('DOMContentLoaded', corre); setTimeout(corre, 400);
  document.addEventListener('pointerdown', ev => { const b = ev.target.closest && ev.target.closest('.kb,.k-x,#anav button,.ab-chip'); if (b && window.SND) SND.play('click', { v: .35, var: .15 }); }, true);   /* g132 · los botones suenan */
  window.KIT = { pinta: corre };
})();
