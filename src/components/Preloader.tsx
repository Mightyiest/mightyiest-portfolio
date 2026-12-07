import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { getMediaAsset } from '../data/gallery';
import { useScrollLock } from '../hooks/useScrollLock';

interface PreloaderProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

interface AshMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

const FORGED_ASSET = getMediaAsset('mightyiest-forged');

function getRomanStage(progress: number): { numeral: string; label: string } {
  if (progress < 25) return { numeral: 'I', label: 'INVOCATION' };
  if (progress < 55) return { numeral: 'II', label: 'FORGING' };
  if (progress < 85) return { numeral: 'III', label: 'TEMPERING' };
  return { numeral: 'IV', label: 'IGNITION' };
}

export const Preloader: React.FC<PreloaderProps> = ({ reducedMotion, onComplete }) => {
  useScrollLock(!reducedMotion);
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const completedRef = useRef(false);
  const exitingRef = useRef(false);

  const finishImmediately = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  const beginExit = useCallback(() => {
    if (exitingRef.current || completedRef.current) return;
    exitingRef.current = true;
    setProgress(100);
    setExiting(true);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      finishImmediately();
    }
  }, [reducedMotion, finishImmediately]);

  // 3.6-second Forged Eclipse timeline
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const durationMs = 3600;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (exitingRef.current) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth slow-middle metallic curve
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        beginExit();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, beginExit]);

  // Escape / Space keyboard skip
  useEffect(() => {
    if (reducedMotion) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        beginExit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reducedMotion, beginExit]);

  // Complete after parting obsidian shutters finish (860ms)
  useEffect(() => {
    if (!exiting) return;
    const timer = window.setTimeout(finishImmediately, 860);
    return () => window.clearTimeout(timer);
  }, [exiting, finishImmediately]);

  // Ambient falling ash motes on canvas
  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 24 : 52;
    const motes: AshMote[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    for (let i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.28,
        vy: 0.25 + Math.random() * 0.65,
        size: 0.8 + Math.random() * 1.5,
        alpha: 0.08 + Math.random() * 0.28,
      });
    }

    window.addEventListener('resize', resize);
    let rafId = 0;

    const loop = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y > h + 6) {
          m.y = -6;
          m.x = Math.random() * w;
        }
        if (m.x < -6) m.x = w + 6;
        if (m.x > w + 6) m.x = -6;
        ctx.fillStyle = `rgba(240, 240, 245, ${m.alpha.toFixed(2)})`;
        ctx.fillRect(m.x, m.y, m.size, m.size);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  const stage = getRomanStage(progress);

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="MIGHTIEST Forged Eclipse Entrance"
    >
      {/* Twin Parting Obsidian Cathedral Shutters (seam hidden until exit) */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: exiting ? '-100%' : '0%' }}
        transition={{ duration: 0.85, ease: [0.19, 1, 0.22, 1] }}
        className={`pointer-events-none absolute top-0 right-0 left-0 h-1/2 border-b bg-[#020202] transition-colors duration-200 ${
          exiting ? 'border-white/30' : 'border-transparent'
        }`}
      />
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: exiting ? '100%' : '0%' }}
        transition={{ duration: 0.85, ease: [0.19, 1, 0.22, 1] }}
        className={`pointer-events-none absolute right-0 bottom-0 left-0 h-1/2 border-t bg-[#020202] transition-colors duration-200 ${
          exiting ? 'border-white/30' : 'border-transparent'
        }`}
      />

      {/* Atmospheric Fog & Ash Motes Canvas */}
      <motion.div
        animate={{ opacity: exiting ? 0 : 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 flex h-full w-full flex-col justify-between px-4 py-5 md:px-10 md:py-8"
      >
        <div
          aria-hidden="true"
          className="fog-breath pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(850px circle at 50% 48%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 40%, rgba(0,0,0,0) 74%)',
          }}
        />

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Top Archival Telemetry */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.26em] text-[#8E8E93] uppercase">
          <span>MIGHTIEST † PLATE II · HAMMERED STEEL</span>
          <span className="text-white/75">
            {stage.numeral} · {stage.label}
          </span>
        </div>

        {/* Centerpiece: Screen-Fitting Mightyiest_2.png Forged Steel Reveal */}
        <div className="relative z-10 my-auto flex flex-col items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(14px) brightness(0.35)' }}
            animate={
              exiting
                ? { opacity: 0, scale: 1.04, filter: 'blur(6px) brightness(1.1)' }
                : { opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)' }
            }
            transition={{ duration: exiting ? 0.42 : 1.75, ease: [0.19, 1, 0.22, 1] }}
            className="relative aspect-[16/9] w-[min(96vw,calc(68vh*16/9),1680px)]"
          >
            <img
              src={FORGED_ASSET.sources.w1600}
              srcSet={`${FORGED_ASSET.sources.w480} 480w, ${FORGED_ASSET.sources.w960} 960w, ${FORGED_ASSET.sources.w1600} 1600w${
                FORGED_ASSET.sources.w2400 ? `, ${FORGED_ASSET.sources.w2400} 2400w` : ''
              }`}
              sizes="(max-width: 640px) 96vw, 94vw"
              width={FORGED_ASSET.width}
              height={FORGED_ASSET.height}
              alt="MIGHTIEST — Forged Steel Crest"
              fetchPriority="high"
              decoding="async"
              className="relative z-10 h-full w-full object-contain drop-shadow-[0_24px_65px_rgba(255,255,255,0.1)]"
            />

            {/* Alpha-Masked Diagonal Specular Light Sweep (strictly clipped to crest letters) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              style={{
                maskImage: `url(${FORGED_ASSET.sources.w1600})`,
                WebkitMaskImage: `url(${FORGED_ASSET.sources.w1600})`,
                maskSize: '100% 100%',
                WebkitMaskSize: '100% 100%',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
              }}
            >
              <div
                className="eclipse-beam h-full w-[42%] opacity-0"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 35%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0.08) 65%, transparent 100%)',
                }}
              />
            </div>
          </motion.div>

          {/* Hairline Forge Gauge */}
          <div className="mt-4 w-full max-w-lg md:mt-6">
            <div className="h-[1px] w-full bg-white/15">
              <div
                className="h-full bg-white transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#8E8E93] uppercase">
              <span>MONOCHROME VISUAL ARCHIVE</span>
              <span className="tabular-nums text-white">
                {String(progress).padStart(3, '0')}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Footer + Discreet Skip Control */}
        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#626268] uppercase">
          <span>2026 · ARCHIVE</span>

          <button
            type="button"
            onClick={beginExit}
            className="flex min-h-[44px] items-center border border-white/20 bg-black/70 px-4 py-2 font-mono text-[10px] tracking-[0.24em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
          >
            SKIP // ESC
          </button>
        </div>
      </motion.div>
    </div>
  );
};
