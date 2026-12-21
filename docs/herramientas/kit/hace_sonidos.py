import subprocess, numpy as np, glob, os
SR=44100; O='/home/claude/repo/snd/'
def F(pat):
    L=sorted(glob.glob('/tmp/snd/**/'+pat, recursive=True)); assert L, pat; return L
def load(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(raw,np.float32).copy()
def rate(x,r):
    n=int(len(x)/r); return np.interp(np.arange(n)*r, np.arange(len(x)), x).astype(np.float32)
def fade(x,fi=.004,fo=.04):
    a=int(fi*SR); b=int(fo*SR); x=x.copy()
    if a: x[:a]*=np.linspace(0,1,a)
    if b and b<len(x): x[-b:]*=np.linspace(1,0,b)
    return x
def cut(x,s): return x[:int(s*SR)]
def mix(parts):
    n=max(int(o*SR)+len(x) for x,o,g in parts); y=np.zeros(n,np.float32)
    for x,o,g in parts: i=int(o*SR); y[i:i+len(x)]+=x*g
    return y
def trim(x,th=.004):
    idx=np.where(np.abs(x)>th)[0]; return x[idx[0]:idx[-1]+1] if len(idx) else x
def save(n,x,peak=.85):
    x=trim(np.asarray(x,np.float32)); m=np.abs(x).max() or 1; x=fade(x*peak/m)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k',O+n+'.mp3'],input=x.tobytes())
def whoosh(d=.32,f0=600,f1=3500,seed=0,peak=1):
    rng=np.random.default_rng(seed); n=int(d*SR); w=rng.standard_normal(n).astype(np.float32); t=np.linspace(0,1,n)
    fc=f0+(f1-f0)*np.sin(t*np.pi); env=np.sin(t*np.pi)**1.6; y=np.zeros(n,np.float32); a=0.
    for i in range(n):
        k=1-np.exp(-2*np.pi*fc[i]/SR); a+=k*(w[i]-a); y[i]=a
    y2=np.zeros(n,np.float32); b=0.
    for i in range(n): k=1-np.exp(-2*np.pi*fc[i]*.5/SR); b+=k*(y[i]-b); y2[i]=y[i]-b
    return y2*env*peak
L=lambda p,i=0: load(F(p)[i])
# --- pelea
for i in range(3): save(f'tiro{i}', fade(cut(rate(L('laser_small_*.ogg',i),1.15),.35)))
for i in range(3): save(f'impacto{i}', mix([(L('impact_punch_medium_*.ogg',i),0,1),(cut(rate(L('zap*.ogg',i%2),1.6),.12),0,.25)]))
for i in range(3): save(f'golpe{i}', L('impact_punch_heavy_*.ogg',i))
save('tajo0', mix([(whoosh(.22,900,5000,3),0,.6),(L('knife_slice*.ogg'),.05,1)])); save('tajo1', mix([(whoosh(.2,800,4500,4),0,.6),(L('draw_knife*.ogg',0),.04,.9)]))
for i in range(3): save(f'esq{i}', whoosh(.28+i*.04,500+i*100,3200+i*600,10+i))
save('aletazo0', mix([(whoosh(.35,300,2200,21),0,1),(L('impact_soft_medium_*.ogg',0),.16,.6)]))
save('choque0', mix([(L('impact_glass_light_*.ogg',0),0,.8),(cut(rate(L('zap*.ogg',0),1.3),.25),0,.6),(L('impact_punch_medium_*.ogg',2),0,.5)]))
save('choque1', mix([(L('impact_glass_light_*.ogg',2),0,.8),(cut(rate(L('zap*.ogg',1),1.1),.25),0,.6)]))
save('escudo', mix([(cut(L('force_field_*.ogg',0),.6),0,1),(L('impact_metal_light_*.ogg',0),0,.5)]))
save('rompe', mix([(L('impact_glass_heavy_*.ogg',0),0,1),(L('impact_glass_medium_*.ogg',1),.08,.6)]))
save('reflejo', mix([(L('phaser_up*.ogg',0),0,.8),(L('impact_glass_light_*.ogg',1),0,.7)]))
def snap(seed=1):
    rng=np.random.default_rng(seed); n=int(.09*SR); t=np.arange(n)/SR; w=rng.standard_normal(n)*np.exp(-t*90)
    a=0.; y=np.zeros(n)
    for i in range(n): a+=.35*(w[i]-a); y[i]=w[i]-a
    return (y+np.sin(2*np.pi*2400*t)*np.exp(-t*120)*.5).astype(np.float32)
save('chasq_dedo', mix([(snap(1),0,1),(cut(rate(L('zap*.ogg',0),2),.08),.01,.25)]))
for i in range(3): save(f'chasq{i}', mix([(cut(rate(L('explosion_crunch_*.ogg',i),1.4),.4),0,1),(cut(rate(L('zap*.ogg',i%2),1.8),.1),0,.4)]))
save('remate', mix([(L('zap_three_tone_down*.ogg'),0,.7),(L('low_frequency_explosion_*.ogg',0),.05,1)]))
save('critico', mix([(L('impact_punch_heavy_*.ogg',1),0,1),(cut(L('explosion_crunch_*.ogg',3),.5),0,.6)]))
save('suelo', mix([(cut(L('low_frequency_explosion_*.ogg',1),.9),0,1),(L('impact_mining_*.ogg',0),0,.7)]))
save('carga', cut(rate(L('power_up_*.ogg',2),.8),1.2))
save('haz', cut(mix([(L('thruster_fire_*.ogg',0),0,1),(L('thruster_fire_*.ogg',1),.3,.8)]),1.3))
save('haz_fin', mix([(L('low_frequency_explosion_*.ogg',0),0,1),(L('zap_two_tone*.ogg',0),0,.6)]))
save('desp_carga', mix([(L('phaser_up*.ogg',3),0,.9),(rate(L('power_up_*.ogg',5),.7),0,.7)]))
save('despierta', mix([(L('low_frequency_explosion_*.ogg',1),0,1),(L('power_up_*.ogg',8),0,.8),(cut(L('force_field_*.ogg',2),.8),.05,.6)]))
save('cura', mix([(rate(L('power_up_*.ogg',0),1.3),0,.7),(L('maximize_00*.wav',2),0,.5)]))
save('victoria', mix([(L('three_tone*.ogg',0),0,1),(L('power_up_*.ogg',10),.15,.6)]))
save('derrota', L('low_down*.ogg'))
# --- cofres e interfaz
save('cofre_carga', cut(mix([(L('space_engine_low_*.ogg',0),0,1),(rate(L('power_up_*.ogg',4),.6),0,.5)]),2.2))
save('cofre_abre', mix([(L('low_frequency_explosion_*.ogg',0),0,1),(L('power_up_*.ogg',11),0,.8),(L('handle_coins*.ogg'),.15,.8),(L('metal_latch*.ogg'),0,.5)]))
save('carta', L('pluck_00*.wav',0)); save('carta_top', mix([(L('zap_three_tone_up*.ogg'),0,.8),(L('glass_00*.wav',2),0,.6)]))
save('click', mix([(snap(7)[:int(.04*SR)],0,.6),(cut(L('metal_click*.ogg'),.12),0,.5)]))
print(len(os.listdir(O)))
