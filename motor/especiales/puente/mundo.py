"""El puente listo para meter la cámara adentro: cada punta guarda cuánta luz le llega de cada grupo de lámparas, y así cada cuadro sale rápido.
   uso: mundo.py <carpeta de salida> <muestras> [solo grupo1,grupo2]
   Cada grupo sale en <grupo>.puntas (28 bytes: posición, hacia dónde mira, color, 4 luces, material) y <grupo>.caras.
   Las 4 luces: reflectores de la torre · faroles · cielo · luz del otro lado del portal. Se prenden y se apagan por separado al animar."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import modelo
from modelo import *
import bmesh
OUT, MUESTRAS = os.path.abspath(sys.argv[1]), int(sys.argv[2])
SOLO = sys.argv[3].split(',') if len(sys.argv) > 3 else None
os.makedirs(OUT, exist_ok=True); T0 = time.time(); MOTOR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
TOPE = 6.; CELDA = 16.
# tipo: 0 nada · 1 foco de farol · 2 baliza · 3 letra que se prende · 4 pantalla del teléfono · 5 asfalto mojado · 6 calavera del carro · 7 faro del carro · 8 letrero · 9 edificio de letras · 10 vidrio · 11 semáforo · 12 pintura naranja con remaches · 15 acera · 16 rayas de la calle (la calle no sale en su propio reflejo)
TIPOS = {'foco': 1, 'rojo': 2, 'letra': 3, 'pantalla': 4, 'asfalto': 5, 'calavera': 6, 'faro': 7, 'letrero': 8, 'edificio': 9, 'vidrio': 10, 'semaforo': 11, 'naranja': 12, 'acera': 15, 'pintura': 16}
BLANCA = mat('blanca', (.80, .77, .70), .42); LETRA = mat('letra', (1, .86, .62), .4); CARRO = mat('carro', (.72, .045, .03), .16); CREMA = mat('crema', (.80, .70, .52), .25); CROMO = mat('cromo', (.75, .75, .78), .12, 1.); VIDRIO = mat('vidrio', (.02, .025, .035), .05)
LLANTA = mat('llanta', (.018, .018, .02), .7); CALAVERA = mat('calavera', (1, .06, .05), .3); FARO = mat('faro', (1, .9, .7), .3); LETRERO = mat('letrero', (1, .75, .35), .4); CASETA = mat('caseta', (.55, .50, .42), .5); FRANJA = mat('franja', (.72, .05, .035), .45); SEMAFORO = mat('semaforo', (.25, 1, .45), .4)
CERRO = mat('cerro', (.05, .055, .05), .9); EDIFICIO = mat('edificio', (.03, .03, .04), .4)

def grupo(antes):
    """todo lo que se puso en la escena desde 'antes' queda en una sola pieza, con triángulos y orillas marcadas"""
    nuevos = [o for o in E.collection.objects if o not in antes and o.type in ('MESH', 'CURVE', 'META', 'FONT')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in nuevos: o.select_set(True)
    bpy.context.view_layer.objects.active = nuevos[0]; bpy.ops.object.convert(target='MESH')
    o = [x for x in E.collection.objects if x not in antes and x.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active = o[0]
    if len(o) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

def hornea(o, nombre, muestras):
    """la luz que le llega a cada punta, guardada en un canal"""
    s = E; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = muestras; c.max_bounces = 4; c.diffuse_bounces = 3; c.sample_clamp_indirect = 3; c.use_light_tree = True; c.use_denoising = False; b = s.render.bake; b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_color = False
    a = o.data.color_attributes.new(name=nombre, type='FLOAT_COLOR', domain='CORNER'); o.data.color_attributes.active_color = a; t = time.time()
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', target='VERTEX_COLORS'); print(f'  {o.name} · {nombre}: {len(o.data.loops)} puntas en {time.time() - t:.0f} s', flush=True)

def srgb(c): c = np.clip(np.array(c), 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def ficha(m):
    b = m.node_tree.nodes['Principled BSDF']; em = b.inputs['Emission Strength'].default_value; n = m.name.split('.')[0]; t = TIPOS.get(n, 0); col = b.inputs['Emission Color'].default_value[:3] if em > 1 else b.inputs['Base Color'].default_value[:3]
    return [*np.round(srgb(col) * 255), round(b.inputs['Roughness'].default_value * 255), round(b.inputs['Metallic'].default_value * 255), round(np.sqrt(min(em / 300, 1)) * 255), t]

def guarda(o, nombre, suave=35):
    me = o.data; me.calc_loop_triangles(); saca = lambda c, campo, n, tipo: (lambda v: (c.foreach_get(campo, v), v)[1])(np.empty(n, tipo))
    nl, nt = len(me.loops), len(me.loop_triangles); v = saca(me.vertices, 'co', len(me.vertices) * 3, np.float32).reshape(-1, 3); li = saca(me.loops, 'vertex_index', nl, np.int32); cn = saca(me.corner_normals, 'vector', nl * 3, np.float32).reshape(-1, 3); tl = saca(me.loop_triangles, 'loops', nt * 3, np.int32)
    mi = np.repeat(saca(me.polygons, 'material_index', len(me.polygons), np.int32), saca(me.polygons, 'loop_total', len(me.polygons), np.int32)); tab = np.array([ficha(m) for m in me.materials])
    k = np.concatenate([np.round(v[li] * 3000).astype(np.int32), np.round(cn * 24).astype(np.int32)], 1); _, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.ravel(); cu = np.bincount(inv)
    luz = np.zeros((nl, 4), np.float32)
    for i, c in enumerate(('l0', 'l1', 'l2', 'l3')):
        if c in me.color_attributes: q = saca(me.color_attributes[c].data, 'color', nl * 4, np.float32).reshape(-1, 4)[:, :3] @ np.array([.4, .45, .15], np.float32); luz[:, i] = (np.bincount(inv, q) / cu)[inv]
    f = np.zeros(nl, np.dtype([('p', '<f4', 3), ('n', 'i1', 4), ('c', 'u1', 4), ('l', 'u1', 4), ('m', 'u1', 4)])); f['p'] = v[li]; f['n'][:, :3] = np.round(cn * 127); f['c'][:, :3] = tab[mi, :3]; f['c'][:, 3] = 255; f['l'] = np.round(255 * np.sqrt(np.clip(luz / TOPE, 0, 1))); f['m'] = tab[mi, 3:7]
    b = f.view(np.dtype((np.void, 28))); _, pri, inv = np.unique(b, return_index=True, return_inverse=True); inv = inv.ravel(); f[pri].tofile(f'{OUT}/{nombre}.puntas'); caras = inv[tl].reshape(-1, 3); q = v[li[tl]].reshape(-1, 3, 3); medio = q.mean(1)
    ce = np.floor(medio[:, :2] / CELDA).astype(np.int64); llave = (ce[:, 0] + 512) * 4096 + ce[:, 1] + 512; o2 = np.argsort(llave, kind='stable'); caras[o2].astype('<u4').tofile(f'{OUT}/{nombre}.caras'); cortes = np.flatnonzero(np.diff(llave[o2], prepend=llave[o2][0] - 1)); fines = np.append(cortes[1:], len(o2)); q = q[o2]
    print(f'{nombre}: {len(pri)} puntas, {nt} triángulos; luz media', np.round(luz.mean(0), 3), 'p99', np.round(np.percentile(luz, 99, axis=0), 2), f'· {time.time() - T0:.0f} s', flush=True)
    return {'celdas': [{'a': int(a) * 3, 'n': int(b - a) * 3, 'min': [round(float(z), 3) for z in q[a:b].min((0, 1))], 'max': [round(float(z), 3) for z in q[a:b].max((0, 1))]} for a, b in zip(cortes, fines)]}, dict(v=v, li=li, tl=tl, mi=mi, tab=tab, luz=luz, mats=[m.name.split('.')[0] for m in me.materials])

def puntitos(d, nombre, n, peso):
    """n puntos regados sobre la pieza: x, y, z (flotantes) y color con su luz (4 bytes)"""
    r = np.random.default_rng(7); q = d['v'][d['li'][d['tl']]].reshape(-1, 3, 3); a = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1); mt = d['mi'][d['tl']].reshape(-1, 3)[:, 0]; w = a * np.array([peso.get(m, 1.) for m in d['mats']])[mt]
    t = r.choice(len(w), n, p=w / w.sum()); u = r.random((n, 2)); s = np.sqrt(u[:, 0]); ba = np.stack([1 - s, s * (1 - u[:, 1]), s * u[:, 1]], 1); p = (q[t] * ba[..., None]).sum(1); f = np.zeros(n, np.dtype([('p', '<f4', 3), ('c', 'u1', 4)])); f['p'] = p; f['c'][:, :3] = d['tab'][mt[t], :3]
    lu = (d['luz'][d['tl']].reshape(-1, 3, 4)[t] * ba[..., None]).sum(1); f['c'][:, 3] = np.round(255 * np.clip(np.sqrt((lu[:, 0] * .5 + lu[:, 1] + lu[:, 2] * .35) / 3), 0, 1)); f.tofile(f'{OUT}/{nombre}.puntos'); return n

def texto(t, fuente, tam, fondo, bisel, frente, lado, mide=None):
    """letras paradas que miran hacia -y; el frente lleva un material y los lados otro"""
    c = bpy.data.curves.new(t, 'FONT'); c.body = t; c.font = bpy.data.fonts.load(fuente, check_existing=True); c.size = tam; c.extrude = fondo / 2; c.bevel_depth = bisel; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.resolution_u = 8; o = bpy.data.objects.new(t, c); E.collection.objects.link(o)
    bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.convert(target='MESH'); o = bpy.context.view_layer.objects.active; me = o.data
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(math.pi / 2, 3, 'X'))
    if modelo.PASO:                                                       # más puntas en las letras grandes, para que la luz caiga suave
        ps = [v.co for v in bm.verts]; x0, x1, z0, z1 = min(p.x for p in ps), max(p.x for p in ps), min(p.z for p in ps), max(p.z for p in ps)
        for e, a, b_ in ((0, x0, x1), (2, z0, z1)):
            n = int((b_ - a) / modelo.PASO)
            for i in range(1, n + 1): co, no = [0, 0, 0], [0, 0, 0]; co[e] = a + (b_ - a) * i / (n + 1); no[e] = 1; bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=co, plane_no=no)
    me.materials.clear(); me.materials.append(frente); me.materials.append(lado); bm.normal_update()
    for f in bm.faces: f.material_index = 0 if f.normal.y < -.9 else 1
    bm.to_mesh(me); bm.free(); return o
def super_(nombre, r, e1, e2, p, m, nu=40, nv=28, recorta=None):
    """elipsoide cuadrado: la forma de las carrocerías redondas"""
    s = lambda a, e: np.sign(a) * np.abs(a) ** e; u = np.linspace(-np.pi, np.pi, nu, endpoint=False); v = np.linspace(-np.pi / 2, np.pi / 2, nv); U, V = np.meshgrid(u, v, indexing='ij'); P = np.stack([r[0] * s(np.cos(V), e1) * s(np.cos(U), e2), r[1] * s(np.cos(V), e1) * s(np.sin(U), e2), r[2] * s(np.sin(V), e1)], -1)
    if recorta: P = recorta(P)
    F = [(i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + j + 1, i * nv + j + 1) for i in range(nu) for j in range(nv - 1)]; me = bpy.data.meshes.new(nombre); me.from_pydata((P.reshape(-1, 3) + np.array(p)).tolist(), [], F); me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    o = bpy.data.objects.new(nombre, me); o.data.materials.append(m); E.collection.objects.link(o); return o
def cil(r, l, p, m, eje='X', n=36, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=l, location=p, rotation={'X': (0, math.pi / 2, 0), 'Y': (math.pi / 2, 0, 0), 'Z': (0, 0, 0)}[eje]); o = bpy.context.object; o.data.materials.append(m); return o

def quita_luces():
    for o in [x for x in E.collection.objects if x.type == 'LIGHT']: bpy.data.objects.remove(o)
def cielo(v):
    w = E.world or bpy.data.worlds.new('w'); E.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = v
def esconde(menos): 
    for o in E.collection.objects:
        if o.type != 'LIGHT': o.hide_render = o not in menos
datos = {'tope': TOPE, 'grupos': {}, 'faroles': [], 'puntos': {}}
if SOLO and os.path.exists(OUT + '/mundo.json'): datos = json.load(open(OUT + '/mundo.json'))
toca = lambda g: not SOLO or g in SOLO

# ------------------------------------------------ el puente
if toca('puente') or toca('soy') or toca('peaje') or toca('persona'):
    modelo.PASO = .45; antes = list(E.collection.objects); arma(agua=False); PU = grupo(antes); PU.name = 'puente'; print(f'puente armado: {len(PU.data.polygons)} caras · {time.time() - T0:.0f} s', flush=True); datos['faroles'] = [[round(float(q), 3) for q in p] for p in LUZ]
    def luces_torre():
        for t in (-TORRE, TORRE):
            for s in (-1, 1):
                for g in (-1, 1): luz('SPOT', (s * (XC + .1), t + g * 2.6, 7.6), 11000, (1, 1, 1), .12, (s * XC, t + g * .5, 22), .95, .9)
                luz('SPOT', (s * XC, t - 2.2 * np.sign(t), 12.2), 3300, (1, 1, 1), .1, (s * XC, t - .5 * np.sign(t), 23), .7, .9)
    def luces_calle():
        for x, y, z in LUZ: luz('SPOT', (x, y, z), 200, (1, 1, 1), .05, (x * .8, y, 0), 2.5, .8)
    def luz_fondo(): luz('AREA', (0, TORRE + 9, piso(TORRE) + 1.6), 560, (1, 1, 1), 1.1, (0, TORRE - 10, piso(TORRE) + .9))
    def cuatro(o, m):
        for i, f in enumerate((luces_torre, luces_calle, None, luz_fondo)):
            quita_luces(); cielo(0. if f else 1.); f and f(); hornea(o, f'l{i}', m if f else max(8, m // 2))
        quita_luces()
if toca('puente'):
    esconde([PU]); cuatro(PU, MUESTRAS); g, d = guarda(PU, 'puente'); datos['grupos']['puente'] = g; datos['puntos']['puente'] = puntitos(d, 'puente', 420000, {'cable': 7., 'naranja': 1.3, 'asfalto': .35, 'acera': .4, 'pintura': 2., 'foco': 8., 'rojo': 8.})

# ------------------------------------------------ S, O, Y y EL: letras de luz en las ventanas de la torre
NEGRA = MOTOR + '/public/fuentes/InterDisplay-Black.otf'
if toca('soy'):
    modelo.PASO = 0
    for n, t, z in (('s', 'S', 19.72), ('o', 'O', 16.72), ('y', 'Y', 13.2), ('el', 'EL', 8.95)):
        antes = list(E.collection.objects); o = texto(t, NEGRA, 1.98 if n != 'el' else 1.5, .34, .02, LETRA, NARANJA); c = np.array([v.co for v in o.data.vertices]); o.location = (-(c[:, 0].min() + c[:, 0].max()) / 2, TORRE - .3, z - (c[:, 2].min() + c[:, 2].max()) / 2); o = grupo(antes); o.name = 'letra_' + n; esconde([PU, o]); quita_luces(); cielo(1.); hornea(o, 'l2', 16); quita_luces(); cielo(0.); luces_torre(); hornea(o, 'l0', 16); quita_luces(); g, _ = guarda(o, 'letra_' + n); datos['grupos']['letra_' + n] = g

# ------------------------------------------------ «PUENTE.» en letras de cartelera, paradas en el agua
if toca('puente_letras'):
    ttf = os.path.join(OUT, 'liga.ttf')                                  # LeagueGothic.woff2 pasada a ttf con fontTools (ver LEEME)
    modelo.PASO = .5; antes = list(E.collection.objects); o = texto('PUENTE.', ttf, 13.6, 1.5, .05, BLANCA, NARANJA); c = np.array([v.co for v in o.data.vertices]); print('PUENTE. mide', np.round(c.min(0), 2), np.round(c.max(0), 2)); o.location = (0, 0, .25 - c[:, 2].min()); an = c[:, 0].max() - c[:, 0].min(); al = c[:, 2].max() - c[:, 2].min()
    L = [((x, 2.2, al * .32), (.10, .10, al * .64), None) for x in np.linspace(-an * .46, an * .46, 9)] + [((x, 1.5, al * .5), (.08, 1.6, .08), None) for x in np.linspace(-an * .46, an * .46, 9)] + [((0, 2.2, al * z), (an, .08, .08), None) for z in (.2, .42, .64)] + [((0, .6, .12), (an * 1.04, 4.2, .26), None)]
    cajas('andamio', L, NARANJA); o = grupo(antes); o.name = 'puente_letras'; esconde([o]); quita_luces(); cielo(1.); hornea(o, 'l2', 24); cielo(0.)
    for x in np.linspace(-an * .45, an * .45, 7): luz('SPOT', (x, -8.5, -1.6), 9000, (1, 1, 1), .4, (x, 0, al * .55), 1.75, 1.)
    hornea(o, 'l0', MUESTRAS); quita_luces()
    for x in np.linspace(-an * .5, an * .5, 5): luz('SPOT', (x, 9, al * .5), 9000, (1, 1, 1), .5, (x, 0, al * .7), 1.5, .9)
    hornea(o, 'l3', MUESTRAS); quita_luces(); g, _ = guarda(o, 'puente_letras'); datos['grupos']['puente_letras'] = g; datos['letras'] = {'ancho': float(an), 'alto': float(al)}

# ------------------------------------------------ la caseta de peaje, sobre la calle
YP = -82.0; ZP = suelo(YP)
if toca('peaje'):
    modelo.PASO = .12; antes = list(E.collection.objects); L, B, V, F = [], [], [], []
    for x in (-.93, -.32, .32, .93):
        L += [((x, YP, ZP + .045), (.15, .52, .09), None), ((x, YP, ZP + .13), (.125, .27, .09), None), ((x, YP, ZP + .325), (.14, .29, .03), None)]; V.append(((x, YP, ZP + .24), (.112, .255, .14), None)); L += [((x + a * .056, YP + b * .128, ZP + .24), (.012, .014, .15), None) for a in (-1, 1) for b in (-1, 1)]; L.append(((x, YP, ZP + .46), (.05, .05, .28), None))
        F += [((x, YP - .245 + k * .035, ZP + .1), (.152, .017, .02), None) for k in range(2)]
    B += [((0, YP, ZP + .66), (2.36, .62, .1), None), ((0, YP - .30, ZP + .73), (2.36, .05, .24), None), ((0, YP + .30, ZP + .73), (2.36, .05, .24), None)]
    cajas('caseta', L, CASETA, .004); cajas('techo', B, NARANJA, .01); cajas('vidrios', V, VIDRIO); cajas('franjas', F, FRANJA); modelo.PASO = 0
    o = texto('PEAJE', NEGRA, .235, .03, .002, LETRERO, NARANJA); o.location = (0, YP - .345, ZP + .645)
    cajas('luces', [((x, YP - .315, ZP + .635), (.055, .012, .055), None) for x in (-.62, 0, .62)], SEMAFORO)
    cajas('tubos', [((x, YP, ZP + .604), (.40, .035, .012), None) for x in (-.62, 0, .62)], LETRERO)
    o = grupo(antes); o.name = 'peaje'; esconde([PU, o]); quita_luces(); cielo(1.); hornea(o, 'l2', 24); cielo(0.); luces_calle()
    for x in (-.62, 0, .62): luz('AREA', (x, YP, ZP + .59), 1.6, (1, 1, 1), .3, (x, YP, 0))
    luz('SPOT', (0, YP - 1.4, ZP + .5), 3., (1, 1, 1), .1, (0, YP - .3, ZP + .73), 2.2, .9); hornea(o, 'l1', MUESTRAS); quita_luces(); g, _ = guarda(o, 'peaje'); datos['grupos']['peaje'] = g; datos['peaje'] = [0, YP, round(ZP, 4)]
    # el brazo, en su propio lugar: el eje queda en el origen y se extiende hacia +x
    antes = list(E.collection.objects); cajas('brazo', [((.03 + .054 * (i + .5), 0, 0), (.054, .014, .022), None) for i in range(0, 10, 2)], FRANJA); cajas('brazo2', [((.03 + .054 * (i + .5), 0, 0), (.054, .014, .022), None) for i in range(1, 10, 2)], BLANCA); cil(.026, .05, (0, 0, 0), CASETA, 'Y', 24); o = grupo(antes); o.name = 'brazo'; esconde([o]); cielo(1.); hornea(o, 'l2', 16); g, _ = guarda(o, 'brazo'); datos['grupos']['brazo'] = g

# ------------------------------------------------ el carrito enamorado: redondo, sin marca. El frente mira hacia +y y las llantas tocan z = 0
if toca('carro'):
    modelo.PASO = .05; antes = list(E.collection.objects)
    baja = lambda P: P * np.stack([1 - .10 * np.clip(P[..., 2] / .07, 0, 1) ** 2, np.ones(P.shape[:-1]), np.ones(P.shape[:-1])], -1)
    super_('casco', (.098, .235, .058), .55, .62, (0, 0, .086), CARRO, 64, 36, baja); super_('faldon', (.092, .205, .02), .5, .6, (0, 0, .046), LLANTA, 48, 14)
    super_('cabina', (.082, .128, .064), .62, .72, (0, -.022, .142), CARRO, 56, 36); super_('vidrio_f', (.0745, .126, .047), .6, .72, (0, -.0075, .150), VIDRIO, 64, 40); super_('vidrio_l', (.0845, .085, .038), .5, .62, (0, -.022, .152), VIDRIO, 48, 24); super_('vidrio_a', (.066, .122, .040), .55, .74, (0, -.034, .152), VIDRIO, 48, 24)
    super_('techo', (.074, .108, .018), .7, .74, (0, -.022, .192), CREMA, 48, 18)
    for s in (-1, 1):
        for y in (-.142, .142): super_('salpicadera', (.034, .066, .050), .8, .9, (s * .082, y, .066), CREMA, 32, 20)
        super_('faro', (.021, .016, .021), 1, 1, (s * .060, .2235, .099), CROMO, 28, 18); super_('luz', (.0165, .009, .0165), 1, 1, (s * .060, .2355, .099), FARO, 24, 14)
        t = np.linspace(0, 2 * np.pi, 40, endpoint=False); hx = 16 * np.sin(t) ** 3 / 17 * .017; hz = (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) / 17 * .017; me = bpy.data.meshes.new('corazon'); n = len(t)       # calaveras en forma de corazón
        V = [(s * .062 + hx[i], y, .100 + hz[i]) for y in (-.215, -.243) for i in range(n)] + [(s * .062, -.247, .101)]; me.from_pydata(V, [], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)]); o = bpy.data.objects.new('corazon', me); me.materials.append(CALAVERA); E.collection.objects.link(o)
        super_('espejo', (.010, .008, .009), 1, 1, (s * .094, .058, .142), CROMO, 16, 12)
    super_('defensa_a', (.088, .010, .009), .6, .5, (0, -.238, .062), CROMO, 40, 12); super_('defensa_f', (.088, .010, .009), .6, .5, (0, .240, .062), CROMO, 40, 12); cajas('placa', [((0, -.2465, .082), (.042, .003, .016), None)], BLANCA)
    o = texto('AMOR', NEGRA, .0135, .001, 0, LLANTA, LLANTA); o.location = (0, -.2487, .0772)
    cajas('portaequipaje', [((s * .05, -.022, .216), (.006, .15, .005), None) for s in (-1, 1)] + [((0, -.022 + k * .035, .2165), (.11, .004, .004), None) for k in (-2, -1, 0, 1, 2)] + [((s * .05, -.022 + g * .07, .208), (.005, .005, .016), None) for s in (-1, 1) for g in (-1, 1)], CROMO); cajas('maleta', [((.004, -.03, .232), (.072, .09, .028), None)], mat('maleta', (.30, .15, .06), .6), .003, 0)
    o = grupo(antes); o.name = 'carro'; esconde([o]); quita_luces(); cielo(1.); bpy.ops.mesh.primitive_plane_add(size=4, location=(0, 0, 0)); su = bpy.context.object; hornea(o, 'l2', 48); cielo(0.); luz('SPOT', (0, -1.6, .9), 60, (1, 1, 1), .2, (0, 0, .08), 1.2, .9); hornea(o, 'l0', 32); quita_luces(); luz('AREA', (0, 3.2, 1.2), 60, (1, 1, 1), .9, (0, 0, .1)); hornea(o, 'l3', 32); quita_luces(); bpy.data.objects.remove(su); g, _ = guarda(o, 'carro'); datos['grupos']['carro'] = g
    antes = list(E.collection.objects); cil(.040, .030, (0, 0, 0), LLANTA, 'X', 48)
    for s in (-1, 1): cil(.026, .003, (s * .0155, 0, 0), CREMA, 'X', 40); cil(.012, .005, (s * .017, 0, 0), CROMO, 'X', 24); cajas('hoyos', [((s * .0168, .019 * math.cos(a), .019 * math.sin(a)), (.002, .0055, .0055), None) for a in np.arange(6) * math.pi / 3], LLANTA)
    o = grupo(antes); o.name = 'rueda'; esconde([o]); cielo(1.); hornea(o, 'l2', 16); g, _ = guarda(o, 'rueda'); datos['grupos']['rueda'] = g; datos['ruedas'] = [[s * .084, y, .040] for s in (-1, 1) for y in (-.142, .142)]

# ------------------------------------------------ la persona del teléfono
if toca('persona'):
    modelo.PASO = 0; antes = list(E.collection.objects); YPE = TORRE - 11.58; persona(YPE); o = grupo(antes); o.name = 'persona'
    for v in o.data.vertices: v.co.y -= YPE; v.co.z -= suelo(YPE)
    esconde([o]); quita_luces(); cielo(1.); hornea(o, 'l2', 32); cielo(0.); luz('AREA', (0, 6, .9), 60, (1, 1, 1), 1.1, (0, 0, .1)); hornea(o, 'l3', 32); quita_luces(); luz('POINT', (-.0105, .030, .127), .02, (1, 1, 1), .004); hornea(o, 'l0', 32); quita_luces(); g, _ = guarda(o, 'persona'); datos['grupos']['persona'] = g

# ------------------------------------------------ la ciudad de letras, al otro lado; y los cerros de las dos orillas
if toca('ciudad'):
    modelo.PASO = 0; antes = list(E.collection.objects); r = np.random.default_rng(12); L = []
    for i in range(420):
        y = 104 + r.random() ** 1.3 * 74; x = r.normal(0, 24 + (y - 104) * .28); 
        if abs(x) < 1.9 + (y - 104) * .02 and y < 150: continue
        a, f = r.uniform(1.6, 3.6), r.uniform(1.6, 3.6); h = (3 + 17 * r.random() ** 2.0) * (.55 + .75 * np.exp(-(x / 26) ** 2)) + (y - 104) * .07; L.append(((x, y, 5 + h / 2 - 2), (a, f, h + 4), None))
        if r.random() < .35: L.append(((x, y, 5 + h + .6), (a * .5, f * .5, 1.6), None))
    for y in (110, 126, 144): L += [((s * (3.0 + (y - 110) * .03), y, 5 + 8.5), (2.2, 2.4, 21 - (y - 110) * .1), None) for s in (-1, 1)]
    cajas('ciudad', L, EDIFICIO); o = grupo(antes); o.name = 'ciudad'; esconde([o]); quita_luces(); cielo(1.); hornea(o, 'l2', 8); g, _ = guarda(o, 'ciudad'); datos['grupos']['ciudad'] = g
if toca('cerros'):
    antes = list(E.collection.objects)
    def fbm(X, Y, sem):
        r = np.random.default_rng(sem); z = 0
        for k in range(6):
            for _ in range(3): a = r.uniform(0, 2 * np.pi); f = .012 * 1.95 ** k; z = z + .55 ** k * np.sin((X * np.cos(a) + Y * np.sin(a)) * f * 2 * np.pi / 1.6 + r.uniform(0, 6.3)) * .55
        return z
    for s, sem in ((1, 3), (-1, 8)):
        xs = np.linspace(-260, 260, 131); ys = np.linspace(0, 190, 60); X, Y = np.meshgrid(xs, ys, indexing='ij'); d = Y - 6 + 9 * np.sin(X * .035 + sem) - 14 * np.exp(-(X / 16) ** 2); Z = -1.2 + np.clip(d / 40, 0, 1) ** .8 * (15 + 11 * fbm(X, Y, sem)) * (1 - .82 * np.exp(-(X / 15) ** 2)); Z = np.maximum(Z, -1.2)
        V = np.stack([X, s * (100 + Y), Z], -1).reshape(-1, 3); ny = len(ys); F = [(i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1) for i in range(len(xs) - 1) for j in range(ny - 1)]
        me = bpy.data.meshes.new('cerro'); me.from_pydata(V.tolist(), [], F if s > 0 else [f[::-1] for f in F]); me.materials.append(CERRO); [setattr(f, 'use_smooth', True) for f in me.polygons]; E.collection.objects.link(bpy.data.objects.new('cerro', me))
    o = grupo(antes); o.name = 'cerros'; esconde([o]); quita_luces(); cielo(1.); hornea(o, 'l2', 8); g, _ = guarda(o, 'cerros'); datos['grupos']['cerros'] = g
json.dump(datos, open(OUT + '/mundo.json', 'w')); print(f'listo en {time.time() - T0:.0f} s', flush=True)
