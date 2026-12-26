import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Eye, RotateCcw, Box, Compass, Maximize2, Layers } from 'lucide-react';
import { getMeshUrl, getSurgeryMeshUrl } from '../services/api';

const STRUCTURE_COLOR_DEFAULTS = {
  liver: '#EF4444',
  tumor: '#FF5A5F',
  hepatic_vessels: '#3B82F6',
  portal_vessels: '#A855F7'
};

export default function ThreeViewport({
  caseId,
  structuresAvailable = [],
  structureStates,
  onSelectStructure,
  selectedStructure,
  surgeryPreview = null
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);
  const meshGroupRef = useRef(null);
  const meshesRef = useRef({});

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    sceneRef.current = scene;

    // Grid helper
    const grid = new THREE.GridHelper(300, 30, 0x1e293b, 0x0f172a);
    grid.position.y = -100;
    scene.add(grid);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 2000);
    camera.position.set(0, 0, 300);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    rendererRef.current = renderer;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight1.position.set(200, 300, 200);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00d2ff, 0.8);
    dirLight2.position.set(-200, -100, -200);
    scene.add(dirLight2);

    // 5. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // 6. Mesh Container Group
    const meshGroup = new THREE.Group();
    scene.add(meshGroup);
    meshGroupRef.current = meshGroup;

    // 7. Animation loop
    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Load 3D Meshes for current case
  useEffect(() => {
    if (!caseId || !meshGroupRef.current) return;

    setIsLoading(true);
    setLoadError(null);

    // Clear previous meshes
    while (meshGroupRef.current.children.length > 0) {
      const obj = meshGroupRef.current.children[0];
      meshGroupRef.current.remove(obj);
    }
    meshesRef.current = {};

    const loader = new GLTFLoader();
    const loadPromises = structuresAvailable.map((struct) => {
      const url = getMeshUrl(caseId, struct);
      return new Promise((resolve) => {
        loader.load(
          url,
          (gltf) => {
            const root = gltf.scene;
            root.name = struct;

            // Apply default material properties
            const colorHex = STRUCTURE_COLOR_DEFAULTS[struct] || '#ffffff';
            const isLiver = struct === 'liver';
            const isTumor = struct === 'tumor';

            root.traverse((child) => {
              if (child.isMesh) {
                child.name = struct;
                child.material = new THREE.MeshStandardMaterial({
                  color: new THREE.Color(colorHex),
                  roughness: isTumor ? 0.2 : 0.4,
                  metalness: isTumor ? 0.1 : 0.1,
                  transparent: true,
                  opacity: structureStates[struct]?.opacity ?? (isLiver ? 0.35 : 0.9),
                  wireframe: structureStates[struct]?.wireframe ?? false,
                  depthWrite: !isLiver,
                  side: THREE.DoubleSide
                });
              }
            });

            meshGroupRef.current.add(root);
            meshesRef.current[struct] = root;
            resolve({ struct, success: true });
          },
          undefined,
          (err) => {
            console.warn(`Failed loading mesh for ${struct}:`, err);
            setLoadError(`Could not load the ${struct.replace('_', ' ')} surface mesh.`);
            resolve({ struct, success: false });
          }
        );
      });
    });

    Promise.all(loadPromises).then(() => {
      setIsLoading(false);
      // Auto-fit camera to bounding box
      centerAndFitCamera();
    });
  }, [caseId, structuresAvailable]);

  // Surgical overlays are generated transiently from the source voxel masks.
  useEffect(() => {
    if (!caseId || !meshGroupRef.current) return undefined;
    const group = meshGroupRef.current;
    group.children.filter((child) => child.userData?.surgeryOverlay).forEach((child) => group.remove(child));
    setLoadError(null);
    if (!surgeryPreview || surgeryPreview.view === 'before' || !surgeryPreview.tumorIds?.length) return undefined;

    const loader = new GLTFLoader();
    const views = surgeryPreview.view === 'plan' ? ['resection', 'selected-tumors'] : ['remaining'];
    let cancelled = false;
    views.forEach((view) => {
      loader.load(getSurgeryMeshUrl(caseId, surgeryPreview.tumorIds, surgeryPreview.marginMm, view), (gltf) => {
        if (cancelled || !meshGroupRef.current) return;
        const root = gltf.scene;
        root.name = `surgery-${view}`;
        root.userData.surgeryOverlay = true;
        root.traverse((child) => { if (child.isMesh) child.name = `surgery-${view}`; });
        meshGroupRef.current.add(root);
      }, undefined, (error) => {
        console.warn(`Unable to load ${view} simulation overlay`, error);
        setLoadError('Could not render this simulation surface. Try a different view or margin.');
      });
    });
    return () => { cancelled = true; };
  }, [caseId, surgeryPreview?.view, surgeryPreview?.marginMm, surgeryPreview?.tumorIds?.join(',')]);

  // Update mesh visibility, opacity, wireframe dynamically from parent state
  useEffect(() => {
    Object.keys(meshesRef.current).forEach((struct) => {
      const root = meshesRef.current[struct];
      const state = structureStates[struct];
      if (!root || !state) return;

      const postViewHides = surgeryPreview?.view === 'post' && ['liver', 'tumor'].includes(struct);
      root.visible = state.visible && !postViewHides;

      root.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.opacity = state.opacity;
          child.material.wireframe = state.wireframe;
          child.material.needsUpdate = true;

          // Highlight selected structure
          if (selectedStructure === struct) {
            child.material.emissive = new THREE.Color(0x00d2ff);
            child.material.emissiveIntensity = 0.3;
          } else {
            child.material.emissive = new THREE.Color(0x000000);
            child.material.emissiveIntensity = 0;
          }
        }
      });
    });
  }, [structureStates, selectedStructure, surgeryPreview?.view]);

  // Center & Fit Camera
  const centerAndFitCamera = () => {
    if (!meshGroupRef.current || !cameraRef.current || !controlsRef.current) return;

    const box = new THREE.Box3().setFromObject(meshGroupRef.current);
    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    // Center mesh group around origin
    meshGroupRef.current.position.set(-center.x, -center.y, -center.z);

    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = cameraRef.current.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / (2 * Math.tan(fov / 2))) * 1.8;

    cameraRef.current.position.set(0, 0, cameraZ);
    cameraRef.current.lookAt(0, 0, 0);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  // View Presets
  const setViewPreset = (preset) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const dist = cameraRef.current.position.length();
    const cam = cameraRef.current;

    switch (preset) {
      case 'anterior': cam.position.set(0, 0, dist); break;
      case 'posterior': cam.position.set(0, 0, -dist); break;
      case 'superior': cam.position.set(0, dist, 0); break;
      case 'inferior': cam.position.set(0, -dist, 0); break;
      case 'left': cam.position.set(-dist, 0, 0); break;
      case 'right': cam.position.set(dist, 0, 0); break;
      default: centerAndFitCamera(); return;
    }
    cam.lookAt(0, 0, 0);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  // Raycasting Click to Select Structure
  const handleCanvasClick = (event) => {
    if (!mountRef.current || !cameraRef.current || !meshGroupRef.current) return;

    const rect = mountRef.current.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, cameraRef.current);

    const intersects = raycaster.intersectObjects(meshGroupRef.current.children, true);
    if (intersects.length > 0) {
      const hitObj = intersects[0].object;
      if (hitObj.name && onSelectStructure) {
        onSelectStructure(hitObj.name);
      }
    }
  };

  return (
    <div className="relative w-full h-[520px] dark-viewport overflow-hidden flex flex-col rounded-xl border border-slate-800 shadow-md">
      {/* Viewport Toolbar */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700 text-xs shadow-sm">
        <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-teal-400" /> Presets:
        </span>
        <button onClick={() => setViewPreset('anterior')} className="hover:text-teal-300 text-slate-200 font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Anterior</button>
        <button onClick={() => setViewPreset('posterior')} className="hover:text-teal-300 text-slate-200 font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Posterior</button>
        <button onClick={() => setViewPreset('superior')} className="hover:text-teal-300 text-slate-200 font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Superior</button>
        <button onClick={() => setViewPreset('left')} className="hover:text-teal-300 text-slate-200 font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Left</button>
        <button onClick={() => centerAndFitCamera()} className="hover:text-teal-300 text-slate-200 font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-20 bg-slate-950/85 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-400 rounded-full animate-spin" />
          <p className="text-sm font-medium text-teal-400">Loading Patient Anatomical Twin...</p>
        </div>
      )}

      {/* WebGL Canvas */}
      <div
        ref={mountRef}
        onClick={handleCanvasClick}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {loadError && <div className="viewport-error" role="status">{loadError}</div>}

      {/* Viewport Info Overlay */}
      <div className="absolute bottom-4 left-4 pointer-events-none text-[11px] text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-3">
        <span>Rotate: Left Drag</span>
        <span>Zoom: Scroll</span>
        <span>Pan: Right Drag</span>
        <span>Select: Click Model</span>
      </div>
    </div>
  );
}
