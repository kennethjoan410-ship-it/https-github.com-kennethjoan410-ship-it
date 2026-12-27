# Herramientas para armar lugares en 3D con Blender: piezas con orilla suave, tubos, luces y la luz ya calculada.
import json, math, os, random, time
import bpy, bmesh
from mathutils import Euler, Matrix, Vector

MATS, PIEZAS, MALLAS, MATS_INFO = {}, {}, {}, {}
CORTE = 0.17   # cada cuántos metros se guarda la luz en las piezas grandes
CELDA = 24.0   # tamaño de las celdas en que se parte el lugar

def lineal(h):
    h = h.lstrip('#')
    return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)

def limpio():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); PIEZAS.clear(); MALLAS.clear(); MATS_INFO.clear()

def mat(nombre, color='#888888', liso=0.6, metal=0.0, brilla=0.0, tipo=0):
    """un material: color, qué tan opaco es, qué tan de metal y si da luz. tipo: 1 membrana que vibra, 2 pieza que se corre, 3 late, 4 le corre luz por encima"""
    if nombre in MATS: return MATS[nombre]
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = lineal(color)
    b.inputs['Roughness'].default_value = liso
    b.inputs['Metallic'].default_value = metal
    if brilla:
        b.inputs['Emission Color'].default_value = lineal(color)
        b.inputs['Emission Strength'].default_value = brilla
    MATS[nombre] = m
    MATS_INFO[nombre] = [int(color.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)] + [round(liso * 255), round(metal * 255), round(math.sqrt(min(brilla / 40, 1)) * 255), tipo]
    return m

def _pon(malla, g, m, sitio):
    o = bpy.data.objects.new(g, malla)
    bpy.context.scene.collection.objects.link(o)
    o.matrix_world = sitio
    if m is not None and not malla.materials: malla.materials.append(MATS[m])
    PIEZAS.setdefault(g, []).append(o)
    return o

def _sitio(p, giro): return Matrix.Translation(Vector(p)) @ Euler(giro).to_matrix().to_4x4()

def caja(g, tam, p, m, b=0.008, giro=(0, 0, 0), seg=2):
    """caja con orillas redondeadas; p es el centro"""
    k = ('caja', tuple(round(v, 4) for v in tam), m, b, seg)
    if k not in MALLAS:
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=tam, verts=bm.verts)
        b2 = min(b, min(tam) * 0.45)
        if b2 > 0.0005: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b2, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
        for eje in range(3):
            n = math.ceil(tam[eje] / CORTE)
            for i in range(1, n):
                co, no = [0, 0, 0], [0, 0, 0]
                co[eje], no[eje] = tam[eje] * (i / n - 0.5), 1
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5, plane_co=co, plane_no=no)
        MALLAS[k] = _cierra(bm, 'caja')
    return _pon(MALLAS[k], g, m, _sitio(p, giro))

def _cierra(bm, n):
    me = bpy.data.meshes.new(n)
    for f in bm.faces: f.smooth = False
    bm.to_mesh(me); bm.free()
    return me

def _suave(me, angulo=40):
    lim = math.cos(math.radians(angulo))
    for p in me.polygons: p.use_smooth = True
    bm = bmesh.new(); bm.from_mesh(me)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.link_faces[0].normal.dot(e.link_faces[1].normal) < lim: e.smooth = False
    bm.to_mesh(me); bm.free()
    return me

def cilindro(g, r, alto, p, m, giro=(0, 0, 0), r2=None, lados=32, b=0.006):
    k = ('cil', round(r, 4), round(alto, 4), m, None if r2 is None else round(r2, 4), lados, b)
    if k not in MALLAS:
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=r, radius2=r if r2 is None else r2, depth=alto)
        if b and min(r, r if r2 is None else r2, alto) > b * 2.2:
            es = [e for e in bm.edges if len(e.link_faces) == 2 and any(len(f.verts) > 4 for f in e.link_faces)]
            bmesh.ops.bevel(bm, geom=es, offset=b, segments=2, profile=0.5, affect='EDGES')
        MALLAS[k] = _suave(_cierra(bm, 'cil'))
    return _pon(MALLAS[k], g, m, _sitio(p, giro))

def bola(g, r, p, m, achata=1):
    k = ('bola', round(r, 4), m, achata)
    if k not in MALLAS:
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=r)
        bmesh.ops.scale(bm, vec=(1, 1, achata), verts=bm.verts)
        MALLAS[k] = _suave(_cierra(bm, 'bola'), 180)
    return _pon(MALLAS[k], g, m, _sitio(p, (0, 0, 0)))

def aro(g, R, r, p, m, giro=(0, 0, 0), n=56, k=14):
    c = ('aro', R, r, m, n, k)
    if c not in MALLAS:
        bm = bmesh.new()
        vs = [[bm.verts.new(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))) for b in (2 * math.pi * j / k for j in range(k))] for a in (2 * math.pi * i / n for i in range(n))]
        for i in range(n):
            for j in range(k): bm.faces.new((vs[i][j], vs[(i + 1) % n][j], vs[(i + 1) % n][(j + 1) % k], vs[i][(j + 1) % k]))
        MALLAS[c] = _suave(_cierra(bm, 'aro'), 180)
    return _pon(MALLAS[c], g, m, _sitio(p, giro))

def tubo(g, ps, r, m, lados=8, suaviza=8):
    """cable o tubo que pasa por los puntos"""
    ps = [Vector(p) for p in ps]
    q = []
    for i in range(len(ps) - 1):
        a, b, c, d = ps[max(0, i - 1)], ps[i], ps[i + 1], ps[min(len(ps) - 1, i + 2)]
        for j in range(suaviza):
            t = j / suaviza
            q.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    q.append(ps[-1])
    bm = bmesh.new(); aros = []
    n = Vector((0, 0, 1))
    for i, p in enumerate(q):
        d = (q[min(i + 1, len(q) - 1)] - q[max(i - 1, 0)]).normalized()
        if abs(d.dot(n)) > 0.95: n = Vector((1, 0, 0))
        u = d.cross(n).normalized(); v = u.cross(d).normalized(); n = v
        aros.append([bm.verts.new(p + r * (math.cos(a) * u + math.sin(a) * v)) for a in (2 * math.pi * k / lados for k in range(lados))])
    for i in range(len(aros) - 1):
        for k in range(lados): bm.faces.new((aros[i][k], aros[i + 1][k], aros[i + 1][(k + 1) % lados], aros[i][(k + 1) % lados]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _pon(_suave(_cierra(bm, 'tubo'), 180), g, m, Matrix.Identity(4))

def hoja(g, p, m, giro=0.0, a=0.21, l=0.3, dobla=0.02, sem=1):
    """una hoja de papel tirada, con la orilla un poco levantada"""
    r = random.Random(sem)
    bm = bmesh.new(); n = 6; vs = []
    f1, f2 = r.uniform(0, 6), r.uniform(0.6, 1.4)
    for i in range(n + 1):
        for j in range(n + 1):
            u, v = i / n - 0.5, j / n - 0.5
            vs.append(bm.verts.new((u * a, v * l, 0.003 + dobla * f2 * (math.sin(3 * u + f1) * v * 2 + 1) * (abs(u) + abs(v)))))
    for i in range(n):
        for j in range(n): bm.faces.new((vs[i * (n + 1) + j], vs[(i + 1) * (n + 1) + j], vs[(i + 1) * (n + 1) + j + 1], vs[i * (n + 1) + j + 1]))
    return _pon(_suave(_cierra(bm, 'hoja'), 180), g, m, _sitio(p, (0, 0, giro)))

def siembra(g, malla, sitios, m):
    """muchas copias de una pieza en una sola malla. sitios: (x, y, z, giro, (ex, ey, ez))"""
    import numpy as np
    if not sitios: return None
    n = len(malla.vertices); v = np.empty(n * 3, np.float32); malla.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
    caras = [tuple(p.vertices) for p in malla.polygons]
    vs, fs = [], []
    for k, (x, y, z, a, e) in enumerate(sitios):
        q = v * np.array(e, np.float32); c, s = math.cos(a), math.sin(a)
        vs.append(np.stack([q[:, 0] * c - q[:, 1] * s + x, q[:, 0] * s + q[:, 1] * c + y, q[:, 2] + z], 1))
        fs += [tuple(i + k * n for i in f) for f in caras]
    me = bpy.data.meshes.new('siembra'); me.from_pydata(np.concatenate(vs).tolist(), [], fs); me.update()
    return _pon(me, g, m, Matrix.Identity(4))

LOTES = {}
def cajita(g, tam, p, m, giro=0.0):
    """caja sencilla, sin orilla: se juntan todas y se hacen de un solo al final"""
    LOTES.setdefault((g, m), []).append((*p, giro, tam))
def cierra_lotes():
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); me = _cierra(bm, 'cubo')
    for (g, m), l in LOTES.items(): siembra(g, me, l, m)
    LOTES.clear()

def pista(g, ps, ancho, alto, m, z=0.0):
    """una pista del circuito: tramos rectos que doblan a 45 grados"""
    for (x0, y0), (x1, y1) in zip(ps, ps[1:]):
        l = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); n = max(1, math.ceil(l / CORTE))
        for i in range(n):
            t = (i + 0.5) / n; cajita(g, (l / n + (ancho * 0.42 if i in (0, n - 1) else 0.0), ancho, alto), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z + alto / 2), m, a)

def suelo(g, x0, x1, y0, y1, z, m):
    bm = bmesh.new(); uv = bm.loops.layers.uv.new('uv')
    vs = [bm.verts.new((a, b, z)) for a, b in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]
    f = bm.faces.new(vs)
    for l, q in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[uv].uv = q
    return _pon(_cierra(bm, 'suelo'), g, m, Matrix.Identity(4))

def barre(g, ps, perfil, m, arriba=(0, 0, 1), suave=30):
    """arrastra un perfil (lado, alto) por una ruta: canales, listones, resbaladeros"""
    bm = bmesh.new(); filas = []; up = Vector(arriba)
    for i, p in enumerate(ps):
        p = Vector(p); d = (Vector(ps[min(i + 1, len(ps) - 1)]) - Vector(ps[max(i - 1, 0)])).normalized(); lado = d.cross(up).normalized(); n = lado.cross(d).normalized()
        filas.append([bm.verts.new(p + lado * a + n * b) for a, b in perfil])
    for i in range(len(filas) - 1):
        for k in range(len(perfil) - 1): bm.faces.new((filas[i][k], filas[i + 1][k], filas[i + 1][k + 1], filas[i][k + 1]))
    return _pon(_suave(_cierra(bm, 'barre'), suave), g, m, Matrix.Identity(4))

def curva(ps, n):
    """n puntos parejos sobre una curva suave que pasa por ps"""
    ps = [Vector(p) for p in ps]; q = []
    for i in range(len(ps) - 1):
        a, b, c, d = ps[max(0, i - 1)], ps[i], ps[i + 1], ps[min(len(ps) - 1, i + 2)]
        for j in range(40):
            t = j / 40; q.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    q.append(ps[-1]); ac = [0.0]
    for a, b in zip(q, q[1:]): ac.append(ac[-1] + (b - a).length)
    sale, j = [], 0
    for i in range(n):
        s = ac[-1] * i / (n - 1)
        while j < len(q) - 2 and ac[j + 1] < s: j += 1
        k = (s - ac[j]) / max(1e-9, ac[j + 1] - ac[j]); sale.append(tuple(q[j].lerp(q[j + 1], min(1, k))))
    return sale

def torno(g, perfil, c, m, n=64, suave=35):
    """pieza redonda: perfil (radio, alto) que da la vuelta alrededor de c"""
    bm = bmesh.new(); filas = []
    for i in range(n):
        a = 2 * math.pi * i / n; filas.append([bm.verts.new((c[0] + r * math.cos(a), c[1] + r * math.sin(a), c[2] + z)) for r, z in perfil])
    for i in range(n):
        A, B = filas[i], filas[(i + 1) % n]
        for k in range(len(perfil) - 1):
            if perfil[k][0] < 1e-4: bm.faces.new((A[k], B[k + 1], A[k + 1]))
            elif perfil[k + 1][0] < 1e-4: bm.faces.new((A[k], B[k], A[k + 1]))
            else: bm.faces.new((A[k], B[k], B[k + 1], A[k + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _pon(_suave(_cierra(bm, 'torno'), suave), g, m, Matrix.Identity(4))

def luz(tipo, p, a, fuerza, color='#ffffff', tam=0.5, tam2=None, cono=60, orilla=0.5):
    """lámpara: AREA o SPOT, desde p hacia a"""
    d = bpy.data.lights.new('luz', tipo)
    d.energy = fuerza; d.color = lineal(color)[:3]
    if tipo == 'AREA':
        d.shape = 'RECTANGLE'; d.size = tam; d.size_y = tam2 or tam
    elif tipo == 'SPOT':
        d.spot_size = math.radians(cono); d.spot_blend = orilla; d.shadow_soft_size = tam
    else: d.shadow_soft_size = tam
    o = bpy.data.objects.new('luz', d); bpy.context.scene.collection.objects.link(o)
    o.matrix_world = Matrix.Translation(Vector(p)) @ (Vector(a) - Vector(p)).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    return o

def ambiente(color, fuerza):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    b = w.node_tree.nodes.get('Background')
    b.inputs[0].default_value = lineal(color); b.inputs[1].default_value = fuerza

def junta():
    """une las piezas de cada grupo en una sola malla"""
    salen = {}
    for g, os_ in PIEZAS.items():
        for o in os_: o.data = o.data.copy() if o.data.users > 1 else o.data
        bpy.ops.object.select_all(action='DESELECT')
        for o in os_: o.select_set(True)
        bpy.context.view_layer.objects.active = os_[0]
        if len(os_) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        o.name = g; o.data.name = g
        salen[g] = o
    return salen

def _cycles(muestras):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = muestras
    s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 4; s.cycles.sample_clamp_indirect = 3
    s.render.threads_mode = 'AUTO'
    b = s.render.bake
    b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 4

def _elige(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o

def luz_en_puntas(o, muestras):
    """calcula la luz que le llega a cada punta de la pieza"""
    t = time.time(); _cycles(muestras)
    a = o.data.color_attributes.new(name='luz', type='FLOAT_COLOR', domain='CORNER')
    o.data.color_attributes.active_color = a
    _elige(o)
    bpy.ops.object.bake(type='DIFFUSE', target='VERTEX_COLORS')
    print(f'luz de {o.name}: {len(o.data.loops)} puntas, {time.time() - t:.0f} s', flush=True)

def luz_en_foto(o, ancho, alto, muestras):
    """lo mismo, pero en una foto: para el piso, que es una sola pieza lisa"""
    import numpy as np
    t = time.time(); _cycles(muestras)
    img = bpy.data.images.new('luz_' + o.name, ancho, alto, alpha=False, float_buffer=True)
    for m in o.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n
    _elige(o)
    bpy.ops.object.bake(type='DIFFUSE')
    v = np.empty(ancho * alto * 4, np.float32); img.pixels.foreach_get(v)
    print(f'luz de {o.name}: {ancho}x{alto}, {time.time() - t:.0f} s', flush=True)
    return v.reshape(alto, ancho, 4)[:, :, :3]

def guarda(o, ruta, tope):
    """las piezas en un archivo plano: posición, hacia dónde mira, color, luz (raíz de luz/tope) y material; 28 bytes por punta"""
    import numpy as np
    me = o.data; me.calc_loop_triangles()
    nl, nt, npo = len(me.loops), len(me.loop_triangles), len(me.polygons)
    def saca(c, campo, n, tipo): v = np.empty(n, tipo); c.foreach_get(campo, v); return v
    v = saca(me.vertices, 'co', len(me.vertices) * 3, np.float32).reshape(-1, 3)
    li = saca(me.loops, 'vertex_index', nl, np.int32)
    cn = saca(me.corner_normals, 'vector', nl * 3, np.float32).reshape(-1, 3)
    tl = saca(me.loop_triangles, 'loops', nt * 3, np.int32)
    pm = saca(me.polygons, 'material_index', npo, np.int32); tot = saca(me.polygons, 'loop_total', npo, np.int32)
    mi = np.repeat(pm, tot)
    luz = saca(me.color_attributes['luz'].data, 'color', nl * 4, np.float32).reshape(-1, 4)[:, :3] if 'luz' in me.color_attributes else np.full((nl, 3), 0.3, np.float32)
    # la misma punta vista desde dos caras lisas lleva la misma luz
    k = np.concatenate([np.round(v[li] * 2000).astype(np.int32), np.round(cn * 40).astype(np.int32)], 1)
    _, inv = np.unique(k, axis=0, return_inverse=True); inv = inv.ravel(); c = np.bincount(inv)
    luz = np.stack([np.bincount(inv, luz[:, i]) / c for i in range(3)], 1)[inv]
    tab = np.array([[*MATS_INFO[m.name]] for m in me.materials])
    f = np.zeros(nl, np.dtype([('p', '<f4', 3), ('n', 'i1', 4), ('c', 'u1', 4), ('l', 'u1', 4), ('m', 'u1', 4)]))
    f['p'] = v[li]; f['n'][:, :3] = np.round(cn * 127); f['c'][:, :3] = tab[mi, :3]; f['c'][:, 3] = 255
    f['l'][:, :3] = np.round(255 * np.sqrt(np.clip(luz / tope, 0, 1))); f['l'][:, 3] = 255; f['m'] = tab[mi, 3:7]
    b = f.view(np.dtype((np.void, f.dtype.itemsize)))
    _, pri, inv = np.unique(b, return_index=True, return_inverse=True); inv = inv.ravel()
    orden = np.argsort(pri); puesto = np.empty_like(orden); puesto[orden] = np.arange(len(orden))
    f[pri[orden]].tofile(ruta + '.puntas')
    caras = puesto[inv[tl]].reshape(-1, 3); q = v[li[tl]].reshape(-1, 3, 3); medio = q.mean(1)
    ce = np.floor(medio[:, :2] / CELDA).astype(np.int64); llave = ce[:, 0] * 4096 + ce[:, 1]; o2 = np.argsort(llave, kind='stable')
    caras[o2].astype('<u4').tofile(ruta + '.caras')
    cortes = np.flatnonzero(np.diff(llave[o2], prepend=llave[o2][0] - 1)); fines = np.append(cortes[1:], len(o2)); q = q[o2]
    celdas = [{'a': int(a) * 3, 'n': int(b - a) * 3, 'min': [round(float(z), 3) for z in q[a:b].min((0, 1))], 'max': [round(float(z), 3) for z in q[a:b].max((0, 1))]} for a, b in zip(cortes, fines)]
    print(o.name, len(orden), 'puntas', nt, 'triangulos', 'luz media %.3f p99 %.2f' % (luz.mean(), np.percentile(luz, 99)), flush=True)
    return {'puntas': len(orden), 'caras': int(nt * 3), 'celdas': celdas}
