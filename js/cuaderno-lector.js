/* Mi Luciérnaga · Etapa D · Lector de apuntes EN EL CELU (sin IA).
   NW_LECTOR.leer(paginas, opciones) -> cuaderno
   paginas: [[{t:'texto del renglón', h: tamaño de letra}]]  (de pdf.js, de una foto ya leída o de texto pegado)
   Busca: títulos, "palabra – significado", renglones de detalle, listas, pasos numerados,
   preguntas con respuesta y frases. No sale nada del celu. */
(function (root) {
  'use strict';
  var SEP = [' – ', ' — ', ' = ', ' → ', ' -> ', ' - ', ': '];
  var BULLET = /^\s*(?:[•·▪◦●○■□➢➤►\-*]|\d{1,2}[.)]|[a-zA-Z][.)])\s+/;
  var NUM = /^\s*(\d{1,2})[.)]\s+/;

  function norm(s) { return String(s || '').replace(/­/g, '').replace(/[ \t ]+/g, ' ').trim(); }
  function key(s) { return norm(s).toLowerCase().replace(/\d+/g, '#'); }
  function words(s) { return norm(s).split(' ').filter(Boolean).length; }
  function endsSentence(s) { return /[.!?…:;)"»]$/.test(s); }
  function isUpperLabel(s) { return /^[A-ZÄÖÜÁÉÍÓÚÑ][A-ZÄÖÜÁÉÍÓÚÑ0-9 .'\-]{1,40}:$/.test(s); }
  /* «SISTEMA ÓSEO» -> «Sistema óseo» (g109); deja siglas cortas como ADN */
  function capital(n) { n = String(n || ''); if (n.length < 5 || n !== n.toUpperCase() || !/[A-ZÁÉÍÓÚÑ]{3}/.test(n)) return n; return n.charAt(0) + n.slice(1).toLowerCase().replace(/\b(adn|arn|atp|ue|onu|eeuu)\b/g, function (m) { return m.toUpperCase(); }); }
  function median(a) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.floor(b.length / 2)]; }

  /* Idioma aproximado de un texto, para la voz y para no mezclar lados */
  function lang(s) {
    s = ' ' + String(s).toLowerCase() + ' ';
    var sc = { de: 0, es: 0, en: 0, pt: 0, fr: 0, it: 0 };
    if (/[äöüß]/.test(s)) sc.de += 3;
    if (/[ñ¿¡]/.test(s)) sc.es += 3;
    if (/[ãõç]/.test(s)) sc.pt += 2;
    var W = {
      de: ' der die das und ist ich du sie nicht ein eine mit zu auf wie wo was hat haben sein bin bist '.split(' '),
      es: ' el la los las y es de que en un una con por para no se su qué cómo cuál tengo tienes '.split(' '),
      en: ' the and is are of to in a an with for not you i what how '.split(' '),
      pt: ' o a os as é de que em um uma com não você '.split(' '),
      fr: ' le la les et est de que en un une avec pour ne pas je tu '.split(' '),
      it: ' il lo la gli le e è di che in un una con per non '.split(' ')
    };
    var toks = s.replace(/[^a-záéíóúäöüßñãõçàèìòù ]/g, ' ').split(/\s+/);
    toks.forEach(function (t) { if (!t) return; for (var k in W) if (W[k].indexOf(t) > 0) sc[k] += 1; });
    var best = 'es', bv = 0; for (var k in sc) if (sc[k] > bv) { bv = sc[k]; best = k; }
    return bv ? best : '';
  }

  /* 1. Saca encabezados y pies que se repiten en todas las páginas */
  function sinRepetidos(pags) {
    if (pags.length < 2) return pags;
    var cnt = {};
    /* solo cuentan los 3 primeros y los 3 últimos renglones de cada página (encabezado y pie) */
    function bordes(p) { return p.slice(0, 3).concat(p.slice(-3)); }
    pags.forEach(function (p) { var seen = {}; bordes(p).forEach(function (l) { var k = key(l.t); if (!seen[k]) { seen[k] = 1; cnt[k] = (cnt[k] || 0) + 1; } }); });
    var lim = Math.max(2, Math.ceil(pags.length * 0.6));
    return pags.map(function (p) {
      var top = p.slice(0, 3), bot = p.slice(-3);
      return p.filter(function (l) { var b = top.indexOf(l) >= 0 || bot.indexOf(l) >= 0; return !(b && cnt[key(l.t)] >= lim && !isUpperLabel(l.t)); });
    });
  }

  /* Matemática: un renglón con una igualdad o una cuenta no se corta en el «=» (g109) */
  var MATE = /[²³√π·×÷^∑∫≤≥≠]|\b[a-zA-Z]\([a-z]\)|\d\s*[+*\/×·]\s*\(?\d|\d[a-z]\b|\b[a-z]\s*[<>]\s*-?\d|(^|\s)[a-zA-Z]\s*=\s*\S/;
  function esMate(s) { return MATE.test(String(s || '')); }
  /* "Una función lineal tiene la forma f(x) = m·x + b." -> { lead: 'Una función lineal tiene la forma', f: 'f(x) = m·x + b', resto } */
  function formula(t) {
    if (!/\s=\s|=/.test(t) || !esMate(t)) return null;
    var w = norm(t).replace(/[.;]$/, '').split(' '), eq = -1;
    for (var i = 0; i < w.length; i++) if (w[i] === '=' || /^[^=]+=[^=]+$/.test(w[i])) { eq = i; break; }
    if (eq < 0) return null;
    function mat(x) { return /^[\dA-Za-zα-ωπ²³√·×÷^+\-*\/()=<>,.]{1,14}$/.test(x) && !/^[a-záéíóúñ]{3,}[.,]?$/.test(x) && !/^(la|el|de|en|es|y|si|por|con|los|las|del|que|un|una)$/i.test(x); }
    var a = eq, b = eq;
    while (a > 0 && mat(w[a - 1])) a--;
    while (b < w.length - 1 && mat(w[b + 1]) && !/,$/.test(w[b])) b++;
    var fm = norm(w.slice(a, b + 1).join(' ')).replace(/[,.:;]$/, '');
    var lead = norm(w.slice(0, a).join(' ')).replace(/[:,]$/, ''), resto = norm(w.slice(b + 1).join(' ')).replace(/^[,;]\s*/, '');
    if (fm.length < 3) return null;
    return { lead: lead, f: fm, resto: resto };
  }
  /* "Ejemplo:", "Nota:" o "Resultado:" no son conceptos */
  var NO_CONCEPTO = /^(ejemplo|ejemplos|ej\.?|nota|resultado|observaci[oó]n|recuerda|importante|ojo|atenci[oó]n|tip|consejo|example|note)$/i;

  /* Divide "palabra – significado" (con cuidado de no cortar frases comunes) */
  function partir(t) {
    var mt = esMate(t);
    for (var i = 0; i < SEP.length; i++) {
      var s = SEP[i], j = t.indexOf(s);
      if (j <= 0) continue;
      var a = norm(t.slice(0, j)), b = norm(t.slice(j + s.length));
      if (!a || !b) continue;
      if (mt && (s === ' = ' || s === ' - ' || s === ' → ' || s === ' -> ')) continue;
      if (NO_CONCEPTO.test(a.replace(/^[•·\-*]\s*/, ''))) continue;
      if (s === ': ' && esMate(a)) continue;
      if (s === ': ') { if (words(a) > 6 || isUpperLabel(a + ':') || /^(https?|www)/i.test(a)) continue; }
      if (s === ' - ' && words(a) > 6) continue;
      if (words(a) > 12 || a.length > 90) continue;
      return { f: a.replace(/^[•·\-*]\s*/, ''), b: b };
    }
    return null;
  }

  function esTitulo(l, body, next, enLista) {
    var t = l.t;
    if (enLista && NUM.test(t)) return false;
    if (t.length > 80 || words(t) > 12) return false;
    if (partir(t)) return false;
    if (isUpperLabel(t)) return false;
    if (/[.,;]$/.test(t) && !/^\(?\d/.test(t)) return false;
    if (l.h && body && l.h >= body + 1.5) return true;
    if (l.b && !endsSentence(t)) return true;
    if (/^(\(\d{1,2}\)|\d{1,2}[.)]|tema|unidad|cap[ií]tulo|lecci[oó]n|bloque|parte)\s/i.test(t) && words(t) <= 10 && !(next && NUM.test(next.t))) return true;
    if (/^(vocabulario|glosario|definiciones|conceptos|resumen|preguntas|ejercicios|transcripci[oó]n|wortschatz|vocabulary|glossary)\b/i.test(t)) return true;
    /* texto sin tamaños de letra (pegado, dictado, foto): renglón corto sin punto, con mayúscula, seguido de contenido */
    if (!body && next && words(t) <= 6 && /^[A-ZÄÖÜÁÉÍÓÚÑ¿]/.test(t) && !/[.,;:!?]$/.test(t) && !BULLET.test(t) &&
        (partir(next.t) || BULLET.test(next.t) || /\?$/.test(next.t) || (words(next.t) > words(t) + 3 && /[.!?]$/.test(next.t)))) return true;
    return false;
  }

  function leer(paginas, opt) {
    opt = opt || {};
    var pags = sinRepetidos((paginas || []).map(function (p) { return (p || []).map(function (l) { return typeof l === 'string' ? { t: norm(l) } : { t: norm(l.t), h: l.h || 0, b: !!l.b }; }).filter(function (l) { return l.t; }); }));
    var lines = [].concat.apply([], pags);
    var body = median(lines.map(function (l) { return l.h || 0; }).filter(Boolean));

    var doc = { titulo: '', temas: [], avisos: [] };
    var tema = null, last = null, speaker = '', para = null, list = null;
    function nuevoTema(n) { n = capital(n); tema = { n: n, cards: [], frases: [], pasos: [], grupos: [], preguntas: [], texto: [] }; doc.temas.push(tema); last = null; list = null; return tema; }
    function limpio(n) { return norm(String(n || '').replace(/^\(?\d{1,2}[.)]\s*/, '')); }
  function T() { return tema || nuevoTema(limpio(doc.titulo) || opt.nombre || 'Mis apuntes'); }
    function cerrarParrafo() {
      if (!para) return;
      var txt = norm(para.t);
      T().texto.push(txt);
      txt.split(/(?<=[.!?…])\s+(?=[A-ZÄÖÜÁÉÍÓÚÑ¿¡"«])/).forEach(function (s) {
        s = norm(s); var w = words(s);
        if (w >= 4 && w <= 18 && /[.!?…]$/.test(s)) T().frases.push({ s: s, quien: para.quien || '' });
      });
      para = null;
    }
    function cerrarLista() {
      if (list && list.items.length >= 2) {
        if (list.num) T().pasos.push({ n: list.n, items: list.items.slice() });
        else T().grupos.push({ n: list.n, items: list.items.slice() });
      }
      list = null;
    }

    for (var i = 0; i < lines.length; i++) {
      var l = lines[i], t = l.t, next = lines[i + 1];
      if (!doc.titulo && i < 4 && t.length < 90 && !partir(t) && !/^p[aá]gina|seite/i.test(t)) { if (!esTitulo(l, body, next) || i === 0) { doc.titulo = t; continue; } }
      if (esTitulo(l, body, next, list && list.num)) {
        cerrarParrafo(); cerrarLista();
        var nombre = t.replace(/^\(?\d{1,2}[.)]\s*/, '').replace(/^(\d{1,2})\)\s*/, '');
        if (/^(vocabulario|glosario|transcripci[oó]n|wortschatz|vocabulary|glossary)\b/i.test(t)) {
          if (!tema) nuevoTema(limpio(doc.sub || doc.titulo) || 'Mis apuntes');
          tema.seccion = nombre;
        } else { if (!doc.sub) doc.sub = nombre; nuevoTema(nombre); }
        speaker = ''; continue;
      }
      if (isUpperLabel(t)) { cerrarParrafo(); speaker = t.slice(0, -1); continue; }

      /* pregunta con su respuesta en el renglón siguiente */
      if (!(tema && /transcrip|di[aá]logo|dialog/i.test(tema.seccion || '')) && /\?$/.test(t) && !partir(t) && words(t) >= 3 && next && !partir(next.t) && !/\?$/.test(next.t) && !isUpperLabel(next.t) && !esTitulo(next, body) && !speaker && words(next.t) <= 40) {
        cerrarParrafo(); cerrarLista();
        T().preguntas.push({ q: t, a: next.t }); i++; last = null; continue;
      }

      if (last && /^(kurzform|kurzform von|ej\.|ejemplo|nota|plural|pl\.|abreviatura|forma corta)\b/i.test(t)) { last.x = norm((last.x ? last.x + ' · ' : '') + t); continue; }
      var par = partir(t);
      /* igualdades: "…tiene la forma f(x) = m·x + b" -> tarjeta de fórmula */
      var fo = !par && !speaker ? formula(t) : null;
      if (fo && words(fo.lead) >= 2 && words(fo.lead) <= 14 && !/^(para|si|cuando|en|ejemplo|ej\.|nota|resultado)\b/i.test(fo.lead) || fo && !fo.lead && tema && words(t) <= 8) {
        cerrarParrafo(); cerrarLista();
        var tmf = T(); last = { f: fo.lead || ('Fórmula de ' + tmf.n), b: fo.f, x: fo.resto, tp: 'formula' };
        tmf.cards.push(last); last = null; continue;
      }
      if (par && !speaker && !(BULLET.test(t) && !NUM.test(t))) {
        var fb = formula(par.b); if (fb && !fb.lead) par.tp = 'formula';
        cerrarParrafo(); cerrarLista();
        var tm0 = T(); last = { f: par.f, b: par.b, x: '' }; if (par.tp) last.tp = par.tp;
        tm0.cards.push(last); if (par.tp) last = null; continue;
      }
      if (par && speaker) { /* "Frase. – Traducción" dentro de un diálogo: igual es tarjeta */ }

      /* renglón de detalle de la última tarjeta (más chico, o del tipo "Kurzform: …") */
      if (last && ((l.h && body && l.h < body - 1) || (/^[a-zäöüß]/.test(t) && words(t) <= 10 && /,/.test(t)) || /^(kurzform|ej\.|ejemplo|nota|plural|pl\.)\s*:?/i.test(t))) {
        last.x = norm((last.x ? last.x + ' · ' : '') + t); continue;
      }
      /* continuación de un significado cortado en dos renglones */
      if (last && !endsSentence(last.b) && !/[?!]$/.test(last.f) && /[.!?…]$/.test(last.f) && words(t) <= 8) { last.b = norm(last.b + ' ' + t); continue; }
      if (last && !endsSentence(last.b) && /^[a-záéíóúñ(]/.test(t) && words(t) <= 8) { last.b = norm(last.b + ' ' + t); continue; }

      /* listas y pasos */
      if (BULLET.test(t)) {
        cerrarParrafo();
        var num = NUM.test(t), item = norm(t.replace(BULLET, ''));
        if (!list || list.num !== num) { cerrarLista(); var prev = lines[i - 1]; list = { num: num, n: prev && /:$/.test(prev.t) ? prev.t.slice(0, -1) : (tema ? tema.n : ''), items: [] }; if (num) last = null; }
        var p2 = partir(item);
        if (p2 && !num) { var tm1 = T(); last = { f: p2.f, b: p2.b, x: '' }; if (list.n) last.g = list.n; tm1.cards.push(last); }
        else if (!num && /:$/.test(item) && words(item) <= 6) { var tm2 = T(); last = { f: item.slice(0, -1).trim(), b: '', x: '', revisar: 1 }; tm2.cards.push(last); }
        list.items.push(item); continue;
      }
      if (list && /^[a-záéíóúñ]/.test(t) && list.items.length) { list.items[list.items.length - 1] = norm(list.items[list.items.length - 1] + ' ' + t); continue; }
      cerrarLista();
      last = null;

      /* párrafo normal */
      if (!para) para = { t: t, quien: speaker };
      else para.t += ' ' + t;
      if (endsSentence(t) && (speaker || !next || isUpperLabel(next.t) || endsSentence(t))) { cerrarParrafo(); }
    }
    cerrarParrafo(); cerrarLista();

    /* temas vacíos fuera; si un tema solo tiene texto, se une al anterior */
    doc.temas = doc.temas.filter(function (tm) { return tm.cards.length || tm.frases.length || tm.pasos.length || tm.grupos.length || tm.preguntas.length; });

    /* idiomas de cada lado */
    var fs = [], bs = [];
    doc.temas.forEach(function (tm) { tm.cards.forEach(function (c) { fs.push(c.f); bs.push(c.b); }); });
    doc.lang = { f: lang(fs.join(' ')) || 'es', b: lang(bs.join(' ')) || 'es' };
    doc.temas.forEach(function (tm) { tm.frases.forEach(function (fr) { fr.lang = lang(fr.s) || doc.lang.f; }); });

    /* frases para completar: la palabra principal de una tarjeta (o una de sus formas) dentro de una frase */
    var ART = /^(der|die|das|den|dem|des|ein|eine|el|la|los|las|un|una|the|a|an|le|les|il|lo|o|os|as)\s+/i;
    function formas(c) {
      var f = c.f.split(',')[0].replace(/\((?:etwas|jemanden|jemandem|algo|alguien)\)/gi, '').replace(/\b(etwas|jemandem|jemanden|sich|mit|algo|a alguien)\b/gi, ' ');
      f = norm(f).replace(ART, '');
      if (!f || words(f) > 2 || /[?!.]$/.test(c.f)) return [];
      var out = [f.split(' ').pop()];
      (c.x || '').split(/[,·]/).forEach(function (q) { q = norm(q).split(' ').pop(); if (q && q.length >= 4 && !/:/.test(q)) out.push(q); });
      return out.filter(function (w) { return w.length >= 4; });
    }
    var todas = [].concat.apply([], doc.temas.map(function (x) { return x.cards; }));
    var FM = todas.map(function (c) { return { c: c, fs: formas(c) }; }).filter(function (o) { return o.fs.length; });
    doc.temas.forEach(function (tm) {
      tm.huecos = [];
      tm.frases.forEach(function (fr) {
        if (fr.lang && doc.lang && fr.lang !== doc.lang.f) return;
        for (var k = 0; k < FM.length; k++) {
          for (var m = 0; m < FM[k].fs.length; m++) {
            var re = new RegExp('(^|[^\\wäöüßáéíóúñ])(' + FM[k].fs[m].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?=$|[^\\wäöüßáéíóúñ])', 'i');
            var mm = fr.s.match(re);
            if (mm) { tm.huecos.push({ s: fr.s.replace(re, '$1____'), a: mm[2], card: FM[k].c.f }); return; }
          }
        }
      });
    });

    /* g109: definiciones de 3 palabras o más empiezan con mayúscula (no toca traducciones cortas como «mozo») */
    doc.temas.forEach(function (tm) { tm.cards.forEach(function (c) { if (c.b && words(c.b) >= 3 && /^[a-záéíóúñ]/.test(c.b)) c.b = c.b.charAt(0).toUpperCase() + c.b.slice(1); }); });
    /* lo que hay que mirar: tarjetas sin significado o muy largas */
    doc.temas.forEach(function (tm) { tm.cards.forEach(function (c) { if (!c.b || c.b.length > 160) c.revisar = 1; }); });
    doc.stats = doc.temas.reduce(function (s, tm) {
      s.temas++; s.tarjetas += tm.cards.length; s.frases += tm.frases.length; s.pasos += tm.pasos.length; s.grupos += tm.grupos.length; s.preguntas += tm.preguntas.length; s.huecos += tm.huecos.length; return s;
    }, { temas: 0, tarjetas: 0, frases: 0, pasos: 0, grupos: 0, preguntas: 0, huecos: 0 });
    return doc;
  }

  /* Texto pegado o dictado -> páginas */
  function desdeTexto(txt) { return [String(txt || '').split(/\r?\n/).map(function (t) { return { t: t }; })]; }
  /* Dos columnas copiadas de una planilla (tab) -> páginas con "a – b" */
  function desdePlanilla(txt) { return [String(txt || '').split(/\r?\n/).filter(Boolean).map(function (r) { var c = r.split('\t'); return { t: c.length > 1 ? norm(c[0]) + ' – ' + norm(c.slice(1).join(' ')) : r }; })]; }

  var API = { leer: leer, desdeTexto: desdeTexto, desdePlanilla: desdePlanilla, lang: lang, partir: partir, v: 1 };
  if (typeof module === 'object' && module.exports) module.exports = API; else root.NW_LECTOR = API;
})(typeof window !== 'undefined' ? window : this);
