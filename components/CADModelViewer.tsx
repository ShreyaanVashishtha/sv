'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { CADModelItem } from '@/types/content';
import {
  RotateCcw,
  Play,
  Pause,
  Grid,
  Maximize2,
  Minimize2,
  Box,
  Layers,
  Sparkles,
  Sun,
  Eye,
  Compass,
  RefreshCw,
  X,
  Hand,
  Check,
} from 'lucide-react';

interface CADModelViewerProps {
  model: CADModelItem;
  className?: string;
  wireframeDefault?: boolean;
}

export function CADModelViewer({
  model,
  className = '',
  wireframeDefault = false,
}: CADModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const currentModelGroup = useRef<THREE.Group | null>(null);
  const animationFrameId = useRef<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRotating, setIsRotating] = useState(true);
  const [isWireframe, setIsWireframe] = useState(wireframeDefault);
  const [showGrid, setShowGrid] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [lightingPreset, setLightingPreset] = useState<'hangar' | 'studio' | 'blueprint'>('hangar');
  const [activeFaceCount, setActiveFaceCount] = useState<number>(0);
  const [isZUp, setIsZUp] = useState<boolean>(
    model.upAxis === 'z' || (model.cadSoftware || '').toLowerCase().includes('fusion')
  );
  const [isTouchEngaged, setIsTouchEngaged] = useState<boolean>(false);
  const [activeView, setActiveView] = useState<'iso' | 'top' | 'front' | 'side'>('iso');
  const [webglError, setWebglError] = useState<boolean>(false);

  const isTouchEngagedRef = useRef(isTouchEngaged);
  useEffect(() => {
    isTouchEngagedRef.current = isTouchEngaged;
    if (rendererRef.current) {
      rendererRef.current.domElement.style.touchAction = isTouchEngaged ? 'none' : 'pan-y';
    }
  }, [isTouchEngaged]);

  const isRotatingRef = useRef(isRotating);
  useEffect(() => {
    isRotatingRef.current = isRotating;
  }, [isRotating]);

  const isWireframeRef = useRef(isWireframe);
  useEffect(() => {
    isWireframeRef.current = isWireframe;
  }, [isWireframe]);

  useEffect(() => {
    setIsZUp(model.upAxis === 'z' || (model.cadSoftware || '').toLowerCase().includes('fusion'));
  }, [model]);

  // Snap camera to engineering isometric & orthographic views
  const snapCamera = (view: 'iso' | 'top' | 'front' | 'side') => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    setIsRotating(false);
    setActiveView(view);

    let targetPos = new THREE.Vector3(5.5, 4.0, 6.5);
    if (view === 'top') targetPos = new THREE.Vector3(0.001, 8.5, 0.001);
    else if (view === 'front') targetPos = new THREE.Vector3(0, 0.8, 8.5);
    else if (view === 'side') targetPos = new THREE.Vector3(8.5, 0.8, 0);

    const startPos = camera.position.clone();
    const startTime = performance.now();
    const duration = 400;

    const animateCam = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      camera.position.lerpVectors(startPos, targetPos, ease);
      controls.target.set(0, 0, 0);
      controls.update();

      if (progress < 1) {
        requestAnimationFrame(animateCam);
      }
    };

    requestAnimationFrame(animateCam);
  };

  // Procedural fallback generators for rocketry & mechanical models
  const buildProceduralModel = useCallback((type: string): THREE.Group => {
    const group = new THREE.Group();

    // High quality metallic materials
    const aluminumMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4d8dd,
      metalness: 0.9,
      roughness: 0.25,
      wireframe: false,
    });

    const darkAnodizedMaterial = new THREE.MeshStandardMaterial({
      color: 0x1f2329,
      metalness: 0.85,
      roughness: 0.35,
      wireframe: false,
    });

    const carbonFiberMaterial = new THREE.MeshStandardMaterial({
      color: 0x141416,
      roughness: 0.45,
      metalness: 0.3,
      wireframe: false,
    });

    const brassStandoffMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.8,
      roughness: 0.2,
      wireframe: false,
    });

    const accentCyanMaterial = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x004455,
      roughness: 0.2,
      metalness: 0.7,
      wireframe: false,
    });

    if (type.includes('fin-can')) {
      // Supersonic Fin Can Assembly
      // Main Rocket Body Tube Sleeve
      const bodyGeo = new THREE.CylinderGeometry(1.6, 1.6, 4.8, 48, 1, true);
      const bodyMesh = new THREE.Mesh(bodyGeo, darkAnodizedMaterial);
      group.add(bodyMesh);

      // Inner Motor Mount Tube
      const motorTubeGeo = new THREE.CylinderGeometry(0.9, 0.9, 5.2, 32);
      const motorTubeMesh = new THREE.Mesh(motorTubeGeo, aluminumMaterial);
      group.add(motorTubeMesh);

      // Centering Rings (2 rings)
      const ringGeo = new THREE.CylinderGeometry(1.58, 1.58, 0.2, 32);
      const ring1 = new THREE.Mesh(ringGeo, carbonFiberMaterial);
      ring1.position.y = 1.6;
      const ring2 = ring1.clone();
      ring2.position.y = -1.6;
      group.add(ring1);
      group.add(ring2);

      // 4 Swept Trapezoidal Fins with leading-edge chamfers
      for (let i = 0; i < 4; i++) {
        const finShape = new THREE.Shape();
        finShape.moveTo(0, -2.2);
        finShape.lineTo(2.4, -2.4);
        finShape.lineTo(1.8, -0.6);
        finShape.lineTo(0, 1.4);
        finShape.closePath();

        const extrudeSettings = {
          steps: 1,
          depth: 0.08,
          bevelEnabled: true,
          bevelThickness: 0.04,
          bevelSize: 0.04,
          bevelSegments: 3,
        };

        const finGeo = new THREE.ExtrudeGeometry(finShape, extrudeSettings);
        const finMesh = new THREE.Mesh(finGeo, aluminumMaterial);
        finMesh.rotation.y = (i * Math.PI) / 2;
        group.add(finMesh);
      }

      // Motor Retainer Ring at Base
      const retainerGeo = new THREE.TorusGeometry(1.1, 0.15, 16, 32);
      const retainerMesh = new THREE.Mesh(retainerGeo, brassStandoffMaterial);
      retainerMesh.rotation.x = Math.PI / 2;
      retainerMesh.position.y = -2.45;
      group.add(retainerMesh);
    } else if (type.includes('sensor-gimbal')) {
      // Two-Axis Precision Gimbal Mount
      // Outer Bracket Base
      const baseGeo = new THREE.BoxGeometry(3.6, 0.4, 3.6);
      const baseMesh = new THREE.Mesh(baseGeo, darkAnodizedMaterial);
      baseMesh.position.y = -1.8;
      group.add(baseMesh);

      // Outer Gimbal Ring (Yaw)
      const outerRingGeo = new THREE.TorusGeometry(1.9, 0.18, 16, 48);
      const outerRing = new THREE.Mesh(outerRingGeo, aluminumMaterial);
      group.add(outerRing);

      // Inner Gimbal Ring (Pitch)
      const innerRingGeo = new THREE.TorusGeometry(1.4, 0.16, 16, 48);
      const innerRing = new THREE.Mesh(innerRingGeo, darkAnodizedMaterial);
      innerRing.rotation.y = Math.PI / 4;
      group.add(innerRing);

      // Central Sensor / Optical Telemetry Housing
      const sensorGeo = new THREE.CylinderGeometry(0.7, 0.7, 1.8, 32);
      const sensorMesh = new THREE.Mesh(sensorGeo, aluminumMaterial);
      sensorMesh.rotation.x = Math.PI / 2;
      group.add(sensorMesh);

      // Front Optical Glass Lens
      const lensGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.1, 32);
      const lensMesh = new THREE.Mesh(lensGeo, accentCyanMaterial);
      lensMesh.rotation.x = Math.PI / 2;
      lensMesh.position.z = 0.95;
      group.add(lensMesh);

      // Titanium Pivot Screws (4 axis pins)
      const pinGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.6, 16);
      const pin1 = new THREE.Mesh(pinGeo, brassStandoffMaterial);
      pin1.rotation.z = Math.PI / 2;
      pin1.position.x = 1.9;
      const pin2 = pin1.clone();
      pin2.position.x = -1.9;
      group.add(pin1);
      group.add(pin2);
    } else {
      // Default: Astrix Dual-Deploy Avionics Module
      // Top Bulkhead
      const topBulkheadGeo = new THREE.CylinderGeometry(1.7, 1.7, 0.25, 48);
      const topBulkhead = new THREE.Mesh(topBulkheadGeo, carbonFiberMaterial);
      topBulkhead.position.y = 1.8;
      group.add(topBulkhead);

      // Bottom Bulkhead
      const bottomBulkhead = topBulkhead.clone();
      bottomBulkhead.position.y = -1.8;
      group.add(bottomBulkhead);

      // 4 Precision Threaded Aluminum Standoff Rods
      const rodGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6, 16);
      const radius = 1.35;
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const rod = new THREE.Mesh(rodGeo, aluminumMaterial);
        rod.position.x = Math.cos(angle) * radius;
        rod.position.z = Math.sin(angle) * radius;
        group.add(rod);

        // Knurled Hex Nuts on each standoff end
        const nutGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.2, 6);
        const nutTop = new THREE.Mesh(nutGeo, brassStandoffMaterial);
        nutTop.position.set(rod.position.x, 1.92, rod.position.z);
        const nutBottom = nutTop.clone();
        nutBottom.position.y = -1.92;
        group.add(nutTop);
        group.add(nutBottom);
      }

      // Central Electronics Sled Tray
      const trayGeo = new THREE.BoxGeometry(2.1, 2.8, 0.1);
      const trayMesh = new THREE.Mesh(trayGeo, carbonFiberMaterial);
      group.add(trayMesh);

      // Dual Altimeter Flight Computers (Redundant Sleds)
      const altimeterGeo = new THREE.BoxGeometry(0.8, 1.2, 0.15);
      const altimeter1 = new THREE.Mesh(altimeterGeo, darkAnodizedMaterial);
      altimeter1.position.set(-0.45, 0.4, 0.15);
      const altimeter2 = altimeter1.clone();
      altimeter2.position.set(0.45, -0.4, 0.15);
      group.add(altimeter1);
      group.add(altimeter2);

      // Telemetry Status LED Array
      const ledGeo = new THREE.SphereGeometry(0.06, 16, 16);
      const led1 = new THREE.Mesh(ledGeo, accentCyanMaterial);
      led1.position.set(-0.45, 0.9, 0.25);
      const led2 = led1.clone();
      led2.position.set(0.45, 0.1, 0.25);
      group.add(led1);
      group.add(led2);

      // Outer Acrylic/Polycarbonate Transparent Airframe Sleeve (Cutaway)
      const sleeveGeo = new THREE.CylinderGeometry(1.8, 1.8, 3.4, 48, 1, true, 0, Math.PI * 1.3);
      const sleeveMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.18,
        roughness: 0.1,
        transmission: 0.9,
        ior: 1.45,
        wireframe: isWireframe,
      });
      const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
      group.add(sleeveMesh);
    }

    // Compute face count for telemetry HUD
    let totalFaces = 0;
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry.index) {
          totalFaces += mesh.geometry.index.count / 3;
        } else if (mesh.geometry.attributes.position) {
          totalFaces += mesh.geometry.attributes.position.count / 3;
        }
      }
    });
    setActiveFaceCount(Math.round(totalFaces));

    return group;
  }, []);

  // Main Scene Initialization & Lifecycle
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(5.5, 4.0, 6.5);
    cameraRef.current = camera;

    // 3. Renderer with graceful WebGL fallback
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      console.warn('WebGL initialization failed in CAD viewer:', err);
      setWebglError(true);
      setIsLoading(false);
      return;
    }
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.replaceChildren(renderer.domElement);

    // 4. Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3.0;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Prevent camera from going under ground
    controlsRef.current = controls;

    // Mobile touch-scroll safety: don't trap scroll unless user engages touch orbit
    renderer.domElement.style.touchAction = isTouchEngagedRef.current ? 'none' : 'pan-y';

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (controlsRef.current) {
          controlsRef.current.enabled = isTouchEngagedRef.current;
        }
      } else {
        if (controlsRef.current) {
          controlsRef.current.enabled = true;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown, { capture: true });

    // 5. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x90b0e0, 1.2);
    fillLight.position.set(-6, 4, -4);
    scene.add(fillLight);

    // Cyan Aerospace Rim Light
    const rimLight = new THREE.DirectionalLight(0x00d2ff, 1.8);
    rimLight.position.set(0, -2, -6);
    scene.add(rimLight);

    // 6. Ground Coordinate Grid
    const gridHelper = new THREE.GridHelper(12, 24, 0x334155, 0x1e293b);
    gridHelper.position.y = -2.6;
    gridHelper.name = 'cad-grid';
    scene.add(gridHelper);

    // Soft Ground Shadow Plane
    const shadowGeo = new THREE.PlaneGeometry(12, 12);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.35 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.605;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 7. Load or Build 3D Model
    setIsLoading(true);

    const disposeObject = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((mat) => mat.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });
    };

    const loadModel = () => {
      if (currentModelGroup.current) {
        scene.remove(currentModelGroup.current);
        disposeObject(currentModelGroup.current);
        currentModelGroup.current = null;
      }

      const targetUrl = model.modelUrl || '';
      const isStl =
        model.format === 'stl' ||
        targetUrl.toLowerCase().endsWith('.stl');

      const isExternalUrl =
        targetUrl.startsWith('http') ||
        targetUrl.startsWith('/') ||
        targetUrl.startsWith('blob:') ||
        targetUrl.startsWith('data:') ||
        targetUrl.endsWith('.glb') ||
        targetUrl.endsWith('.gltf') ||
        targetUrl.endsWith('.stl');

      if (isExternalUrl && isStl) {
        const stlLoader = new STLLoader();
        stlLoader.load(
          targetUrl,
          (geometry) => {
            geometry.center();
            geometry.computeVertexNormals();

            const material = new THREE.MeshStandardMaterial({
              color: 0xc8d0d8,
              metalness: 0.8,
              roughness: 0.35,
              wireframe: isWireframe,
              side: THREE.DoubleSide,
            });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;

            // Fusion 360 default orientation is Z-Up. Rotate -90 deg around X to align with Three.js Y-Up
            if (isZUp) {
              mesh.rotation.x = -Math.PI / 2;
            }

            const box = new THREE.Box3().setFromObject(mesh);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            mesh.scale.setScalar(4.5 / (maxDim || 1));

            if (geometry.index) {
              setActiveFaceCount(Math.round(geometry.index.count / 3));
            } else if (geometry.attributes.position) {
              setActiveFaceCount(Math.round(geometry.attributes.position.count / 3));
            }

            const group = new THREE.Group();
            group.add(mesh);
            currentModelGroup.current = group;
            scene.add(group);
            setIsLoading(false);
          },
          undefined,
          (err) => {
            console.warn('Could not load custom STL file, falling back to procedural:', err);
            const procedural = buildProceduralModel(model.modelUrl || model.id);
            currentModelGroup.current = procedural;
            scene.add(procedural);
            setIsLoading(false);
          }
        );
      } else if (isExternalUrl && (model.format === 'glb' || model.format === 'gltf' || (!isStl && !targetUrl.startsWith('procedural:')))) {
        const gltfLoader = new GLTFLoader();
        gltfLoader.load(
          targetUrl,
          (gltf) => {
            const root = gltf.scene;
            if (isZUp) {
              root.rotation.x = -Math.PI / 2;
            }
            const box = new THREE.Box3().setFromObject(root);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 4.5 / (maxDim || 1);
            root.scale.setScalar(scale);

            const center = box.getCenter(new THREE.Vector3());
            root.position.sub(center.multiplyScalar(scale));

            let faceCount = 0;
            root.traverse((child) => {
              if ((child as THREE.Mesh).isMesh) {
                const m = child as THREE.Mesh;
                m.castShadow = true;
                m.receiveShadow = true;
                if (m.geometry) {
                  if (m.geometry.index) {
                    faceCount += m.geometry.index.count / 3;
                  } else if (m.geometry.attributes.position) {
                    faceCount += m.geometry.attributes.position.count / 3;
                  }
                }
              }
            });
            setActiveFaceCount(Math.round(faceCount));

            currentModelGroup.current = root;
            scene.add(root);
            setIsLoading(false);
          },
          undefined,
          () => {
            const procedural = buildProceduralModel(model.modelUrl || model.id);
            currentModelGroup.current = procedural;
            scene.add(procedural);
            setIsLoading(false);
          }
        );
      } else {
        // Procedural generation
        const procedural = buildProceduralModel(model.modelUrl || model.id);
        if (isZUp) {
          procedural.rotation.x = -Math.PI / 2;
        }
        currentModelGroup.current = procedural;
        scene.add(procedural);
        setIsLoading(false);
      }

      // Apply initial wireframe if active
      if (currentModelGroup.current && isWireframeRef.current) {
        currentModelGroup.current.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((mat) => {
                (mat as any).wireframe = true;
              });
            } else if (mesh.material) {
              (mesh.material as any).wireframe = true;
            }
          }
        });
      }
    };

    loadModel();

    // 8. Animation Loop
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);

      if (controlsRef.current) {
        controlsRef.current.update();
      }

      // Turntable slow orbital rotation
      if (isRotatingRef.current && currentModelGroup.current) {
        currentModelGroup.current.rotation.y += 0.004;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    // 9. Resize Handling
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      cameraRef.current.aspect = container.clientWidth / container.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      }
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      if (currentModelGroup.current && sceneRef.current) {
        sceneRef.current.remove(currentModelGroup.current);
        disposeObject(currentModelGroup.current);
        currentModelGroup.current = null;
      }
      if (rendererRef.current) {
        if (rendererRef.current.domElement && rendererRef.current.domElement.parentNode) {
          rendererRef.current.domElement.parentNode.removeChild(rendererRef.current.domElement);
        }
        rendererRef.current.dispose();
      }
    };
  }, [model, buildProceduralModel]);

  // Orientation flip
  useEffect(() => {
    if (!currentModelGroup.current) return;
    currentModelGroup.current.rotation.x = isZUp ? -Math.PI / 2 : 0;
  }, [isZUp]);

  // Toggle wireframe on active model materials
  useEffect(() => {
    if (!currentModelGroup.current) return;
    currentModelGroup.current.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => {
            (mat as any).wireframe = isWireframe;
          });
        } else if (mesh.material) {
          (mesh.material as any).wireframe = isWireframe;
        }
      }
    });
  }, [isWireframe]);

  // Toggle ground grid visibility
  useEffect(() => {
    if (!sceneRef.current) return;
    const grid = sceneRef.current.getObjectByName('cad-grid');
    if (grid) grid.visible = showGrid;
  }, [showGrid]);

  // Recalibrate Camera to Default 45° Isometric Perspective
  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(5.5, 4.0, 6.5);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
    if (currentModelGroup.current) {
      currentModelGroup.current.rotation.set(0, 0, 0);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      className={`relative w-full rounded-3xl overflow-hidden border border-white/10 bg-[#07090e] shadow-2xl group ${className}`}
      style={{ minHeight: isFullscreen ? '100vh' : '520px' }}
    >
      {/* 3D WebGL Canvas Mount */}
      <div
        ref={containerRef}
        className="w-full h-full absolute inset-0 cursor-grab active:cursor-grabbing"
      />

      {/* WebGL Graceful Fallback if Hardware Acceleration / Context is Unavailable */}
      {webglError && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-center bg-zinc-950/95 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-cyan-400 shadow-xl">
            <Box className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h3 className="text-base font-semibold text-white">3D Viewport Hardware Acceleration Unavailable</h3>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              WebGL hardware acceleration is disabled or unsupported in this browser environment. Specifications and design assets are accessible below.
            </p>
          </div>
          {model.thumbnailUrl && (
            <div className="relative w-64 aspect-[16/10] rounded-2xl overflow-hidden border border-white/10 shadow-lg mt-2">
              <img src={model.thumbnailUrl} alt={model.title} className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      )}

      {/* Top HUD Status Bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="px-3 py-1.5 rounded-xl bg-zinc-950/80 border border-white/10 backdrop-blur-md flex items-center gap-2 text-xs font-mono text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-white">WebGL // 60 FPS</span>
            <span className="text-zinc-600">•</span>
            <span className="text-[11px] text-zinc-400 uppercase tracking-wider">
              {model.cadSoftware || 'SolidWorks'}
            </span>
          </div>

          {activeFaceCount > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-950/80 border border-white/10 backdrop-blur-md text-[11px] font-mono text-zinc-400">
              <Box className="w-3 h-3 text-cyan-400" />
              <span>{activeFaceCount.toLocaleString()} Polygons</span>
            </div>
          )}
        </div>

        {/* Viewport Control Actions */}
        <div className="flex items-center gap-1.5 pointer-events-auto">

          {/* Flip Z-Up / Y-Up Orientation (Autodesk Fusion 360) */}
          <button
            type="button"
            onClick={() => {
              setIsZUp(!isZUp);
              if (currentModelGroup.current) {
                currentModelGroup.current.rotation.x = !isZUp ? -Math.PI / 2 : 0;
              }
            }}
            className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
              isZUp
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-sm'
                : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:text-white'
            }`}
            title={
              isZUp
                ? 'Orientation: Z-Up (Fusion 360) — Click for Y-Up'
                : 'Orientation: Y-Up (Standard) — Click for Z-Up (Fusion 360)'
            }
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Turntable Auto-rotate */}
          <button
            type="button"
            onClick={() => setIsRotating(!isRotating)}
            className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
              isRotating
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:text-white'
            }`}
            title={isRotating ? 'Pause Turntable' : 'Play Turntable'}
          >
            {isRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          {/* Wireframe Topology Mode */}
          <button
            type="button"
            onClick={() => setIsWireframe(!isWireframe)}
            className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
              isWireframe
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-sm'
                : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Toggle CAD Wireframe Mesh"
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          {/* Ground Coordinate Grid */}
          <button
            type="button"
            onClick={() => setShowGrid(!showGrid)}
            className={`p-2 rounded-xl border backdrop-blur-md transition-all ${
              showGrid
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-zinc-950/80 border-white/10 text-zinc-500 hover:text-zinc-300'
            }`}
            title="Toggle Coordinate Grid"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>

          {/* Orthographic / Isometric Camera Snaps */}
          <div className="hidden xs:flex items-center p-0.5 rounded-xl bg-zinc-950/80 border border-white/10 backdrop-blur-md text-[10px] font-mono text-zinc-400">
            {(['iso', 'top', 'front', 'side'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => snapCamera(view)}
                className={`px-2 py-1 rounded-lg uppercase transition-all ${
                  activeView === view
                    ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40 shadow-xs'
                    : 'hover:text-white hover:bg-white/5'
                }`}
                title={`Snap Camera to ${view.toUpperCase()} view`}
              >
                {view}
              </button>
            ))}
          </div>

          {/* Reset Camera View */}
          <button
            type="button"
            onClick={handleResetCamera}
            className="p-2 rounded-xl bg-zinc-950/80 border border-white/10 text-zinc-400 hover:text-white backdrop-blur-md transition-all"
            title="Reset to Isometric Camera (45°)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-xl bg-zinc-950/80 border border-white/10 text-zinc-400 hover:text-white backdrop-blur-md transition-all hidden sm:flex"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-[#07090e]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-20">
          <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-cyan-400 animate-spin" />
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">
            Rendering 3D Mesh...
          </span>
        </div>
      )}

      {/* Mobile Touch-Scroll Safety Overlay */}
      {!isTouchEngaged && (
        <div className="absolute inset-0 z-10 pointer-events-none flex items-end justify-center pb-12 sm:hidden">
          <button
            type="button"
            onClick={() => setIsTouchEngaged(true)}
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-950/90 border border-cyan-500/40 text-cyan-300 text-xs font-mono shadow-xl backdrop-blur-md active:scale-95 transition-all"
          >
            <Hand className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tap to Orbit 3D Model</span>
          </button>
        </div>
      )}

      {isTouchEngaged && (
        <div className="absolute top-16 left-4 z-20 sm:hidden">
          <button
            type="button"
            onClick={() => setIsTouchEngaged(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500 text-black font-semibold text-xs font-mono shadow-xl active:scale-95 transition-all"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Done / Scroll Page</span>
          </button>
        </div>
      )}

      {/* Bottom Hint Banner */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none text-[11px] font-mono text-zinc-500">
        <div className="flex items-center gap-2 bg-black/60 px-3 py-1 rounded-lg backdrop-blur-md border border-white/5 pointer-events-auto">
          <Compass className="w-3 h-3 text-cyan-400" />
          <span>Left-Click: Orbit • Scroll: Zoom • Right-Click: Pan</span>
        </div>

        <div className="hidden sm:block text-[10px] text-zinc-600 bg-black/40 px-2 py-1 rounded border border-white/5">
          CAD Lab // {model.format.toUpperCase()} Standard
        </div>
      </div>
    </div>
  );
}
