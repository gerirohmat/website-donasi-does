
import os
import bpy, bmesh, math, time, traceback
from mathutils import Vector
LOG=r"D:\DOES\optimize_log.txt"
OUT_BLEND=r"D:\DOES\SMIRealis_WEB_optimized.blend"
OUT_GLB=r"D:\DOES\SMIRealis_WEB_optimized.glb"
def log(*a):
    with open(LOG,"a",encoding="utf-8") as f:
        f.write(" ".join(str(x) for x in a)+"\n")
try:
    open(LOG,"w").close()
    t0=time.time()
    scene=bpy.context.scene
    for c in (bpy.data.collections.get("Collection 3"),bpy.data.collections.get("CLEAN UP")):
        if c and c.name not in scene.collection.children:
            scene.collection.children.link(c)
    bpy.context.view_layer.update()
    log("loaded",round(time.time()-t0,1),"objects",len(bpy.data.objects))
    def s2l(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
    def hexcol(h):
        h=h.lstrip("#")
        return tuple(s2l(int(h[i:i+2],16)/255) for i in (0,2,4))+(1.0,)
    PAL={"roof":"#B5413A","wood":"#B48457","wall":"#F1EFE9","steel":"#8F98A3","brass":"#C2A24E","marble":"#2D2D33","tread":"#767E88","paving":"#BDB9B0","concrete":"#A3A3A0","blue":"#1F4FD8","dark":"#2A2C31","white":"#F5F5F5","fabric":"#6E7C8C","lamp":"#F2D98B","cyan":"#3BC8D0","grey":"#9B9EA3","black":"#15161A"}
    KEYS=list(PAL.keys())
    RULES=[("roof","roof"),("plank","wood"),("wood","wood"),("white paint","wall"),("steel","steel"),("alumin","steel"),("brass","brass"),("marble","marble"),("tread","tread"),("paving","paving"),("concrete","concrete"),("car paint","dark"),("baggans","black"),("dk_metal","dark")]
    def mkey(m):
        if m is None: return "grey"
        n=m.name.lower()
        for k,v in RULES:
            if k in n: return v
        bc=None
        if m.use_nodes:
            p=next((x for x in m.node_tree.nodes if x.type=="BSDF_PRINCIPLED"),None)
            if p: bc=tuple(p.inputs["Base Color"].default_value[:3])
        if bc is None: bc=tuple(m.diffuse_color[:3])
        best="grey"; bd=9
        for k,h in PAL.items():
            c=hexcol(h)[:3]; d=sum((a-b)**2 for a,b in zip(bc,c))
            if d<bd: bd=d; best=k
        return best
    ROOFSET={"ROOF","ATAPRANGKA","PLAVON","DORMER"}
    SHELLSET={"TILE","SUNSHADE","LOGO","RANGKABLKG","LOWERWALL","BIRU","RANGKA","UPPERWALL","FLOOR1","UFLOOR","STEELBAR","PENYANGGA","PRALON","LOTENG","DOORPLAIN","PINTULOTENG","STAIR1","STAIR2"}
    CAPS={"LOGO":600,"RANGKABLKG":6000,"PENYANGGA":6000,"ATAPRANGKA":5000,"RANGKA":5000,"STAIR1":4000,"ROOF":3000,"GROUND_PAVED":2000}
    dg=bpy.context.evaluated_depsgraph_get()
    data={g:{"v":[],"f":[],"m":[]} for g in ("GROUND","BUILDING","ROOF","INTERIOR")}
    def add(g,me):
        d=data[g]; off=len(d["v"])
        d["v"].extend([tuple(v.co) for v in me.vertices])
        for p in me.polygons:
            d["f"].append(tuple(i+off for i in p.vertices)); d["m"].append(p.material_index)
    def process(o,cap):
        eo=o.evaluated_get(dg)
        me=bpy.data.meshes.new_from_object(eo,depsgraph=dg)
        me.transform(o.matrix_world)
        if o.matrix_world.determinant()<0: me.flip_normals()
        slots=[s.material for s in o.material_slots]
        keys=[mkey(m) for m in slots] or ["grey"]
        bm=bmesh.new(); bm.from_mesh(me)
        before=len(bm.faces)
        for f in bm.faces:
            i=f.material_index
            f.material_index=KEYS.index(keys[i] if i<len(keys) else keys[0])
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.001)
        bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(3),verts=bm.verts,edges=bm.edges,use_dissolve_boundaries=False,delimit={"MATERIAL"})
        bmesh.ops.triangulate(bm,faces=bm.faces[:])
        tris=len(bm.faces)
        tm=bpy.data.meshes.new("tmp"); bm.to_mesh(tm); bm.free()
        bpy.data.meshes.remove(me)
        if tris>cap:
            t=bpy.data.objects.new("tmp",tm); scene.collection.objects.link(t)
            md=t.modifiers.new("d","DECIMATE"); md.ratio=max(0.01,cap/tris)
            bpy.context.view_layer.update()
            dg2=bpy.context.evaluated_depsgraph_get()
            tm2=bpy.data.meshes.new_from_object(t.evaluated_get(dg2),depsgraph=dg2)
            bpy.data.objects.remove(t); bpy.data.meshes.remove(tm); tm=tm2
        after=len(tm.polygons)
        log(o.name,"eval-faces",before,"->",after)
        return tm
    # ground
    g=bpy.data.objects["GROUND_PAVED"]
    tm=process(g,CAPS["GROUND_PAVED"]); add("GROUND",tm); bpy.data.meshes.remove(tm)
    # shell + roof
    for o in list(bpy.data.collections["CLEAN UP"].objects):
        n=o.name.replace("SMIREALIS_","")
        if n in ROOFSET: grp="ROOF"
        elif n in SHELLSET: grp="BUILDING"
        else: continue
        tm=process(o,CAPS.get(n,3500)); add(grp,tm); bpy.data.meshes.remove(tm)
    # interior boxes
    def ikey(n):
        for ks,v in ((("SOFA","COUCH","MOODCHAIR","CARPET"),"fabric"),(("TV","MONITOR","SPEAKER","RACK","LAPTOP"),"black"),(("REFRIGERATOR","SINK","WASTAFEL","FAN","CLOSET","STANDINGAC"),"white"),(("LAMP",),"lamp")):
            if any(k in n for k in ks): return v
        return "wood"
    FACES=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)]
    kept=0
    for o in bpy.data.collections["CLEAN UP"].objects:
        n=o.name.replace("SMIREALIS_","")
        if n in ROOFSET or n in SHELLSET or n in ("TFRAME","MIRROR"): continue
        eo=o.evaluated_get(dg)
        bb=[Vector(c) for c in eo.bound_box]
        ext=[max(getattr(v,a) for v in bb)-min(getattr(v,a) for v in bb) for a in "xyz"]
        sc=o.matrix_world.to_scale()
        dim=sorted([abs(ext[0]*sc.x),abs(ext[1]*sc.y),abs(ext[2]*sc.z)])
        if dim[2]>6 or dim[2]<0.7 or dim[1]<0.2 or dim[0]<0.12: continue
        corners=[o.matrix_world@c for c in bb]
        d=data["INTERIOR"]; off=len(d["v"])
        d["v"].extend([tuple(c) for c in corners])
        k=KEYS.index(ikey(n))
        for f in FACES:
            d["f"].append(tuple(i+off for i in f)); d["m"].append(k)
        kept+=1
    log("interior boxes",kept)
    # build new objects
    MATS={}
    def getmat(k):
        if k in MATS: return MATS[k]
        m=bpy.data.materials.new("M_"+PAL_NAME(k)); m.use_nodes=True
        p=m.node_tree.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value=hexcol(PAL[KEYS[k]])
        p.inputs["Roughness"].default_value=0.85
        p.inputs["Metallic"].default_value=0.0
        m.diffuse_color=hexcol(PAL[KEYS[k]])
        MATS[k]=m; return m
    def PAL_NAME(k): return KEYS[k]
    newcol=bpy.data.collections.new("SMIRealis_WEB"); scene.collection.children.link(newcol)
    newobjs=[]; stats={}
    for gname,d in data.items():
        if not d["f"]: continue
        used=sorted(set(d["m"])); remap={u:i for i,u in enumerate(used)}
        me=bpy.data.meshes.new(gname)
        me.from_pydata(d["v"],[],d["f"]); me.update()
        for u in used: me.materials.append(getmat(u))
        for p,mi in zip(me.polygons,d["m"]): p.material_index=remap[mi]
        if gname=="INTERIOR":
            bm=bmesh.new(); bm.from_mesh(me)
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        ob=bpy.data.objects.new(gname,me); newcol.objects.link(ob); newobjs.append(ob)
        tri=sum(len(p.vertices)-2 for p in me.polygons)
        stats[gname]={"tris":tri,"verts":len(me.vertices),"materials":len(used)}
    log("stats",stats)
    # purge old data
    keepobj={o.name for o in newobjs}
    for o in list(bpy.data.objects):
        if o.name not in keepobj: bpy.data.objects.remove(o,do_unlink=True)
    for c in list(bpy.data.collections):
        if c.name!="SMIRealis_WEB": bpy.data.collections.remove(c)
    keepmesh={o.data.name for o in newobjs}
    for m in list(bpy.data.meshes):
        if m.name not in keepmesh: bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials):
        if not m.name.startswith("M_"): bpy.data.materials.remove(m)
    for coll in (bpy.data.images,bpy.data.node_groups,bpy.data.textures,bpy.data.cameras,bpy.data.lights,bpy.data.actions):
        for x in list(coll): coll.remove(x)
    log("purged",round(time.time()-t0,1))
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND,compress=True)
    log("saved blend",round(os.path.getsize(OUT_BLEND)/1e6,2) if False else "ok")
    bpy.ops.object.select_all(action="DESELECT")
    for o in newobjs: o.select_set(True)
    bpy.context.view_layer.objects.active=newobjs[0]
    try:
        bpy.ops.export_scene.gltf(filepath=OUT_GLB,export_format="GLB",use_selection=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_image_format="NONE",export_texcoords=False,export_cameras=False,export_lights=False)
        log("glb draco ok")
    except Exception as e:
        log("export draco failed:",e)
        bpy.ops.export_scene.gltf(filepath=OUT_GLB,export_format="GLB",use_selection=True,export_image_format="NONE")
        log("glb plain ok")
    log("DONE",round(time.time()-t0,1))
except Exception:
    log("ERROR",traceback.format_exc())
