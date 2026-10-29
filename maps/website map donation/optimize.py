"""Low-poly + solid brand palette optimizer.
Usage: blender -b <file.blend> --python optimize.py -- <out_dir> <tri_budget> <render_dir> [overrides.json]
overrides.json: {"ObjectName": "RED", ...} forces a palette color for whole objects.
Never saves over the source file."""
import bpy, bmesh, sys, os, math, colorsys
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
OUT_DIR, BUDGET, RENDER_DIR = argv[0], int(argv[1]), argv[2]
OVERRIDES = {}
if len(argv) > 3:
    import json
    with open(argv[3], encoding='utf-8') as f:
        OVERRIDES = json.load(f)
SRC = bpy.data.filepath
STEM = os.path.splitext(os.path.basename(SRC))[0]
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(RENDER_DIR, exist_ok=True)
scene = bpy.context.scene
vl = bpy.context.view_layer


def log(*a):
    print('OPT', *a, flush=True)


def hex2lin(h):
    def c(v):
        v = int(v, 16) / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return (c(h[1:3]), c(h[3:5]), c(h[5:7]), 1.0)


PALETTE = {
    'WHITE': '#FFFFFF', 'LIGHTGRAY': '#E4E5E8', 'MIDGRAY': '#9A9EA6', 'BLACK': '#0C1016',
    'SLATE': '#2B313B', 'RED': '#B52B38', 'DEEPRED': '#7A1C26', 'PINK': '#E8C4C8', 'GLASS': '#C7CBD1',
}

# Ordered keyword rules: first hit wins.
RULES = [
    ('RED', ['kanopi', 'canopy']),
    ('DEEPRED', ['pintu', 'door']),
    ('SLATE', ['jendela']),
    ('WHITE', ['tiang', 'pillar', 'column']),
    ('GLASS', ['glass', 'kaca', 'glas', 'vidro', 'mirror', 'cermin', 'transparent']),
    ('WHITE', ['emission', 'emit', 'light bulb', 'bulb', 'led', 'lamp shade']),
    ('BLACK', ['black', 'hitam', 'preto', 'dark', 'rubber', 'gasket', 'karet', 'screen', 'display',
               'tire', 'cable', 'kabel', 'blinds', 'ral7024', 'graphite', 'charcoal']),
    ('WHITE', ['white', 'putih', 'branco', 'snow']),
    ('RED', ['red', 'merah', 'roof', 'atap', 'genteng', 'brick', 'bata']),
    ('DEEPRED', ['wood', 'kayu', 'oak', 'walnut', 'pine', 'plywood', 'timber', 'parquet', 'laminate',
                 'madeira', 'teak', 'jati', 'bamboo', 'cork', 'mdf', 'veneer', 'brown', 'coklat']),
    ('SLATE', ['plant', 'leaf', 'leaves', 'foliage', 'daun', 'grass', 'rumput', 'tree', 'dracaena',
               'pot soil', 'soil', 'tanah', 'moss', 'bark']),
    ('PINK', ['pillow', 'cushion', 'bantal', 'towel', 'handuk', 'curtain', 'gorden', 'blanket', 'paper',
              'book', 'buku', 'catalogue']),
    ('RED', ['fabric', 'cloth', 'kain', 'textile', 'leather', 'kulit', 'sofa', 'seat', 'jok', 'velvet',
             'carpet', 'karpet', 'rug', 'tent']),
    ('WHITE', ['wall', 'dinding', 'paint', 'cat ', 'plaster', 'ceiling', 'plafon', 'gypsum', 'porcelain']),
    ('LIGHTGRAY', ['floor', 'lantai', 'concrete', 'beton', 'tile', 'tiler', 'ceramic', 'keramik', 'marble',
                   'granite', 'stone', 'batu', 'paving', 'cement', 'semen', 'ground', 'asphalt']),
    ('MIDGRAY', ['metal', 'steel', 'alu', 'chrome', 'iron', 'besi', 'aço', 'aco', 'inox', 'screw', 'silver',
                 'nickel', 'brass', 'copper', 'zinc', 'tread', 'rivet', 'galvan', 'pipe', 'pipa']),
    ('BLACK', ['plastic', 'frame', 'kusen', 'handle', 'mouse', 'keyboard']),
]


def classify_by_name(name):
    n = name.lower()
    for key, words in RULES:
        if any(w in n for w in words):
            return key
    return None


def upstream_image(sock, depth=0):
    if depth > 6 or not sock.is_linked:
        return None
    node = sock.links[0].from_node
    if node.type == 'TEX_IMAGE' and node.image:
        return node.image
    for inp in node.inputs:
        img = upstream_image(inp, depth + 1)
        if img:
            return img
    return None


_img_avg = {}


def image_average(img):
    if img.name in _img_avg:
        return _img_avg[img.name]
    avg = None
    try:
        n = img.size[0] * img.size[1]
        if n:
            arr = np.empty(n * 4, dtype=np.float32)
            img.pixels.foreach_get(arr)
            avg = tuple(arr.reshape(-1, 4)[::7, :3].mean(axis=0))
            img.buffers_free()
    except Exception:
        avg = None
    _img_avg[img.name] = avg
    return avg


def material_color(mat):
    """Representative linear RGB of the original material."""
    if mat.use_nodes and mat.node_tree:
        for node in mat.node_tree.nodes:
            if node.type == 'BSDF_PRINCIPLED':
                bc = node.inputs['Base Color']
                img = upstream_image(bc)
                if img:
                    avg = image_average(img)
                    if avg:
                        return avg
                return tuple(bc.default_value[:3])
    return tuple(mat.diffuse_color[:3])


def classify_by_color(rgb):
    srgb = [max(0, min(1, c)) ** (1 / 2.2) for c in rgb]
    h, s, v = colorsys.rgb_to_hsv(*srgb)
    hue = h * 360
    if s > 0.35 and v > 0.15 and (hue < 45 or hue > 320):
        if v > 0.75 and s < 0.55:
            return 'PINK'
        if 15 < hue < 45:
            return 'DEEPRED'  # browns/oranges (wood tones)
        return 'RED' if v > 0.45 else 'DEEPRED'
    if v > 0.85:
        return 'WHITE'
    if v > 0.65:
        return 'LIGHTGRAY'
    if v > 0.38:
        return 'MIDGRAY'
    if v > 0.18:
        return 'SLATE'
    return 'BLACK'


def tri_count(objs):
    return sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.type == 'MESH')


def world_bbox(objs):
    lo = Vector((1e18,) * 3); hi = Vector((-1e18,) * 3)
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            lo = Vector(map(min, lo, w)); hi = Vector(map(max, hi, w))
    return lo, hi


def robust_bbox(objs):
    pts = np.array([tuple(o.matrix_world @ Vector(c)) for o in objs for c in o.bound_box])
    return Vector(np.percentile(pts, 2, axis=0)), Vector(np.percentile(pts, 98, axis=0))


def render(name, lo, hi, color_type):
    cam_data = bpy.data.cameras.new('OPT_cam')
    cam = bpy.data.objects.new('OPT_cam', cam_data)
    scene.collection.objects.link(cam)
    center = (lo + hi) / 2
    radius = max((hi - lo).length / 2, 0.01)
    direction = Vector((1.0, -1.2, 0.9)).normalized()
    cam_data.lens = 35
    cam_data.clip_end = radius * 20
    cam.location = center + direction * radius * 2.3
    cam.rotation_euler = (center - cam.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam
    scene.render.engine = 'BLENDER_WORKBENCH'
    sh = scene.display.shading
    sh.light = 'STUDIO'
    sh.color_type = color_type
    sh.single_color = (0.8, 0.8, 0.8)
    sh.show_cavity = False
    sh.show_object_outline = True
    scene.render.resolution_x, scene.render.resolution_y = 1280, 800
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.render.use_compositing = False
    scene.render.image_settings.file_format = 'PNG'
    scene.render.filepath = os.path.join(RENDER_DIR, f'{STEM}_{name}.png')
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam)
    bpy.data.cameras.remove(cam_data)


def select_only(objs, active=None):
    for o in scene.objects:
        if o.select_get():
            o.select_set(False)
    for o in objs:
        o.select_set(True)
    vl.objects.active = active or (objs[0] if objs else None)


# ---------------------------------------------------------------- 0. visibility
if bpy.context.object and bpy.context.object.mode != 'OBJECT':
    bpy.ops.object.mode_set(mode='OBJECT')
def unhide_layer(lc):
    lc.hide_viewport = False
    for ch in lc.children:
        unhide_layer(ch)


unhide_layer(vl.layer_collection)
for c in bpy.data.collections:
    c.hide_select = False
for o in vl.objects:
    o.hide_viewport = False
    o.hide_select = False
    o.hide_set(False)


def renders(o):
    return o.name in vl.objects and not o.hide_render and not any(c.hide_render for c in o.users_collection)


# Everything not rendered (orphan objects, excluded collections, render-hidden) is dropped.
dropped = [o for o in bpy.data.objects if not renders(o)]
log('dropping non-rendered objects:', len(dropped))
for o in dropped:
    bpy.data.objects.remove(o)

for o in list(vl.objects):
    if o.type in {'EMPTY'} and o.instance_type == 'COLLECTION' and o.instance_collection:
        select_only([o]); bpy.ops.object.duplicates_make_real(use_base_parent=False, use_hierarchy=False)

geo = [o for o in vl.objects if o.type in {'MESH', 'CURVE', 'SURFACE', 'META', 'FONT'}]
dg = bpy.context.evaluated_depsgraph_get()
tris_before = sum(sum(len(p.vertices) - 2 for p in inst.object.data.polygons)
                  for inst in dg.object_instances if inst.object.type == 'MESH')
lo0, hi0 = world_bbox([o for o in geo if o.type == 'MESH' and len(o.evaluated_get(dg).data.polygons)])
log('evaluated tris before:', tris_before, 'bbox', tuple(lo0), tuple(hi0))
flo, fhi = robust_bbox([o for o in geo if o.type == 'MESH' and len(o.evaluated_get(dg).data.polygons)])
render('1_before', flo, fhi, 'SINGLE')

# ---------------------------------------------------------------- 1. material classification
mat_map = {}
for o in geo:
    for slot in o.material_slots:
        m = slot.material
        if m and m.name not in mat_map:
            key = classify_by_name(m.name) or classify_by_color(material_color(m))
            mat_map[m.name] = key
from collections import Counter
log('material classes:', dict(Counter(mat_map.values())))
for k, v in sorted(mat_map.items()):
    log('  mat', repr(k), '->', v)

pal_mats = {}
for key, hx in PALETTE.items():
    m = bpy.data.materials.new('PAL_' + key)
    m.use_nodes = True
    bsdf = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    col = hex2lin(hx)
    bsdf.inputs['Base Color'].default_value = col
    bsdf.inputs['Roughness'].default_value = 0.8
    bsdf.inputs['Metallic'].default_value = 0.0
    m.diffuse_color = col
    m.roughness = 0.8
    if key == 'GLASS':
        bsdf.inputs['Alpha'].default_value = 0.4
        m.diffuse_color = (*col[:3], 0.4)
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    pal_mats[key] = m

for o in geo:
    # Whole-object color: explicit override, else object-name keywords (used for empty slots).
    obj_key = OVERRIDES.get(o.name) or classify_by_name(o.name)
    if not o.material_slots:
        o.data.materials.append(pal_mats[obj_key or 'WHITE'])
    for slot in o.material_slots:
        if o.name in OVERRIDES or not slot.material:
            slot.material = pal_mats[obj_key or 'WHITE']
        else:
            slot.material = pal_mats[mat_map.get(slot.material.name, 'WHITE')]

# ---------------------------------------------------------------- 2. modifiers
for o in geo:
    if o.type != 'MESH':
        continue
    base_faces = len(o.data.polygons)
    for md in list(o.modifiers):
        if md.type in {'WEIGHTED_NORMAL', 'EDGE_SPLIT', 'SMOOTH_BY_ANGLE'}:
            o.modifiers.remove(md)
        elif md.type == 'SUBSURF':
            md.levels = md.render_levels = min(md.render_levels, 1)
        elif md.type == 'MULTIRES':
            o.modifiers.remove(md)
        elif md.type == 'DISPLACE':
            # Texture-driven displacement = surface micro detail -> drop; uniform offset changes shape -> keep.
            dims = max(o.dimensions) or 1
            if md.texture is not None and abs(md.strength) < 0.05 * dims:
                o.modifiers.remove(md)
        elif not md.show_render:
            o.modifiers.remove(md)

select_only(geo)
bpy.ops.object.convert(target='MESH')  # applies remaining modifiers, realizes geo-node instances
meshes = [o for o in scene.objects if o.type == 'MESH']
for o in meshes:
    if o.data.users > 1:
        o.data = o.data.copy()
select_only(meshes)
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
for o in [o for o in scene.objects if o.type not in {'MESH'}]:
    bpy.data.objects.remove(o)
meshes = [o for o in scene.objects if o.type == 'MESH']
for o in [o for o in meshes if len(o.data.polygons) == 0]:
    bpy.data.objects.remove(o)
meshes = [o for o in scene.objects if o.type == 'MESH']
log('after modifiers tris:', tri_count(meshes), 'objects', len(meshes))


# ---------------------------------------------------------------- 3. clean + planar + collapse
def clean_mesh(o):
    me = o.data
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0001)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.01), use_dissolve_boundaries=False,
                             verts=bm.verts, edges=bm.edges, delimit={'MATERIAL', 'NORMAL'})
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(me); bm.free()
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    for ca in list(me.color_attributes):
        me.color_attributes.remove(ca)
    for name in ('custom_normal', 'sharp_face', 'sharp_edge'):
        a = me.attributes.get(name)
        if a:
            me.attributes.remove(a)


def dims_of(o):
    lo, hi = world_bbox([o])
    return hi - lo


for o in meshes:
    clean_mesh(o)
log('after clean tris:', tri_count(meshes))

SMALL = 3000
counts = {o.name: tri_count([o]) for o in meshes}
total = sum(counts.values())
if total > BUDGET:
    small_sum = sum(t for t in counts.values() if t <= SMALL)
    large_sum = total - small_sum
    r = max((BUDGET - small_sum) / max(large_sum, 1), 0.02)
    for o in meshes:
        t = counts[o.name]
        if t <= SMALL:
            continue
        ratio = min(1.0, max(r, SMALL / t))
        ref = dims_of(o)
        backup = o.data.copy()
        while ratio < 1.0:
            md = o.modifiers.new('dec', 'DECIMATE')
            md.decimate_type = 'COLLAPSE'
            md.ratio = ratio
            md.use_collapse_triangulate = True
            select_only([o]); bpy.ops.object.modifier_apply(modifier=md.name)
            d = dims_of(o)
            err = max(abs(a - b) / max(max(ref), 1e-6) for a, b in zip(d, ref))
            if err <= 0.01:
                break
            o.data = backup.copy()
            ratio = min(1.0, ratio * 2)
        if ratio >= 1.0:
            o.data = backup
        else:
            bpy.data.meshes.remove(backup)
        log(f'  decimate {o.name}: {t} -> {tri_count([o])} (ratio {ratio:.3f})')
log('after decimate tris:', tri_count(meshes))

# ---------------------------------------------------------------- 4. flat shading, join, purge
for o in meshes:
    o.data.shade_smooth()
    o.data.set_sharp_from_angle(angle=math.radians(30))
select_only(meshes)
bpy.ops.object.join()
model = vl.objects.active
model.name = model.data.name = STEM
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
# drop duplicate material slots left by join
bpy.ops.object.material_slot_remove_unused()

for img in list(bpy.data.images):
    bpy.data.images.remove(img)
for m in list(bpy.data.materials):
    if not m.name.startswith('PAL_'):
        bpy.data.materials.remove(m)
for coll in (bpy.data.node_groups, bpy.data.textures, bpy.data.brushes, bpy.data.actions):
    for item in list(coll):
        try:
            coll.remove(item)
        except Exception:
            pass
bpy.data.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)

tris_after = tri_count([model])
lo1, hi1 = world_bbox([model])
log('evaluated tris after:', tris_after, 'materials', len(model.material_slots))
log('bbox shift (max abs):', max(abs(a - b) for a, b in zip(list(lo0) + list(hi0), list(lo1) + list(hi1))))
render('2_after', flo, fhi, 'SINGLE')
render('3_after_color', flo, fhi, 'MATERIAL')
scene.camera = None

# ---------------------------------------------------------------- 5. save + export
blend_out = os.path.join(OUT_DIR, f'{STEM}_lowpoly.blend')
glb_out = os.path.join(OUT_DIR, f'{STEM}.glb')
assert os.path.abspath(blend_out) != os.path.abspath(SRC)
bpy.ops.wm.save_as_mainfile(filepath=blend_out, compress=True, copy=True)
select_only([model])
bpy.ops.export_scene.gltf(
    filepath=glb_out, export_format='GLB', use_selection=True, export_apply=True,
    export_cameras=False, export_lights=False, export_texcoords=False, export_normals=True,
    export_materials='EXPORT', export_yup=True,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
log('DONE', STEM, 'tris', tris_before, '->', tris_after,
    'blend MB', round(os.path.getsize(blend_out) / 1e6, 2), 'glb MB', round(os.path.getsize(glb_out) / 1e6, 2))
