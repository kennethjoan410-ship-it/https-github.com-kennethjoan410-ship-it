"""El puente en 3D, con medidas reales (1 unidad = 10 m). uso: puente3d.py <salida.png|.exr> <ancho> <muestras> [vista]
   cartel: LUNA=42000 TORRE=11000 NIEBLA=.024 FINAL=560 CIELO=.34 FAROL=200 PERSONA=1.02 puente3d.py cartel.exr 1080 44"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from modelo import *
G_ = lambda k, d: float(os.environ.get(k, d))
SAL, AN, MU = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
VISTA = sys.argv[4] if len(sys.argv) > 4 else 'cartel'
arma()

# ---------------------------------------------------------------- cámara, luces y niebla
cam = bpy.data.cameras.new('c'); oc = bpy.data.objects.new('c', cam); E.collection.objects.link(oc); E.camera = oc
cam.sensor_fit = 'VERTICAL'; cam.clip_end = 2000; cam.clip_start = .01
def mira(de, a, fov, giro=0): oc.location = de; oc.rotation_euler = ((Vector(a) - Vector(de)).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(giro, 3, 'Z')).to_euler(); cam.angle = math.radians(fov)
NIEBLA = G_('NIEBLA', .024)
if VISTA == 'cartel':
    yc = TORRE - 12.6
    mira((0, yc, piso(yc) + .16), (0, TORRE, piso(TORRE) + G_('ALTURA', 6.3)), 82)
    if 'CERCA' in os.environ: oc.location = (0.0, yc + G_('PERSONA', 1) - .42, piso(yc) + .15); mira(oc.location, (0, yc + 6, piso(yc) + .4), 40)
    pt = persona(yc + G_('PERSONA', 1.12))
    luz('POINT', pt(-.09, .28, 1.30), .010, (.62, .82, 1), .004)
    for x, y, z in LUZ:
        if yc - 3 < y < TORRE + 40: luz('SPOT', (x, y, z), G_('FAROL', 420), (1, .55, .2), .05, (x * .8, y, 0), 2.5, .8)
    for s in (-1, 1):                                                    # reflectores que suben por la torre
        for g in (-1, 1): luz('SPOT', (s * (XC + .1), TORRE + g * 2.6, 7.6), G_('TORRE', 11000), (1, .40, .12), .12, (s * XC, TORRE + g * .5, 22), .95, .9)
        luz('SPOT', (s * XC, TORRE - 2.2, 12.2), G_('TORRE', 11000) * .3, (1, .38, .11), .1, (s * XC, TORRE - .5, 23), .7, .9)
    luz('AREA', (0, TORRE + 9, piso(TORRE) + 1.6), G_('FINAL', 5200), (1, .70, .40), 1.1, (0, TORRE - 10, piso(TORRE) + .9))   # la luz del otro lado
    luz('AREA', (-30, TORRE + 60, 60), G_('LUNA', 26000), (.22, .42, 1), 40, (0, TORRE, 12))                               # luna detrás de la niebla
elif VISTA == 'lado':
    NIEBLA = .012
    mira((30, -34, 3.2), (0, 40, 11.5), 60); luz('AREA', (-60, 90, 70), 400000, (.32, .5, 1), 60, (0, 30, 10))
    for x, y, z in LUZ: luz('POINT', (x, y, z), 60, (1, .55, .2), .05)
    for t in (-TORRE, TORRE):
        for s in (-1, 1): luz('SPOT', (s * XC * 1.3, t - 3, 7.6), 6000, (1, .47, .17), .12, (s * XC, t, 22), .9, .9)

w = bpy.data.worlds.new('w'); E.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.010, .022, .075, 1); w.node_tree.nodes['Background'].inputs[1].default_value = G_('CIELO', .4)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 25)); nb = bpy.context.object; nb.scale = (300, 420, 60); nm = bpy.data.materials.new('niebla'); nm.use_nodes = True; nt = nm.node_tree; nt.nodes.clear()
so = nt.nodes.new('ShaderNodeOutputMaterial'); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Color'].default_value = (.92, .95, 1, 1); vs.inputs['Density'].default_value = NIEBLA; vs.inputs['Anisotropy'].default_value = .55; nt.links.new(vs.outputs[0], so.inputs['Volume']); nb.data.materials.append(nm)

E.render.engine = 'CYCLES'; c = E.cycles; c.device = 'CPU'; c.samples = MU; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.denoising_input_passes = os.environ.get('LIMPIA', 'RGB'); c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.volume_bounces = 1; c.transparent_max_bounces = 4; c.sample_clamp_indirect = 3; c.use_light_tree = True; c.caustics_reflective = False; c.caustics_refractive = False
if 'ZONA' in os.environ: E.render.use_border = True; E.render.border_min_x, E.render.border_max_x, E.render.border_min_y, E.render.border_max_y = map(float, os.environ['ZONA'].split(','))
E.render.resolution_x = AN; E.render.resolution_y = AN * 16 // 9; E.render.threads_mode = 'FIXED'; E.render.threads = 4
E.view_settings.view_transform = 'AgX'; E.view_settings.look = 'AgX - Punchy'; E.view_settings.exposure = G_('EXPO', 0)
E.view_layers[0].use_pass_z = True
if SAL.endswith('.exr'):
    f = E.render.image_settings
    try: f.media_type = 'MULTI_LAYER_IMAGE'
    except Exception: pass
    f.file_format = 'OPEN_EXR_MULTILAYER'; f.color_depth = '16'; f.exr_codec = 'ZIP'
else: E.render.image_settings.file_format = 'PNG'
E.render.filepath = SAL; bpy.ops.render.render(write_still=True)
