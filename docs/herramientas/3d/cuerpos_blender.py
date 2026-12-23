import bpy, bmesh, math, random
from mathutils import Vector, Matrix
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(nombre, bm):
    me=bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=False
    return o
def mat(nombre, col):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*col,1); return m
# --- arco de corte v2: hoja curva con filo exterior afilado y lomo grueso, puntas en aguja (eje de avance = -Y) ---
bm=bmesh.new(); N=36; prof=[]
for i in range(N+1):
    u=i/N; a=math.radians(-85+170*u); taper=math.sin(math.pi*u)**.55; r=1.0
    c=Vector((math.sin(a)*r, -math.cos(a)*r, 0)); rad=Vector((math.sin(a), -math.cos(a), 0)); up=Vector((0,0,1))
    filo=.04+.30*taper; lomo=.01+.05*taper; alto=.012+.075*taper
    ring=[bm.verts.new(c+rad*filo*.55), bm.verts.new(c+up*alto-rad*filo*.15), bm.verts.new(c-rad*(filo*.45+lomo)), bm.verts.new(c-up*alto-rad*filo*.15)]; prof.append(ring)
for i in range(N):
    for k2 in range(4): bm.faces.new((prof[i][k2],prof[i][(k2+1)%4],prof[i+1][(k2+1)%4],prof[i+1][k2]))
bm.faces.new(prof[0][::-1]); bm.faces.new(prof[-1])
tajo=obj('tajo',bm)
# --- lanza de hielo: bipirámide hexagonal larga, irregular (punta hacia -Y) ---
def cristal(nombre, largo, radio, lados=6, punta=.35, cola=.15, jitter=.12):
    bm=bmesh.new(); top=bm.verts.new((0,-largo/2,0)); bot=bm.verts.new((0,largo/2,0)); r1=[];r2=[]
    for i in range(lados):
        a=2*math.pi*i/lados; j=1+random.uniform(-jitter,jitter)
        r1.append(bm.verts.new((math.cos(a)*radio*j, -largo/2+largo*punta, math.sin(a)*radio*j)))
        r2.append(bm.verts.new((math.cos(a)*radio*j*.9, largo/2-largo*cola, math.sin(a)*radio*j*.9)))
    for i in range(lados):
        n=(i+1)%lados; bm.faces.new((top,r1[n],r1[i])); bm.faces.new((r1[i],r1[n],r2[n],r2[i])); bm.faces.new((r2[i],r2[n],bot))
    return obj(nombre,bm)
hielo=cristal('hielo',1.0,.09,6,.42,.12,.15)
def lanza_v2():
    bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=6,radius1=.022,radius2=.022,depth=.95); bmesh.ops.rotate(bm,verts=bm.verts,cent=(0,0,0),matrix=Matrix.Rotation(math.radians(90),3,'X')); bmesh.ops.translate(bm,verts=bm.verts,vec=(0,.2,0))
    h=bmesh.new(); top=h.verts.new((0,-.68,0)); base=h.verts.new((0,-.26,0)); ring=[]
    for k3 in range(4):
        a=math.pi/2*k3; w=.12 if k3%2==0 else .035; ring.append(h.verts.new((math.cos(a)*w,-.4,math.sin(a)*w)))
    for k3 in range(4):
        n=(k3+1)%4; h.faces.new((top,ring[n],ring[k3])); h.faces.new((ring[k3],ring[n],base))
    me=bpy.data.meshes.new('t'); h.to_mesh(me); h.free(); bm.from_mesh(me)
    g=bmesh.new(); bmesh.ops.create_cube(g,size=1.0); bmesh.ops.scale(g,vec=(.2,.03,.04),verts=g.verts); bmesh.ops.translate(g,vec=(0,-.24,0),verts=g.verts)
    me=bpy.data.meshes.new('t'); g.to_mesh(me); g.free(); bm.from_mesh(me)
    return obj('lanza',bm)
lanza=lanza_v2()
# guarda de la lanza de luz

# cristal (fragmentos, prisión, pilares): punta hacia +Z (arriba)
cr=cristal('cristal',1.0,.16,6,.25,.08,.2); cr.rotation_euler=(math.radians(90),0,0)
# esquirla irregular
bm=bmesh.new(); pts=[bm.verts.new((random.uniform(-.5,.5)*s, random.uniform(-.5,.5)*s*1.8, random.uniform(-.5,.5)*s)) for s in [1,1,1,1,1,1,1]]
bmesh.ops.convex_hull(bm,input=bm.verts); esq=obj('esquirla',bm)
# orbe arcano facetado
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.5)
for v in bm.verts: v.co*= 1+random.uniform(-.09,.09)
orbe=obj('orbe',bm)
# semilla de luz v2: cuerpo redondo con hendidura y dos hojas curvas que brotan arriba
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.3)
for v in bm.verts:
    v.co.z*=1.12; v.co.x*= 1-.12*math.exp(-(v.co.y/.06)**2)
for lado in (1,-1):
    h=bmesh.new(); pts=[]
    for i2 in range(7):
        u=i2/6; w=.15*math.sin(math.pi*u)**.6; y=.3+.24*u; x=lado*(.04+.26*u*u); z=.0
        pts.append((h.verts.new((x-w*.0, -w, y)), h.verts.new((x, w, y)), h.verts.new((x+lado*.03, 0, y+.07*math.sin(math.pi*u)))))
    for i2 in range(6):
        a1,b1,c1=pts[i2]; a2,b2,c2=pts[i2+1]
        h.faces.new((a1,a2,c2,c1)); h.faces.new((c1,c2,b2,b1)); h.faces.new((b1,b2,a2,a1))
    me=bpy.data.meshes.new('t'); h.to_mesh(me); h.free(); bm.from_mesh(me)
semilla=obj('semilla',bm)
# bomba con púas
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.42)
fs=list(bm.faces); r=bmesh.ops.extrude_discrete_faces(bm,faces=fs)
for f in r['faces']:
    c=f.calc_center_median(); n=f.normal.copy()
    for v in f.verts: v.co = c + n*.22 + (v.co-c)*.25
bomba=obj('bomba',bm)
# eslabón de cadena
bm=bmesh.new(); bmesh.ops.create_circle(bm,segments=10,radius=.035)
me=bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free()
bm=bmesh.new(); seg=16; prev=None; rings=[]
for i in range(seg):
    a=2*math.pi*i/seg; c=Vector((math.cos(a)*.13, math.sin(a)*.22,0)); t=Vector((-math.sin(a)*.13, math.cos(a)*.22,0)).normalized(); nz=Vector((0,0,1)); nx=t.cross(nz)
    rings.append([bm.verts.new(c+ (nx*math.cos(b)+nz*math.sin(b))*.035) for b in [2*math.pi*k/8 for k in range(8)]])
for i in range(seg):
    A=rings[i];B=rings[(i+1)%seg]
    for k in range(8): bm.faces.new((A[k],A[(k+1)%8],B[(k+1)%8],B[k]))
eslabon=obj('eslabon',bm)
for o in bpy.data.objects:
    for p in o.data.polygons: p.use_smooth=False
# materiales base (el juego los reemplaza por material de elemento)
for o in bpy.data.objects: o.data.materials.append(mat('m_'+o.name,(.8,.8,.8)))
# armas del Medieval Weapon Pack (CC0)
with bpy.data.libraries.load('/tmp/ext/mw/x/medieval_weapon_pack/medieval_weapon_pack.blend') as (src,dst):
    dst.objects=[n for n in src.objects if n in ('dagger_1','shield_1','grimoire_1','one_handed_axe_1','staff_1')]
for o in dst.objects:
    if o: bpy.context.collection.objects.link(o); o.location=(0,0,0)
bpy.ops.object.select_all(action='SELECT')
for o in bpy.context.selected_objects:
    if o.type=='MESH': print('OBJ',o.name,len(o.data.vertices),[round(d,2) for d in o.dimensions])
bpy.ops.export_scene.gltf(filepath='/tmp/cuerpos/cuerpos.glb',export_format='GLB',export_yup=True,export_apply=True)
