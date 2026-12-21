"""3D sets, rendered with Blender Cycles. python scene.py OUTDIR SCALE% SAMPLES shot [shot...]"""
import bpy, sys, math, random, time
from mathutils import Vector
out, scale, spp, shots = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection; rnd = random.Random(4)

def mat(name, c, rough=.6, bump=0, bscale=20, vary=0, emit=0, metal=0, stripes=0, wave=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = emit
    if bump or vary or stripes or wave:
        tc = n.new('ShaderNodeTexCoord'); ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = bscale; ns.inputs['Detail'].default_value = 8
        l.new(tc.outputs['Object'], ns.inputs['Vector']); src = ns.outputs[0]
        if stripes or wave:
            w = n.new('ShaderNodeTexWave'); w.bands_direction = wave or 'X'; w.inputs['Scale'].default_value = stripes or 3
            w.inputs['Distortion'].default_value = 0 if stripes else 3; w.inputs['Detail'].default_value = 3
            l.new(tc.outputs['Object'], w.inputs['Vector'])
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7
        k = 1 - (vary or .3); r.color_ramp.elements[0].color = (*[x * k for x in c], 1); r.color_ramp.elements[1].color = (*c, 1)
        l.new((w.outputs[1] if (stripes or wave) else src), r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
        if bump:
            bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .01
            l.new(src, bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m
WALL = mat('wall', (.32, .36, .34), .85, .25, 9, .35, stripes=2.6); PLASTER = mat('ceil', (.4, .4, .38), .9, .3, 5, .3)
WOOD = mat('wood', (.16, .085, .045), .38, .2, 12, .55, wave='X'); WHITE = mat('paint', (.55, .53, .48), .45, .25, 14, .3)
FLOOR = mat('floor', (.13, .07, .04), .3, .3, 8, .6, wave='X'); CLOTH = mat('cloth', (.55, .52, .5), .95, .5, 45, .25)
FUR = mat('fur', (.25, .13, .06), 1, 1, 90, .5); BLACK = mat('black', (.008, .008, .009), .3); METAL = mat('metal', (.45, .38, .25), .3, metal=1)
RUG = mat('rug', (.16, .03, .03), 1, .8, 60, .5); SKIN = mat('skin', (.32, .3, .29), .6); GOWN = mat('gown', (.36, .36, .38), .9, .3, 30, .3)
HAIR = mat('hair', (.006, .005, .005), .45, 1, 50); PLASTIC = mat('plastic', (.56, .52, .42), .35, .08, 60, .2); SCR = mat('scr', (.62, .5, .36), .9)

def fin(o, m, bev=0, smooth=False):
    o.data.materials.append(m)
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4
    if smooth or bev: [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    return o
def box(l, s, m, bev=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=l, rotation=rot); o = bpy.context.object; o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return fin(o, m, bev)
def cyl(l, r, h, m, rot=(0, 0, 0), v=24, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r if r2 is None else r2, depth=h, location=l, rotation=rot)
    return fin(bpy.context.object, m, smooth=v > 30)
def ball(l, s, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, location=l, rotation=rot); o = bpy.context.object; o.scale = s; return fin(o, m, smooth=True)
def mesh(v, f, m):
    d = bpy.data.meshes.new('m'); d.from_pydata(v, [], f); o = bpy.data.objects.new('m', d); col.objects.link(o); return fin(o, m, smooth=True)
def grid(fn, nu, nv, m):
    v = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    return mesh(v, [(j*(nu+1)+i, j*(nu+1)+i+1, (j+1)*(nu+1)+i+1, (j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)], m)
def light(kind, l, tgt, e, c, size=.3, **k):
    d = bpy.data.lights.new('l', kind); d.energy = e; d.color = c
    if kind == 'AREA': d.size = size
    elif kind == 'SUN': d.angle = size
    else: d.shadow_soft_size = size
    for a, b in k.items(): setattr(d, a, b)
    o = bpy.data.objects.new('l', d); col.objects.link(o); o.location = l
    o.rotation_euler = (Vector(tgt) - Vector(l)).to_track_quat('-Z', 'Y').to_euler(); return o
def show(objs, on):
    for o in objs: o.hide_render = not on
def group(fn, *a):
    before = set(bpy.data.objects); fn(*a); return [o for o in bpy.data.objects if o not in before]
def move(objs, l, rz=0, s=1):
    bpy.ops.object.empty_add(location=(0, 0, 0)); e = bpy.context.object
    for o in objs: o.parent = e
    e.location = l; e.rotation_euler[2] = rz; e.scale = (s,) * 3

# --- shell
box((0, 2, -.05), (4, 4, .1), FLOOR); box((0, 2, 2.65), (4, 4, .1), PLASTER)
box((-2.05, 2, 1.3), (.1, 4, 2.6), WALL); box((2.05, 2, 1.3), (.1, 4, 2.6), WALL)
for l, s in [((-1.4, 4.05, 1.3), (1.2, .1, 2.6)), ((1.6, 4.05, 1.3), (.8, .1, 2.6)), ((.2, 4.05, .4), (2, .1, .8)), ((.2, 4.05, 2.45), (2, .1, .3))]: box(l, s, WALL)
for x in (-.8, -.13, .53, 1.2): box((x, 4.03, 1.55), (.05, .07, 1.5), WHITE)
for z in (.8, 1.55, 2.3): box((.2, 4.03, z), (2, .07, .05), WHITE)
for x in (-1.22, 1.22): box((x, -.05, 1.3), (1.56, .1, 2.6), WALL)
box((0, -.05, 2.35), (.9, .1, .5), WALL)
for y in (-.11, .01):
    for x in (-.49, .49): box((x, y, 1.03), (.09, .03, 2.1), WHITE, .006)
    box((0, y, 2.12), (1.07, .03, .1), WHITE, .006)
box((0, -4, -.05), (1.6, 8, .1), FLOOR); box((0, -4, 2.65), (1.6, 8, .1), PLASTER)
for s in (-1, 1):
    box((s * .85, -4, 1.3), (.1, 8, 2.6), WALL); box((s * .79, -4, .07), (.02, 8, .14), WHITE); box((s * .79, -4, .95), (.02, 8, .05), WHITE)
    for k in range(4):
        y = -1.3 - 1.5 * k + s * .3; t = rnd.uniform(-.05, .05)
        box((s * .785, y, 1.55), (.03, .36, .48), WOOD, .006, (t, 0, 0)); box((s * .767, y, 1.55), (.01, .29, .41), BLACK, 0, (t, 0, 0))
box((0, -4, .006), (.8, 7.2, .012), RUG)
for sx, x0 in ((1, -1.05), (-1, 1.45)):
    grid(lambda u, v: (x0 + sx * u * .42, 3.9 + .035 * math.sin(u * 38) + .01 * math.sin(v * 5), .25 + 2.2 * v), 90, 12, CLOTH)

def door():
    box((.43, 0, 1.02), (.86, .045, 2.03), WHITE, .004)
    for z, h in ((.52, .7), (1.5, .8)):
        for y in (-.024, .024): box((.43, y, z), (.6, .012, h), WHITE, .012)
D = group(door); H = group(lambda: (cyl((.79, -.06, 1), .012, .09, METAL, (math.pi/2, 0, 0)), ball((.79, -.1, 1), (.03, .025, .03), METAL)))
bpy.ops.object.empty_add(location=(-.43, -.04, 0)); hinge = bpy.context.object
for o in D + H: o.parent = hinge
def inside():
    box((.36, .012, 1), (.055, .008, .17), METAL, .003); cyl((.36, .018, 1.03), .013, .006, BLACK, (math.pi/2, 0, 0))
    for c in range(9):
        x0, z0 = rnd.uniform(-.28, .24), rnd.uniform(.75, 1.6)
        for k in range(4):
            L = rnd.uniform(.16, .36); box((x0 + k * .021, .017, z0 - L/2 + rnd.uniform(0, .04)), (.0045, .003, L), SCR, 0, (0, rnd.uniform(-.05, .05) + .12 * (c % 3 - 1), 0))
INS = group(inside)

# --- crib, mobile, bear
CX, CY = .35, 2.85
for x in (-.64, .64):
    for y in (-.36, .36): box((CX+x, CY+y, .53), (.05, .05, 1.06), WHITE, .01); ball((CX+x, CY+y, 1.09), (.035,)*3, WHITE)
for y in (-.36, .36):
    for z in (.34, .98): box((CX, CY+y, z), (1.25, .035, .05), WHITE, .008)
    for k in range(13): cyl((CX - .57 + k * .095, CY+y, .66), .011, .62, WHITE)
for x in (-.64, .64):
    for z in (.34, .98): box((CX+x, CY, z), (.035, .7, .05), WHITE, .008)
    for k in range(6): cyl((CX+x, CY - .27 + k * .108, .66), .011, .62, WHITE)
box((CX, CY, .42), (1.22, .66, .13), CLOTH, .03)
def blanket(full):
    def f(u, v):
        x, y = (u - .5) * 1.0, (v - .5) * .6
        z = .5 + .012 * math.sin(x * 23 + y * 9) * math.sin(y * 17 - x * 6)
        if full: z += .17 * math.exp(-((x / .27) ** 2 + (y / .13) ** 2) ** 1.3)
        else: z += .05 * max(0, math.sin(x * 7 + y * 11 + 1)) * (u > .45)
        return (CX + x + .06, CY + y, z)
    grid(f, 90, 60, CLOTH)
FULL = group(blanket, True) + group(lambda: ball((CX - .33, CY, .57), (.085, .075, .075), SKIN)); FLAT = group(blanket, False)
cyl((CX, CY, 2.3), .003, .7, BLACK); cyl((CX, CY, 1.95), .25, .012, WOOD, v=40)
for k in range(6):
    a = k * math.pi / 3 + .3; x, y, h = CX + .23 * math.cos(a), CY + .23 * math.sin(a), .18 + .07 * (k % 3)
    cyl((x, y, 1.95 - h/2), .0015, h, BLACK)
    if k % 2: ball((x, y, 1.95 - h), (.045, .045, .045), CLOTH)
    else: cyl((x, y, 1.95 - h), .06, .014, METAL, (math.pi/2, .4, a), 5)
def bear():
    ball((0, 0, .13), (.1, .085, .12), FUR); ball((0, -.01, .31), (.085, .08, .08), FUR); ball((0, -.085, .29), (.036, .03, .028), CLOTH); ball((0, -.112, .3), (.011, .008, .008), BLACK)
    for s in (-1, 1):
        ball((s*.07, 0, .385), (.032, .018, .032), FUR); ball((s*.032, -.076, .33), (.0105,)*3, BLACK)
        ball((s*.115, -.03, .17), (.035, .035, .08), FUR, (0, -s*.5, 0)); ball((s*.065, -.11, .04), (.04, .085, .04), FUR)
BF, B2 = group(bear), group(bear); move(BF, (-1.15, 2.55, 0), .55, 1.35); move(B2, (CX + .02, CY - .02, .5), -.55, 1.15)
box((-1.3, 3.55, .3), (.7, .5, .6), WOOD, .01)

# --- figure
def figure():
    prof = [(0, .3), (.3, .26), (.7, .2), (.95, .165), (1.12, .135), (1.28, .165), (1.38, .15), (1.43, .06), (1.5, .05)]
    def r(z):
        for (a, b), (c, d) in zip(prof, prof[1:]):
            if a <= z <= c: return b + (d - b) * (z - a) / (c - a)
        return .05
    grid(lambda u, v: ((r(v*1.5) * (1 + .09 * (1-v)**1.5 * math.sin(u * 2*math.pi * 11))) * math.cos(u*2*math.pi), r(v*1.5) * .68 * math.sin(u*2*math.pi), .1 + v*1.5), 160, 50, GOWN)
    ball((.012, -.03, 1.69), (.066, .072, .1), SKIN, (.25, .16, 0))
    def h(u, v):
        a = u * 2 * math.pi; z = 1.835 - v * .78; w = .108 * math.sqrt(1 - (1 - min(1, v * 7)) ** 2) + .05 * v
        front = max(0, -math.sin(a)); w2 = w * (1 - .1 * front) * 1
        return (w * math.cos(a) * (1 + .07 * math.sin(a * 17)) + .015, w2 * math.sin(a) * (1 + .07 * math.cos(a * 21)) , z + .06 * v * math.sin(a * 9))
    grid(h, 180, 40, HAIR)
    for s in (-1, 1):
        cyl((s*.195, -.01, 1.1), .028, .62, SKIN, (0, -s*.13, 0), 32, .04); ball((s*.235, -.02, .77), (.024, .032, .085), SKIN); ball((s*.09, -.08, .04), (.04, .1, .035), SKIN)
        for k in range(4): cyl((s*.235 + (k-1.5)*.013, -.025, .67), .006, .13, SKIN)
FH, FM = group(figure), group(figure); move(FH, (.02, -.75, 0)); move(FM, (19.87, 1.6, -.68), .12)

# --- monitor set at x=20
box((20, 1, .5), (1.6, .8, .05), WOOD, .008); box((20, 2.6, 1.3), (5, .1, 2.6), WALL); box((20, 1.5, -.05), (5, 4, .1), FLOOR)
ox, oz = 20, .525
box((ox, .9, oz + .085), (.092, .042, .165), PLASTIC, .012); box((ox, .884, oz + .137), (.074, .014, .034), BLACK, .004)
cyl((ox + .033, .905, oz + .24), .0055, .16, BLACK, v=32); ball((ox + .033, .905, oz + .32), (.007,)*3, BLACK)
for i in range(9):
    for j in range(8):
        if ((i-4)/4.4)**2 + ((j-3.5)/3.9)**2 < 1: cyl((ox + (i-4)*.0068, .8788, oz + .074 + (j-3.5)*.0068), .0021, .002, BLACK, (math.pi/2, 0, 0), 12)
cyl((ox - .02, .879, oz + .03), .007, .006, BLACK, (math.pi/2, 0, 0), 32)
LEDC = [(.05, 1, .12)] * 4 + [(1, .55, .02)] * 2 + [(1, .03, .02)]
def leds(on):
    for i, c in enumerate(LEDC):
        o = box((ox - .03 + i * .01, .8765, oz + .137), (.0062, .003, .017), mat('led', c if on else [x * .06 for x in c], .3, emit=6 if on else 0), .001)
LON, LOFF = group(leds, True), group(leds, False)
LON.append(light('AREA', (ox, .855, oz + .137), (ox, .5, oz + .03), .035, (.15, 1, .2), .06))
cyl((20.27, 1.12, .6), .06, .15, METAL, v=40); cyl((20.27, 1.12, .82), .15, .2, CLOTH, v=48, r2=.09)
box((19.74, 1.15, .62), (.15, .015, .2), WOOD, .004, (-.15, 0, .3)); cyl((19.83, .86, .575), .03, .1, mat('glass', (.3, .35, .38), .08), v=40)
light('AREA', (18.3, .3, 1.7), (20, 1.1, .6), 3.2, (.35, .5, 1), .7); light('AREA', (21.7, 2.2, 1.8), (20.1, 1.5, 1.2), 5, (.4, .55, 1), .5); light('AREA', (20.8, -.3, 1.5), (20, .9, .6), .9, (1, .75, .55), .5)

# --- lights
MOON = [light('SUN', (.9, 6, 4.5), (-.25, 1.4, 0), 5.5, (.5, .66, 1), .012), light('AREA', (.2, 4.4, 1.6), (.2, 0, 1), 26, (.4, .55, 1), 1.7)]
MOONDOOR = [light('SPOT', (.5, 6.6, 2.0), (0, 0, 1.15), 900, (.55, .7, 1), .03, spot_size=.8)]
WARM = [light('POINT', (.8, 1.2, 1.5), (0, 0, 0), 50, (1, .5, .16), .1)]
HALL = [light('AREA', (0, -6.8, 2.4), (0, -3, .6), 4, (.4, .55, 1), .8), light('AREA', (0, -3.2, 2.55), (0, -3.2, 0), 1.6, (.4, .55, 1), .6)]
UNDER = [light('AREA', (0, .25, .1), (0, -1, 0), 60, (1, .12, .05), .5)]
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.25, .4, .9, 1); bg.inputs[1].default_value = .012

cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); col.objects.link(cam); sc.camera = cam
def look(l, t, lens, f=None, focus=None):
    cam.location = l; cam.rotation_euler = (Vector(t) - Vector(l)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 24
    cd.dof.use_dof = bool(f)
    if f: cd.dof.aperture_fstop = f; cd.dof.focus_distance = focus or (Vector(t) - Vector(l)).length
ALL = [FULL, FLAT, B2, BF, FH, FM, LON, LOFF, INS, H, MOON, MOONDOOR, WARM, HALL, UNDER]
def state(ang, *on):
    hinge.rotation_euler[2] = ang
    for g in ALL: show(g, any(g is x for x in on))
CR = ((-1.0, .55, 1.5), (.2, 2.95, .92), 24); HL = ((.0, -5.6, 1.35), (0, 0, 1.16), 38)
SH = {
 'mon_off': (((20.03, .5, .72), (20.0, .95, .665), 34, 2.2, .385), (0, LOFF)), 'mon_on': (((20.03, .5, .72), (20.0, .95, .665), 34, 2.2, .385), (0, LON)),
 'monf_off': (((20.0, .36, .70), (20.02, .95, .75), 30, 2, .53), (0, LOFF, FM)), 'monf_on': (((20.0, .36, .70), (20.02, .95, .75), 30, 2, .53), (0, LON, FM)),
 'crib_full': (CR, (1.4, FULL, BF, MOON)), 'crib_empty': (CR, (1.4, FLAT, B2, MOON)),
 'sleep': (((.02, 1.55, 1.3), (.27, 2.85, .56), 34, 2.8, 1.45), (1.4, FULL, MOON)), 'bear': (((-.12, 1.75, .98), (.36, 2.83, .7), 40, 2.4, 1.13), (1.4, FLAT, B2, MOON)),
 'hall': (HL, (.55, H, WARM, HALL)), 'hall_fig': (HL, (.95, H, WARM, HALL, FH)), 'hall_dark': (HL, (.55, H, HALL)),
 'hall_red': (((.12, -2.5, .95), (0, 0, .98), 30), (0, H, HALL, UNDER)),
 'nohandle': (((-.25, 1.75, 1.3), (.06, 0, 1.1), 30), (0, INS, MOONDOOR)), 'scratch': (((.05, .75, 1.12), (.2, 0, 1.06), 32, 2.8, .77), (0, INS, MOONDOOR)),
}
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = spp; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 5; cy.adaptive_threshold = .03
cy.sample_clamp_indirect = 4; cy.caustics_reflective = cy.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, scale; sc.render.use_persistent_data = True
sc.view_layers[0].use_pass_z = True; im = sc.render.image_settings
if hasattr(im, 'media_type'): im.media_type = 'MULTI_LAYER_IMAGE'
im.file_format = 'OPEN_EXR_MULTILAYER'; im.color_depth = '32'
for s in (shots if shots != ['all'] else SH):
    t = time.time(); c, st = SH[s]; look(*c); state(*st); sc.render.filepath = f'{out}/{s}.exr'; bpy.ops.render.render(write_still=True); print('DONE', s, round(time.time() - t, 1), flush=True)
