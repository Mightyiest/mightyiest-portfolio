import React, { useEffect, useRef, useState } from 'react';
import { useLenis } from '../hooks/useLenis';
import {
  isWatercolorSupported,
  renderWatercolorToCanvas,
} from '../utils/watercolorEngine';

export interface WatercolorImageProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  className?: string;
  imgClassName?: string;
  hovered?: boolean;
  restAmount?: number;
  restFlow?: number;
  restDirectionDeg?: number;
  restDirectionStrength?: number;
  grayscaleAtRest?: boolean;
  bloomColorOnHover?: boolean;
  restContrast?: number;
}

export const WatercolorImage: React.FC<WatercolorImageProps> = ({
  src,
  srcSet,
  sizes,
  width,
  height,
  alt,
  loading = 'eager',
  decoding = 'async',
  className = '',
  imgClassName = '',
  hovered,
  restAmount = 0.78,
  restFlow = 0.72,
  restDirectionDeg = 228,
  restDirectionStrength = 0.74,
  grayscaleAtRest = true,
  bloomColorOnHover = true,
  restContrast = 1.06,
}) => {
  const { reducedMotion } = useLenis();
  const [localHovered, setLocalHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [imgReady, setImgReady] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inViewRef = useRef(false);

  const webglActive = !reducedMotion && isWatercolorSupported();
  const isHovered = hovered !== undefined ? hovered : localHovered;
  const directionRad = (restDirectionDeg * Math.PI) / 180;

  const simRef = useRef({
    amount: restAmount,
    flow: restFlow,
    directionStrength: restDirectionStrength,
    grayscale: grayscaleAtRest ? 1 : 0,
    contrast: restContrast,
    time: 0,
    lastHover: false,
    needsDraw: true,
    lastDataEmit: 0,
  });

  const targetRef = useRef({
    isHovered,
    inView,
    restAmount,
    restFlow,
    restDirectionStrength,
    directionRad,
    grayscaleAtRest,
    bloomColorOnHover,
    restContrast,
  });

  targetRef.current = {
    isHovered,
    inView,
    restAmount,
    restFlow,
    restDirectionStrength,
    directionRad,
    grayscaleAtRest,
    bloomColorOnHover,
    restContrast,
  };

  const wakeLoopRef = useRef<(() => void) | null>(null);

  // Sync image readiness & guarantee decode on mount / prop changes
  useEffect(() => {
    let cancelled = false;
    const img = imgRef.current;
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => {})
          .finally(() => {
            if (!cancelled) setImgReady(true);
          });
      } else {
        setImgReady(true);
      }
    } else {
      setImgReady(false);
    }
    return () => {
      cancelled = true;
    };
  }, [src, srcSet]);

  // Observe viewport visibility to pause off-screen shader passes (ref updated synchronously)
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !webglActive) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        inViewRef.current = visible;
        setInView(visible);
        if (visible) {
          simRef.current.needsDraw = true;
          wakeLoopRef.current?.();
        }
      },
      { rootMargin: '160px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [webglActive]);

  // Match canvas backing resolution to container box
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas || !webglActive) return;

    const syncSize = () => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const nextW = Math.min(640, Math.max(1, Math.round(rect.width * dpr)));
      const nextH = Math.min(860, Math.max(1, Math.round(rect.height * dpr)));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        simRef.current.needsDraw = true;
        wakeLoopRef.current?.();
      }
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, [webglActive]);

  // Wake rAF loop whenever hover state flips
  useEffect(() => {
    if (simRef.current.lastHover !== isHovered) {
      simRef.current.lastHover = isHovered;
      simRef.current.needsDraw = true;
      wakeLoopRef.current?.();
    }
  }, [isHovered]);

  // Smooth exponential parameter transition & continuous resting flow loop
  useEffect(() => {
    if (!webglActive || !imgReady) return;

    let disposed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const syncDataset = (amount: number, flow: number, dirStr: number, force = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const now = performance.now();
      if (!force && now - simRef.current.lastDataEmit < 75) return;
      simRef.current.lastDataEmit = now;
      canvas.dataset.wcAmount = amount.toFixed(2);
      canvas.dataset.wcFlow = flow.toFixed(2);
      canvas.dataset.wcDir = dirStr.toFixed(2);
    };

    const stepFrame = (now: number) => {
      rafId = 0;
      if (disposed || document.hidden) return;

      const t = targetRef.current;
      if (!inViewRef.current) return;

      const canvas = canvasRef.current;
      const img = imgRef.current;
      if (!canvas || !img) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const s = simRef.current;
      const targetAmount = t.isHovered ? 0 : t.restAmount;
      const targetFlow = t.isHovered ? 0 : t.restFlow;
      const targetDir = t.isHovered ? 0 : t.restDirectionStrength;
      const targetGray = t.isHovered
        ? t.bloomColorOnHover
          ? 0
          : t.grayscaleAtRest
            ? 1
            : 0
        : t.grayscaleAtRest
          ? 1
          : 0;
      const targetContrast = t.isHovered
        ? t.bloomColorOnHover
          ? 1.0
          : t.restContrast
        : t.restContrast;

      const dampRate = t.isHovered ? 5.6 : 2.8;
      const alpha = 1 - Math.exp(-dampRate * dt);

      s.amount += (targetAmount - s.amount) * alpha;
      s.flow += (targetFlow - s.flow) * alpha;
      s.directionStrength += (targetDir - s.directionStrength) * alpha;
      s.grayscale += (targetGray - s.grayscale) * alpha;
      s.contrast += (targetContrast - s.contrast) * alpha;

      if (s.flow > 0.002) {
        s.time += dt * (0.3 + 1.15 * s.flow);
      }

      const settledHovered =
        t.isHovered &&
        Math.abs(s.amount) < 0.002 &&
        Math.abs(s.flow) < 0.002 &&
        Math.abs(s.directionStrength) < 0.002 &&
        Math.abs(targetGray - s.grayscale) < 0.005;

      if (settledHovered) {
        s.amount = 0;
        s.flow = 0;
        s.directionStrength = 0;
        s.grayscale = targetGray;
        s.contrast = targetContrast;
      }

      const drawn = renderWatercolorToCanvas(img, canvas, {
        amount: s.amount,
        flow: s.flow,
        directionRad: t.directionRad,
        directionStrength: s.directionStrength,
        time: s.time,
        grayscale: s.grayscale,
        contrast: s.contrast,
      });

      if (drawn) {
        setCanvasReady((prev) => (prev ? prev : true));
        syncDataset(s.amount, s.flow, s.directionStrength, settledHovered);
        s.needsDraw = false;
      }

      const shouldContinue =
        !disposed &&
        !document.hidden &&
        inViewRef.current &&
        (!settledHovered || s.needsDraw);

      if (shouldContinue && !settledHovered) {
        rafId = requestAnimationFrame(stepFrame);
      }
    };

    const startLoop = () => {
      if (disposed || rafId || document.hidden || !inViewRef.current) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(stepFrame);
    };

    wakeLoopRef.current = startLoop;

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (inViewRef.current) {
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
    };
  }, [webglActive, imgReady]);

  const fallbackFilterClass = grayscaleAtRest
    ? bloomColorOnHover
      ? 'grayscale contrast-[1.06] transition-[filter] duration-700 group-hover:grayscale-0 group-hover:contrast-100'
      : 'grayscale contrast-[1.08]'
    : '';

  return (
    <div
      ref={wrapperRef}
      onPointerEnter={() => {
        if (hovered === undefined) setLocalHovered(true);
      }}
      onPointerLeave={() => {
        if (hovered === undefined) setLocalHovered(false);
      }}
      className={`relative overflow-hidden bg-[#050505] ${className}`}
    >
      <img
        ref={imgRef}
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={loading}
        decoding={decoding}
        onLoad={() => {
          const img = imgRef.current;
          const finishLoad = () => {
            setImgReady(true);
            simRef.current.needsDraw = true;
            wakeLoopRef.current?.();
          };
          if (img && typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(finishLoad);
          } else {
            finishLoad();
          }
        }}
        className={`block h-full w-full object-cover ${fallbackFilterClass} ${imgClassName}`}
      />

      {webglActive && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          data-testid="watercolor-canvas"
          className={`pointer-events-none absolute inset-0 block h-full w-full transition-opacity duration-300 ${
            canvasReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};
