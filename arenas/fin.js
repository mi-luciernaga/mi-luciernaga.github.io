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
@media(prefers-reduced-motion:reduce){.f2-ray,.f2-lu.gana .cor{animation:none}}
/* ===== g116 · FINAL PREMIUM (pedido de Pablo: «se siente pobre y desprolijo»). Todo en tarjetas del mismo ancho, escenario de la pelea de fondo, corona de verdad, historial como marcador ===== */
#tzFin.f2{gap:10px;padding:16px 14px 20px;background:radial-gradient(90% 60% at 50% 0%,rgba(var(--fc),.22),transparent 65%),linear-gradient(180deg,rgba(6,10,16,.94),rgba(4,8,12,.97))!important}
#tzFin.f2>*{width:100%;max-width:560px}
.f3{display:flex;flex-direction:column;gap:0;flex-shrink:0}
.f3-cin{position:relative;align-self:center;z-index:4;margin-bottom:-16px;padding:8px 40px 10px;border-radius:14px;text-align:center;font:900 32px/1 'Bricolage Grotesque';letter-spacing:.05em;color:#2E1B05;
  background:linear-gradient(180deg,var(--c1),var(--c2));border:2px solid rgba(255,255,255,.6);box-shadow:0 4px 0 var(--c3),0 12px 28px rgba(0,0,0,.5),0 0 30px rgba(var(--fc),.35);text-shadow:0 1px 0 rgba(255,255,255,.6);
  transform:scale(.5);opacity:0;transition:transform .5s cubic-bezier(.2,1.6,.4,1) .2s,opacity .3s .2s}
.f3.ok .f3-cin{transform:none;opacity:1}
.f3-cin small{display:block;margin-top:4px;font:800 11px 'Bricolage Grotesque';letter-spacing:.16em;opacity:.7;text-transform:uppercase}
.f3-cin i.sh{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}.f3-cin i.sh::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.8),transparent);animation:f2sh 3s ease-in-out 1s infinite}
.f3-cin::before,.f3-cin::after{content:'';position:absolute;top:10px;bottom:-8px;width:22px;background:var(--c3);z-index:-1;border-radius:4px}
.f3-cin::before{left:-14px;transform:skewY(16deg)}.f3-cin::after{right:-14px;transform:skewY(-16deg)}
.f3-st{position:relative;height:290px;border-radius:22px;overflow:hidden;display:grid;grid-template-columns:1fr 56px 1fr;align-items:end;padding:0 12px 12px;isolation:isolate;
  background:linear-gradient(180deg,rgba(6,10,18,.35),rgba(6,10,18,.05) 40%,rgba(6,10,18,.82) 100%),var(--bg,none) center 70%/cover,#122029;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 16px 34px rgba(0,0,0,.45)}
.f3-st::before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(50% 70% at var(--wx,50%) 100%,rgba(var(--fc),.35),transparent 70%);pointer-events:none}
.f3-lu{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;opacity:0;transform:translateY(22px);transition:opacity .45s,transform .55s cubic-bezier(.2,1.3,.4,1)}
.f3.ok .f3-lu{opacity:1;transform:none}.f3.ok .f3-lu.b{transition-delay:.12s}
.f3-lu .fp{position:relative;display:grid;place-items:end center}.f3-lu .fp canvas,.f3-lu .fp img{position:relative!important;z-index:1;display:block;filter:drop-shadow(0 8px 10px rgba(0,0,0,.6))}
.f3-lu .fp::after{content:'';position:absolute;left:12%;right:12%;bottom:-2px;height:14px;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.6),transparent 70%);z-index:0}
.f3-lu.gana .fp::before{content:'';position:absolute;inset:-6% -14% 6%;z-index:0;border-radius:50%;background:radial-gradient(circle at 50% 60%,rgba(var(--fc),.55),transparent 66%);animation:f2au 2.4s ease-in-out infinite}
.f3-lu.au .fp::before{background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--au) 70%,#fff) 0 8%,var(--au) 30%,transparent 66%)}
.f3-lu.pierde .fp{filter:brightness(.55) saturate(.6)}.f3-lu.pierde{transform-origin:50% 100%}
.f3-cr{position:absolute;z-index:3;left:50%;top:-6px;width:64px;height:54px;margin-left:-32px;animation:crFl 2.6s ease-in-out infinite}
.f3-cr svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 10px rgba(255,200,60,.8)) drop-shadow(0 3px 4px rgba(0,0,0,.5))}
@keyframes crFl{50%{translate:0 -4px}}
.f3-pl{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;margin-top:-6px;padding:5px 12px 6px;border-radius:12px;background:rgba(8,12,20,.78);border:1px solid rgba(255,255,255,.14);max-width:100%;backdrop-filter:none}
.f3-pl b{font:900 15px/1.1 'Bricolage Grotesque';color:#FFF6E2;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.f3-lu.gana .f3-pl{border-color:rgba(255,213,74,.6);box-shadow:0 0 16px rgba(255,190,60,.25)}.f3-lu.gana .f3-pl b{color:#FFE27A}
.f3-pl small{font:700 11px 'Nunito',system-ui;color:#B8C6D2;white-space:nowrap}
.f3-vs{align-self:center;justify-self:center;margin-bottom:40px;font:900 italic 24px 'Bricolage Grotesque';color:#FFD84D;-webkit-text-stroke:1px #6E3F04;text-shadow:0 0 14px rgba(255,203,61,.6),2px 2px 0 rgba(0,0,0,.4)}
.f3-ri{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:10px}
.f3-sc{display:inline-flex;align-items:center;gap:10px;padding:6px 14px;border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14)}
.f3-sc .tl{font:800 10px 'Bricolage Grotesque';letter-spacing:.12em;text-transform:uppercase;color:#9FB3A9}
.f3-sc .mk{display:inline-flex;align-items:center;gap:6px;font:900 20px/1 'Bricolage Grotesque';color:#fff;font-variant-numeric:tabular-nums}
.f3-sc .mk .y{color:#FFD54A}.f3-sc .mk .r{color:#FF8FB8}.f3-sc .mk i{font-style:normal;color:#6E8590;font-size:16px}.f3-sc .mk em{font:700 11px 'Nunito',system-ui;font-style:normal;color:#9FB3A9}
.f3-vr{min-height:38px;padding:0 16px;border-radius:12px;border:1.5px solid rgba(255,255,255,.3);background:rgba(255,255,255,.06);color:#FFF3DC;font:800 13.5px 'Bricolage Grotesque';cursor:pointer}
.f3-vr:hover{background:rgba(255,255,255,.12)}
.f3-card{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:18px;background:linear-gradient(180deg,rgba(22,34,44,.92),rgba(14,22,30,.94));border:1px solid rgba(255,255,255,.1);box-shadow:0 10px 24px rgba(0,0,0,.3)}
.f3-card>h3{margin:0;display:flex;align-items:center;justify-content:space-between;font:800 12px 'Bricolage Grotesque';letter-spacing:.14em;text-transform:uppercase;color:#9FB3A9}
.f3-card>h3 small{font:700 11.5px 'Nunito',system-ui;letter-spacing:0;text-transform:none;color:#8FA39A}
#tzFin.f2 .f2-pr{max-width:none;gap:10px}
#tzFin.f2 .f2-pr .pz{flex:1 1 0;min-width:84px;max-width:132px;padding:12px 6px 10px;border-radius:16px;background:radial-gradient(circle at 50% 25%,rgba(var(--pc),.22),rgba(255,255,255,.03) 70%);border:1.5px solid rgba(var(--pc),.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
#tzFin.f2 .f2-pr .pz img,#tzFin.f2 .f2-pbi{width:46px;height:46px}
#tzFin.f2 .f2-pr .pz b{font-size:22px}
#tzFin.f2 .f2-lg{max-width:none;background:none;border:0;padding:0}
#tzFin.f2 .f2-msg{max-width:none;margin:0;text-align:center;font-size:12.5px!important;color:#9FB3A9!important}
#tzFin.f2 .tzres.f2r{max-width:560px;margin:0}
#tzFin.f2>div:has(>.tzxp){max-width:560px!important;padding:12px 14px;border-radius:18px;background:linear-gradient(180deg,rgba(22,34,44,.92),rgba(14,22,30,.94));border:1px solid rgba(255,255,255,.1)}
#tzFin.f2 .tzxp{height:12px;border-radius:7px;background:rgba(0,0,0,.45);border:0}#tzFin.f2 .tzxp i{background:linear-gradient(90deg,#F2B630,#FFE27A);box-shadow:0 0 10px rgba(255,203,61,.6)}#tzFin.f2 #tzFxs{text-align:center;font:800 12px 'Bricolage Grotesque';color:#C9D8D1!important}
#tzFin.f2 .f2-pq{margin:0}
#tzFin.f2 .tzhoj:empty{display:none}
#tzFin.f2 #tzFb{max-width:560px!important;flex-direction:row!important;flex-wrap:wrap}
#tzFin.f2 #tzFb .btn{flex:1 1 200px;min-height:52px;border-radius:16px;font:900 17px 'Bricolage Grotesque'}
#tzFin.f2 #tzFb .btn.alt{flex:0 1 160px}
.f3-gn{position:absolute;top:-10px;left:50%;transform:translateX(-50%);padding:2px 9px;border-radius:999px;background:linear-gradient(180deg,#FFE88A,#E7A91F);color:#3A2400;font:900 9.5px 'Bricolage Grotesque';letter-spacing:.14em;font-style:normal;box-shadow:0 2px 6px rgba(0,0,0,.4);white-space:nowrap}
.f3-pl{padding-top:9px}
.f3-sg{display:flex;flex-direction:column;gap:8px;padding-top:4px}.f3-sg p{margin:0;font:700 12.5px 'Nunito',system-ui;color:#9FB3A9;text-align:center}
.f3-sg div{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}
.f3-sg span{flex:1 1 0;min-width:78px;max-width:120px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 6px 8px;border-radius:14px;border:1.5px dashed rgba(255,255,255,.18);background:rgba(255,255,255,.03);opacity:.7}
.f3-sg img,.f3-sg .f2-pbi{width:36px;height:36px;object-fit:contain;filter:grayscale(.6)}.f3-sg b{font:900 17px 'Bricolage Grotesque';color:#DDE8E2}.f3-sg small{font:800 10px 'Bricolage Grotesque';color:#9FB3A9;text-transform:uppercase;letter-spacing:.05em;text-align:center}
@media(max-width:520px){#tzFin.f2 #tzFb .btn,#tzFin.f2 #tzFb .btn.alt{flex:1 1 100%}.f3-st{height:246px;grid-template-columns:1fr 38px 1fr;padding:0 6px 10px}.f3-vs{font-size:19px}.f3-cin{font-size:26px;padding:7px 28px 9px}.f3-pl b{font-size:13px;max-width:130px}.f3-cr{width:50px;height:42px;margin-left:-25px}#tzFin.f2 .f2-pr .pz{min-width:72px}}
@media(prefers-reduced-motion:reduce){.f3-cr,.f3-lu.gana .fp::before,.f3-cin i.sh::after{animation:none}}`;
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
      F.querySelectorAll('.f2-hero,.f2-pr,.f2-lg,.f2-pq,.f3,.f3-card:not(#tzRes)').forEach(x => x.remove());
      /* g116 · escenario: las dos luchadoras paradas en el lugar donde pelearon; la ganadora con corona y luz, la otra en sombra */
      const emp = o.tipo === 'empate', yoGana = o.tipo === 'gana', chico = innerWidth <= 520;
      const hero = document.createElement('div'); hero.className = 'f3';
      const lu = (x, lado, cl) => { const d = document.createElement('div'); d.className = 'f3-lu ' + lado + ' ' + cl; d.innerHTML = `<span class="fp"></span><span class="f3-pl">${cl === 'gana' ? '<em class="f3-gn">GANADOR</em>' : ''}<b>${esc(x.n)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</span>`;
        const z = cl === 'gana' ? (chico ? 150 : 180) : cl === 'emp' ? (chico ? 130 : 156) : (chico ? 118 : 140); if (x.por) d.querySelector('.fp').appendChild(x.por(z)); return d; };
      const A = lu(o.yo, 'a', emp ? 'emp' : yoGana ? 'gana' : 'pierde'), B = lu(o.riv, 'b', emp ? 'emp' : yoGana ? 'pierde' : 'gana');
      if (o.yo.au) { A.classList.add('au'); A.style.setProperty('--au', o.yo.au); }
      hero.innerHTML = `<div class="f3-cin k-${o.tipo || ''}" style="--c1:${T[1]};--c2:${T[2]};--c3:${T[3]}"><i class="sh"></i>${T[0]}<small>${esc(o.tag || '')}</small></div><div class="f3-st" style="${o.bg ? `--bg:url(${o.bg});` : ''}--wx:${emp ? 50 : yoGana ? 25 : 75}%"></div>`;
      const st = hero.querySelector('.f3-st'); st.appendChild(A); st.insertAdjacentHTML('beforeend', '<span class="f3-vs">VS</span>'); st.appendChild(B);
      if (o.h2h || o.verRiv) { const ri = document.createElement('div'); ri.className = 'f3-ri';
        if (o.h2h) { const h = o.h2h; ri.insertAdjacentHTML('beforeend', `<span class="f3-sc" title="Historial entre ustedes"><span class="tl">Historial</span><span class="mk"><span class="y">${h.g}</span><i>–</i><span class="r">${h.p}</span>${h.e ? `<em>· ${h.e} empate${h.e === 1 ? '' : 's'}</em>` : ''}</span></span>`); }   /* g114/g116 · como un marcador: tus victorias – las suyas */
        if (o.verRiv) { const v = document.createElement('button'); v.type = 'button'; v.className = 'f3-vr'; v.textContent = 'Ver el perfil de ' + o.riv.n; v.onclick = ev => { ev.stopPropagation(); o.verRiv(); }; ri.appendChild(v); }
        hero.appendChild(ri); }
      F.insertBefore(hero, F.firstChild);
      const p = $('tzFp'); if (p) { p.classList.add('f2-msg'); p.style.display = /^(\+\d+ de experiencia|\+1 victoria para subir de nivel)$/.test(p.textContent.trim()) && (o.premios || []).length ? 'none' : ''; }   /* lo mismo ya está en los premios */
      /* premios */
      const pr = document.createElement('div'); pr.className = 'f2-pr';
      (o.premios || []).forEach((x, i) => { const d = document.createElement('div'); d.className = 'pz' + (x.big ? ' big' : ''); d.style.setProperty('--pc', rgb(x.c || '#FFE38A')); d.innerHTML = `${x.img ? `<img src="${x.img}" alt="">` : x.html || ''}<b>${x.txt != null ? esc(x.txt) : ''}</b><small>${esc(x.t)}</small>`; pr.appendChild(d);
        setTimeout(() => { d.classList.add('v'); if (x.txt == null) cuenta(d.querySelector('b'), x.v | 0, x.pre, 700); }, 450 + i * 170); });
      const cp = document.createElement('div'); cp.className = 'f3-card f3-pr'; cp.innerHTML = `<h3>Recompensas${o.pbQ != null && o.tipo === 'gana' ? `<small>${o.pbQ > 0 ? 'Hoy te quedan ' + o.pbQ + ' victorias con puntos' : 'Puntos de victoria de hoy: completos'}</small>` : ''}</h3>`; cp.appendChild(pr);
      /* g117 · si no ganaste, se ve lo que daba la victoria (apagado), así siempre sabes qué te llevas */
      if (o.tipo !== 'gana' && o.siGana && o.siGana.length) { const sg = document.createElement('div'); sg.className = 'f3-sg'; sg.innerHTML = `<p>${pr.children.length ? 'Ganando también te llevabas' : 'Esta vez no hubo premio. Ganando te llevabas'}</p><div>${o.siGana.map(x => `<span>${x.img ? `<img src="${x.img}" alt="">` : x.html || ''}<b>${esc(x.txt)}</b><small>${esc(x.t)}</small></span>`).join('')}</div>`; cp.appendChild(sg); }
      if (pr.children.length || cp.querySelector('.f3-sg')) hero.after(cp);
      /* g116 · lo de los puntos de hoy va en el título de «Recompensas» */
      if (o.liga) { const L = o.liga, g = document.createElement('div'); g.className = 'f2-lg';
        g.innerHTML = `${L.img ? `<img src="${L.img}" alt="">` : '<span></span>'}<b>Liga ${esc(L.n)}<span class="${L.d < 0 ? 'n' : ''}">${L.d > 0 ? '+' + L.d : L.d < 0 ? '−' + Math.abs(L.d) : '±0'} hojas</span></b><span class="bar"><i class="la" style="width:${Math.min(L.a, L.b)}%"></i><i class="lb" style="width:${Math.min(L.a, L.b)}%"></i></span>
          <small>${L.sube ? '¡Subiste a ' + esc(L.n) + '!' : L.falta ? 'Te faltan ' + L.falta + ' hojas para ' + esc(L.sigN || 'subir') : 'Estás en la liga más alta'}${L.racha > 1 ? ' · racha de ' + L.racha + ' 🔥' : ''}</small>`;
        const cl = document.createElement('div'); cl.className = 'f3-card'; cl.innerHTML = '<h3>Liga</h3>'; cl.appendChild(g); (pr.children.length ? cp : hero).after(cl);
        setTimeout(() => { g.classList.add('v'); setTimeout(() => { g.querySelector('.lb').style.width = L.b + '%'; if (L.b < L.a) g.querySelector('.la').style.width = L.b + '%'; }, 250); }, 500 + (o.premios || []).length * 170); }
      /* resumen en barras enfrentadas */
      const R = $('tzRes');
      if (R && o.stats && o.stats.length) { R.classList.add('f2r', 'f3-card');
        R.innerHTML = `<div class="hd"><b style="color:#FFCB3D">${esc(o.yo.n)}</b><span>Resumen</span><b style="color:#FF85B4">${esc(o.riv.n)}</b></div>` + o.stats.map(([t, a, b]) => { const m = Math.max(1, a, b); return `<div class="ln${a > b ? ' gan' : ''}"><span class="v a">${a}</span><span class="br a"><i data-w="${a / m * 100}"></i></span><span class="t">${esc(t)}</span><span class="br b"><i data-w="${b / m * 100}"></i></span><span class="v b">${b}</span></div>`; }).join('')
          + (o.jug && o.jug.d ? `<div class="jg"><span class="ic">${o.jug.ic || `<img src="${UI('estrella')}" alt="">`}</span><span><small>Jugada de la pelea</small><b>${esc(o.jug.quien)} · ${esc(o.jug.n)}</b> · ${o.jug.d} de daño</span></div>` : '');
        setTimeout(() => R.querySelectorAll('.br i').forEach(i => { i.style.width = i.dataset.w + '%'; }), 500 + (o.premios || []).length * 170); }
      requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('ok')));
      F.scrollTop = 0;
      if (yoGana) confeti(F, ['#FFCB3D', '#FFE38A', '#FF85B4', '#7BE36A', '#8FD4FF', '#FFFFFF']);
    } catch (e) { try { console.warn('TZFIN', e); } catch (x) {} }
  }
  function limpiar() { const F = $('tzFin'); if (!F) return; F.classList.remove('f2'); F.querySelectorAll('.f2-hero,.f2-pr,.f2-cf,.f2-lg,.f2-pq,.f3,.f3-card:not(#tzRes)').forEach(x => x.remove()); const R = $('tzRes'); if (R) R.classList.remove('f2r', 'f3-card'); const p = $('tzFp'); if (p) p.style.display = ''; }
  return { pintar, limpiar };
})();
