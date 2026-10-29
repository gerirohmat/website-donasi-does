
import os, bpy, bmesh, math, time, traceback
from mathutils import Vector
LOG=r"D:\DOES\optimize_kelas_log.txt"
OUT_BLEND=r"D:\DOES\SMIRealisKELAS_WEB_optimized.blend"
OUT_GLB=r"D:\DOES\SMIRealisKELAS_WEB_optimized.glb"
def log(*a):
    with open(LOG,"a",encoding="utf-8") as f:
        f.write(" ".join(str(x) for x in a)+"\n")
try:
    open(LOG,"w").close()
    t0=time.time()
    scene=bpy.context.scene
    col=bpy.data.collections["Collection 1"]
    if col.name not in scene.collection.children: scene.collection.children.link(col)
    for o in list(col.objects):
        if o.parent and not o.parent.users_collection:
            scene.collection.objects.link(o.parent)
    bpy.context.view_layer.update()
    log("loaded",round(time.time()-t0,1),"objects",len(col.objects))
    def s2l(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
    def hexcol(h):
        h=h.lstrip("#")
        return tuple(s2l(int(h[i:i+2],16)/255) for i in (0,2,4))+(1.0,)
    PAL={"roof":hexcol("#B5413A"),"wood":hexcol("#B48457"),"wall":hexcol("#F1EFE9"),"steel":hexcol("#8F98A3"),"dark":hexcol("#2A2C31"),"glass":hexcol("#9CC9E6")[:3]+(0.35,)}
    KEYS=list(PAL.keys())
    def avg_color(img):
        try:
            im=img.copy(); im.scale(8,8); px=list(im.pixels); bpy.data.images.remove(im)
            r=g=b=w=0.0
            for i in range(0,len(px),4):
                a=px[i+3]; r+=px[i]*a; g+=px[i+1]*a; b+=px[i+2]*a; w+=a
            if w<=0: return None
            return (s2l(r/w),s2l(g/w),s2l(b/w),1.0)
        except Exception as e:
            log("avg fail",img.name,e); return None
    def find_img(m):
        if not m or not m.use_nodes: return None
        p=next((x for x in m.node_tree.nodes if x.type=="BSDF_PRINCIPLED"),None)
        if not p: return None
        l=p.inputs["Base Color"].links
        if not l: return None
        n=l[0].from_node; k=0
        while n and n.type!="TEX_IMAGE" and k<6:
            ins=[i for i in n.inputs if i.links]; n=ins[0].links[0].from_node if ins else None; k+=1
        return n.image if n and n.type=="TEX_IMAGE" and n.image else None
    def namekey(on):
        n=on.lower()
        if n.startswith("roof") or n.startswith("atap"): return "roof"
        if "doorframe" in n: return "dark"
        if "cylinder" in n or "circle" in n: return "steel"
        return "wall"
    CACHE={}
    def getkey(m,on):
        if m is None: return namekey(on)
        if m.name in CACHE: return CACHE[m.name]
        n=m.name.lower(); img=find_img(m); key=None
        if n=="jendela": key="glass"
        elif "steel" in n or "alumin" in n: key="steel"
        elif img is None and n.startswith("pintu"): key="wood"
        elif img is not None:
            c=avg_color(img)
            if c:
                key="tex_"+m.name; PAL[key]=c; KEYS.append(key); log("avg",m.name,[round(x,2) for x in c])
        if key is None: key="wall"
        CACHE[m.name]=key; return key
    dg=bpy.context.evaluated_depsgraph_get()
    data={g:{"v":[],"f":[],"m":[]} for g in ("BUILDING","ROOF")}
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
        keys=[getkey(s.material,o.name) for s in o.material_slots] or [namekey(o.name)]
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
        log(o.name,"faces",before,"->",len(tm.polygons))
        return tm
    skipped=[]
    for o in list(col.objects):
        if o.type!="MESH": continue
        n=o.name
        if n.lower().startswith("scatter"): skipped.append(n); continue
        eo=o.evaluated_get(dg)
        if len(eo.data.polygons)==0: skipped.append(n); continue
        bb=[Vector(c) for c in eo.bound_box]
        ext=[max(getattr(v,a) for v in bb)-min(getattr(v,a) for v in bb) for a in "xyz"]
        sc=o.matrix_world.to_scale()
        mx=max(abs(ext[0]*sc.x),abs(ext[1]*sc.y),abs(ext[2]*sc.z))
        if mx<0.3: skipped.append(n+"(tiny)"); continue
        grp="ROOF" if (n.lower().startswith("roof") or n.lower().startswith("atap")) else "BUILDING"
        tm=process(o,3000 if "Cylinder.023" in n else 4000); add(grp,tm); bpy.data.meshes.remove(tm)
    log("skipped",skipped)
    MATS={}
    def getmat(k):
        if k in MATS: return MATS[k]
        key=KEYS[k]; col4=PAL[key]
        m=bpy.data.materials.new("M_"+key.replace(" ","_")); m.use_nodes=True
        p=m.node_tree.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value=col4
        p.inputs["Roughness"].default_value=0.85
        p.inputs["Metallic"].default_value=0.0
        if col4[3]<1.0:
            p.inputs["Alpha"].default_value=col4[3]
            try: m.surface_render_method="BLENDED"
            except Exception: pass
        m.diffuse_color=col4
        MATS[k]=m; return m
    newcol=bpy.data.collections.new("SMIRealisKELAS_WEB"); scene.collection.children.link(newcol)
    newobjs=[]; stats={}
    for gname,d in data.items():
        if not d["f"]: continue
        used=sorted(set(d["m"])); remap={u:i for i,u in enumerate(used)}
        me=bpy.data.meshes.new(gname)
        me.from_pydata(d["v"],[],d["f"]); me.update()
        for u in used: me.materials.append(getmat(u))
        for p,mi in zip(me.polygons,d["m"]): p.material_index=remap[mi]
        ob=bpy.data.objects.new(gname,me); newcol.objects.link(ob); newobjs.append(ob)
        stats[gname]={"tris":sum(len(p.vertices)-2 for p in me.polygons),"verts":len(me.vertices),"materials":[KEYS[u] for u in used]}
    log("stats",stats)
    keepobj={o.name for o in newobjs}
    for o in list(bpy.data.objects):
        if o.name not in keepobj: bpy.data.objects.remove(o,do_unlink=True)
    for c in list(bpy.data.collections):
        if c.name!="SMIRealisKELAS_WEB": bpy.data.collections.remove(c)
    keepmesh={o.data.name for o in newobjs}
    for m in list(bpy.data.meshes):
        if m.name not in keepmesh: bpy.data.meshes.remove(m)
    for m in list(bpy.data.materials):
        if not m.name.startswith("M_"): bpy.data.materials.remove(m)
    for coll in (bpy.data.images,bpy.data.node_groups,bpy.data.textures,bpy.data.cameras,bpy.data.lights,bpy.data.actions):
        for x in list(coll): coll.remove(x)
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND,compress=True)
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
