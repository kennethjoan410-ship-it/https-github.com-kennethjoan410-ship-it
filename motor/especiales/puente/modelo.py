"""El puente en 3D, con medidas reales (1 unidad = 10 m): torres, cables, calle, faroles y la persona del teléfono.
   Lo usan puente3d.py (imágenes con Cycles) y mundo.py (la versión con la luz ya calculada para mover la cámara adentro)."""
import bpy, math
import numpy as np
from mathutils import Vector, Matrix, Euler
bpy.ops.wm.read_factory_settings(use_empty=True)
E = bpy.context.scene
TORRE, ALTO, LADO = 64.0, 22.7, 34.3          # torres a ±640 m, 227 m de alto, tramos de 343 m
XC = 1.37                                      # cables a 13.7 m del centro
piso = lambda y: 7.95 - 0.62 * min(1.0, abs(y) / TORRE) ** 2 if abs(y) <= TORRE else 7.33 - (abs(y) - TORRE) * 0.012
TRAMO0 = -TORRE - LADO
suelo = piso                                   # la calle va por tramos rectos, cada uno con su inclinación
def cable(y):
    a = abs(y)
    if a <= TORRE: return 8.32 + (ALTO + .12 - 8.32) * (a / TORRE) ** 2
    u = (a - TORRE) / LADO
    return (ALTO + .12) + (7.35 - ALTO - .12) * u - 1.35 * 4 * u * (1 - u) * .5

# ---------------------------------------------------------------- materiales
def mat(n, color, rug=.5, metal=0., emite=None, fuerza=0., rel=None):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if emite: b.inputs['Emission Color'].default_value = (*emite, 1); b.inputs['Emission Strength'].default_value = fuerza
    if rel:
        c = t.nodes.new('ShaderNodeTexCoord'); no = t.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = rel[0]; no.inputs['Detail'].default_value = 5
        t.links.new(c.outputs['Object'], no.inputs['Vector'])
        r = t.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = rug - rel[1]; r.inputs['To Max'].default_value = rug + rel[1]; t.links.new(no.outputs['Fac'], r.inputs['Value']); t.links.new(r.outputs['Result'], b.inputs['Roughness'])
        bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = rel[2]; bu.inputs['Distance'].default_value = .02; t.links.new(no.outputs['Fac'], bu.inputs['Height']); t.links.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m
NARANJA = mat('naranja', (.62, .105, .035), .46, 0, rel=(3.0, .1, .12))
CABLE = mat('cable', (.62, .12, .045), .5)
ASFALTO = mat('asfalto', (.010, .011, .014), .22, 0, rel=(7.0, .17, .10))
ACERA = mat('acera', (.10, .09, .085), .7)
PINTURA = mat('pintura', (.75, .74, .68), .5, emite=(.9, .85, .7), fuerza=.05)
AMARILLA = mat('amarilla', (.8, .45, .05), .5, emite=(1, .6, .1), fuerza=.08)
FOCO = mat('foco', (1, .7, .4), .5, emite=(1.0, .56, .2), fuerza=90)
ROJO = mat('rojo', (1, .05, .03), .5, emite=(1.0, .03, .015), fuerza=260)
OSCURO = mat('oscuro', (.012, .012, .016), .6)
ROPA = mat('ropa', (.036, .036, .046), .9, 0, rel=(38., .05, .25))
ROPA2 = mat('ropa2', (.014, .018, .034), .85, 0, rel=(50., .05, .25))
ZAPATO = mat('zapato', (.45, .44, .42), .5)
PIEL = mat('piel', (.30, .17, .11), .55)
PELO = mat('pelo', (.012, .009, .008), .45, 0, rel=(90., .1, .6))
PANTALLA = mat('pantalla', (.6, .8, 1), .4, emite=(.62, .82, 1), fuerza=9)
AGUA = mat('agua', (.004, .010, .018), .12, 0, rel=(.55, .06, .6))

# ---------------------------------------------------------------- piezas: muchas cajas en una sola malla
QV = np.array([(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)], float) / 2
QF = np.array([(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
PASO = 0.                                      # si no es 0, las caras largas se parten cada tanto: así la luz se puede guardar en las puntas
def _caja(t, paso):
    """las caras de una caja de tamaño t, partidas en cuadros de paso"""
    if not paso or max(t) <= paso: return QV * np.array(t), QF
    V, F, n = [], [], 0
    for e in range(3):
        u, v = (e + 1) % 3, (e + 2) % 3; nu, nv = max(1, math.ceil(t[u] / paso - .01)), max(1, math.ceil(t[v] / paso - .01)); a, b = np.meshgrid(np.linspace(-.5, .5, nu + 1), np.linspace(-.5, .5, nv + 1), indexing='ij')
        for s in (-1, 1):
            q = np.zeros((a.size, 3)); q[:, e] = s * .5 * t[e]; q[:, u] = a.ravel() * t[u]; q[:, v] = b.ravel() * t[v]; V.append(q); i = (np.arange(nu)[:, None] * (nv + 1) + np.arange(nv)).ravel() + n
            F.append(np.stack([i, i + nv + 1, i + nv + 2, i + 1] if s > 0 else [i, i + 1, i + nv + 2, i + nv + 1], 1)); n += a.size
    return np.concatenate(V), np.concatenate(F)
def cajas(nombre, L, m, bisel=0., paso=None):
    """L: lista de (centro, tamaño, matriz 3x3 o None)"""
    V, F, n = [], [], 0
    for c, t, r in L:
        q, f = _caja(t, PASO if paso is None else paso)
        if r is not None: q = q @ np.array(r).T
        F.append(f + n); V.append(q + np.array(c)); n += len(q)
    me = bpy.data.meshes.new(nombre); me.from_pydata(np.concatenate(V).tolist(), [], np.concatenate(F).tolist()); me.update()
    o = bpy.data.objects.new(nombre, me); o.data.materials.append(m); E.collection.objects.link(o)
    if bisel:
        if PASO: import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 2; b.limit_method = 'ANGLE'
    return o
def tubo(nombre, P, r, m, k=10):
    c = bpy.data.curves.new(nombre, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = max(1, k // 4); s = c.splines.new('POLY'); s.points.add(len(P) - 1)
    for i, p in enumerate(P): s.points[i].co = (*p, 1)
    c.materials.append(m); o = bpy.data.objects.new(nombre, c); E.collection.objects.link(o); return o

# ---------------------------------------------------------------- las dos torres
TRAMOS = [(7.0, 11.35, .98, 1.55), (11.35, 15.1, .88, 1.36), (15.1, 18.45, .78, 1.18), (18.45, 22.2, .68, 1.0)]   # z0, z1, ancho x, fondo y: se adelgaza por pisos
VIGAS = [(11.35, 1.35), (15.1, 1.2), (18.45, 1.1), (21.55, 1.5)]
def torre(y):
    L, D = [], []
    for s in (-1, 1):
        x = s * XC
        L.append(((x, y, 3.2), (1.12, 1.75, 7.7), None))
        for z0, z1, a, f in TRAMOS:
            L.append(((x, y, (z0 + z1) / 2), (a, f, z1 - z0 + .12), None))
            for k in (-1, 0, 1):                                      # costillas verticales de la fachada
                for g in (-1, 1): D.append(((x + k * a * .3, y + g * (f / 2 + .035), (z0 + z1) / 2 + .05), (a * .17, .07, z1 - z0 - .35), None))
            for k in (-1, 0, 1):
                D.append(((x + s * (a / 2 + .03), y + k * f * .3, (z0 + z1) / 2 + .05), (.06, f * .17, z1 - z0 - .35), None))
            L.append(((x, y, z1 - .02), (a + .16, f + .16, .2), None)); L.append(((x, y, z1 + .16), (a + .02, f + .02, .22), None))
        L.append(((x, y, 22.4), (.62, 1.0, .5), None)); L.append(((x, y, 22.75), (.44, .72, .35), None))
    for zi, (z, h) in enumerate(VIGAS):
        a = 2 * XC - .5; f = .95 - .1 * zi
        L.append(((0, y, z), (a, f, h), None)); L.append(((0, y, z + h / 2 + .06), (a, f + .14, .14), None)); L.append(((0, y, z - h / 2 - .05), (a, f + .1, .12), None))
        for k in range(-4, 5):                                          # el dibujo de rayitas de las vigas
            for g in (-1, 1): D.append(((k * .24, y + g * (f / 2 + .03), z), (.1, .07, h * (.86 - .05 * abs(k))), None))
        for s in (-1, 1):                                               # esquinas escalonadas del portal
            for j in range(3): L.append(((s * (XC - .55 - .13 * j), y, z - h / 2 - .12 - .13 * (2 - j)), (.2, f * .92, .26 + .0 * j), None))
    cajas('torre', L, NARANJA, .035); cajas('costillas', D, NARANJA, .015)
    for s in (-1, 1): cajas('baliza', [((s * XC, y, 23.05), (.1, .1, .12), None)], ROJO)
LUZ = []                                       # dónde alumbra cada farol
def arma(agua=True):
    """pone en la escena todo el puente"""
    for y in (-TORRE, TORRE): torre(y)

    # ---------------------------------------------------------------- cables y péndolas
    ys = np.linspace(-TORRE - LADO, TORRE + LADO, 420)
    for s in (-1, 1):
        tubo('cable', [(s * XC, y, cable(y)) for y in ys], .052, CABLE, 16)
        tubo('mano', [(s * (XC - .035), y, cable(y) + .13) for y in ys], .006, CABLE, 4)
    P = []
    for i in range(-64, 65):
        y = i * 1.524
        if abs(abs(y) - TORRE) < 1.0: continue
        for s in (-1, 1):
            for g in (-.028, .028): z0, z1 = piso(y) - .1, cable(y); P.append(((s * XC, y + g, (z0 + z1) / 2), (.017, .017, z1 - z0), None))
            P.append(((s * XC, y, cable(y)), (.15, .12, .15), None))
    cajas('pendolas', P, CABLE)

    # ---------------------------------------------------------------- la calle, las barandas y la viga de abajo
    yy = np.arange(-TORRE - LADO, TORRE + LADO, 1.524)
    A, B, C, R, V, M = [], [], [], [], [], []
    for y in yy:
        z = (piso(y) + piso(y + 1.524)) / 2; m = (piso(y + 1.524) - piso(y)) / 1.524; r = Euler((math.atan(m), 0, 0)).to_matrix(); A.append(((0, y + .762, z - .05), (1.92, 1.53, .1), r))
        for s in (-1, 1):
            B.append(((s * 1.17, y + .762, z - .02), (.42, 1.53, .09), r))
            R.append(((s * .975, y + .762, z + .055), (.03, 1.53, .035), r)); R.append(((s * 1.5, y + .762, z + .135), (.024, 1.53, .02), r)); R.append(((s * 1.5, y + .762, z + .02), (.02, 1.53, .02), r))
            for k in range(12): R.append(((s * 1.5, y + .0635 + k * .127, z + m * (.0635 + k * .127 - .762) + .075), (.011, .011, .12), None))
            V.append(((s * XC, y + .762, z - .16), (.09, 1.53, .1), r)); V.append(((s * XC, y + .762, z - .84), (.09, 1.53, .1), r)); V.append(((s * XC, y, z - .5), (.06, .07, .7), None))
            q = math.atan2(.7, 1.524) * (1 if round(y / 1.524) % 2 else -1); V.append(((s * XC, y + .762, z - .5), (.05, 1.68, .06), Euler((q, 0, 0)).to_matrix()))
        V.append(((0, y, z - .2), (2.8, .07, .16), None)); V.append(((0, y, z - .84), (2.8, .06, .08), None))
        for x in (-.60, -.21, .21, .60): C.append(((x, y + .4, z + m * (.4 - .762) + .003), (.012, .46, .004), r))
    cajas('calle', A, ASFALTO); cajas('acera', B, ACERA); cajas('baranda', R, NARANJA); cajas('viga', V, NARANJA); cajas('rayas', C, PINTURA)

    # ---------------------------------------------------------------- faroles
    F, G = [], []; LUZ.clear()
    for i in range(-21, 22):
        y = i * 4.572 + 1.2
        if abs(abs(y) - TORRE) < 1.6: continue
        z = piso(y)
        for s in (-1, 1):
            F += [((s * 1.03, y, z + .42), (.026, .026, .86), None), ((s * 1.03, y, z + .06), (.06, .06, .14), None), ((s * .95, y, z + .86), (.2, .02, .022), None), ((s * .87, y, z + .84), (.13, .07, .035), None)]
            G.append(((s * .87, y, z + .812), (.1, .05, .02), None)); LUZ.append((s * .87, y, z + .78))
    cajas('postes', F, NARANJA); cajas('focos', G, FOCO)

    # ---------------------------------------------------------------- agua, colinas
    if not agua: return
    bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, 0)); bpy.context.object.data.materials.append(AGUA)

def luz(tipo, p, energia, color, tam=.1, hacia=None, cono=None, suave=.6):
    l = bpy.data.lights.new('l', tipo); l.energy = energia; l.color = color
    if tipo == 'POINT': l.shadow_soft_size = tam
    if tipo == 'SPOT': l.shadow_soft_size = tam; l.spot_size = cono; l.spot_blend = suave
    if tipo == 'AREA': l.size = tam
    o = bpy.data.objects.new('l', l); o.location = p
    if hacia is not None: o.rotation_euler = (Vector(hacia) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    E.collection.objects.link(o); return o
def persona(y, x=0., h=.172):
    """persona de espaldas, mirando hacia arriba, con sudadera de capucha: se esculpe con bolitas que se funden (metabolas)"""
    z = suelo(y); k = h / 1.72; pt = lambda a, b, c: (x + a * k, y + b * k, z + c * k); esc = 40.
    def masa(nombre, partes, m, res=.018):
        """partes: ('b', (x,y,z), r, (ex,ey,ez)) o ('l', p0, p1, r0, r1): se funden entre sí y quedan como tela"""
        mb = bpy.data.metaballs.new(nombre); mb.resolution = mb.render_resolution = res * esc; o = bpy.data.objects.new(nombre, mb); E.collection.objects.link(o); mb.threshold = .35
        def bola(p, r, e=(1, 1, 1)):
            q = mb.elements.new(type='ELLIPSOID'); q.co = [v * esc for v in p]; q.radius = r * esc * 1.55; q.size_x, q.size_y, q.size_z = e; q.stiffness = 2.2
        for t in partes:
            if t[0] == 'b': bola(t[1], t[2], t[3])
            else:
                p0, p1 = np.array(t[1], float), np.array(t[2], float); n = max(3, int(np.linalg.norm(p1 - p0) / (min(t[3], t[4]) * .45)))
                for i in range(n + 1): u = i / n; bola(p0 + (p1 - p0) * u, t[3] + (t[4] - t[3]) * u)
        o.scale = (k / esc,) * 3; o.location = (x, y, z); mb.materials.append(m); return o
    # pantalón: el peso en la pierna derecha, la otra un poco adelante
    masa('pantalon', [('l', (.085, 0, .90), (.105, .015, .50), .092, .070), ('l', (.105, .015, .50), (.112, -.02, .085), .070, .062), ('l', (-.085, 0, .90), (-.125, .06, .50), .092, .070), ('l', (-.125, .06, .50), (-.155, .045, .085), .070, .062), ('b', (0, .0, .93), .12, (1, .8, .7))], ROPA2)
    masa('zapatos', [('l', (.112, -.045, .04), (.135, .15, .035), .045, .038), ('l', (-.157, .02, .04), (-.19, .21, .035), .045, .038)], ZAPATO)
    # sudadera floja con capucha atrás, un brazo colgado y el otro sosteniendo el teléfono
    masa('sudadera', [('b', (0, 0, .95), .135, (1.15, .85, .75)), ('b', (0, 0, 1.08), .14, (1.08, .85, 1)), ('b', (0, .0, 1.24), .145, (1.12, .82, 1)), ('b', (0, -.005, 1.37), .12, (1.35, .8, .8)),
                      ('b', (.15, -.005, 1.39), .075, (1, 1, 1)), ('b', (-.15, -.005, 1.39), .075, (1, 1, 1)), ('b', (0, -.01, 1.47), .07, (1.1, 1, .8)),
                      ('l', (.185, -.005, 1.37), (.245, -.02, 1.12), .066, .056), ('l', (.245, -.02, 1.12), (.255, .04, .88), .056, .046),
                      ('l', (-.185, -.005, 1.37), (-.255, .03, 1.13), .066, .056), ('l', (-.255, .03, 1.13), (-.16, .22, 1.17), .056, .044),
                      ('b', (0, -.095, 1.435), .085, (1.15, .62, .75)), ('b', (0, -.105, 1.37), .065, (1.1, .6, .9)), ('l', (-.085, -.04, 1.485), (.085, -.04, 1.485), .042, .042)], ROPA)
    masa('piel', [('l', (.258, .05, .85), (.258, .065, .765), .030, .030), ('l', (-.15, .25, 1.18), (-.125, .31, 1.215), .030, .030), ('l', (0, .0, 1.46), (0, .012, 1.56), .050, .050)], PIEL)
    cab = Matrix.Translation(pt(0, .012, 1.655)) @ Matrix.Rotation(math.radians(-17), 4, 'X')     # mira hacia arriba
    def bola(r, e, dz=(0, 0, 0), m=PIEL):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r * k, segments=32, ring_count=20); o = bpy.context.object; o.matrix_world = cab @ Matrix.Translation([q * k for q in dz]) @ Matrix.Diagonal((*e, 1)); o.data.materials.append(m)
        for g in o.data.polygons: g.use_smooth = True
        return o
    bola(.094, (.90, 1.06, 1.18)); bola(.103, (.99, 1.06, 1.10), (0, -.016, .032), PELO); bola(.07, (1.05, .8, .9), (0, -.05, -.045), PELO)
    for s_ in (-1, 1): bola(.021, (.6, 1.1, 1.5), (s_ * .093, .008, -.012))
    cajas('telefono', [(pt(-.105, .345, 1.27), (.074 * k, .009 * k, .15 * k), Euler((math.radians(-28), 0, math.radians(8))).to_matrix())], OSCURO)
    cajas('pantalla', [(pt(-.105, .338, 1.268), (.066 * k, .004 * k, .138 * k), Euler((math.radians(-28), 0, math.radians(8))).to_matrix())], PANTALLA)
    return pt
