"""La luz del cuarto, calculada en Cycles. Una imagen de luz por cada fuente; la página las suma según la tormenta y la veladora.
   uso: python -I luz.py <carpeta del cuarto> vista <salida.png> <cámara> <muestras> [luces]
        python -I luz.py <carpeta del cuarto> hornea <tamaño> <muestras> [luces]
   luces: cielo (toda la luz del cielo nublado) · rayo / rayo2 / vela (solo lo que REBOTA; la luz directa la pone la página, con sombras que se mueven)"""
import bpy, sys, math, os, json, time
import numpy as np
from mathutils import Vector, Matrix
D, MODO = sys.argv[1:3]
bpy.ops.wm.open_mainfile(filepath=f'{D}/cuarto.blend'); sc = bpy.context.scene; V = lambda x, y, z: Vector((x, -z, y))
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 6; cy.diffuse_bounces = 5; cy.glossy_bounces = 2; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 6; sc.view_settings.view_transform = 'Standard'; sc.render.threads_mode = 'AUTO'
o = bpy.data.objects['cuarto']; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
DIR = dict(rayo=(.62, -.125, -.775), rayo2=(.92, -.15, -.368)); VELA = (.62, .74, -.62)   # la vela va en la mano de don Chepe
def sol(n, fuerza, ang):
    l = bpy.data.lights.new(n, 'SUN'); l.energy = fuerza; l.angle = math.radians(ang); s = bpy.data.objects.new(n, l); sc.collection.objects.link(s); d = V(*DIR[n]).normalized(); s.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return s
def vela(fuerza):
    l = bpy.data.lights.new('vela', 'POINT'); l.energy = fuerza; l.shadow_soft_size = .012; s = bpy.data.objects.new('vela', l); s.location = V(*VELA); sc.collection.objects.link(s); return s
def pon(cuales, k=None):
    for q in list(sc.objects):
        if q.type == 'LIGHT': bpy.data.objects.remove(q)
    k = k or {}; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = k.get('cielo', 1.) if 'cielo' in cuales else 0
    if 'rayo' in cuales: sol('rayo', math.pi * k.get('rayo', 1.), 1.2)
    if 'rayo2' in cuales: sol('rayo2', math.pi * k.get('rayo2', 1.), 1.2)
    if 'vela' in cuales: vela(4 * math.pi ** 2 * k.get('vela', 1.))
CAM = dict(frente=((.18, .98, 2.35), (-.05, .92, -1.2), 50), ventana=((1.72, .95, .35), (-1.4, 1.05, -.05), 54), rincon=((1.5, 1.5, 2.2), (-1.0, .8, -1.2), 62))
if MODO == 'vista':
    sal, cual, spp = sys.argv[3:6]; p, a, f = CAM[cual]; c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle = math.radians(f); q = bpy.data.objects.new('c', c); sc.collection.objects.link(q); q.location = V(*p); q.rotation_euler = (V(*a) - V(*p)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = q
    pon(['cielo', 'rayo', 'vela'], dict(cielo=.35, rayo=2.4, vela=.035)); bg.inputs[0].default_value = (.35, .5, .9, 1)
    for l in sc.objects:
        if l.type == 'LIGHT': l.data.color = (.72, .82, 1) if l.name.startswith('rayo') else (1, .55, .2)
    sc.render.resolution_x, sc.render.resolution_y = 450, 800; cy.samples = int(spp); sc.render.filepath = sal; t = time.time(); bpy.ops.render.render(write_still=True); print('vista', round(time.time() - t), 's')
else:
    T, spp = int(sys.argv[3]), int(sys.argv[4]); cuales = sys.argv[5:] or ['cielo', 'rayo', 'rayo2', 'vela']; cy.samples = spp; bpy.context.view_layer.objects.active = o; o.select_set(True); o.data.uv_layers.active = o.data.uv_layers['luz']
    for m in o.data.materials:
        nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Metallic'].default_value = 0; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    sc.render.bake.use_pass_color = False; sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'
    for c in cuales:
        im = bpy.data.images.new('l_' + c, T, T, alpha=False, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
        for m in o.data.materials:
            nt = m.node_tree; n = nt.nodes.get('sale') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'sale'; n.image = im; nt.nodes.active = n
        pon([c]); sc.render.bake.use_pass_direct = c == 'cielo'; sc.render.bake.use_pass_indirect = True; t = time.time(); bpy.ops.object.bake(type='DIFFUSE', margin=6)
        A = np.zeros(T * T * 4, np.float32); im.pixels.foreach_get(A); A = A.reshape(T, T, 4)[..., :3]; np.save(f'{D}/luz_{c}_{T}.npy', A); print(c, round(time.time() - t), 's  medio', A.mean().round(4), 'máx', A.max().round(3), flush=True)
