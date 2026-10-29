
import bpy, os, json
from mathutils import Vector
r={}
for o in bpy.data.objects:
    bb=[o.matrix_world@Vector(c) for c in o.bound_box]
    r[o.name]={"tris":sum(len(p.vertices)-2 for p in o.data.polygons),"min":[round(min(v[i] for v in bb),1) for i in range(3)],"max":[round(max(v[i] for v in bb),1) for i in range(3)],"mats":[m.name for m in o.data.materials]}
out={"objs":r,"images":len(bpy.data.images)}
open(r"D:\DOES\check.json","w").write(json.dumps(out))
