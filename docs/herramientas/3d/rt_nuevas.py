import sys,json,subprocess,time,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
# uso: retarget.py modelo.glb salida.json [previa.jpg]
m,out=sys.argv[1],sys.argv[2]
L1_VIEJA=['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Punch_Jab','Punch_Cross','Roll','Hit_Chest','Hit_Head','Death01','Spell_Simple_Enter','Spell_Simple_Shoot','Spell_Simple_Exit','Spell_Simple_Idle_Loop','Jump_Start','Jump_Loop','Jump_Land','Sword_Attack','Sword_Idle','Dance_Loop','Crouch_Idle_Loop']
L2_VIEJA=['Sword_Dash_RM','Melee_Hook','Melee_Hook_Rec','Hit_Knockback','Idle_Shield_Loop','Shield_OneShot','Shield_Dash_RM','Sword_Block','Sword_Regular_A','Sword_Regular_B','Sword_Regular_C','Sword_Regular_Combo','NinjaJump_Start','NinjaJump_Idle_Loop','NinjaJump_Land','OverhandThrow','Yes','LayToIdle','Idle_FoldArms_Loop']
L1=['Punch_Enter','Crouch_Idle_Loop','Interact','PickUp_Table','Roll_RM','Push_Loop','Sword_Attack_RM']
L2=['Sword_Dash_RM','Slide_Start','Slide_Loop','Slide_Exit','Sword_Block','Idle_Shield_Break','Sword_Regular_A_Rec','Sword_Regular_B_Rec','Sword_Regular_Combo','Zombie_Scratch','Hit_Knockback_RM','Consume','Farm_PlantSeed','Chest_Open','Melee_Hook_Rec']
import os
PORT=int(os.environ.get('PORT','8781'))
srv=subprocess.Popen(['python3','-m','http.server',str(PORT)],cwd='/home/claude/render',stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(2)
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); g=b.new_page()
  g.on('pageerror',lambda e: print('PERR',str(e)[:300])); g.on('console',lambda x: print('JS',x.text[:200]) if x.type=='error' else None)
  g.goto('http://localhost:%d/rt2.html'%PORT+''); g.wait_for_function('!!window.go',timeout=60000)
  import os
  if os.environ.get('REUSE'): J=json.load(open(out))
  else: J=g.evaluate('([m,l,n])=>window.go(m,l,n)',[f'./{m}','ual1',L1])+g.evaluate('([m,l,n])=>window.go(m,l,n)',[f'./{m}','ual2',L2])
  print([ (c['name'],c.get('n',c.get('err'))) for c in J])
  V=json.load(open(out)); nom={c['name'] for c in J if 'q' in c}; V=[c for c in V if c['name'] not in nom]+[c for c in J if 'q' in c]
  json.dump(V,open(out,'w'),separators=(',',':')); print('total', len(V))
  if len(sys.argv)>3:
    g.goto(f'http://localhost:{PORT}/pv.html?m=./{m}'); g.wait_for_function('window.ok',timeout=300000); g.evaluate('J=>window.load(J)',J)
    show=sys.argv[4].split(',') if len(sys.argv)>4 else ['Idle_Loop','Jog_Fwd_Loop','Punch_Jab','Melee_Hook','Roll','Hit_Chest','Spell_Simple_Shoot','Death01']
    NF=int(os.environ.get('NF','6')); SZ=int(os.environ.get('SZ','200')); S=Image.new('RGBA',(NF*SZ,len(show)*(SZ+20)),(48,70,62,255)); d=ImageDraw.Draw(S)
    for r_,nm in enumerate(show):
      c=[x for x in J if x['name']==nm][0]
      for k in range(NF):
        u=g.evaluate('([n,t,a])=>window.shot(n,t,a)',[nm,c['d']*k/NF,float(os.environ.get('ANG','-0.7'))]); im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).resize((SZ,SZ))
        S.alpha_composite(im,(k*SZ,r_*(SZ+20)+20))
      d.text((6,r_*(SZ+20)+4),nm,fill='white')
    S.convert('RGB').save(sys.argv[3],quality=85)
  b.close()
srv.kill()
