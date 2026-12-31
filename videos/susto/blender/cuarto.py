"""Cuarto de Don Chepe, de noche. Modela el cuarto y calcula en Cycles la luz que rebota (una imagen de luz por cada fuente).
   uso: python -I cuarto.py <carpeta de salida> [modelo|luz|vista] …
   Medidas en metros con los ejes de la página: x a la derecha, y arriba, z hacia la cámara. En Blender: (x, -z, y)."""
import bpy, bmesh, sys, math, json, os, random
import numpy as np
from mathutils import Vector, Matrix, noise
SAL = sys.argv[1]; HACER = sys.argv[2:] or ['modelo']
os.makedirs(SAL, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
V = lambda x, y, z: Vector((x, -z, y))
# ---------- materiales: solo el color promedio; el dibujo fino se pinta en la página ----------
COL = dict(piso=(.36, .27, .20), zocalo=(.050, .190, .205), pared=(.60, .49, .35), raya=(.62, .30, .06), techo=(.20, .125, .075), viga=(.150, .080, .042), marco=(.30, .150, .062), madera=(.33, .165, .070),
           colcha=(.40, .10, .13), sabana=(.70, .66, .58), almohada=(.72, .69, .62), tapete=(.38, .16, .12), metal=(.42, .44, .47), laton=(.62, .40, .13), cuadro=(.10, .058, .034), barro=(.42, .17, .085), oscuro=(.020, .018, .020), cocina=(.55, .42, .26), pasta=(.60, .10, .06), hoja=(.05, .16, .05), tela=(.06, .12, .24), papel=(.70, .62, .46))
MAT = {}
def mat(n):
    if n not in MAT:
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*COL[n], 1); b.inputs['Roughness'].default_value = .75 if n not in ('metal', 'laton') else .35
        MAT[n] = m
    return MAT[n]
PIEZAS = []
def obj(n, me, m, suave=False):
    o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); me.materials.clear(); me.materials.append(mat(m)); PIEZAS.append(o)
    if suave:
        for p in me.polygons: p.use_smooth = True
    return o
def aplica(o):
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    o.select_set(False); return o
def caja(n, m, x0, x1, y0, y1, z0, z1, bisel=.008, seg=3, rot=None, piv=None, ondas=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = V(x0 + (v.co.x + .5) * (x1 - x0), y0 + (v.co.z + .5) * (y1 - y0), z0 + (.5 - v.co.y) * (z1 - z0))
    if rot:
        p = V(*piv); bmesh.ops.rotate(bm, verts=bm.verts, cent=p, matrix=rot)
    me = bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o = obj(n, me, m)
    if ondas:
        s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = ondas
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(bisel, .49 * min(x1 - x0, y1 - y0, z1 - z0)); b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = True
    for p in me.polygons: p.use_smooth = bool(bisel)   # las cajas sin bisel van planas: si no, la luz se dobla en las orillas de la pared
    aplica(o)
    if m in VETA: veta(o)
    return o
def torno(n, m, perfil, x, y, z, lados=40, eje='y'):
    """perfil: [(radio, alto), …] de abajo hacia arriba"""
    bm = bmesh.new(); an = []
    for r, h in perfil:
        an.append([bm.verts.new((r * math.cos(a), r * math.sin(a), h)) for a in [2 * math.pi * k / lados for k in range(lados)]])
    for a, b in zip(an, an[1:]):
        for k in range(lados): bm.faces.new((a[k], a[(k + 1) % lados], b[(k + 1) % lados], b[k]))
    if perfil[0][0] > 1e-4: bm.faces.new(an[0][::-1])
    if perfil[-1][0] > 1e-4: bm.faces.new(an[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o = obj(n, me, m, True)
    if eje == 'x': o.matrix_world = Matrix.Translation(V(x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    elif eje == 'z': o.matrix_world = Matrix.Translation(V(x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    else: o.matrix_world = Matrix.Translation(V(x, y, z))
    s = o.modifiers.new('e', 'EDGE_SPLIT'); s.split_angle = math.radians(50); aplica(o)
    if m in VETA: veta(o, 2)
    return o
def tubo(n, m, pts, r, lados=12):
    cu = bpy.data.curves.new(n, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*V(*q), 1)
    sp.use_endpoint_u = True; sp.order_u = 4; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.use_fill_caps = True; cu.resolution_u = 8
    t = bpy.data.objects.new(n, cu); sc.collection.objects.link(t); me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); o = obj(n, me, m, True); veta(o) if m in VETA else None; return o
rnd = random.Random(7); rv = random.Random(11); VETA = ('madera', 'marco', 'viga', 'techo', 'zocalo')
def veta(o, eje=None):
    """dibujo de la madera: u corre a lo largo de la pieza (metros), v a lo ancho; cada pieza empieza en otro lugar de la tabla"""
    me = o.data; co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.zeros(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', vi)
    ej = int(np.argmax(co.max(0) - co.min(0))) if eje is None else eje; a, b = [k for k in range(3) if k != ej]; uv = me.uv_layers.new(name='dibujo'); D = np.c_[co[vi, ej] + rv.random() * 9, co[vi, a] + co[vi, b] * .83 + rv.random() * 9].astype(np.float32); uv.data.foreach_set('uv', D.ravel())
# ---------- medidas del cuarto ----------
X0, X1, Z0, Z1, ALTO, GR = -2.0, 2.0, -2.3, 2.6, 2.75, .22
VZ0, VZ1, VY0, VY1 = -.62, .72, .82, 2.22          # hueco de la ventana (pared izquierda)
PX0, PX1, PY1 = .78, 1.62, 1.92                    # hueco de la puerta (pared del fondo)
ZOC = .98                                          # hasta dónde llega la pintura de abajo
def pared_x(x, z0, z1, huecos, fuera):
    """pared a lo largo de z en x, con huecos [(z0,z1,y0,y1)]; en cuadros para que la luz se calcule bien"""
    zs = sorted({z0, z1, *[h[0] for h in huecos], *[h[1] for h in huecos]}); ys = sorted({0, ZOC, ALTO + .10, *[h[2] for h in huecos], *[h[3] for h in huecos]})
    for a, b in zip(zs, zs[1:]):
        for c, d in zip(ys, ys[1:]):
            if any(h[0] <= a and b <= h[1] and h[2] <= c and d <= h[3] for h in huecos): continue
            caja('muro', 'zocalo' if d <= ZOC + 1e-6 else 'pared', min(x, x + fuera), max(x, x + fuera), c, d, a, b, bisel=0)
def pared_z(z, x0, x1, huecos, fuera):
    xs = sorted({x0, x1, *[h[0] for h in huecos], *[h[1] for h in huecos]}); ys = sorted({0, ZOC, ALTO + .10, *[h[2] for h in huecos], *[h[3] for h in huecos]})
    for a, b in zip(xs, xs[1:]):
        for c, d in zip(ys, ys[1:]):
            if any(h[0] <= a and b <= h[1] and h[2] <= c and d <= h[3] for h in huecos): continue
            caja('muro', 'zocalo' if d <= ZOC + 1e-6 else 'pared', a, b, c, d, min(z, z + fuera), max(z, z + fuera), bisel=0)
def cuarto():
    caja('piso', 'piso', X0, X1, -.08, 0, Z0 - 2.6, Z1, bisel=0)
    pared_x(X0, Z0, Z1, [(VZ0, VZ1, VY0, VY1)], -GR); pared_x(X1, Z0, Z1, [], GR)
    pared_z(Z0, X0, X1, [(PX0, PX1, 0, PY1)], -.16); pared_z(Z1, X0, X1, [], .16)
    # raya mostaza donde cambia la pintura
    e = .004
    for a, b in ((Z0, VZ0), (VZ1, Z1)): caja('raya', 'raya', X0, X0 + e, ZOC - .018, ZOC + .018, a, b, bisel=0)
    caja('raya', 'raya', X1 - e, X1, ZOC - .018, ZOC + .018, Z0, Z1, bisel=0)
    for a, b in ((X0, PX0 - .09), (PX1 + .09, X1)): caja('raya', 'raya', a, b, ZOC - .018, ZOC + .018, Z0, Z0 + e, bisel=0)
    # zoclo de madera
    caja('zoclo', 'viga', X0, X0 + .018, 0, .085, Z0, Z1, .005); caja('zoclo', 'viga', X1 - .018, X1, 0, .085, Z0, Z1, .005)
    for a, b in ((X0, PX0 - .09), (PX1 + .09, X1)): caja('zoclo', 'viga', a, b, 0, .085, Z0, Z0 + .018, .005)
    # techo de tablas y vigas redondas, como de casa vieja
    n = 15
    for k in range(n):
        a = X0 + (X1 - X0) * k / n; caja('tabla', 'techo', a + .002, a + (X1 - X0) / n - .002, ALTO + .06 + .004 * rnd.random(), ALTO + .09, Z0 - .1, Z1, .004, 2)
    caja('tapa', 'techo', X0 - GR, X1 + GR, ALTO + .09, ALTO + .16, Z0 - .2, Z1 + .2, bisel=0)
    for z in (-1.95, -1.05, -.12, .82, 1.78):
        p = [(X0 - .02 + (X1 - X0 + .04) * i / 9, ALTO - .035 + .012 * math.sin(i * 1.7 + z * 5), z + .012 * math.sin(i * 2.3 + z)) for i in range(10)]; tubo('viga', 'viga', p, .072 + .008 * rnd.random())
def ventana():
    # marco hondo, repisa de madera y dos hojas: una cerrada y otra abierta por el viento
    m = 'marco'; a = X0 - .13; b = X0 - .06
    caja('v', m, X0 - GR, X0 + .035, VY0 - .045, VY0 + .006, VZ0 - .09, VZ1 + .09, .012)
    for z0, z1 in ((VZ0, VZ0 + .055), (VZ1 - .055, VZ1)): caja('v', m, a, b, VY0, VY1, z0, z1)
    caja('v', m, a, b, VY1 - .055, VY1, VZ0, VZ1); caja('v', m, a, b, VY0, VY0 + .045, VZ0, VZ1)
    # contramarco por dentro
    for z0, z1 in ((VZ0 - .085, VZ0 + .008), (VZ1 - .008, VZ1 + .085)): caja('v', m, X0 - .01, X0 + .022, VY0 - .02, VY1 + .085, z0, z1, .007)
    caja('v', m, X0 - .01, X0 + .026, VY1 - .008, VY1 + .095, VZ0 - .10, VZ1 + .10, .007)
def hoja(zb, sg, ang):
    """hoja con 2 x 3 vidrios. zb: donde está la bisagra; sg: hacia dónde crece; ang: cuánto abre hacia adentro"""
    w = (VZ1 - VZ0) / 2 - .056; h0 = VY0 + .047; h1 = VY1 - .057; g = .034; x = X0 - .098; P = []
    def pz(z0, z1, y0, y1, gr=.016): P.append(caja('hoja', 'marco', x - gr, x + gr, y0, y1, min(z0, z1), max(z0, z1), .005, 2))
    s = lambda q: zb + sg * q
    pz(s(0), s(g), h0, h1); pz(s(w - g), s(w), h0, h1); pz(s(0), s(w), h0, h0 + g); pz(s(0), s(w), h1 - g, h1)
    for k in (1, 2): pz(s(g), s(w - g), h0 + (h1 - h0) * k / 3 - .010, h0 + (h1 - h0) * k / 3 + .010, .010)
    pz(s(w / 2 - .010), s(w / 2 + .010), h0, h1, .010)
    R_ = Matrix.Translation(V(x, 0, zb)) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Translation(-V(x, 0, zb))
    for o in P: o.data.transform(R_)
def puerta():
    for a, b in ((PX0 - .09, PX0 + .012), (PX1 - .012, PX1 + .09)): caja('p', 'marco', a, b, 0, PY1 + .09, Z0 - .17, Z0 + .026, .008)
    caja('p', 'marco', PX0 - .11, PX1 + .11, PY1 - .012, PY1 + .10, Z0 - .17, Z0 + .032, .008)
    # la puerta: abierta hacia el pasillo oscuro
    P = [caja('pt', 'zocalo', PX0 + .015, PX1 - .015, .012, PY1 - .016, Z0 - .135, Z0 - .095, .006)]
    for y0, y1 in ((.16, .80), (.95, 1.76)):
        P.append(caja('pt', 'zocalo', PX0 + .11, PX1 - .11, y0, y1, Z0 - .097, Z0 - .083, .010))
    P.append(torno('pt', 'laton', [(0, -.012), (.021, -.010), (.027, .006), (.021, .024), (0, .030)], PX0 + .075, .93, Z0 - .066, 24, 'z'))
    R_ = Matrix.Translation(V(PX1 - .015, 0, Z0 - .115)) @ Matrix.Rotation(math.radians(-68), 4, 'Z') @ Matrix.Translation(-V(PX1 - .015, 0, Z0 - .115))
    for o in P: o.data.transform(R_) if o.matrix_world == Matrix.Identity(4) else setattr(o, 'matrix_world', R_ @ o.matrix_world)
    # pasillo: paredes a oscuras y al fondo la cocina
    caja('ps', 'cocina', .20, .62, 0, 2.5, Z0 - 2.6, Z0 - .16, 0); caja('ps', 'cocina', 1.78, 2.0, 0, 2.5, Z0 - 2.6, Z0 - .16, 0); caja('ps', 'cocina', .2, 2.0, 0, 2.5, Z0 - 2.75, Z0 - 2.6, 0); caja('ps', 'techo', .2, 2.0, 2.45, 2.6, Z0 - 2.6, Z0 - .16, 0)
def cama():
    x0, x1, z0, z1 = -1.02, .06, Z0 + .05, -.72; m = 'madera'
    # cabecera con curva y bolitas
    for x in (x0 + .035, x1 - .035):
        torno('c', m, [(.030, 0), (.034, .03), (.028, .07), (.034, .12), (.034, .62), (.028, .66), (.034, .70), (.034, .98), (.026, 1.00), (.020, 1.02), (.036, 1.045), (.044, 1.075), (.036, 1.105), (0, 1.118)], x, 0, z0 + .02, 28)
        torno('c', m, [(.030, 0), (.034, .03), (.028, .07), (.034, .12), (.034, .40), (.026, .42), (.020, .435), (.036, .46), (.044, .49), (.036, .52), (0, .533)], x, 0, z1 - .03, 28)
    for y, g in ((.96, .026), (.60, .022), (.40, .022)): caja('c', m, x0 + .05, x1 - .05, y - g, y + g, z0 + .002, z0 + .038, .010)
    for k in range(7):
        x = x0 + .13 + k * (x1 - x0 - .26) / 6; torno('c', m, [(.012, .60), (.018, .66), (.012, .72), (.020, .80), (.012, .88), (.018, .92), (.012, .96)], x, 0, z0 + .02, 16)
    caja('c', m, x0 + .05, x1 - .05, .20, .34, z1 - .055, z1 - .012, .010)
    for x in (x0 + .012, x1 - .046): caja('c', m, x, x + .034, .19, .30, z0 + .04, z1 - .03, .008)
    caja('c', 'sabana', x0 + .05, x1 - .05, .27, .435, z0 + .05, z1 - .06, .045, 5)
    # almohada: caja inflada
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=40, y_segments=26, size=1)
    top = [v for v in bm.verts]; me = bpy.data.meshes.new('alm'); bm.to_mesh(me); bm.free(); n = len(me.vertices); P = np.zeros((n, 3)); me.vertices.foreach_get('co', P.ravel()); u, w = P[:, 0], P[:, 1]
    F = [list(p.vertices) for p in me.polygons]; alto = .088 * ((1 - np.abs(u) ** 3.2).clip(0) ** .5) * ((1 - np.abs(w) ** 3.2).clip(0) ** .5); ar = np.array([.010 * noise.noise(Vector((a * 2.6, b * 3.4, 3))) + .006 * noise.noise(Vector((a * 7, b * 5, 9))) for a, b in zip(u, w)]) * (alto / .088)
    q = 1 - .06 * np.abs(u * w); X = -.48 + .30 * u * q; Z = z0 + .30 + .185 * w * q + 0 * u
    A = np.c_[X, .455 + alto + ar, Z]; B = np.c_[X, .455 - alto * .42, Z]; Q = np.vstack([A, B]); me2 = bpy.data.meshes.new('almohada'); me2.from_pydata([V(*p) for p in Q], [], [f[::-1] for f in F] + [[i + n for i in f] for f in F]); o = obj('almohada', me2, 'almohada', True)
    bm = bmesh.new(); bm.from_mesh(me2); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0015); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me2); bm.free()
    o.data.transform(Matrix.Translation(V(-.48, .47, z0 + .3)) @ Matrix.Rotation(math.radians(4), 4, 'Z') @ Matrix.Rotation(math.radians(-14), 4, 'X') @ Matrix.Translation(-V(-.48, .47, z0 + .3)))
def colcha():
    """la colcha destapada, dejada caer con la tela de Blender: por eso las arrugas salen de verdad"""
    x0, x1, z0, z1 = -1.02, .06, Z0 + .05, -.72; G = f'{SAL}/colcha.npz'
    if os.path.exists(G):
        q = np.load(G); me = bpy.data.meshes.new('colcha'); n = q['co'].shape[0]; me.from_pydata(q['co'].tolist(), [], q['f'].tolist()); uv = me.uv_layers.new(name='dibujo'); uv.data.foreach_set('uv', q['uv'].ravel()); o = obj('colcha', me, 'colcha', True); return
    choque = []
    for a in ((x0 + .055, x1 - .055, .0, .435, z0 + .05, z1 - .06), (x0 - .3, x1 + 1.2, -.1, .0, z0 - .2, z1 + 1.2), (x0 + .05, x1 - .05, .0, .34, z1 - .055, z1 - .005)):
        c = caja('chq', 'sabana', *a, bisel=.03 if a[3] > .1 else 0, seg=4); PIEZAS.remove(c); m = c.modifiers.new('k', 'COLLISION'); c.collision.thickness_outer = .008; c.collision.cloth_friction = 22; choque.append(c)
    # un rollo donde alguien se acaba de levantar
    r = torno('chq', 'sabana', [(0, 0), (.10, .02), (.12, .10), (.12, .52), (.09, .60), (0, .62)], -.80, .50, -1.20, 24, 'x'); PIEZAS.remove(r); r.modifiers.new('k', 'COLLISION'); r.collision.thickness_outer = .008; r.collision.cloth_friction = 15; choque.append(r)
    nx, nz = 96, 92; bm = bmesh.new(); w, l = 1.42, 1.16; vs = [[bm.verts.new(V(-.46 + w * (i / (nx - 1) - .5), .66 + .05 * math.sin(i * .23) * math.sin(j * .19) + .02 * math.sin(i * .6 + j * .4), -1.10 + l * (j / (nz - 1) - .5))) for i in range(nx)] for j in range(nz)]
    for j in range(nz - 1):
        for i in range(nx - 1): bm.faces.new((vs[j][i], vs[j + 1][i], vs[j + 1][i + 1], vs[j][i + 1]))
    me = bpy.data.meshes.new('colcha'); bm.to_mesh(me); bm.free(); uv = me.uv_layers.new(name='dibujo')
    for lp in me.loops: k = lp.vertex_index; uv.data[lp.index].uv = ((k % nx) / (nx - 1), (k // nx) / (nz - 1))
    o = obj('colcha', me, 'colcha', True); c = o.modifiers.new('t', 'CLOTH'); s = c.settings; s.quality = 8; s.mass = .45; s.tension_stiffness = 22; s.compression_stiffness = 22; s.shear_stiffness = 8; s.bending_stiffness = 1.6; s.air_damping = 2; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .007; c.collision_settings.distance_min = .006; c.collision_settings.collision_quality = 4
    c.point_cache.frame_start = 1; c.point_cache.frame_end = 70; sc.frame_start = 1; sc.frame_end = 70
    for f in range(1, 71): sc.frame_set(f)
    d = bpy.context.evaluated_depsgraph_get(); m2 = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear(); o.data = m2; m2.materials.clear(); m2.materials.append(mat('colcha'))
    for q in choque: bpy.data.objects.remove(q)
    so = o.modifiers.new('g', 'SOLIDIFY'); so.thickness = .014; so.offset = 1; su = o.modifiers.new('s', 'SUBSURF'); su.levels = 1; aplica(o)
    for p in o.data.polygons: p.use_smooth = True
    me = o.data; co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); uv = np.zeros(len(me.loops) * 2, np.float32); me.uv_layers['dibujo'].data.foreach_get('uv', uv); np.savez_compressed(G, co=co.reshape(-1, 3), f=np.array([list(p.vertices) for p in me.polygons], np.int32), uv=uv.reshape(-1, 2))
def buro():
    x0, x1, z0, z1 = .14, .56, Z0 + .04, Z0 + .42; m = 'madera'
    for x in (x0 + .028, x1 - .028):
        for z in (z0 + .028, z1 - .028): torno('b', m, [(.014, 0), (.020, .10), (.024, .30), (.024, .46)], x, 0, z, 18)
    caja('b', m, x0, x1, .455, .488, z0 - .005, z1 + .012, .012); caja('b', m, x0 + .015, x1 - .015, .30, .455, z0 + .015, z1 - .012, .006); caja('b', m, x0 + .04, x1 - .04, .325, .435, z1 - .014, z1 + .002, .006)
    torno('b', 'laton', [(0, -.004), (.013, 0), (.016, .012), (0, .022)], (x0 + x1) / 2, .38, z1 + .002, 18, 'z').matrix_world = Matrix.Translation(V((x0 + x1) / 2, .38, z1 + .002)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    # despertador de campanas (la carátula, a las 3:07, la pinta la página)
    x, y, z = .285, .488, Z0 + .25; e = 'z'
    torno('rel', 'pasta', [(0, -.030), (.050, -.028), (.060, -.016), (.0625, 0), (.0625, .012), (.058, .020), (.054, .021)], x, y + .078, z, 48, e).matrix_world = Matrix.Translation(V(x, y + .078, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    torno('rel', 'papel', [(0, .0125), (.0545, .0125), (.0545, .0135)], x, y + .078, z, 48, e).matrix_world = Matrix.Translation(V(x, y + .078, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    for sx in (-1, 1):
        o = torno('rel', 'laton', [(.030, 0), (.029, .009), (.021, .019), (.009, .024), (0, .025)], 0, 0, 0, 28); o.matrix_world = Matrix.Translation(V(x + sx * .036, y + .134, z - .004)) @ Matrix.Rotation(sx * math.radians(26), 4, 'Y')
        o = torno('rel', 'metal', [(.005, 0), (.004, .040), (.007, .046)], 0, 0, 0, 12); o.matrix_world = Matrix.Translation(V(x + sx * .058, y - .002, z)) @ Matrix.Rotation(-sx * math.radians(32), 4, 'Y')
    tubo('rel', 'metal', [(x - .030, y + .150, z - .004), (x - .024, y + .182, z - .004), (x, y + .194, z - .004), (x + .024, y + .182, z - .004), (x + .030, y + .150, z - .004)], .0032, 8)
def figura():
    """abrigo colgado y sombrero en la repisa: de día no es nada, de noche parece alguien parado"""
    caja('rep', 'madera', X1 - .235, X1 - .002, 1.600, 1.622, -1.42, -.42, .006)
    for z in (-1.28, -.56): caja('rep', 'madera', X1 - .17, X1 - .004, 1.46, 1.602, z - .010, z + .010, .004)
    zc, y1, y0 = -1.02, 1.445, .40; nu, nv = 96, 64; bm = bmesh.new(); vs = []
    for j in range(nv):
        v = j / (nv - 1); w = np.interp(v, [0, .035, .11, .30, .60, 1], [.022, .075, .190, .178, .192, .240]); d = np.interp(v, [0, .04, .12, .30, 1], [.020, .040, .070, .082, .104]); fila = []
        for i in range(nu):
            a = 2 * math.pi * i / nu; pl = 1 + v * (.085 * math.sin(6 * a + 1.4 * v) + .055 * math.sin(11 * a + 2 + 2 * v)); c, q = math.cos(a), math.sin(a); z = zc + w * math.copysign(abs(c) ** .85, c) * pl; x = X1 - .034 - d + d * q * pl
            fila.append(bm.verts.new(V(min(x, X1 - .012), y1 - (y1 - y0) * v + .010 * math.sin(5 * a) * v, z)))
        vs.append(fila)
    for A, B in zip(vs, vs[1:]):
        for i in range(nu): bm.faces.new((A[i], A[(i + 1) % nu], B[(i + 1) % nu], B[i]))
    bm.faces.new(vs[0]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('abrigo'); bm.to_mesh(me); bm.free(); obj('abrigo', me, 'tela', True)
    for sg in (-1, 1): # mangas
        P = [(X1 - .10, y1 - .085, zc + sg * .165), (X1 - .115, y1 - .20, zc + sg * .222), (X1 - .125, y1 - .40, zc + sg * .244), (X1 - .150, y1 - .60, zc + sg * .236)]; tubo('manga', 'tela', P, .054, 16)
    for sg in (-1, 1): caja('cuello', 'tela', X1 - .150, X1 - .118, y1 - .105, y1 - .020, zc + sg * .022, zc + sg * .070, .010) if sg > 0 else caja('cuello', 'tela', X1 - .150, X1 - .118, y1 - .105, y1 - .020, zc - .070, zc - .022, .010)
    o = torno('sombrero', 'cuadro', [(.172, .012), (.176, .006), (.150, 0), (.104, .004), (.101, .012), (.097, .085), (.088, .112), (.060, .122), (0, .108)], 0, 0, 0, 56); o.matrix_world = Matrix.Translation(V(X1 - .118, 1.622, zc + .01)) @ Matrix.Rotation(math.radians(-5), 4, 'X')
    # varilla de la cortina con sus bolitas
    tubo('var', 'viga', [(X0 + .085, 2.372, VZ0 - .30), (X0 + .085, 2.368, .05), (X0 + .085, 2.372, VZ1 + .30)], .0125, 12)
    for z in (VZ0 - .31, VZ1 + .31): torno('var', 'viga', [(0, -.026), (.018, -.018), (.026, 0), (.018, .018), (0, .026)], X0 + .085, 2.372, z, 20)
    for z in (VZ0 - .22, VZ1 + .22): caja('var', 'laton', X0 - .002, X0 + .090, 2.352, 2.366, z - .008, z + .008, .003)
def cosas():
    # tapete, cubeta de la gotera, cuadros, perchero, cómoda con maceta y radio
    bm = bmesh.new(); nx, nz = 60, 40
    vs = [[bm.verts.new(V(-.62 + 1.42 * i / (nx - 1), .007 + .004 * noise.noise(Vector((i * .16, j * .2, 1))) + (.010 * max(0, noise.noise(Vector((i * .06, j * .07, 5)))) if 0 < j < nz - 1 else 0), -.58 + .92 * j / (nz - 1) + .010 * math.sin(i * .13))) for i in range(nx)] for j in range(nz)]
    for j in range(nz - 1):
        for i in range(nx - 1): bm.faces.new((vs[j][i], vs[j + 1][i], vs[j + 1][i + 1], vs[j][i + 1]))
    me = bpy.data.meshes.new('tapete'); bm.to_mesh(me); bm.free(); obj('tapete', me, 'tapete', True)
    torno('cubeta', 'metal', [(.098, 0), (.102, .006), (.104, .012), (.132, .225), (.140, .232), (.141, .242), (.133, .244), (.127, .236), (.099, .014), (0, .013)], -1.52, 0, -1.02, 44)
    for x, y, w, h, z, r in ((-.72, 1.62, .30, .38, Z0, -2), (-.28, 1.74, .22, .28, Z0, 3), (.38, 1.55, .20, .26, Z0, -1)):
        R_ = Matrix.Rotation(math.radians(r), 3, 'Y')
        for a in ((x - w / 2, x + w / 2, y + h / 2 - .026, y + h / 2), (x - w / 2, x + w / 2, y - h / 2, y - h / 2 + .026), (x - w / 2, x - w / 2 + .026, y - h / 2, y + h / 2), (x + w / 2 - .026, x + w / 2, y - h / 2, y + h / 2)): caja('cd', 'viga', *a, z + .004, z + .026, .005, 2, R_, (x, y, z))
        caja('foto', 'papel', x - w / 2 + .02, x + w / 2 - .02, y - h / 2 + .02, y + h / 2 - .02, z + .003, z + .012, 0, 1, R_, (x, y, z))
    # perchero en la pared derecha
    caja('per', 'madera', X1 - .028, X1 - .002, 1.40, 1.48, -1.25, -.45, .008)
    for z in (-1.10, -.85, -.60): torno('per', 'madera', [(.010, 0), (.010, .05), (.018, .062), (.016, .078), (0, .084)], X1 - .03, 1.435, z, 16, 'x').matrix_world = Matrix.Translation(V(X1 - .02, 1.435, z)) @ Matrix.Rotation(-math.pi / 2, 4, 'Y')
    # cómoda debajo y a un lado de la ventana
    x0, x1, z0, z1 = X0 + .02, X0 + .44, .92, 1.72
    caja('com', 'madera', x0, x1, .07, .74, z0, z1, .008); caja('com', 'madera', x0 - .0, x1 + .022, .74, .772, z0 - .022, z1 + .022, .012)
    for y0 in (.10, .315, .53):
        caja('com', 'madera', x1 - .004, x1 + .014, y0, y0 + .195, z0 + .025, z1 - .025, .008)
        for z in (z0 + .20, z1 - .20): torno('com', 'laton', [(0, 0), (.012, .002), (.017, .016), (0, .026)], x1 + .012, y0 + .098, z, 16, 'x')
    for z in (z0 + .03, z1 - .03):
        for x in (x0 + .03, x1 - .03): torno('com', 'madera', [(.016, 0), (.024, .04), (.024, .075)], x, 0, z, 14)
    torno('mac', 'barro', [(.052, 0), (.056, .004), (.080, .118), (.090, .122), (.091, .146), (.083, .148), (.078, .134), (0, .130)], X0 + .20, .772, 1.52, 36)
    # radio viejo
    caja('rad', 'madera', X0 + .11, X0 + .30, .772, .965, 1.00, 1.31, .026, 6); caja('rad', 'papel', X0 + .296, X0 + .304, .80, .935, 1.03, 1.17, .010, 3)
    for y in (.90, .83): torno('rad', 'laton', [(.016, 0), (.018, .004), (.016, .018), (0, .019)], X0 + .30, y, 1.25, 24, 'x')
    # chapa del foco que cuelga
    torno('foco', 'oscuro', [(.046, 0), (.046, .012), (.020, .030), (0, .034)], .12, ALTO + .02, -.62, 24)
def todo():
    cuarto(); ventana(); hoja(VZ0 + .057, 1, 0); hoja(VZ1 - .057, -1, math.radians(-46)); puerta(); cama(); colcha(); buro(); cosas(); figura()
# ---------- unir, abrir en plano para la imagen de luz y guardar ----------
def unir():
    bpy.ops.object.select_all(action='DESELECT')
    for o in PIEZAS:
        if o.data.users > 1: o.data = o.data.copy()
        o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4); o.select_set(True)
        if 'dibujo' not in o.data.uv_layers: o.data.uv_layers.new(name='dibujo')
    bpy.context.view_layer.objects.active = PIEZAS[0]; bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = 'cuarto'
    uv = o.data.uv_layers.new(name='luz'); o.data.uv_layers.active = uv; uv.active_render = True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0015, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); return o
def guarda(o):
    me = o.data; me.calc_loop_triangles(); nl = len(me.loops); nor = np.zeros(nl * 3, np.float32); me.corner_normals.foreach_get('vector', nor); nor = nor.reshape(-1, 3); vi = np.zeros(nl, np.int32); me.loops.foreach_get('vertex_index', vi)
    co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi]; uv = np.zeros(nl * 2, np.float32); me.uv_layers['luz'].data.foreach_get('uv', uv); ud = np.zeros(nl * 2, np.float32); me.uv_layers['dibujo'].data.foreach_get('uv', ud)
    A = np.c_[co[:, 0], co[:, 2], -co[:, 1], nor[:, 0], nor[:, 2], -nor[:, 1], uv.reshape(-1, 2), ud.reshape(-1, 2)].astype(np.float32); nt = len(me.loop_triangles); tl = np.zeros(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', tl); tm = np.zeros(nt, np.int32); me.loop_triangles.foreach_get('material_index', tm)
    K = np.round(A * np.array([2e4] * 3 + [500] * 3 + [4e4] * 2 + [4e3] * 2)).astype(np.int64); _, ini, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); tri = inv[tl].reshape(-1, 3); orden = np.argsort(tm, kind='stable'); tri = tri[orden]; tm = tm[orden]; gr = []
    for k, m in enumerate(me.materials):
        w = np.nonzero(tm == k)[0]
        if len(w): gr.append(dict(m=m.name, ini=int(w[0]) * 3, n=len(w) * 3))
    B = A[ini]; B.tofile(f'{SAL}/cuarto_v.bin'); tri.astype(np.uint32).tofile(f'{SAL}/cuarto_i.bin'); json.dump(dict(nv=len(B), ni=int(tri.size), campos=10, grupos=gr, medidas=dict(X0=X0, X1=X1, Z0=Z0, Z1=Z1, ALTO=ALTO, VZ0=VZ0, VZ1=VZ1, VY0=VY0, VY1=VY1, PX0=PX0, PX1=PX1, PY1=PY1, ZOC=ZOC)), open(f'{SAL}/cuarto.json', 'w')); print('puntos', len(B), 'triángulos', len(tri), 'materiales', len(gr))
if 'modelo' in HACER:
    todo(); o = unir(); guarda(o); bpy.ops.wm.save_as_mainfile(filepath=f'{SAL}/cuarto.blend')
