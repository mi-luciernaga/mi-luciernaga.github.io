exec(open('kit.py').read())
B={}
for line in open('bb.txt'):
    pass
def bb(s,i):
    return BBS[s][i]
import re
BBS={}
txt=open('bbs.txt').read().split('\n')
for l in txt:
    if not l.strip(): continue
    s,rest=l.split(' ',1); BBS[s]={int(m[0]):tuple(int(v) for v in m[1:]) for m in re.findall(r'(\d+):\((\d+), (\d+), (\d+), (\d+)\)',rest)}
def P(s,i,name,mode='matte',k=1.8,sc=1,p=3):
    x,y,w,h=BBS[s][i]; c=crop(s,x,y,w,h,p); a=matte(c,k) if mode=='matte' else lum(c,k); print(name,save(name,rgba(c,a),sc))
for i,n in [(5,'btn_verde'),(6,'btn_amarillo'),(7,'btn_madera'),(8,'btn_morado'),(9,'btn_verde_h'),(10,'btn_amarillo_h'),(11,'btn_madera_h'),(12,'btn_morado_h')]: P('s1',i,n,sc=.6)
for i,n in [(14,'r_plata'),(15,'r_verde'),(16,'r_azul'),(17,'r_morado'),(18,'r_naranja'),(19,'r_oro'),(20,'r_arcoiris')]: P('s1',i,n,'lum',2.2)
P('s1',13,'marco_cuadro','lum',2.2); P('s1',21,'marco_redondo','lum',2.2); P('s1',23,'pestanas'); P('s1',30,'divisor','lum',1.6); P('s1',3,'cinta_roja',sc=.7)
for i,n in [(14,'pill_noche'),(15,'pill_amarilla'),(16,'pill_verde'),(17,'pill_roja')]: P('s2',i,n,sc=.6)
P('s2',8,'btn_cerrar',sc=.5); P('s2',9,'btn_volver',sc=.5); P('s2',18,'tabla_titulo',sc=.7); P('s2',24,'buscador',sc=.7)
for i,n in [(25,'hex_verde'),(26,'hex_amarillo'),(27,'hex_azul'),(28,'hex_morado'),(29,'hex_rosa')]: P('s2',i,n,sc=.7)
for i,n in [(18,'corona_oro'),(19,'corona_plata'),(20,'corona_bronce')]: P('s3',i,n,'lum',1.6,sc=.8)
P('s3',2,'vs','lum',1.6,sc=.7); P('s3',11,'cinta_oro',sc=.7); P('s3',13,'cinta_carmesi',sc=.7); P('s3',23,'rayo_luz','lum',1.3,sc=.8); P('s3',17,'podio',sc=.8); P('s3',0,'barra_vida',sc=.7); P('s3',12,'panel_largo',sc=.7)
for i,n in [(35,'i_espadas'),(36,'i_trofeo'),(37,'i_calendario'),(38,'i_regalo'),(39,'i_llave'),(40,'i_rayo'),(41,'i_corazon'),(42,'i_escudo'),(43,'i_reloj'),(44,'gema_emblema'),(45,'laurel'),(51,'g_verde'),(52,'g_azul'),(53,'g_morada'),(54,'g_naranja'),(55,'g_rosa'),(18,'i_ajustes'),(19,'i_compartir'),(20,'i_info'),(21,'i_play'),(25,'i_izq'),(26,'i_der'),(30,'i_recargar'),(34,'i_pregunta')]: P('s5',i,n,'matte',1.8,sc=.7)
P('s4',5,'candado',sc=.6); P('s4',6,'check',sc=.6); P('s4',7,'cabecera',sc=.7); P('s4',12,'panel_progreso',sc=.7)
