"""Whyre "what if" proof: could robots populate the solar system? (opening 15 s)

Builds the whole scene procedurally (no downloaded assets) and saves robots-proof.blend.

    blender -b -P build_scene.py                       # build + save .blend
    blender -b -P build_scene.py -- --stills           # also render 4 stills to render/stills/
    blender -b -P build_scene.py -- --frames           # also render all frames to render/frames/
    blender -b -P build_scene.py -- --draft ...        # half resolution, fewer samples

Units are arbitrary and the solar system is compressed: x = 0 is Earth's orbit (1 AU),
x = PATH_END is Jupiter's (5.2 AU). The key light (Sun lamp) is scaled by 1/d^2 on the
probe's distance d in AU, so it ends at ~1/27 of its starting strength.
The sun disc is art-directed: it is placed relative to the camera so it sits in the
top-left of frame in the opening, and its size shrinks as 1/d.
"""
import math
import os
import sys

import bpy
from mathutils import Vector, Matrix, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DRAFT = "--draft" in ARGS

FPS = 30
FRAMES = 450
PATH_END = 600.0
AU_JUPITER = 5.2
SUN_STRENGTH_EARTH = 6.0

AMBER = (1.0, 0.69, 0.125)       # #FFB020
AMBER_DEEP = (0.878, 0.58, 0.0)  # #E09400


def srgb(c):
    """sRGB 0-1 tuple to linear."""
    def f(v):
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(v) for v in c)


def smooth(a, b, t):
    """smoothstep of t between frames a and b, 0..1"""
    if t <= a:
        return 0.0
    if t >= b:
        return 1.0
    x = (t - a) / (b - a)
    return x * x * (3 - 2 * x)


def ease_io(x):
    """cubic ease in-out 0..1"""
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def lerp(a, b, t):
    return a + (b - a) * t


def vlerp(a, b, t):
    return Vector(a).lerp(Vector(b), t)


# ---------------------------------------------------------------- timeline
def probe_x(f):
    """probe position along the path (frame f, 0-based)"""
    if f < 120:
        return 0.05 * f                      # slow drift near Earth: 0 -> 6
    if f < 300:
        u = (f - 120) / 180
        return 6 + (PATH_END - 10 - 6) * ease_io(u)
    return (PATH_END - 10) + 0.04 * (f - 300)  # drift at Jupiter


def au_at(x):
    return 1.0 + (AU_JUPITER - 1.0) * max(0.0, min(1.0, x / PATH_END))


def probe_pos(f):
    x = probe_x(f)
    # gentle bob so it never sits dead still
    return Vector((x, 0.0, 0.25 * math.sin(f / 40)))


# camera offset from the probe, and look-at offset from the probe, per shot
SHOT1_OFF, SHOT1_LOOK = (16.0, -33.0, 6.0), (-1.0, 0.0, 1.0)     # close, near Earth, sun top-left
SHOT2_OFF, SHOT2_LOOK = (-36.0, -20.0, 10.0), (12.0, 2.0, 1.0)    # chase from behind, looking ahead
SHOT3_OFF, SHOT3_LOOK = (4.0, -38.0, 2.0), (6.0, 0.0, -1.0)     # side-on at Jupiter, planet behind-right


def cam_pose(f):
    a = smooth(105, 175, f)
    b = smooth(262, 322, f)
    off = vlerp(SHOT1_OFF, SHOT2_OFF, a).lerp(Vector(SHOT3_OFF), b)
    look = vlerp(SHOT1_LOOK, SHOT2_LOOK, a).lerp(Vector(SHOT3_LOOK), b)
    # slow push-in during the holds (camera is never still)
    push = 1.0 - 0.06 * smooth(0, 120, f) - 0.05 * smooth(320, 450, f)
    off = off * push
    p = probe_pos(f)
    lens = lerp(lerp(32, 24, a), 30, b)
    return p + off, p + look, lens


def look_quat(eye, target):
    d = (target - eye).normalized()
    return d.to_track_quat("-Z", "Y")


# ---------------------------------------------------------------- scene setup
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.name = "RobotsProof"
    s.frame_start, s.frame_end = 0, FRAMES - 1
    s.render.fps = FPS
    s.render.resolution_x, s.render.resolution_y = 1080, 1920
    s.render.resolution_percentage = 50 if DRAFT else 100
    s.render.engine = "BLENDER_EEVEE"
    s.eevee.taa_render_samples = 16 if DRAFT else 48
    s.eevee.use_shadows = True
    s.eevee.use_raytracing = False
    s.eevee.use_fast_gi = False
    s.render.use_motion_blur = True
    s.render.motion_blur_shutter = 0.45
    s.eevee.motion_blur_steps = 1
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    return s


def mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links


def principled(nodes):
    return next(n for n in nodes if n.type == "BSDF_PRINCIPLED")


def ramp(nodes, stops):
    r = nodes.new("ShaderNodeValToRGB")
    els = r.color_ramp.elements
    for i, (pos, col) in enumerate(stops):
        e = els[i] if i < len(els) else els.new(pos)
        e.position = pos
        e.color = (*srgb(col), 1)
    return r


def flat_mat(name, color, metal=0.0, rough=0.5, emit=None, emit_strength=0.0):
    m, n, l = mat(name)
    p = principled(n)
    p.inputs["Base Color"].default_value = (*srgb(color), 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if emit:
        p.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        p.inputs["Emission Strength"].default_value = emit_strength
    return m


def add_obj(mesh_op, name, mat_=None, **kw):
    mesh_op(**kw)
    o = bpy.context.active_object
    o.name = name
    if mat_:
        o.data.materials.append(mat_)
    return o


def shade_smooth(o):
    for p in o.data.polygons:
        p.use_smooth = True


# ---------------------------------------------------------------- probe
def build_probe():
    root = bpy.data.objects.new("Probe", None)
    bpy.context.collection.objects.link(root)

    foil = flat_mat("Foil", (0.86, 0.66, 0.30), metal=1.0, rough=0.32)
    white = flat_mat("Bus white", (0.85, 0.86, 0.84), rough=0.45)
    frame = flat_mat("Panel frame", (0.78, 0.79, 0.80), metal=0.8, rough=0.3)

    # solar cells: deep blue with a cell grid, glossy so they flash in the sun
    cells, n, l = mat("Solar cells")
    p = principled(n)
    tc = n.new("ShaderNodeTexCoord")
    brick = n.new("ShaderNodeTexBrick")
    brick.offset = 0.0
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Brick Width"].default_value = 0.5
    brick.inputs["Row Height"].default_value = 0.5
    brick.inputs["Mortar Size"].default_value = 0.035
    brick.inputs["Color1"].default_value = (*srgb((0.07, 0.13, 0.36)), 1)
    brick.inputs["Color2"].default_value = (*srgb((0.09, 0.16, 0.42)), 1)
    brick.inputs["Mortar"].default_value = (*srgb((0.55, 0.58, 0.62)), 1)
    l.new(tc.outputs["Object"], brick.inputs["Vector"])
    l.new(brick.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Metallic"].default_value = 0.35
    p.inputs["Roughness"].default_value = 0.22
    p.inputs["Coat Weight"].default_value = 0.6

    # bus: hexagonal prism, axis along local Z (the spin axis, pointed at the light)
    bus = add_obj(bpy.ops.mesh.primitive_cylinder_add, "Bus", foil,
                  vertices=6, radius=1.25, depth=1.6)
    bus.parent = root
    top = add_obj(bpy.ops.mesh.primitive_cylinder_add, "Bus deck", white,
                  vertices=6, radius=1.3, depth=0.12, location=(0, 0, 0.86))
    top.parent = root
    # high-gain dish on the sunward deck
    dish = add_obj(bpy.ops.mesh.primitive_uv_sphere_add, "Dish", white,
                   segments=48, ring_count=24, radius=1.15, location=(0, 0, 1.55))
    dish.scale = (1, 1, 0.32)
    shade_smooth(dish)
    dish.parent = root
    feed = add_obj(bpy.ops.mesh.primitive_cylinder_add, "Feed", frame,
                   vertices=12, radius=0.07, depth=0.8, location=(0, 0, 2.1))
    feed.parent = root
    # instrument box
    box = add_obj(bpy.ops.mesh.primitive_cube_add, "Instrument", white,
                  size=0.5, location=(0.9, 0.0, -0.95))
    box.parent = root

    # three long solar arrays, 120 deg apart, cells facing +Z (towards the light)
    seg_len, seg_w, n_seg = 1.7, 1.5, 5
    for k in range(3):
        arm = bpy.data.objects.new(f"Array {k}", None)
        bpy.context.collection.objects.link(arm)
        arm.parent = root
        arm.rotation_euler = (0, 0, math.radians(90 + 120 * k))
        yoke = add_obj(bpy.ops.mesh.primitive_cylinder_add, f"Yoke {k}", frame,
                       vertices=8, radius=0.06, depth=0.7,
                       location=(1.55, 0, 0), rotation=(0, math.radians(90), 0))
        yoke.parent = arm
        for i in range(n_seg):
            x0 = 1.95 + i * (seg_len + 0.06) + seg_len / 2
            c = add_obj(bpy.ops.mesh.primitive_cube_add, f"Cells {k}.{i}", cells,
                        size=1, location=(x0, 0, 0))
            c.scale = (seg_len, seg_w, 0.05)
            c.parent = arm
            fr = add_obj(bpy.ops.mesh.primitive_cube_add, f"Frame {k}.{i}", frame,
                         size=1, location=(x0, 0, -0.04))
            fr.scale = (seg_len + 0.06, seg_w + 0.08, 0.04)
            fr.parent = arm

    # status light (the one amber signal on the probe)
    led_m, n, l = mat("Status light")
    p = principled(n)
    p.inputs["Base Color"].default_value = (*srgb((0.25, 0.17, 0.05)), 1)
    p.inputs["Emission Color"].default_value = (*srgb(AMBER), 1)
    p.inputs["Emission Strength"].default_value = 0.0
    led = add_obj(bpy.ops.mesh.primitive_uv_sphere_add, "Status light", led_m,
                  segments=24, ring_count=12, radius=0.3, location=(0.0, 0.0, 2.6))
    shade_smooth(led)
    led.parent = root
    glow = bpy.data.lights.new("Status glow", "POINT")
    glow.color = srgb(AMBER)
    glow.energy = 0.0
    glow.shadow_soft_size = 0.1
    glow_o = bpy.data.objects.new("Status glow", glow)
    bpy.context.collection.objects.link(glow_o)
    glow_o.parent = root
    glow_o.location = (0.0, 0.0, 3.3)

    # amber blink at Jupiter: on 10 frames, off 20 (1 Hz)
    em = p.inputs["Emission Strength"]
    for f in range(0, FRAMES, 5):
        on = f >= 312 and ((f - 312) % 30) < 10
        em.default_value = 120.0 if on else 0.0
        em.keyframe_insert("default_value", frame=f)
        glow.energy = 120.0 if on else 0.0
        glow.keyframe_insert("energy", frame=f)
    for fc in fcurves_of(led_m.node_tree) + fcurves_of(glow):
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT"
    return root


def fcurves_of(idblock):
    ad = idblock.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, "fcurves"):
        return list(act.fcurves)
    out = []
    for layer in act.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                out.extend(bag.fcurves)
    return out


# ---------------------------------------------------------------- planets
def planet_earth():
    m, n, l = mat("Earth")
    p = principled(n)
    tc = n.new("ShaderNodeTexCoord")
    land = n.new("ShaderNodeTexNoise")
    land.inputs["Scale"].default_value = 2.2
    land.inputs["Detail"].default_value = 9
    land.inputs["Roughness"].default_value = 0.6
    l.new(tc.outputs["Generated"], land.inputs["Vector"])
    r = ramp(n, [(0.0, (0.03, 0.13, 0.38)), (0.52, (0.06, 0.24, 0.55)),
                 (0.545, (0.75, 0.70, 0.50)), (0.58, (0.25, 0.46, 0.20)), (0.75, (0.45, 0.40, 0.26))])
    l.new(land.outputs["Fac"], r.inputs["Fac"])
    clouds = n.new("ShaderNodeTexNoise")
    clouds.inputs["Scale"].default_value = 4.5
    clouds.inputs["Detail"].default_value = 6
    l.new(tc.outputs["Generated"], clouds.inputs["Vector"])
    cr = n.new("ShaderNodeMapRange")
    cr.inputs["From Min"].default_value = 0.52
    cr.inputs["From Max"].default_value = 0.68
    l.new(clouds.outputs["Fac"], cr.inputs["Value"])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    l.new(cr.outputs["Result"], mix.inputs["Factor"])
    l.new(r.outputs["Color"], mix.inputs["A"])
    mix.inputs["B"].default_value = (0.95, 0.96, 0.98, 1)
    l.new(mix.outputs["Result"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.7
    # atmosphere rim
    lw = n.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    pw = n.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = 2.0
    l.new(lw.outputs["Facing"], pw.inputs[0])
    l.new(pw.outputs["Value"], p.inputs["Emission Strength"])
    p.inputs["Emission Color"].default_value = (*srgb((0.35, 0.62, 1.0)), 1)
    o = add_obj(bpy.ops.mesh.primitive_uv_sphere_add, "Earth", m,
                segments=96, ring_count=48, radius=20, location=(-20, 45, -30))
    o.rotation_euler = (math.radians(23), 0, math.radians(200))
    shade_smooth(o)
    return o


def planet_mars():
    m, n, l = mat("Mars")
    p = principled(n)
    tc = n.new("ShaderNodeTexCoord")
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 10
    l.new(tc.outputs["Generated"], nz.inputs["Vector"])
    r = ramp(n, [(0.3, (0.42, 0.17, 0.08)), (0.5, (0.72, 0.34, 0.16)), (0.7, (0.85, 0.55, 0.32))])
    l.new(nz.outputs["Fac"], r.inputs["Fac"])
    l.new(r.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.9
    o = add_obj(bpy.ops.mesh.primitive_uv_sphere_add, "Mars", m,
                segments=64, ring_count=32, radius=5, location=(110, 26, -4))
    shade_smooth(o)
    return o


def planet_jupiter():
    m, n, l = mat("Jupiter")
    p = principled(n)
    tc = n.new("ShaderNodeTexCoord")
    # turbulence: distort the band coordinate with noise
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 2.5
    nz.inputs["Detail"].default_value = 8
    l.new(tc.outputs["Generated"], nz.inputs["Vector"])
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(tc.outputs["Generated"], sep.inputs["Vector"])
    add = n.new("ShaderNodeMath")
    add.operation = "MULTIPLY_ADD"
    l.new(nz.outputs["Fac"], add.inputs[0])
    add.inputs[1].default_value = 0.02
    l.new(sep.outputs["Z"], add.inputs[2])
    # bands: map z (-1..1) through a striped ramp
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 1.0
    l.new(add.outputs["Value"], mr.inputs["Value"])
    cream, tan, brown, white, rust = ((0.93, 0.86, 0.72), (0.80, 0.62, 0.42),
                                     (0.55, 0.38, 0.25), (0.97, 0.94, 0.86), (0.72, 0.42, 0.26))
    stops = [(0.0, (0.55, 0.50, 0.45)), (0.12, tan), (0.2, cream), (0.27, brown), (0.33, white),
             (0.38, rust), (0.43, cream), (0.47, tan), (0.5, white), (0.54, brown), (0.58, cream),
             (0.64, rust), (0.69, white), (0.75, tan), (0.82, cream), (0.9, brown), (1.0, (0.6, 0.55, 0.5))]
    r = ramp(n, stops)
    l.new(mr.outputs["Result"], r.inputs["Fac"])
    l.new(r.outputs["Color"], p.inputs["Base Color"])
    # a soft self-glow so the planet still reads when the sun is 27x weaker
    l.new(r.outputs["Color"], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = 0.12
    p.inputs["Roughness"].default_value = 0.85
    o = add_obj(bpy.ops.mesh.primitive_uv_sphere_add, "Jupiter", m,
                segments=128, ring_count=64, radius=58, location=(PATH_END + 58, 74, -6))
    o.rotation_euler = (math.radians(8), math.radians(-10), 0)
    shade_smooth(o)
    o.keyframe_insert("rotation_euler", index=2, frame=0)
    o.rotation_euler[2] = math.radians(14)
    o.keyframe_insert("rotation_euler", index=2, frame=FRAMES)
    return o


# ---------------------------------------------------------------- trajectory line
def build_trajectory():
    cu = bpy.data.curves.new("Trajectory", "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    pts = [(x, 0.0, -0.9) for x in range(-30, int(PATH_END) + 20, 10)]
    sp.points.add(len(pts) - 1)
    for pt, co in zip(sp.points, pts):
        pt.co = (*co, 1)
    cu.bevel_depth = 0.035
    cu.bevel_resolution = 2
    m = flat_mat("Trajectory amber", AMBER_DEEP, emit=AMBER, emit_strength=6.0)
    cu.materials.append(m)
    o = bpy.data.objects.new("Trajectory", cu)
    bpy.context.collection.objects.link(o)
    total = PATH_END + 20 + 30
    for f in range(0, FRAMES, 3):
        cu.bevel_factor_end = max(0.001, min(1.0, (probe_x(f) + 30) / total))
        cu.keyframe_insert("bevel_factor_end", frame=f)
    return o


# ---------------------------------------------------------------- world, lights, sun disc
def build_world():
    w = bpy.data.worlds.new("Space")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    bg = n["Background"]
    tc = n.new("ShaderNodeTexCoord")
    vor = n.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 260
    l.new(tc.outputs["Generated"], vor.inputs["Vector"])
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 0.05
    mr.inputs["To Min"].default_value = 1.0
    mr.inputs["To Max"].default_value = 0.0
    l.new(vor.outputs["Distance"], mr.inputs["Value"])
    # vary star brightness by cell colour
    sepc = n.new("ShaderNodeSeparateColor")
    l.new(vor.outputs["Color"], sepc.inputs["Color"])
    pw = n.new("ShaderNodeMath")
    pw.operation = "POWER"
    pw.inputs[1].default_value = 4.0
    l.new(sepc.outputs["Red"], pw.inputs[0])
    mul = n.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    l.new(mr.outputs["Result"], mul.inputs[0])
    l.new(pw.outputs["Value"], mul.inputs[1])
    mul2 = n.new("ShaderNodeMath")
    mul2.operation = "MULTIPLY"
    mul2.inputs[1].default_value = 3.0
    l.new(mul.outputs["Value"], mul2.inputs[0])
    # deep teal base + stars
    base = n.new("ShaderNodeRGB")
    base.outputs[0].default_value = (*srgb((0.016, 0.06, 0.07)), 1)
    add = n.new("ShaderNodeMix")
    add.data_type = "RGBA"
    add.blend_type = "ADD"
    add.inputs["Factor"].default_value = 1.0
    l.new(base.outputs[0], add.inputs["A"])
    comb = n.new("ShaderNodeCombineColor")
    for ch in ("Red", "Green", "Blue"):
        l.new(mul2.outputs["Value"], comb.inputs[ch])
    l.new(comb.outputs["Color"], add.inputs["B"])
    l.new(add.outputs["Result"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = 1.0


def build_lights(cam):
    sun = bpy.data.lights.new("Sun", "SUN")
    sun.color = srgb((1.0, 0.93, 0.80))
    sun.angle = math.radians(3.0)
    o = bpy.data.objects.new("Sun", sun)
    bpy.context.collection.objects.link(o)
    # light travels from -X,-Y,+Z towards the probe (front-left-top for the camera)
    o.rotation_euler = Vector((0.6, 1.0, -0.6)).normalized().to_track_quat("-Z", "Y").to_euler()
    for f in range(0, FRAMES, 2):
        d = au_at(probe_x(f))
        sun.energy = SUN_STRENGTH_EARTH / (d * d)
        sun.keyframe_insert("energy", frame=f)

    # faint cool fill so silhouettes read in the dark (constant)
    fill = bpy.data.lights.new("Fill", "SUN")
    fill.color = srgb((0.55, 0.75, 0.8))
    fill.energy = 0.06
    fo = bpy.data.objects.new("Fill", fill)
    bpy.context.collection.objects.link(fo)
    fo.rotation_euler = Vector((-0.6, -0.5, 0.4)).normalized().to_track_quat("-Z", "Y").to_euler()

    # sun disc: emissive sphere kept at a fixed screen direction from the camera
    m, n, l = mat("Sun disc")
    for nd in list(n):
        if nd.type == "BSDF_PRINCIPLED":
            n.remove(nd)
    em = n.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*srgb((1.0, 0.86, 0.6)), 1)
    em.inputs["Strength"].default_value = 40.0
    out = next(nd for nd in n if nd.type == "OUTPUT_MATERIAL")
    l.new(em.outputs[0], out.inputs["Surface"])
    disc = add_obj(bpy.ops.mesh.primitive_uv_sphere_add, "Sun disc", m,
                   segments=32, ring_count=16, radius=1.0)
    disc.visible_shadow = False
    return o, disc


# ---------------------------------------------------------------- compositor
def build_compositor(s):
    ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
    s.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    n, l = ng.nodes, ng.links
    rl = n.new("CompositorNodeRLayers")
    bloom = n.new("CompositorNodeGlare")
    bloom.inputs["Type"].default_value = "Bloom"
    bloom.inputs["Threshold"].default_value = 1.2
    bloom.inputs["Strength"].default_value = 0.6
    bloom.inputs["Size"].default_value = 0.85
    l.new(rl.outputs["Image"], bloom.inputs["Image"])
    # soft vignette
    ell = n.new("CompositorNodeEllipseMask")
    ell.inputs["Size"].default_value = (0.95, 0.95)
    blur = n.new("CompositorNodeBlur")
    blur.inputs["Size"].default_value = (220, 220)
    l.new(ell.outputs["Mask"], blur.inputs["Image"])
    mr = n.new("CompositorNodeMath") if hasattr(bpy.types, "CompositorNodeMath") else n.new("ShaderNodeMath")
    mr.operation = "MULTIPLY_ADD"
    mr.inputs[1].default_value = 0.35
    mr.inputs[2].default_value = 0.65
    l.new(blur.outputs["Image"], mr.inputs[0])
    mix = n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    l.new(bloom.outputs["Image"], mix.inputs["A"])
    l.new(mr.outputs["Value"], mix.inputs["B"])  # float -> grey colour
    go = n.new("NodeGroupOutput")
    l.new(mix.outputs["Result"], go.inputs[0])


# ---------------------------------------------------------------- animate
def animate(probe, cam, disc):
    s = bpy.context.scene
    SUN_SCREEN_DIR_1 = Vector((-0.15, 0.23, -1.0)).normalized()  # upper-left of the stage, below the title band
    SUN_SCREEN_DIR_OFF = Vector((-1.2, 0.7, -1.0)).normalized()  # past the left edge
    D = 2500.0
    for f in range(FRAMES):
        p = probe_pos(f)
        probe.location = p
        # panel plane faces the light; slow Juno-like spin plus a drift once it starves
        base = Vector((-0.6, -1.0, 0.6)).normalized().to_track_quat("Z", "Y")
        spin = Quaternion((0, 0, 1), math.radians(0.35 * f))
        tumble_t = max(0, f - 300)
        tumble = Quaternion(Vector((1, 0.3, 0)).normalized(), math.radians(0.05 * tumble_t))
        probe.rotation_mode = "QUATERNION"
        probe.rotation_quaternion = tumble @ base @ spin
        probe.keyframe_insert("location", frame=f)
        probe.keyframe_insert("rotation_quaternion", frame=f)

        eye, target, lens = cam_pose(f)
        q = look_quat(eye, target)
        cam.location = eye
        cam.rotation_mode = "QUATERNION"
        cam.rotation_quaternion = q
        cam.data.lens = lens
        cam.data.dof.focus_distance = (eye - p).length
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        cam.data.keyframe_insert("lens", frame=f)
        cam.data.dof.keyframe_insert("focus_distance", frame=f)

        a = smooth(105, 165, f)
        local = SUN_SCREEN_DIR_1.lerp(SUN_SCREEN_DIR_OFF, a).normalized()
        disc.location = eye + (q @ local) * D
        r = D * math.tan(math.radians(1.6)) / au_at(probe_x(f))
        disc.scale = (r, r, r)
        disc.keyframe_insert("location", frame=f)
        disc.keyframe_insert("scale", frame=f)

    for idb in (probe, cam, cam.data, disc):
        for fc in fcurves_of(idb):
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"


def build():
    s = reset()
    probe = build_probe()
    planet_earth()
    planet_mars()
    planet_jupiter()
    build_trajectory()
    build_world()

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.sensor_fit = "VERTICAL"
    cam_data.sensor_height = 36
    cam_data.clip_start = 0.5
    cam_data.clip_end = 8000
    cam_data.dof.use_dof = True
    cam_data.dof.aperture_fstop = 2.0
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    s.camera = cam

    _, disc = build_lights(cam)
    build_compositor(s)
    animate(probe, cam, disc)
    s.frame_set(0)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "robots-proof.blend"))
    return s


def render_frames(s, frames, outdir, name_fmt):
    os.makedirs(outdir, exist_ok=True)
    for f in frames:
        s.frame_set(f)
        s.render.filepath = os.path.join(outdir, name_fmt.format(f))
        bpy.ops.render.render(write_still=True)
        print(f"RENDERED {s.render.filepath}", flush=True)


if __name__ == "__main__":
    scene = build()
    if "--stills" in ARGS:
        render_frames(scene, [15, 150, 270, 390, 405], os.path.join(HERE, "render", "stills"), "still_{:04d}.png")
    if "--frames" in ARGS:
        start = int(next((a.split("=")[1] for a in ARGS if a.startswith("--start=")), 0))
        end = int(next((a.split("=")[1] for a in ARGS if a.startswith("--end=")), FRAMES))
        render_frames(scene, range(start, end), os.path.join(HERE, "render", "frames"), "f_{:04d}.png")
