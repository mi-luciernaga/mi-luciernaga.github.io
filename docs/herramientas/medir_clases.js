/* Equilibrio por clase. Uso: node medir_clases.js NUCLEO PELEAS [ajustar] · cada clase pelea lo mismo contra las otras cinco, con fichas al azar del mismo nivel */
global.window=global;global.SIN_AE=true;global.SIN_ARMAS=true;
const N=require(process.argv[2]),n=+process.argv[3]||600,C=Object.keys(N.TALC.D),LV=[2,5,10,15,20,27,35,50];
let ULT;function corre(){const R={};ULT=R;let ev=0,k=0;for(const lv of LV){const W={},P={};let E=0,c=0;for(const x of C){W[x]=P[x]=0}
 for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)for(let q=0;q<n;q++){const sd=lv*1e6+i*1e5+j*1e4+q,a=N.armar(sd*7+1,lv),b=N.armar(sd*13+5,lv),A={f:{...(a.f||a),ty:C[i],lv},hs:a.h||a.hs||[],b:[],ln:'a'},B={f:{...(b.f||b),ty:C[j],lv},hs:b.h||b.hs||[],b:[],ln:'b'},g=q%2?N.simular(A,B,sd):N.simular(B,A,sd),w=g.gana==='E'?-1:(g.gana==='A')===(q%2===1)?i:j;
  P[C[i]]++;P[C[j]]++;c++;ev+=g.ev.length;k++;if(w<0){E++;W[C[i]]+=.5;W[C[j]]+=.5}else W[C[w]]++}
 R[lv]=C.map(x=>W[x]/P[x]*100);console.log('nv',String(lv).padStart(2),C.map((x,i)=>x.slice(0,6)+' '+R[lv][i].toFixed(0)).join('  '),' empates',(E/c*100).toFixed(0)+'%')}
 const M=C.map((x,i)=>LV.reduce((s,l)=>s+R[l][i],0)/LV.length);console.log('media ',C.map((x,i)=>x.slice(0,6)+' '+M[i].toFixed(1)).join('  '),'eventos',(ev/k).toFixed(0));return M}
let M=corre();
/* ajuste: [nivel 1, nivel 30+] por clase, recta por mínimos cuadrados de lo que falta para 50 */
if(process.argv[4])for(let v=0;v<+process.argv[4];v++){const X=LV.map(l=>Math.min(1,(l-1)/29)),mx=X.reduce((a,b)=>a+b)/X.length;C.forEach((c,i)=>{const Y=LV.map(l=>50-ULT[l][i]),my=Y.reduce((a,b)=>a+b)/Y.length,m=X.reduce((a,x,k)=>a+(x-mx)*(Y[k]-my),0)/X.reduce((a,x)=>a+(x-mx)**2,0),b=my-m*mx,A=N.TALC.AJ[c];A[0]*=1+b*.0055;A[1]*=1+(b+m)*.0055});
 console.log('AJ',JSON.stringify(Object.fromEntries(C.map(x=>[x,N.TALC.AJ[x].map(y=>+y.toFixed(3))]))));M=corre()}
