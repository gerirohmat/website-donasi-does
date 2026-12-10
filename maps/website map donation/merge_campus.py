"""Merge the aligned per-building GLBs into one campus GLB.
Each building becomes one top-level node (AULA, KELAS, STUDIO, ASRAMA, TOILET) holding all of that
file's objects, plus a shared GROUND. The viewer names buildings by their top-level node.
Usage: blender -b --factory-startup --python merge_campus.py -- <src_dir> <out_glb> [<render_dir>]"""
import bpy, sys, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = argv[0], argv[1]
RENDER = argv[2] if len(argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

FILES = {
    'SMIRealisTingkat_web': 'AULA',   # aula + pantry wing; its GROUND_PAVED becomes GROUND
    'KELAS_web': 'KELAS',
    'STUDIO_web': 'STUDIO',           # ruang mentor + block behind it
    'asrama_web_web': 'ASRAMA',
    'toilet': 'TOILET',               # no new export yet: old single-mesh file
}
GROUND_SOURCE = 'GROUND_PAVED'
SITE_GROUND_WIDTH = 30  # metres; other "Ground*" objects this wide in both axes duplicate the site ground


def world_size(o):
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return max(p.x for p in pts) - min(p.x for p in pts), max(p.y for p in pts) - min(p.y for p in pts)


def import_one(stem):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, stem + '.glb'))
    new = [o for o in bpy.data.objects if o not in before]
    for o in [o for o in new if o.type in {'CAMERA', 'LIGHT'}]:
        new.remove(o); bpy.data.objects.remove(o)
    return new


roots = {}
ground = None
for stem, name in FILES.items():
    objs = import_one(stem)
    for o in list(objs):
        if o.name.startswith(GROUND_SOURCE) and o.type == 'MESH':
            assert ground is None, 'two site grounds'
            ground = o
            mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
            objs.remove(o)
        elif o.name.lower().startswith('ground') and o.type == 'MESH' and min(world_size(o)) > SITE_GROUND_WIDTH:
            print('MERGE', stem, 'dropped duplicate site ground', o.name)
            objs.remove(o); bpy.data.objects.remove(o)
    if name in bpy.data.objects:  # free the name for the building node
        bpy.data.objects[name].name = name + '_part'
    empty = bpy.data.objects.new(name, None)
    scene.collection.objects.link(empty)
    for o in objs:
        if o.parent is None or o.parent not in objs:
            mw = o.matrix_world.copy(); o.parent = empty; o.matrix_world = mw
    roots[name] = empty
    print('MERGE', stem, '->', name, 'objects', len(objs),
          'faces', sum(len(o.data.polygons) for o in objs if o.type == 'MESH'))

assert ground is not None, 'GROUND_PAVED not found'
ground.name = 'GROUND'
if ground.data:
    ground.data.name = 'GROUND'
assert all(r.name == n for n, r in roots.items()), [r.name for r in roots.values()]

# Normalise shading so every building reacts to the viewer's lights the same way.
# The viewer has no environment map: metallic, transmission, sheen and clearcoat surfaces
# render dark or patchy there, and baked vertex colours tint whole walls.
FALLBACK = bpy.data.materials.new('DEFAULT_SURFACE')
FALLBACK.use_nodes = True
_fb = FALLBACK.node_tree.nodes.get('Principled BSDF')
_fb.inputs['Base Color'].default_value = (0.78, 0.78, 0.76, 1)
_fb.inputs['Metallic'].default_value = 0.0
_fb.inputs['Roughness'].default_value = 0.85
FLAT = {'Metallic': 0.0, 'Transmission Weight': 0.0, 'Coat Weight': 0.0, 'Sheen Weight': 0.0,
        'Anisotropic': 0.0, 'Specular IOR Level': 0.5, 'IOR': 1.5}
stats = {'no_material': {}, 'vertex_colors': 0, 'materials': 0}
for o in bpy.data.objects:
    if o.type != 'MESH':
        continue
    top = o
    while top.parent:
        top = top.parent
    while o.data.color_attributes:
        o.data.color_attributes.remove(o.data.color_attributes[0]); stats['vertex_colors'] += 1
    if not o.material_slots:
        o.data.materials.append(FALLBACK)
        stats['no_material'][top.name] = stats['no_material'].get(top.name, 0) + 1
    for s in o.material_slots:
        if s.material is None:
            s.material = FALLBACK
            stats['no_material'][top.name] = stats['no_material'].get(top.name, 0) + 1
for m in bpy.data.materials:
    if not m.use_nodes:
        continue
    for n in m.node_tree.nodes:
        if n.type != 'BSDF_PRINCIPLED':
            continue
        stats['materials'] += 1
        had_transmission = 'Transmission Weight' in n.inputs and n.inputs['Transmission Weight'].default_value > 0
        for key, value in FLAT.items():
            if key in n.inputs and not n.inputs[key].is_linked:
                n.inputs[key].default_value = value
        for key in ('Metallic', 'Transmission Weight'):  # textures driving these would undo the flattening
            if key in n.inputs:
                for link in list(n.inputs[key].links):
                    m.node_tree.links.remove(link)
                n.inputs[key].default_value = 0.0
        r = n.inputs['Roughness']
        if not r.is_linked and r.default_value < 0.5:
            r.default_value = 0.5
        if had_transmission:  # glass: keep it see-through with plain alpha blending
            n.inputs['Alpha'].default_value = min(n.inputs['Alpha'].default_value, 0.35)
            m.surface_render_method = 'BLENDED'
print('MERGE normalised', stats)

# One palette for the whole campus: plain (untextured) colours snap to the nearest palette role.
import colorsys
def _lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def _srgb(c): return c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
def _hex(h): return tuple(_lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))
PALETTE = {'ROOF': _hex('#b8473e'), 'WALL': _hex('#f1ede6'), 'TRIM': _hex('#d6d3cd'), 'STEEL': _hex('#8d9096')}
NAME_ROLE = {'tiang kelas dalam': 'TRIM', 'DEFAULT_SURFACE': 'WALL'}
ground_mats = {s.material for s in ground.material_slots if s.material}


def palette_role(name, rgb):
    for key, role in NAME_ROLE.items():
        if name.startswith(key):
            return role
    h, l, s = colorsys.rgb_to_hls(*(_srgb(c) for c in rgb))
    if (h * 360 <= 40 or h * 360 >= 345) and s > 0.3 and 0.2 <= l <= 0.8:
        return 'ROOF'
    if s < 0.25:
        if l > 0.85: return 'WALL'
        if l > 0.6: return 'TRIM'
        if l > 0.3: return 'STEEL'
    return None


def flatten_vertex_colour_mix(m, n):
    """Base Color = Mix(vertex colour, colour): vertex colours are gone, keep the plain colour."""
    links = n.inputs['Base Color'].links
    if not links or links[0].from_node.type != 'MIX':
        return
    mix = links[0].from_node
    sources = [x.from_node.type for i in mix.inputs for x in i.links]
    plain = [i for i in mix.inputs if i.enabled and not i.is_linked and i.type == 'RGBA']
    if 'VERTEX_COLOR' in sources and 'TEX_IMAGE' not in sources and plain:
        colour = tuple(plain[-1].default_value)
        m.node_tree.links.remove(links[0])
        n.inputs['Base Color'].default_value = colour


# Only structural parts take the palette; furniture and other small props keep their colours.
STRUCTURAL_SIZE = 3.0  # metres along the longest side
structural = set()
for o in bpy.data.objects:
    if o.type == 'MESH' and max(o.dimensions) >= STRUCTURAL_SIZE:
        structural.update(s.material for s in o.material_slots if s.material)
structural.add(FALLBACK)

roles = {}
for m in bpy.data.materials:
    if not m.use_nodes or m in ground_mats:
        continue
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            flatten_vertex_colour_mix(m, n)
        if n.type != 'BSDF_PRINCIPLED' or n.inputs['Base Color'].is_linked or m not in structural:
            continue
        col = n.inputs['Base Color'].default_value
        role = palette_role(m.name, col[:3])
        if role:
            n.inputs['Base Color'].default_value = (*PALETTE[role], col[3])
            roles.setdefault(role, []).append(m.name)
for role, names in roles.items():
    print('MERGE palette', role, len(names), names[:12])

if RENDER:
    cam_d = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cam_d); scene.collection.objects.link(cam)
    cam_d.lens = 30; cam_d.clip_end = 1000; cam.location = (75, -60, 70)
    cam.rotation_euler = (Vector((7, 11, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    scene.camera = cam
    scene.render.engine = 'BLENDER_WORKBENCH'
    sh = scene.display.shading; sh.light = 'STUDIO'; sh.color_type = 'TEXTURE'
    scene.render.resolution_x, scene.render.resolution_y = 1400, 900
    scene.render.filepath = os.path.join(RENDER, 'merged_persp.png'); bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam)

bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', use_selection=False, export_apply=True,
    export_cameras=False, export_lights=False, export_texcoords=True, export_normals=True,
    export_materials='EXPORT', export_yup=True, export_image_format='AUTO', export_vertex_color='NONE',
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print('MERGE DONE', OUT, os.path.getsize(OUT))
