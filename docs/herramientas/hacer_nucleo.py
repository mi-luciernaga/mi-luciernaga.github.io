import sys
ix=open(sys.argv[3]+'/arenas/index.html').read()
tj=open(sys.argv[1]).read()
td=open(sys.argv[3]+'/js/torneo-datos.js').read()
def bloque(s, start):
    i=s.index(start); j=s.index('{',i); d=0
    for k in range(j,len(s)):
        if s[k]=='{': d+=1
        elif s[k]=='}':
            d-=1
            if d==0: return s[i:k+1]
sp=bloque(ix,'const SP = {')+';\n'+bloque(ix,'const ULT = {')+';\n'+bloque(ix,'const NUEVOS = {')+";\nfor (const [k, v] of Object.entries(NUEVOS)) SP[k] = v;\n"+(bloque(ix,'const ESPECIALES = {')+";\nfor (const [k, v] of Object.entries(ESPECIALES)) SP[k] = v;\n" if 'const ESPECIALES' in ix else '')+(bloque(ix,'const PODERES46 = {')+";\nfor (const [k, v] of Object.entries(PODERES46)) SP[k] = v;\n" if 'const PODERES46' in ix else '')+(bloque(ix,'const PODERES51 = {')+";\nfor (const [k, v] of Object.entries(PODERES51)) SP[k] = v;\n" if 'const PODERES51' in ix else '')
a=tj.index('  const ARMAS = {'); b=tj.index('  function bicho(')
armar=bloque(td,'function armar(seed, lv)')
hb=td[td.index('var HB = ['):td.index('];',td.index('var HB = ['))+2]
extra="module.exports={TALC,simular,armar,HB,SP,ULT,efecto,azar"+(",BAL" if 'const BAL' in tj else "")+"};\n"
ae=bloque(tj,'const AE = {')+';\n'
open(sys.argv[2],'w').write(open(sys.argv[3]+'/arenas/talentos.js').read()+'\nglobal.window=global;function prueba64(h){return h;}\n'+ae+sp+"function elemDe(){return ['fuego','viento','rayo','hielo','nat'][Math.floor(Math.random()*5)];}\n"+tj[a:b]+"\n"+hb+"\nvar ENT_PASO=5,ENT_PRE=[{fu:15,ag:10,ra:15,vi:10},{fu:25,ag:0,ra:20,vi:5},{fu:5,ag:25,ra:20,vi:0},{fu:10,ag:15,ra:0,vi:25}];var STATS=['fu','ag','ra','vi'];var RARAS={avispon:1,mantis:1,dorado:1,aire:1,manada:1};var NO_COPA={cometa:1,luna:1,fenix:1,dragon:1,aurora:1,arbol:1};function hechCopa(){return HB.filter(function(k){return !NO_COPA[k];});}function petOk(k){return ['escarabajo','grillo','abeja','raton','arana','lagarto','escorpion','oruga','mariquita','hormigas','libelula'].indexOf(k)>=0;}\n"+armar+"\n"+extra)
