import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { resolvePublicAsset } from '../utils/publicAsset';

const CANVAS_SIZE = 96;
const TIP_OFFSET = 18; // Exact pixel (18, 18) inside the 96x96 canvas aligns to cursor (clientX, clientY)
const CAMERA_Z = 5.4;
const CAMERA_FOV = 30;

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [label, setLabel] = useState('');
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastTargetRef = useRef<EventTarget | null>(null);
  const lastLabelRef = useRef<string>('');
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const stateRef = useRef({
    x: -200,
    y: -200,
    vx: 0,
    vy: 0,
    hovered: false,
    pressed: false,
    visible: false,
  });

  useEffect(() => {
    const fineMq = window.matchMedia('(pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => {
      const active = fineMq.matches && !motionMq.matches && window.innerWidth >= 768;
      setEnabled(active);
      if (!active) {
        setVisible(false);
        stateRef.current.visible = false;
      }
      document.body.classList.toggle('custom-cursor-active', active);
    };
    check();
    fineMq.addEventListener('change', check);
    motionMq.addEventListener('change', check);
    window.addEventListener('resize', check);
    return () => {
      fineMq.removeEventListener('change', check);
      motionMq.removeEventListener('change', check);
      window.removeEventListener('resize', check);
      document.body.classList.remove('custom-cursor-active');
    };
  }, []);

  // Pointer listeners for instant hotspot tracking + contextual label detection
  useEffect(() => {
    if (!enabled) return;

    const onMove = (e: PointerEvent) => {
      const s = stateRef.current;
      if (e.pointerType !== 'mouse') {
        if (s.visible) {
          s.visible = false;
          setVisible(false);
        }
        return;
      }

      const prevX = s.x < -100 ? e.clientX : s.x;
      const prevY = s.y < -100 ? e.clientY : s.y;
      s.vx = Math.max(-24, Math.min(24, e.clientX - prevX));
      s.vy = Math.max(-24, Math.min(24, e.clientY - prevY));
      s.x = e.clientX;
      s.y = e.clientY;
      if (!s.visible) {
        s.visible = true;
        setVisible(true);
      }
      wakeLoopRef.current?.();

      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${e.clientX - TIP_OFFSET}px, ${
          e.clientY - TIP_OFFSET
        }px, 0)`;
      }

      if (e.target !== lastTargetRef.current) {
        lastTargetRef.current = e.target;
        const target = e.target as HTMLElement | null;
        const cursorEl =
          typeof target?.closest === 'function'
            ? (target.closest('[data-cursor]') as HTMLElement | null)
            : null;
        const interactiveEl =
          !cursorEl && typeof target?.closest === 'function'
            ? target.closest('a, button, [role="button"], input, label')
            : null;

        const nextLabel = cursorEl
          ? cursorEl.getAttribute('data-cursor') || ''
          : '';
        const nextHovered = Boolean(cursorEl || interactiveEl);

        if (lastLabelRef.current !== nextLabel) {
          lastLabelRef.current = nextLabel;
          setLabel(nextLabel);
        }
        if (s.hovered !== nextHovered) {
          s.hovered = nextHovered;
          setHovered(nextHovered);
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        if (stateRef.current.visible) {
          stateRef.current.visible = false;
          setVisible(false);
        }
        return;
      }
      if (!stateRef.current.pressed) {
        stateRef.current.pressed = true;
        setPressed(true);
      }
    };

    const onUp = () => {
      if (stateRef.current.pressed) {
        stateRef.current.pressed = false;
        setPressed(false);
      }
    };

    const onLeave = () => {
      if (stateRef.current.visible) {
        stateRef.current.visible = false;
        setVisible(false);
      }
      lastTargetRef.current = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      lastTargetRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  // Three.js WebGL cursor renderer preserving Cursor_Raw_Iron_GLB material & textures
  useEffect(() => {
    if (!enabled || !canvasRef.current) return;

    const canvas = canvasRef.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(CANVAS_SIZE, CANVAS_SIZE, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    const scene = new THREE.Scene();

    // Calculate camera frustum offset so world (0,0,0) tip sits at pixel (TIP_OFFSET, TIP_OFFSET)
    const halfH = CAMERA_Z * Math.tan((CAMERA_FOV * Math.PI) / 360);
    const ndcX = (2 * TIP_OFFSET) / CANVAS_SIZE - 1;
    const ndcY = 1 - (2 * TIP_OFFSET) / CANVAS_SIZE;
    const camX = -ndcX * halfH;
    const camY = -ndcY * halfH;

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 30);
    camera.position.set(camX, camY, CAMERA_Z);
    camera.lookAt(camX, camY, 0);

    // Metallic studio reflections & lighting for raw iron PBR textures
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(-2.4, 3.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xeef2f8, 2.4);
    rimLight.position.set(3.2, -1.6, 2.2);
    scene.add(rimLight);

    // Hierarchy: tiltGroup (pointer angle + velocity sway) -> spinGroup (idle spine rotation) -> model (tip at 0,0,0)
    const tiltGroup = new THREE.Group();
    const baseTiltZ = 0.56; // ~32 deg top-left classic cursor angle
    const baseTiltX = 0.16;
    tiltGroup.rotation.set(baseTiltX, 0, baseTiltZ);
    scene.add(tiltGroup);

    const spinGroup = new THREE.Group();
    tiltGroup.add(spinGroup);

    let disposed = false;
    let loadedModel: THREE.Object3D | null = null;
    const loader = new GLTFLoader();

    loader.load(
      resolvePublicAsset('/models/cursor.glb'),
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // Normalize upright height (~1.85 units) and place sharp top tip (+Y) at origin (0,0,0)
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const scale = 1.85 / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -box.max.y * scale, -center.z * scale);

        loadedModel = model;
        spinGroup.add(model);
        setModelReady(true);
      },
      undefined,
      (err) => {
        console.error('Failed to load 3D cursor.glb:', err);
      }
    );

    let rafId = 0;
    let currentScale = 1;
    let currentTiltX = baseTiltX;
    let currentTiltZ = baseTiltZ;
    let spinAngle = 0.25;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = 0;
      if (disposed || document.hidden || !stateRef.current.visible) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;

      // Decay pointer velocity smoothly
      s.vx *= 0.86;
      s.vy *= 0.86;

      // Subtle continuous spine spin so light catches raw iron normal & metallic maps
      const spinSpeed = s.hovered ? 1.55 : 0.65;
      spinAngle += dt * spinSpeed;
      spinGroup.rotation.y = spinAngle;

      // Dynamic velocity tilt + hover/press scale
      const targetTiltZ = baseTiltZ - s.vx * 0.015;
      const targetTiltX = baseTiltX + s.vy * 0.012;
      currentTiltZ += (targetTiltZ - currentTiltZ) * 0.16;
      currentTiltX += (targetTiltX - currentTiltX) * 0.16;
      tiltGroup.rotation.z = currentTiltZ;
      tiltGroup.rotation.x = currentTiltX;

      const targetScale = s.pressed ? 0.86 : s.hovered ? 1.12 : 1.0;
      currentScale += (targetScale - currentScale) * 0.2;
      tiltGroup.scale.setScalar(currentScale);

      renderer.render(scene, camera);

      if (!disposed && !document.hidden && s.visible) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const startLoop = () => {
      if (disposed || rafId || document.hidden || !stateRef.current.visible) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    wakeLoopRef.current = startLoop;

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startLoop();

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) cancelAnimationFrame(rafId);

      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              if (!m) continue;
              m.map?.dispose();
              m.normalMap?.dispose();
              m.roughnessMap?.dispose();
              m.metalnessMap?.dispose();
              m.aoMap?.dispose();
              m.dispose();
            }
          }
        });
      }

      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[90] transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        width: `${CANVAS_SIZE}px`,
        height: `${CANVAS_SIZE}px`,
        willChange: 'transform',
      }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        className="block h-full w-full"
      />

      {/* Fallback razor crosshair only while cursor.glb is still streaming */}
      {!modelReady && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 mix-blend-difference"
          style={{ left: `${TIP_OFFSET}px`, top: `${TIP_OFFSET}px` }}
        >
          <span className="block h-[9px] w-[1px] bg-white" />
          <span className="absolute top-1/2 left-1/2 block h-[1px] w-[9px] -translate-x-1/2 -translate-y-1/2 bg-white" />
        </div>
      )}

      {/* Contextual action badge tucked neatly behind the iron cursor tail */}
      {label && (
        <div
          className={`absolute left-[56px] top-[58px] border border-white/45 bg-black/85 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.22em] text-white uppercase backdrop-blur-xs transition-transform duration-200 ${
            pressed ? 'scale-90' : hovered ? 'scale-100' : 'scale-95'
          }`}
        >
          {label}
        </div>
      )}
    </div>
  );
};
