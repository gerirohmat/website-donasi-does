"""Merge the five aligned building GLBs into one campus GLB (one named mesh per building + GROUND).
Usage: blender -b --factory-startup --python merge.py -- <src_dir> <out_glb> <render_dir>"""
import bpy, bmesh, sys, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT, RENDER = argv
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
vl = bpy.context.view_layer

# Blender Z-up world boxes (x, y = -glTF z). Faces with any vertex outside are dropped.
FILES = {
    'SMIRealisTingkat': ('AULA', None),
    'KELAS': ('KELAS', None),
    'STUDIO': ('STUDIO', ((-8, 20, -1), (8, 49, 8))),        # drops a duplicate site-wide ground plane
    'toilet': ('TOILET', None),
    'asrama': ('ASRAMA', ((-15, -40, -6), (30, 62, 15))),    # drops stray geometry ~1.5 km away
}
AULA_BOX = ((-10.5, -16.5), (14.5, 8.5))  # Tingkat faces outside this footprint become GROUND


def import_one(stem):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, stem + '.glb'))
    objs = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    assert len(objs) == 1, (stem, objs)
    o = objs[0]
    o.data.transform(o.matrix_world); o.matrix_world.identity()
    return o


def drop_faces(o, pred):
    bm = bmesh.new(); bm.from_mesh(o.data)
    dead = [f for f in bm.faces if pred(f)]
    bmesh.ops.delete(bm, geom=dead, context='FACES')
    bm.to_mesh(o.data); bm.free()
    return len(dead)


objs = {}
for stem, (name, box) in FILES.items():
    o = import_one(stem)
    if box:
        lo, hi = Vector(box[0]), Vector(box[1])
        n = drop_faces(o, lambda f: any(not all(lo[i] <= v.co[i] <= hi[i] for i in range(3)) for v in f.verts))
        print('MERGE', stem, 'dropped faces', n)
    o.name = o.data.name = name
    objs[name] = o

# Split GROUND out of the Tingkat file.
aula = objs['AULA']
ground = aula.copy(); ground.data = aula.data.copy(); scene.collection.objects.link(ground)
(ax0, ay0), (ax1, ay1) = AULA_BOX
inside = lambda f: all(ax0 <= v.co.x <= ax1 and ay0 <= v.co.y <= ay1 for v in f.verts)
print('MERGE faces moved to ground', drop_faces(aula, lambda f: not inside(f)))
print('MERGE faces kept in aula', drop_faces(ground, inside))
ground.name = ground.data.name = 'GROUND'
objs['GROUND'] = ground

# Share one material per palette colour (import created PAL_X.001 etc.).
base = {}
for m in bpy.data.materials:
    base.setdefault(m.name.split('.')[0], m)
for o in objs.values():
    for s in o.material_slots:
        s.material = base[s.material.name.split('.')[0]]
    o.data.update()
for o in objs.values():
    print('MERGE', o.name, 'faces', len(o.data.polygons), 'verts', len(o.data.vertices),
          'mats', [s.material.name for s in o.material_slots])

# Debug render: one flat colour per building.
COLS = {'GROUND': (.5, .5, .5, 1), 'AULA': (.9, .2, .2, 1), 'KELAS': (.2, .7, .2, 1), 'STUDIO': (.2, .4, .9, 1),
        'TOILET': (.9, .8, .1, 1), 'ASRAMA': (.8, .3, .9, 1)}
for n, o in objs.items():
    o.color = COLS[n]
cam_d = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cam_d); scene.collection.objects.link(cam)
cam_d.type = 'ORTHO'; cam_d.ortho_scale = 110; cam_d.clip_end = 1000
cam.location = (7, 11, 200); scene.camera = cam
scene.render.engine = 'BLENDER_WORKBENCH'
sh = scene.display.shading; sh.light = 'STUDIO'; sh.color_type = 'OBJECT'; sh.show_object_outline = True
scene.render.resolution_x, scene.render.resolution_y = 1000, 1100
scene.render.filepath = os.path.join(RENDER, 'merged_zones.png'); bpy.ops.render.render(write_still=True)
sh.color_type = 'MATERIAL'
cam_d.type = 'PERSP'; cam_d.lens = 30; cam.location = (75, -60, 70)
cam.rotation_euler = (Vector((7, 11, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
scene.render.resolution_x, scene.render.resolution_y = 1400, 900
scene.render.filepath = os.path.join(RENDER, 'merged_persp.png'); bpy.ops.render.render(write_still=True)
bpy.data.objects.remove(cam)

for o in scene.objects:
    o.select_set(o.name in objs)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', use_selection=True, export_apply=True,
    export_cameras=False, export_lights=False, export_texcoords=False, export_normals=True,
    export_materials='EXPORT', export_yup=True,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6)
print('MERGE DONE', OUT, os.path.getsize(OUT))
