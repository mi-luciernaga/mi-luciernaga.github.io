/* Mi Luciérnaga · g109 · IA para armar el estudio con Gemini (Firebase AI Logic, API para desarrolladores de Gemini, nivel gratis).
   NW_IA.disponible()                  -> true si hay internet, clave de App Check y cuota del día
   NW_IA.armar(texto, {nombre, reglas}) -> Promise<{titulo, lang, temas:[...]}> con el mismo formato que NW_LECTOR.leer
   NW_IA.armarPdf(archivo, {nombre})    -> igual, pero Gemini lee el PDF entero (sirve para escaneos y fotos)
   NW_IA.estado()                       -> { on, motivo, modelo, hoy }
   Si algo falla (sin internet, cuota agotada, App Check, modelo), la promesa se rechaza y la app usa las reglas de NW_LECTOR.
   El SDK de Firebase 13.5.1 está copiado en js/vendor/firebase-13.5.1 (no toca el Firebase 10.14.1 de la cuenta: es otra instancia, «nw-ia»).
   Privacidad: lo que se manda es el texto de los apuntes, nada de la cuenta. En el nivel gratis Google puede usarlo para mejorar sus productos. */
(function () {
  'use strict';
  var CFG = { apiKey: 'AIzaSyBDxpJSSFDxNYdRmW-Kgxxu9mO8BYA1y2k', authDomain: 'mi-luciernaga-nw-a1.firebaseapp.com', projectId: 'mi-luciernaga-nw-a1',
    storageBucket: 'mi-luciernaga-nw-a1.firebasestorage.app', messagingSenderId: '609526548698', appId: '1:609526548698:web:4e104dea08d75090d17de3' };
  /* App Check · Fraud Defense (reCAPTCHA Enterprise). Es la clave PÚBLICA del sitio (la secreta nunca va acá). */
  var SITEKEY = '6Lc43kEuAAAAAOnz3vSbifmzPyokg0b77WJk6KMA';
  /* se prueba en este orden; el primero que responde queda guardado */
  var MODELOS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
  var TOPE_DIA = 60;            /* pedidos por persona y por día: la cuota gratis es de todo el proyecto */
  var TROZO = 14000;            /* caracteres de apuntes por pedido */
  var MAX_TROZOS = 8;           /* por archivo (60 páginas caben de sobra) */
  var MAX_PDF_MB = 18;          /* lo que acepta un pedido con el PDF adentro */
  var L = window.localStorage, K = 'nwia:', ST = { motivo: '', modelo: '' };
  function rd(k, d) { try { var v = L.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function wr(k, v) { try { L.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function usados() { var u = rd('dia', null); return u && u.d === hoy() ? u.n : 0; }
  function sumar() { wr('dia', { d: hoy(), n: usados() + 1 }); }
  function base() { var s = document.getElementById('nw-ia'); return s && s.src ? s.src.replace(/ia\.js.*$/, '') : 'js/'; }

  function disponible() {
    if (/[?&]ia=0\b/.test(location.search) || rd('off', 0)) { ST.motivo = 'apagada'; return false; }
    if (!/^https?:/.test(location.protocol)) { ST.motivo = 'archivo'; return false; }
    if (!SITEKEY) { ST.motivo = 'sin clave'; return false; }
    if (navigator.onLine === false) { ST.motivo = 'sin internet'; return false; }
    if (rd('pausa', 0) > Date.now()) { ST.motivo = 'cuota'; return false; }
    if (usados() >= TOPE_DIA) { ST.motivo = 'tope del día'; return false; }
    ST.motivo = ''; return true;
  }

  /* ---------- SDK (se baja recién cuando hace falta) ---------- */
  var sdk = null;
  function cargar() {
    if (sdk) return sdk;
    var b = base() + 'vendor/firebase-13.5.1/';
    sdk = Promise.all([import(b + 'firebase-app.js'), import(b + 'firebase-app-check.js'), import(b + 'firebase-ai.js')]).then(function (m) {
      var A = m[0], C = m[1], I = m[2], app;
      try { app = A.getApp('nw-ia'); } catch (e) { app = A.initializeApp(CFG, 'nw-ia'); }
      if (window.NW_IA_DEBUG) self.FIREBASE_APPCHECK_DEBUG_TOKEN = window.NW_IA_DEBUG; /* solo para probar en localhost */
      try { C.initializeAppCheck(app, { provider: new C.ReCaptchaEnterpriseProvider(SITEKEY), isTokenAutoRefreshEnabled: true }); } catch (e) {}
      var ai = I.getAI(app, { backend: new I.GoogleAIBackend() });
      return { I: I, ai: ai };
    }).catch(function (e) { sdk = null; throw e; });
    return sdk;
  }

  /* ---------- Lo que tiene que devolver Gemini ---------- */
  function esquema(S) {
    var str = function (d) { return S.string(d ? { description: d } : undefined); };
    var tarjeta = S.object({ properties: {
      f: str('Frente: el término, la palabra, el nombre de la fórmula o la pregunta corta. Máximo 8 palabras.'),
      b: str('Dorso: definición, traducción o fórmula. Preciso y completo, máximo 30 palabras.'),
      tipo: S.enumString({ enum: ['concepto', 'vocabulario', 'formula', 'lista', 'fecha', 'persona'] }),
      x: str('Ejemplo, regla mnemotécnica o dato extra que ayude a recordar. Puede ir vacío.'),
      g: str('Grupo o clasificación a la que pertenece (ej.: «Tipos de huesos»). Puede ir vacío.')
    }, optionalProperties: ['x', 'g'] });
    var pregunta = S.object({ properties: {
      q: str('Pregunta clara que obliga a pensar: comprensión, relación, causa y efecto, aplicación o un problema con números.'),
      a: str('Respuesta correcta, corta (máximo 15 palabras).'),
      mal: S.array({ items: S.string(), description: 'Exactamente 3 respuestas incorrectas creíbles, del mismo tipo y largo que la correcta.' }),
      por: str('Por qué es la correcta, en una oración que enseñe.')
    } });
    var vf = S.object({ properties: { s: str('Afirmación sobre el tema.'), v: S.boolean(), por: str('Corrección o explicación en una oración.') } });
    var paso = S.object({ properties: { n: str('Nombre del proceso o secuencia.'), items: S.array({ items: S.string(), description: 'Pasos en el orden correcto, de 3 a 8.' }) } });
    var hueco = S.object({ properties: { s: str('Oración importante del texto con UNA palabra clave reemplazada por ____'), a: str('La palabra que falta.') } });
    var tema = S.object({ properties: {
      n: str('Nombre corto del tema (máximo 6 palabras).'),
      resumen: str('Lo esencial del tema en 1 o 2 oraciones.'),
      tarjetas: S.array({ items: tarjeta }), preguntas: S.array({ items: pregunta }), vf: S.array({ items: vf }),
      pasos: S.array({ items: paso }), huecos: S.array({ items: hueco })
    }, optionalProperties: ['resumen', 'pasos', 'huecos', 'vf'] });
    return S.object({ properties: {
      materia: str('Nombre corto de la materia (ej.: «Anatomía», «Inglés», «Funciones»).'),
      tipo: S.enumString({ enum: ['idioma', 'matematica', 'ciencias', 'sociales', 'otro'] }),
      idioma_frente: str('Código ISO del idioma del frente de las tarjetas (es, en, de, pt, fr, it…).'),
      idioma_dorso: str('Código ISO del idioma del dorso de las tarjetas.'),
      temas: S.array({ items: tema })
    } });
  }
  var INSTR = [
    'Eres un profesor excelente que prepara material de estudio a partir de los apuntes de un alumno.',
    'Reglas:',
    '- Usa SOLO lo que dicen los apuntes. No inventes datos. Si algo está incompleto, déjalo fuera.',
    '- Respeta el idioma de los apuntes. Si los apuntes son para aprender un idioma, el frente va en el idioma que se aprende (con artículo si corresponde) y el dorso en el idioma del alumno.',
    '- Divide en temas siguiendo los títulos y secciones de los apuntes, en el mismo orden.',
    '- Tarjetas: todos los conceptos, términos, palabras, fórmulas, fechas y personas importantes. El frente nunca es una frase genérica como «Ejemplo» o «Nota».',
    '- Fórmulas de matemática, física o química: tarjeta tipo «formula» con el nombre en el frente y la fórmula completa en el dorso (usa ², ³, ·, √, π). Nunca cortes una fórmula en el signo =.',
    '- Clasificaciones y listas («Tipos de…», «Funciones de…»): una tarjeta por elemento con el grupo en «g», o una tarjeta tipo «lista» con los elementos separados por comas.',
    '- Preguntas: variadas y que hagan pensar, no solo «¿qué es X?». Mezcla comprensión, comparación, causa y efecto y aplicación. En matemática incluye problemas con números distintos a los del texto, con la cuenta bien hecha. En idiomas, preguntas de uso real (qué dirías en tal situación, cómo se completa una frase).',
    '- Las 3 respuestas incorrectas tienen que ser creíbles: del mismo tema, del mismo tipo y de largo parecido a la correcta. Nunca «todas las anteriores».',
    '- Verdadero o falso: mitad verdaderas y mitad falsas; las falsas cambian un dato clave.',
    '- Pasos: todo proceso, ciclo, recorrido o procedimiento numerado o en orden.',
    '- Por tema: entre 4 y 16 tarjetas, entre 3 y 8 preguntas, entre 2 y 6 de verdadero o falso.',
    '- Escribe en español neutro con «tú» todo lo que no sea contenido de otro idioma.'
  ].join('\n');

  /* ---------- Pedido con reintentos y cambio de modelo ---------- */
  function pedir(partes, op) {
    op = op || {};
    return cargar().then(function (x) {
      var I = x.I, lista = (rd('modelo', '') ? [rd('modelo', '')] : []).concat(MODELOS).filter(function (m, i, a) { return a.indexOf(m) === i; });
      var i = 0;
      function probar() {
        var m = lista[i];
        var mod = I.getGenerativeModel(x.ai, { model: m, systemInstruction: op.instr || INSTR,
          generationConfig: { responseMimeType: 'application/json', responseSchema: (op.esquema || esquema)(I.Schema), temperature: op.temp == null ? 0.4 : op.temp, maxOutputTokens: op.max || 16384 } });
        sumar();
        return mod.generateContent(partes).then(function (r) {
          var t = r.response.text(); if (rd('modelo', '') !== m) wr('modelo', m); ST.modelo = m;
          return JSON.parse(t);
        }, function (e) {
          var msg = String(e && (e.message || e.code) || e);
          if (/429|quota|exhausted|rate/i.test(msg)) { wr('pausa', Date.now() + 10 * 60000); ST.motivo = 'cuota'; throw e; }
          if (/app.?check|attestation|recaptcha|401|403|permission/i.test(msg) && !/not found|404|model/i.test(msg)) { ST.motivo = 'App Check'; throw e; }
          if (++i < lista.length && /404|not.?found|model|unsupported|invalid.?argument|400/i.test(msg)) return probar();
          throw e;
        });
      }
      return probar();
    });
  }

  /* ---------- De la respuesta de Gemini al formato de la app ---------- */
  function txt(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function convertir(o, nombre) {
    var temas = [];
    (o && o.temas || []).forEach(function (t) {
      var cards = (t.tarjetas || []).map(function (k) {
        var c = { f: txt(k.f), b: txt(k.b), x: txt(k.x) };
        if (k.tipo === 'formula') c.tp = 'formula'; else if (k.tipo === 'lista') c.tp = 'lista';
        if (txt(k.g)) c.g = txt(k.g);
        return c;
      }).filter(function (c) { return c.f && c.b; });
      var preguntas = (t.preguntas || []).map(function (p) {
        var a = txt(p.a), mal = (p.mal || []).map(txt).filter(function (m) { return m && m.toLowerCase() !== a.toLowerCase(); }).slice(0, 4);
        return { q: txt(p.q), a: a, mal: mal, por: txt(p.por) };
      }).filter(function (p) { return p.q && p.a; });
      var vf = (t.vf || []).map(function (v) { return { s: txt(v.s), v: !!v.v, por: txt(v.por) }; }).filter(function (v) { return v.s; });
      var pasos = (t.pasos || []).map(function (p) { return { n: txt(p.n), items: (p.items || []).map(txt).filter(Boolean) }; }).filter(function (p) { return p.items.length >= 2; });
      var huecos = (t.huecos || []).map(function (h) { return { s: txt(h.s), a: txt(h.a) }; }).filter(function (h) { return h.a && /_{3,}/.test(h.s); });
      var frases = vf.filter(function (v) { return v.v; }).map(function (v) { return { s: v.s, quien: '' }; });
      if (!cards.length && !preguntas.length) return;
      temas.push({ n: txt(t.n) || nombre || 'Mis apuntes', cards: cards, frases: frases, pasos: pasos, grupos: [], preguntas: preguntas, huecos: huecos, vf: vf, resumen: txt(t.resumen), texto: [], ia: 1 });
    });
    var lf = txt(o && o.idioma_frente).slice(0, 2).toLowerCase() || 'es', lb = txt(o && o.idioma_dorso).slice(0, 2).toLowerCase() || 'es';
    return { titulo: txt(o && o.materia) || nombre || '', tipo: o && o.tipo || 'otro', lang: { f: lf, b: lb }, temas: temas, ia: 1 };
  }
  /* temas con el mismo nombre (de dos trozos seguidos) se unen */
  function unir(res) {
    var out = { titulo: '', lang: null, temas: [], ia: 1 };
    res.forEach(function (r) {
      if (!r) return; if (!out.titulo) out.titulo = r.titulo; if (!out.lang) out.lang = r.lang; out.tipo = out.tipo || r.tipo;
      r.temas.forEach(function (t) {
        var prev = out.temas[out.temas.length - 1];
        if (prev && prev.n.toLowerCase() === t.n.toLowerCase()) ['cards', 'frases', 'pasos', 'preguntas', 'huecos', 'vf'].forEach(function (k) { prev[k] = prev[k].concat(t[k]); });
        else out.temas.push(t);
      });
    });
    return out;
  }
  /* corta el texto en trozos por títulos o párrafos, sin pasarse de TROZO */
  function trozos(t) {
    t = String(t || '').trim(); if (t.length <= TROZO) return [t];
    var out = [], cur = '';
    t.split(/\n(?=\S)/).forEach(function (p) {
      if (cur.length + p.length > TROZO && cur) { out.push(cur); cur = ''; }
      while (p.length > TROZO) { out.push(p.slice(0, TROZO)); p = p.slice(TROZO); }
      cur += (cur ? '\n' : '') + p;
    });
    if (cur) out.push(cur);
    return out.slice(0, MAX_TROZOS);
  }

  function armar(texto, o) {
    o = o || {};
    if (!disponible()) return Promise.reject(new Error(ST.motivo || 'no disponible'));
    var T = trozos(texto), res = [], p = Promise.resolve();
    if (!T[0] || T[0].length < 40) return Promise.reject(new Error('poco texto'));
    T.forEach(function (tz, i) {
      p = p.then(function () {
        var pre = (o.nombre ? 'Materia o archivo: ' + o.nombre + '\n' : '') + (T.length > 1 ? 'Parte ' + (i + 1) + ' de ' + T.length + ' de los mismos apuntes.\n' : '') + 'Apuntes:\n"""\n' + tz + '\n"""';
        return pedir([{ text: pre }]).then(function (j) { res.push(convertir(j, o.nombre)); }, function (e) { if (!res.length || ST.motivo === 'cuota') throw e; });
      });
    });
    return p.then(function () {
      var u = unir(res);
      /* si la IA encontró mucho menos que las reglas, mejor quedarse con las reglas */
      var nIA = u.temas.reduce(function (s, t) { return s + t.cards.length + t.preguntas.length; }, 0);
      var nR = o.reglas ? o.reglas.temas.reduce(function (s, t) { return s + t.cards.length; }, 0) : 0;
      if (!u.temas.length || nIA < Math.max(3, nR * 0.4)) throw new Error('poco resultado');
      return u;
    });
  }
  function base64(file) {
    return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = no; r.readAsDataURL(file); });
  }
  function armarPdf(file, o) {
    o = o || {};
    if (!disponible()) return Promise.reject(new Error(ST.motivo || 'no disponible'));
    if (file.size > MAX_PDF_MB * 1048576) return Promise.reject(new Error('grande'));
    return base64(file).then(function (b) {
      return pedir([{ inlineData: { mimeType: 'application/pdf', data: b } }, { text: (o.nombre ? 'Materia o archivo: ' + o.nombre + '\n' : '') + 'Los apuntes están en el PDF adjunto (pueden ser fotos o escaneos: lee el texto de las imágenes).' }]);
    }).then(function (j) { var u = convertir(j, o.nombre); if (!u.temas.length) throw new Error('poco resultado'); return u; });
  }
  /* ---------- Corregir una explicación dicha o escrita («Dilo en voz alta») ---------- */
  function esqEval(S) {
    return S.object({ properties: {
      ok: S.boolean({ description: 'true si la explicación es correcta en lo esencial (puede ser incompleta o con otras palabras).' }),
      nota: S.integer({ description: 'De 0 a 100: qué tan completa y correcta es.' }),
      bien: S.string({ description: 'Lo que dijo bien, en una oración corta, hablándole de tú. Vacío si no dijo nada correcto.' }),
      falta: S.string({ description: 'Lo que faltó o estuvo mal, en una oración corta y amable. Vacío si está completa.' }),
      modelo: S.string({ description: 'Una forma clara de explicarlo en 1 o 2 oraciones, para que aprenda.' })
    } });
  }
  var INSTR_EVAL = 'Eres un profesor amable que corrige un examen oral. El alumno explicó un concepto con sus palabras (puede venir de un dictado por voz, con errores de transcripción: no los cuentes como errores). Compara con la respuesta de referencia. Acepta sinónimos y otras formas de decirlo. Sé justo: correcto si lo esencial está bien. Responde en español neutro con «tú».';
  function evaluar(o) {
    if (!disponible()) return Promise.reject(new Error(ST.motivo || 'no disponible'));
    var t = 'Concepto: ' + o.concepto + '\nRespuesta de referencia: ' + o.correcta + (o.extra ? '\nDato extra: ' + o.extra : '') + (o.materia ? '\nMateria: ' + o.materia : '') + '\nLo que dijo el alumno: «' + String(o.dicho || '').slice(0, 1500) + '»';
    return pedir([{ text: t }], { esquema: esqEval, instr: INSTR_EVAL, temp: 0.2, max: 600 }).then(function (j) {
      return { ok: !!j.ok, nota: Math.max(0, Math.min(100, +j.nota || 0)), bien: txt(j.bien), falta: txt(j.falta), modelo: txt(j.modelo) };
    });
  }
  function apagar(on) { wr('off', on ? 0 : 1); }
  window.NW_IA = { disponible: disponible, armar: armar, armarPdf: armarPdf, evaluar: evaluar, apagar: apagar, cargar: cargar,
    estado: function () { var on = disponible(); return { on: on, motivo: ST.motivo, modelo: ST.modelo || rd('modelo', ''), hoy: usados(), tope: TOPE_DIA }; },
    _convertir: convertir, _trozos: trozos };
})();
