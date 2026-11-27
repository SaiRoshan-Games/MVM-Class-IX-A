import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Dna3DShowcaseProps {
  className?: string;
}

/**
 * Interactive Three.js 3D Spinning DNA Double Helix inspired by Sketchfab DNA molecular geometry:
 * Dual glowing sugar-phosphate spiral ribbons, base-pair nucleotide rods (A-T / G-C color-coded),
 * hydrogen bond beads, orbiting bio-spheres, and touch/mouse drag spin with inertia.
 */
export const Dna3DShowcase: React.FC<Dna3DShowcaseProps> = ({
  className = 'w-full h-56 sm:h-64',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Detect software WebGL rasterizers (SwiftShader / llvmpipe / headless) once
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeGl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeGl) {
        setWebglFailed(true);
        return;
      }
      const ext = probeGl.getExtension('WEBGL_debug_renderer_info');
      const rendererStr = ext
        ? String(probeGl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      isSoftwareGl =
        /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
      const loseCtx = probeGl.getExtension('WEBGL_lose_context');
      loseCtx?.loseContext();
    } catch {
      setWebglFailed(true);
      return;
    }

    // 2. Renderer setup
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 180);
    const height = Math.max(container.clientHeight, 180);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    // 3. Scene, Camera & Procedural Studio Environment
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);
    camera.lookAt(0, 0, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Multi-point colorful studio lighting
    const hemiLight = new THREE.HemisphereLight(0xa7f3d0, 0x052019, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2);
    keyLight.position.set(4.5, 5.5, 6);
    scene.add(keyLight);

    const rimEmerald = new THREE.DirectionalLight(0x2dd4bf, 1.5);
    rimEmerald.position.set(-5, -2, -3.5);
    scene.add(rimEmerald);

    const blossomAccent = new THREE.PointLight(0xfb7185, 1.4, 15);
    blossomAccent.position.set(-3.2, 2.5, 3.5);
    scene.add(blossomAccent);

    const goldAccent = new THREE.PointLight(0xfbbf24, 1.2, 14);
    goldAccent.position.set(3.2, -2.5, 3.2);
    scene.add(goldAccent);

    // 4. Composite Multi-Part DNA Double Helix Group
    const dnaGroup = new THREE.Group();
    dnaGroup.rotation.z = -0.26; // Dynamic exhibition diagonal tilt
    dnaGroup.rotation.x = 0.12;
    scene.add(dnaGroup);

    const disposables: Array<{ dispose: () => void }> = [envTarget];
    const helixHeight = 5.4;
    const radius = 1.05;
    const turns = 1.65;
    const curveSamples = 84;

    const strandAPoints: THREE.Vector3[] = [];
    const strandBPoints: THREE.Vector3[] = [];

    for (let i = 0; i <= curveSamples; i++) {
      const t = i / curveSamples;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * helixHeight;
      strandAPoints.push(
        new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
      );
      strandBPoints.push(
        new THREE.Vector3(
          Math.cos(angle + Math.PI) * radius,
          y,
          Math.sin(angle + Math.PI) * radius
        )
      );
    }

    const curveA = new THREE.CatmullRomCurve3(strandAPoints);
    const curveB = new THREE.CatmullRomCurve3(strandBPoints);

    const backboneGeoA = new THREE.TubeGeometry(curveA, 96, 0.088, 14, false);
    const backboneGeoB = new THREE.TubeGeometry(curveB, 96, 0.088, 14, false);
    disposables.push(backboneGeoA, backboneGeoB);

    const backboneMatA = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      emissive: 0x064e3b,
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    });
    const backboneMatB = new THREE.MeshPhysicalMaterial({
      color: 0xfb7185,
      emissive: 0x4c0519,
      emissiveIntensity: 0.42,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
    });
    disposables.push(backboneMatA, backboneMatB);

    dnaGroup.add(new THREE.Mesh(backboneGeoA, backboneMatA));
    dnaGroup.add(new THREE.Mesh(backboneGeoB, backboneMatB));

    // Shared geometries & materials for base-pair rungs and phosphate nodes
    const phosphateGeo = new THREE.SphereGeometry(0.145, 18, 14);
    const hydrogenJointGeo = new THREE.SphereGeometry(0.082, 14, 10);
    const halfRungGeo = new THREE.CylinderGeometry(0.056, 0.056, radius * 0.88, 12);
    halfRungGeo.translate(0, (radius * 0.88) / 2, 0);

    const nodeMatEmerald = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1,
    });
    const nodeMatRose = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6,
      emissive: 0x9d174d,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.15,
      clearcoat: 1,
    });
    const hydrogenMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.3,
      clearcoat: 0.9,
    });

    // Color-coded nucleotide base pairs (A-T: Coral & Amber Gold | G-C: Cyan & Orchid Violet)
    const baseMaterials = [
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b, // Adenine - Marigold Gold
        emissive: 0x78350f,
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 0.85,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e, // Thymine - Hibiscus Rose
        emissive: 0x881337,
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 0.85,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x22d3ee, // Guanine - Bio Cyan
        emissive: 0x164e63,
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 0.85,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xa78bfa, // Cytosine - Lotus Violet
        emissive: 0x4c1d95,
        emissiveIntensity: 0.32,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 0.85,
      }),
    ];

    disposables.push(
      phosphateGeo,
      hydrogenJointGeo,
      halfRungGeo,
      nodeMatEmerald,
      nodeMatRose,
      hydrogenMat,
      ...baseMaterials
    );

    const rungCount = 15;
    const upAxis = new THREE.Vector3(0, 1, 0);

    for (let r = 0; r < rungCount; r++) {
      const t = (r + 0.5) / rungCount;
      const angle = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * helixHeight;

      const posA = new THREE.Vector3(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      );
      const posB = new THREE.Vector3(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius
      );
      const mid = new THREE.Vector3(0, y, 0);

      // Sugar-phosphate spheres on strands A & B
      const sphereA = new THREE.Mesh(phosphateGeo, nodeMatEmerald);
      sphereA.position.copy(posA);
      dnaGroup.add(sphereA);

      const sphereB = new THREE.Mesh(phosphateGeo, nodeMatRose);
      sphereB.position.copy(posB);
      dnaGroup.add(sphereB);

      // Hydrogen bond center pearl
      const hJoint = new THREE.Mesh(hydrogenJointGeo, hydrogenMat);
      hJoint.position.copy(mid);
      dnaGroup.add(hJoint);

      // Paired base cylinders meeting at center
      const isAtPair = r % 2 === 0;
      const matLeft = isAtPair ? baseMaterials[0] : baseMaterials[2];
      const matRight = isAtPair ? baseMaterials[1] : baseMaterials[3];

      const dirToCenterFromA = mid.clone().sub(posA).normalize();
      const quatA = new THREE.Quaternion().setFromUnitVectors(
        upAxis,
        dirToCenterFromA
      );
      const halfA = new THREE.Mesh(halfRungGeo, matLeft);
      halfA.position.copy(posA);
      halfA.quaternion.copy(quatA);
      dnaGroup.add(halfA);

      const dirToCenterFromB = mid.clone().sub(posB).normalize();
      const quatB = new THREE.Quaternion().setFromUnitVectors(
        upAxis,
        dirToCenterFromB
      );
      const halfB = new THREE.Mesh(halfRungGeo, matRight);
      halfB.position.copy(posB);
      halfB.quaternion.copy(quatB);
      dnaGroup.add(halfB);
    }

    // Orbiting floral bio-pollen sparkles around the helix
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    const sparkleGeo = new THREE.SphereGeometry(0.055, 10, 8);
    disposables.push(sparkleGeo);
    const sparkleColors = [nodeMatEmerald, hydrogenMat, nodeMatRose, baseMaterials[2]];
    for (let s = 0; s < 14; s++) {
      const a = (s / 14) * Math.PI * 2;
      const orbitR = 1.65 + (s % 3) * 0.35;
      const mesh = new THREE.Mesh(sparkleGeo, sparkleColors[s % sparkleColors.length]);
      mesh.position.set(
        Math.cos(a) * orbitR,
        ((s % 7) - 3) * 0.68,
        Math.sin(a) * orbitR
      );
      orbitGroup.add(mesh);
    }

    // 5. Pointer Drag-to-Spin Interaction with Smooth Inertia
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let targetSpinOffset = 0;
    let currentSpinOffset = 0;
    let targetTiltX = 0.12;
    let currentTiltX = 0.12;

    const canvas = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      canvas.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      targetSpinOffset += dx * 0.012;
      targetTiltX = THREE.MathUtils.clamp(targetTiltX + dy * 0.006, -0.45, 0.6);
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 6. Responsive ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 160);
        const h = Math.max(Math.floor(entry.contentRect.height), 160);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(container);

    // 7. WebGL Context Loss Handling
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    // 8. Animation Loop (pauses automatically when scrolled out of viewport to keep Home scrolling silky-smooth)
    let disposed = false;
    let isInViewport = true;
    let rafId = 0;
    let syncTimerId = 0;
    let lastTime = performance.now();
    let autoSpinAngle = 0;

    function afterDraw(cb: FrameRequestCallback) {
      if (disposed || !isInViewport) return;
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(cb);
        return;
      }
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const started = performance.now();
      const poll = () => {
        if (disposed || !isInViewport) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        if (
          !sync ||
          performance.now() - started >= 80 ||
          gl.clientWaitSync(sync, 0, 0) !== gl.TIMEOUT_EXPIRED
        ) {
          if (sync) gl.deleteSync(sync);
          rafId = requestAnimationFrame(cb);
        } else {
          syncTimerId = window.setTimeout(poll, 4);
        }
      };
      poll();
    }

    const tick = (now: number) => {
      if (disposed || !isInViewport) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      autoSpinAngle += dt * (isDragging ? 0.12 : 0.72);
      currentSpinOffset = THREE.MathUtils.damp(currentSpinOffset, targetSpinOffset, 6, dt);
      currentTiltX = THREE.MathUtils.damp(currentTiltX, targetTiltX, 6, dt);

      dnaGroup.rotation.y = autoSpinAngle + currentSpinOffset;
      dnaGroup.rotation.x = currentTiltX;
      dnaGroup.position.y = Math.sin(now * 0.0014) * 0.1;

      orbitGroup.rotation.y = -autoSpinAngle * 0.55;
      orbitGroup.position.y = Math.cos(now * 0.0011) * 0.08;

      renderer.render(scene, camera);
      afterDraw(tick);
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !isInViewport && !disposed) {
          isInViewport = true;
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        } else if (!visible) {
          isInViewport = false;
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );
    visibilityObserver.observe(container);

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(syncTimerId);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center rounded-2xl bg-[#041A15]/90 border border-emerald-400/30 ${className}`}
      >
        <div className="text-center px-3">
          <p className="text-xs font-heading font-bold text-emerald-300">UN SDG 3</p>
          <p className="text-[11px] text-amber-200 mt-0.5">Bio-Health Helix</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative select-none ${className}`}>
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Spinning DNA Double Helix Model"
      />
      <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#031612]/80 border border-emerald-400/30 text-[9px] font-mono text-emerald-200 whitespace-nowrap">
        3D DNA · Drag to Spin
      </div>
    </div>
  );
};
