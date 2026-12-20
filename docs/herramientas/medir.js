global.window=global; global.SIN_AE=true;
const N=require('./nucleo.js'); const n=+process.argv[2]||1500;
for(const lv of [4,10,18,25]){let g={},ev=0,err={},W={},P={},par=0;
 for(let i=1;i<=n;i++){try{const a=N.armar(i*7+1,lv),b=N.armar(i*13+5,lv);const A=a.f?a:{f:a,hs:a.hs||[]},B=b.f?b:{f:b,hs:b.hs||[]};A.ln='a';B.ln='b';A.b=B.b=[];
 const r=N.simular(A,B,i);g[r.gana]=(g[r.gana]||0)+1;ev+=r.ev.length;
 for(const [X,k] of [[A,'A'],[B,'B']]){const t=X.f.ty||X.ty||'?';P[t]=(P[t]||0)+1;if(r.gana===k)W[t]=(W[t]||0)+1}}catch(e){err[e.message]=(err[e.message]||0)+1}}
 console.log('nivel',lv,g,'eventos/pelea',(ev/n).toFixed(0),Object.keys(P).map(t=>t+' '+Math.round(100*(W[t]||0)/P[t])+'%').join(' · '),err)}
