"""Biblioteca de animaciones propias para los modelos de Tripo (esqueleto biped v3.0, 78 huesos).
Cada pose: {hueso: [gx, gy, gz]} en grados, en el espacio del personaje (mira a +Z, su izquierda +X),
más _y (alto de cadera, fracción del alto), _z (avance) y _rx/_ry/_rz (giro de todo el cuerpo).
Cada acción: lista de (pose, cuadros hasta la siguiente). Se interpola con curva suave.
Sirve para cualquier personaje con este esqueleto (los 6 campeones y los que vengan)."""
import json, math, sys

def mix(*ps):
    o = {}
    for p in ps:
        for k, v in p.items():
            if isinstance(v, list) and k in o and isinstance(o[k], list): o[k] = [a + b for a, b in zip(o[k], v)]
            else: o[k] = v if not isinstance(v, list) else list(v)
    return o

def over(base, p):   # reemplaza (no suma)
    o = {k: (list(v) if isinstance(v, list) else v) for k, v in base.items()}; o.update(p); return o

# guardia: base de casi todo (rodillas flojas, brazos arriba, un poco inclinado)
G = {'L_Upperarm': [-22, 0, -40], 'R_Upperarm': [-22, 0, 40], 'L_Forearm': [-62, 0, 0], 'R_Forearm': [-62, 0, 0],
     'Waist': [9, 0, 0], 'Head': [-6, 0, 0], 'L_Thigh': [-14, 0, -3], 'R_Thigh': [-14, 0, 3], 'L_Calf': [26, 0, 0], 'R_Calf': [26, 0, 0],
     'L_Foot': [-12, 0, 0], 'R_Foot': [-12, 0, 0], '_y': -.028}
RESP = over(G, {'Waist': [12, 0, 0], 'Head': [-3, 0, 0], 'L_Upperarm': [-18, 0, -43], 'R_Upperarm': [-18, 0, 43], '_y': -.036})

def paso(f):   # f 0..1 ciclo de caminata
    s = math.sin(f * 2 * math.pi); c = math.cos(f * 2 * math.pi)
    return over(G, {'L_Thigh': [-14 - 26 * s, 0, -3], 'R_Thigh': [-14 + 26 * s, 0, 3],
                    'L_Calf': [26 + 30 * max(0, c), 0, 0], 'R_Calf': [26 + 30 * max(0, -c), 0, 0],
                    'L_Upperarm': [-22 + 22 * s, 0, -40], 'R_Upperarm': [-22 - 22 * s, 0, 40],
                    'Waist': [12, 6 * s, 0], '_y': -.03 + .018 * abs(c)})

PREP = over(G, {'Waist': [4, -32, 0], 'R_Upperarm': [22, 0, 42], 'R_Forearm': [-95, 0, 0], 'L_Upperarm': [-48, 0, -45], 'L_Forearm': [-70, 0, 0],
                'L_Thigh': [-28, 0, -3], 'L_Calf': [38, 0, 0], 'R_Thigh': [4, 0, 4], 'R_Calf': [30, 0, 0], '_y': -.06, 'Head': [-8, 10, 0]})
GOLPE = over(G, {'Waist': [20, 38, 0], 'R_Upperarm': [-88, 0, 46], 'R_Forearm': [-4, 0, 0], 'L_Upperarm': [14, 0, -45], 'L_Forearm': [-85, 0, 0],
                 'L_Thigh': [-44, 0, -3], 'L_Calf': [40, 0, 0], 'R_Thigh': [18, 0, 4], 'R_Calf': [12, 0, 0], '_z': .07, '_y': -.05, 'Head': [-2, -18, 0]})
LANZA0 = over(G, {'L_Upperarm': [-30, 0, -55], 'R_Upperarm': [-30, 0, 55], 'L_Forearm': [-100, 0, 0], 'R_Forearm': [-100, 0, 0], 'Waist': [-6, 0, 0], 'Head': [-10, 0, 0], '_y': -.04})
LANZA = over(G, {'L_Upperarm': [-82, -14, -46], 'R_Upperarm': [-82, 14, 46], 'L_Forearm': [-6, 0, 0], 'R_Forearm': [-6, 0, 0], 'Waist': [16, 8, 0],
                 'L_Thigh': [-36, 0, -3], 'L_Calf': [34, 0, 0], 'R_Thigh': [10, 0, 4], '_z': .05, '_y': -.045})
CARGA = over(G, {'L_Upperarm': [-150, 0, -38], 'R_Upperarm': [-150, 0, 38], 'L_Forearm': [-15, 0, 0], 'R_Forearm': [-15, 0, 0], 'Waist': [-8, 0, 0], 'Head': [-22, 0, 0], '_y': -.01})
INVOCA = over(G, {'L_Upperarm': [-115, 0, -48], 'R_Upperarm': [-115, 0, 48], 'L_Forearm': [-10, 0, 0], 'R_Forearm': [-10, 0, 0], 'Waist': [-4, 0, 0], 'Head': [-14, 0, 0]})
CURA = over(G, {'R_Upperarm': [-165, 0, 40], 'R_Forearm': [-8, 0, 0], 'L_Upperarm': [-40, 0, -30], 'L_Forearm': [-70, 0, 0], 'Head': [-16, 0, 0], 'Waist': [-4, 0, 0]})
CUBRE = over(G, {'L_Upperarm': [-62, 0, -45], 'R_Upperarm': [-62, 0, 45], 'L_Forearm': [-125, 0, 0], 'R_Forearm': [-125, 0, 0], 'Waist': [16, 0, 0], 'Head': [16, 0, 0],
                 'L_Thigh': [-30, 0, -6], 'R_Thigh': [-6, 0, 6], 'L_Calf': [40, 0, 0], 'R_Calf': [30, 0, 0], '_y': -.06})
DUELE = over(G, {'Waist': [-24, 0, 0], 'Head': [-28, 8, 0], 'L_Upperarm': [25, 0, 12], 'R_Upperarm': [25, 0, -12], 'L_Forearm': [-30, 0, 0], 'R_Forearm': [-30, 0, 0],
                 'L_Thigh': [-30, 0, -6], 'L_Calf': [34, 0, 0], 'R_Thigh': [6, 0, 6], '_z': -.05, '_y': -.03})
CAE = over(DUELE, {'_rx': -82, '_y': .06, '_z': -.25, 'Waist': [-6, 0, 0], 'Head': [-10, 20, 0], 'L_Upperarm': [10, 0, 20], 'R_Upperarm': [10, 0, -20], 'L_Thigh': [-20, 0, -12], 'R_Thigh': [-8, 0, 10], 'L_Calf': [30, 0, 0], 'R_Calf': [10, 0, 0]})
ESQ = over(G, {'_y': -.13, 'Waist': [38, -14, 0], 'Head': [8, 0, 0], 'L_Thigh': [-55, 0, -14], 'R_Thigh': [-10, 0, 14], 'L_Calf': [70, 0, 0], 'R_Calf': [60, 0, 0],
               'L_Upperarm': [30, 0, -48], 'R_Upperarm': [30, 0, 48], 'L_Forearm': [-40, 0, 0], 'R_Forearm': [-40, 0, 0], '_z': -.04})
FEST = over(G, {'L_Upperarm': [-150, 0, -48], 'R_Upperarm': [-150, 0, 48], 'L_Forearm': [-20, 0, 0], 'R_Forearm': [-20, 0, 0], 'Head': [-20, 0, 0], 'Waist': [-8, 0, 0]})
VUELA = over(G, {'Waist': [22, 0, 0], 'Head': [-14, 0, 0], 'L_Thigh': [18, 0, -8], 'R_Thigh': [8, 0, 8], 'L_Calf': [72, 0, 0], 'R_Calf': [60, 0, 0],
                 'L_Upperarm': [45, 0, -28], 'R_Upperarm': [45, 0, 28], 'L_Forearm': [-20, 0, 0], 'R_Forearm': [-20, 0, 0], 'L_Foot': [30, 0, 0], 'R_Foot': [30, 0, 0], '_y': .06})
PICA = over(VUELA, {'_rx': 48, 'R_Upperarm': [60, 0, 30], 'L_Upperarm': [60, 0, -30], 'Head': [-30, 0, 0], '_y': .02, '_z': .05})

ACC = {
  'quieta': ([(G, 8), (RESP, 8), (G, 0)], True),
  'paso': ([(paso(i / 8), 1) for i in range(8)] + [(paso(0), 0)], True),
  'prepara': ([(G, 3), (PREP, 3), (PREP, 0)], False),
  'golpe': ([(PREP, 2), (GOLPE, 3), (GOLPE, 3), (G, 0)], False),
  'lanza': ([(LANZA0, 2), (LANZA, 3), (LANZA, 3), (G, 0)], False),
  'carga': ([(CARGA, 4), (mix(CARGA, {'_y': .02, 'Head': [-4, 0, 0]}), 4), (CARGA, 0)], True),
  'invoca': ([(G, 2), (INVOCA, 4), (INVOCA, 0)], False),
  'cura': ([(G, 2), (CURA, 4), (CURA, 0)], False),
  'cubre': ([(G, 2), (CUBRE, 2), (CUBRE, 0)], False),
  'duele': ([(DUELE, 2), (DUELE, 2), (G, 2), (G, 0)], False),
  'cae': ([(DUELE, 2), (CAE, 3), (CAE, 0)], False),
  'esquiva': ([(ESQ, 2), (ESQ, 2), (G, 2), (G, 0)], False),
  'festeja': ([(FEST, 4), (mix(FEST, {'_y': .1, 'L_Thigh': [-20, 0, 0], 'R_Thigh': [-20, 0, 0], 'L_Calf': [30, 0, 0], 'R_Calf': [30, 0, 0]}), 4), (FEST, 4), (FEST, 0)], True),
  'vuela': ([(VUELA, 4), (mix(VUELA, {'_y': .025, 'L_Calf': [12, 0, 0], 'R_Calf': [-10, 0, 0]}), 4), (VUELA, 0)], True),
  'pica': ([(VUELA, 2), (PICA, 2), (PICA, 0)], False),
}

def ease(t): return t * t * (3 - 2 * t)
def lerp(a, b, t):
    o = {}
    for k in set(a) | set(b):
        va, vb = a.get(k), b.get(k)
        if isinstance(va, list) or isinstance(vb, list):
            va = va or [0, 0, 0]; vb = vb or [0, 0, 0]; o[k] = [x + (y - x) * t for x, y in zip(va, vb)]
        else:
            va = va or 0; vb = vb or 0; o[k] = va + (vb - va) * t
    return o

def sw(p):   # en Tripo, «L_» queda del lado -X (la derecha del personaje que mira a +Z): cambio los nombres
    o = {}
    for k, v in p.items():
        o['R_' + k[2:] if k.startswith('L_') else 'L_' + k[2:] if k.startswith('R_') else k] = v
    return o

def frames(name):
    keys, loop = ACC[name]; out = []
    for i in range(len(keys) - 1):
        p0, n = keys[i]; p1 = keys[i + 1][0]
        for j in range(n): out.append(lerp(p0, p1, ease(j / n)))
    if not loop: out.append(keys[-1][0])
    return out

if __name__ == '__main__':
    sel = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'all' else list(ACC)
    spec = []
    for a in sel:
        for i, p in enumerate(frames(a)): spec.append({'n': f'{a}_{i:02d}', 'p': p, 'a': -.62})
    json.dump(spec, open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/spec.json', 'w'))
    print(len(spec), 'cuadros', {a: len(frames(a)) for a in sel})
