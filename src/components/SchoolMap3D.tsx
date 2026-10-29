import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { ArrowLeft, Compass, Focus, Layers3, Minus, Plus, RotateCcw } from 'lucide-react';
import { CAMPUS_LOCATIONS, CAMPUS_MODELS, findCampusLocation, firstLocationForRoom } from '../domain/campus-3d';

interface SchoolMap3DProps {
  selectedRoomId: string | null;
  onRoomClick: (roomId: string) => void;
  onClearSelection: () => void;
  onFallback: () => void;
}

interface MapControls {
  zoom: (factor: number) => void;
  reset: () => void;
  top: () => void;
  rotate: () => void;
  focus: (id: string | null) => void;
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}

export default function SchoolMap3D({ selectedRoomId, onRoomClick, onClearSelection, onFallback }: SchoolMap3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const controlsRef = useRef<MapControls | null>(null);
  const clickRef = useRef(onRoomClick);
  const selectedRef = useRef(selectedRoomId);
  const focusedRef = useRef<string | null>(null);
  const flightRef = useRef<{ fromPos: THREE.Vector3; toPos: THREE.Vector3; fromTarget: THREE.Vector3; toTarget: THREE.Vector3; start: number; duration: number } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loaded, setLoaded] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [rotating, setRotating] = useState(false);

  useEffect(() => { clickRef.current = onRoomClick; }, [onRoomClick]);
  useEffect(() => { selectedRef.current = selectedRoomId; }, [selectedRoomId]);

  useEffect(() => {
    if (selectedRoomId === null) {
      focusedRef.current = null;
    } else {
      const currentLocation = CAMPUS_LOCATIONS.find((loc) => loc.id === focusedRef.current);
      if (!currentLocation || currentLocation.roomId !== selectedRoomId) {
        focusedRef.current = firstLocationForRoom(selectedRoomId)?.id ?? null;
      }
    }
    controlsRef.current?.focus(focusedRef.current);
  }, [selectedRoomId]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let ready = false;
    let frame = 0;
    let visible = true;
    let dirty = true;
    let lastFrame = 0;
    let renderer: THREE.WebGLRenderer;
    setStatus('loading');
    setLoaded(0);
    setRotating(false);
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setStatus('error');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.domElement.setAttribute('aria-label', 'Model 3D sekolah. Geser untuk memutar; pilih penanda atau bangunan untuk melihat kebutuhan.');
    renderer.domElement.setAttribute('role', 'img');
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 600);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.minDistance = 18;
    controls.maxDistance = 190;
    controls.minPolarAngle = 0.05;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.autoRotateSpeed = 0.65;
    controls.zoomSpeed = 0.7;
    // Native page scroll stays available outside the canvas, including on phones.
    const target = new THREE.Vector3(5, 1, -19);
    const homeDirection = new THREE.Vector3(0.95, 1.2, 1.1).normalize();
    const homeDistance = () => camera.aspect < 0.85 ? 142 : camera.aspect < 1.2 ? 126 : 112;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const flyTo = (toTarget: THREE.Vector3, toPos: THREE.Vector3) => {
      controls.autoRotate = false; setRotating(false);
      if (reducedMotion) { controls.target.copy(toTarget); camera.position.copy(toPos); controls.update(); invalidate(); return; }
      flightRef.current = { fromPos: camera.position.clone(), toPos, fromTarget: controls.target.clone(), toTarget, start: performance.now(), duration: 800 };
      controls.enabled = false;
    };
    const invalidate = () => { dirty = true; };
    controls.addEventListener('change', invalidate);
    const reset = () => {
      if (selectedRef.current) {
        onClearSelection();
        return;
      }
      flightRef.current = null; controls.enabled = true;
      controls.target.copy(target);
      camera.position.copy(target).addScaledVector(homeDirection, homeDistance());
      controls.update();
      invalidate();
    };
    reset();

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x605248, 1.7));
    const sun = new THREE.DirectionalLight(0xffedda, 2.5);
    sun.position.set(-35, 65, 30);
    sun.target.position.copy(target);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = sun.shadow.camera.bottom = -65;
    sun.shadow.camera.right = sun.shadow.camera.top = 65;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 180;
    sun.shadow.bias = -0.001;
    sun.shadow.normalBias = 0.08;
    scene.add(sun, sun.target);
    const fill = new THREE.DirectionalLight(0xa7bdff, 0.9);
    fill.position.set(30, 15, -50);
    scene.add(fill);
    const grid = new THREE.GridHelper(190, 38, 0x334155, 0x222d3a);
    grid.position.set(5, -4.95, -15);
    scene.add(grid);

    const models = new THREE.Group();
    models.name = 'DOES_CAMPUS';
    scene.add(models);

    // Focus mode swaps every other building to a transparent copy of its own materials.
    const buildings: { mesh: THREE.Mesh; solid: THREE.Material | THREE.Material[]; ghost: THREE.Material | THREE.Material[] }[] = [];
    const ghostMaterials: THREE.Material[] = [];
    const setFocusMesh = (name: string | null) => {
      buildings.forEach(({ mesh, solid, ghost }) => {
        const ghosted = name !== null && mesh.userData.building !== name;
        mesh.material = ghosted ? ghost : solid;
        mesh.castShadow = !ghosted;
        mesh.renderOrder = ghosted ? 1 : 0;
      });
    };

    const decoder = new DRACOLoader().setDecoderPath(`${import.meta.env.BASE_URL}draco/`).setWorkerLimit(2);
    const loader = new GLTFLoader().setDRACOLoader(decoder);
    const highlights = CAMPUS_LOCATIONS.map((location) => {
      const { minX, maxX, minZ, maxZ } = location.bounds;
      const ring = new THREE.LineLoop(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(minX, 0.22, minZ), new THREE.Vector3(maxX, 0.22, minZ),
          new THREE.Vector3(maxX, 0.22, maxZ), new THREE.Vector3(minX, 0.22, maxZ),
        ]),
        new THREE.LineBasicMaterial({ color: 0xff6464, depthTest: false, transparent: true, opacity: 0.8 }),
      );
      ring.renderOrder = 5;
      ring.visible = false;
      scene.add(ring);
      return ring;
    });
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const positions = CAMPUS_LOCATIONS.map((location) => new THREE.Vector3(...location.position));
    const projected = new THREE.Vector3();

    controlsRef.current = {
      zoom: (factor) => {
        const offset = camera.position.clone().sub(controls.target);
        offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
        camera.position.copy(controls.target).add(offset);
        controls.update();
        invalidate();
      },
      reset,
      top: () => {
        flightRef.current = null; controls.enabled = true;
        controls.target.copy(target);
        camera.position.copy(target).add(new THREE.Vector3(0, homeDistance(), 0.1));
        controls.update();
        invalidate();
      },
      rotate: () => { controls.autoRotate = !controls.autoRotate; setRotating(controls.autoRotate); invalidate(); },
      focus: (id: string | null) => {
        flightRef.current = null; controls.enabled = true;
        const location = CAMPUS_LOCATIONS.find((item) => item.id === id);
        setFocusMesh(location?.mesh ?? null);
        renderer.shadowMap.needsUpdate = true;
        invalidate();

        if (id === null) {
          flyTo(target.clone(), target.clone().addScaledVector(homeDirection, homeDistance()));
        } else if (location) {
          const center = new THREE.Vector3(...location.position); center.y = 2;
          let dir = camera.position.clone().sub(controls.target).normalize();
          if (camera.position.y / camera.position.distanceTo(controls.target) > 0.94) dir = homeDirection.clone();
          const toPos = center.clone().add(dir.multiplyScalar(location.focusDistance ?? 42));
          flyTo(center, toPos);
        }
      },
    };
    const resize = () => {
      if (!host.clientWidth || !host.clientHeight) return;
      const previousDistance = homeDistance();
      camera.aspect = host.clientWidth / host.clientHeight;
      // Retain the user's relative zoom while fitting a new mobile/desktop aspect.
      const offset = camera.position.clone().sub(controls.target);
      offset.multiplyScalar(homeDistance() / previousDistance);
      camera.position.copy(controls.target).add(offset);
      camera.updateProjectionMatrix();
      controls.update();
      renderer.setSize(host.clientWidth, host.clientHeight);
      invalidate();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    reset();
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; invalidate(); });
    intersection.observe(host);

    const render = (time: number) => {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      const delta = Math.min((time - lastFrame) / 1000, 0.1);
      lastFrame = time;
      if (!visible || document.hidden) return;
      if (flightRef.current) {
        const t = Math.min((performance.now() - flightRef.current.start) / flightRef.current.duration, 1);
        const k = ease(t);
        camera.position.lerpVectors(flightRef.current.fromPos, flightRef.current.toPos, k);
        controls.target.lerpVectors(flightRef.current.fromTarget, flightRef.current.toTarget, k);
        controls.update();
        dirty = true;
        if (t === 1) { flightRef.current = null; controls.enabled = true; }
      }
      if (controls.autoRotate) controls.update(delta);
      if (!dirty && !controls.autoRotate && selectedRef.current === lastSelection) return;
      lastSelection = selectedRef.current;
      dirty = false;
      highlights.forEach((ring, index) => { ring.visible = ready && CAMPUS_LOCATIONS[index].id === focusedRef.current; });
      renderer.render(scene, camera);
      positions.forEach((position, index) => {
        const element = markerRefs.current[index];
        if (!element) return;
        projected.copy(position).project(camera);
        const inView = ready && projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 0.95 && Math.abs(projected.y) < 0.94;
        const focusHidden = focusedRef.current !== null && CAMPUS_LOCATIONS[index].id !== focusedRef.current;
        element.hidden = !inView || focusHidden;
        if (inView && !focusHidden) {
          element.style.left = `${(projected.x * 0.5 + 0.5) * host.clientWidth}px`;
          element.style.top = `${(-projected.y * 0.5 + 0.5) * host.clientHeight}px`;
        }
      });
    };
    let lastSelection = selectedRef.current;
    frame = requestAnimationFrame(render);

    let down: { x: number; y: number; pointerId: number } | null = null;
    let dragged = false;
    const onDown = (event: PointerEvent) => {
      if (down) { dragged = true; return; }
      down = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
      dragged = false;
    };
    const onMove = (event: PointerEvent) => {
      if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) dragged = true;
    };
    const onUp = (event: PointerEvent) => {
      const start = down;
      down = null;
      if (!start || dragged || start.pointerId !== event.pointerId || event.button !== 0 || !ready) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(models, true)[0];
      if (!hit) return;
      // The ground is deliberately not a room; every other mesh is one building.
      const building: string = hit.object.userData.building ?? '';
      if (building === 'GROUND') return;
      const location = findCampusLocation(building, hit.point.x, hit.point.z);
      if (location) {
        focusedRef.current = location.id;
        clickRef.current(location.roomId);
      }
    };
    const onCancel = () => { down = null; dragged = false; };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      ready = false;
      markerRefs.current.forEach((element) => { if (element) element.hidden = true; });
      controlsRef.current = null;
      if (!disposed) setStatus('error');
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onCancel);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    void Promise.all(CAMPUS_MODELS.map(async (model) => {
      const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}${model.path}`);
      if (disposed) { disposeObject(gltf.scene); return; }
      // The file has baked world coordinates. Do not centre it.
      gltf.scene.name = model.id;
      gltf.scene.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        // Multi-material nodes load as a Group of primitives; the top-level node names the building.
        let node: THREE.Object3D = child;
        while (node.parent && node.parent !== gltf.scene) node = node.parent;
        child.userData.building = node.name;
        child.receiveShadow = true;
        child.castShadow = node.name !== 'GROUND';
        if (node.name === 'GROUND') return;
        const toGhost = (m: THREE.Material) => {
          const g = m.clone(); g.transparent = true; g.opacity = 0.12; g.depthWrite = false;
          ghostMaterials.push(g);
          return g;
        };
        const ghost = Array.isArray(child.material) ? child.material.map(toGhost) : toGhost(child.material);
        buildings.push({ mesh: child, solid: child.material, ghost });
      });
      models.add(gltf.scene);
      setLoaded((value) => value + 1);
    })).then(() => {
      if (disposed) return;
      ready = true;
      setFocusMesh(CAMPUS_LOCATIONS.find((item) => item.id === focusedRef.current)?.mesh ?? null);
      renderer.shadowMap.needsUpdate = true;
      invalidate();
      setStatus('ready');
    }).catch((error: unknown) => {
      if (!disposed) { console.error('Model sekolah gagal dimuat:', error); setStatus('error'); }
    }).finally(() => {
      // React StrictMode or a quick switch to 2D may dispose during decoding.
      if (disposed) decoder.dispose();
    });

    return () => {
      disposed = true;
      controlsRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      controls.removeEventListener('change', invalidate);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointercancel', onCancel);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      decoder.dispose();
      sun.shadow.map?.dispose();
      // Restore solid materials first so disposeObject reaches them; ghosts are disposed separately.
      setFocusMesh(null);
      disposeObject(models);
      ghostMaterials.forEach((material) => material.dispose());
      highlights.forEach((ring) => { ring.geometry.dispose(); ring.material.dispose(); });
      grid.geometry.dispose();
      (Array.isArray(grid.material) ? grid.material : [grid.material]).forEach((material) => material.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [attempt]);

  return (
    <div className="campus-3d" data-map-status={status}>
      <div className="campus-3d__scene" ref={hostRef}>
        {CAMPUS_LOCATIONS.map((location, index) => (
          <button
            key={location.id}
            ref={(element) => { markerRefs.current[index] = element; }}
            type="button"
            hidden
            className="campus-pin"
            aria-label={`Lihat kebutuhan ${location.label}`}
            aria-pressed={selectedRoomId === location.roomId}
            onClick={() => {
              focusedRef.current = location.id;
              onRoomClick(location.roomId);
            }}
          >
            <span className="campus-pin__dot" aria-hidden="true" />
            <span className="campus-pin__label">{location.label}</span>
          </button>
        ))}
      </div>

      {selectedRoomId && (
        <button type="button" className="campus-float campus-focus-exit" onClick={onClearSelection}>
          <ArrowLeft size={15} /> Kembali ke kampus
        </button>
      )}

      <div className="campus-3d__badge"><span /> PETA SEKOLAH 3D</div>
      <div className="campus-3d__compass" aria-hidden="true"><span>ORBIT</span><Compass size={28} strokeWidth={1.2} /></div>
      <div className="campus-map-controls" aria-label="Kontrol peta 3D">
        <button type="button" aria-label="Perbesar peta" title="Perbesar" disabled={status !== 'ready'} onClick={() => controlsRef.current?.zoom(0.8)}><Plus size={18} /></button>
        <button type="button" aria-label="Perkecil peta" title="Perkecil" disabled={status !== 'ready'} onClick={() => controlsRef.current?.zoom(1.25)}><Minus size={18} /></button>
        <span />
        <button type="button" aria-label="Kembalikan sudut pandang awal" title="Sudut awal" disabled={status !== 'ready'} onClick={() => controlsRef.current?.reset()}><Focus size={18} /></button>
        <button type="button" aria-label="Lihat peta dari atas" title="Tampak atas" disabled={status !== 'ready'} onClick={() => controlsRef.current?.top()}><Layers3 size={18} /></button>
        <button type="button" aria-label={rotating ? 'Hentikan putaran otomatis' : 'Putar peta otomatis'} title="Putar otomatis" aria-pressed={rotating} disabled={status !== 'ready'} onClick={() => controlsRef.current?.rotate()}><RotateCcw size={18} /></button>
      </div>
      <div className="campus-3d__hint"><span className="campus-mouse" aria-hidden="true" /> Geser untuk memutar <span>·</span> Gulir / cubit untuk zoom</div>

      {status === 'loading' && (
        <div className="campus-map-state" role="status">
          <div className="campus-loader" aria-hidden="true" />
          <strong>Menyiapkan sekolahmu…</strong>
          <p>Memuat model bangunan {loaded}/{CAMPUS_MODELS.length}</p>
          <button type="button" onClick={onFallback}>Gunakan denah 2D</button>
        </div>
      )}
      {status === 'error' && (
        <div className="campus-map-state" role="alert">
          <Layers3 size={32} />
          <strong>Peta 3D belum dapat ditampilkan</strong>
          <p>Coba muat ulang model atau gunakan denah 2D untuk tetap menjelajahi ruangan.</p>
          <div><button type="button" onClick={() => setAttempt((value) => value + 1)}>Coba lagi</button><button type="button" onClick={onFallback}>Buka denah 2D</button></div>
        </div>
      )}
    </div>
  );
}
