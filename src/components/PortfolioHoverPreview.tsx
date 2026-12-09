import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CollaboratorPortfolioPreview } from '../data/collaborators';
import { useLenis } from '../hooks/useLenis';

interface PortfolioHoverPreviewProps {
  preview: CollaboratorPortfolioPreview | null;
  visible: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

const PREVIEW_WIDTH = 360;
const VIEWPORT_HEIGHT = 224;
const TOTAL_HEIGHT_ESTIMATE = 286;
const CURSOR_OFFSET_X = 26;
const CURSOR_OFFSET_Y = -28;
const VIEWPORT_PADDING = 16;

const SCROLL_SPEED_PX = 72;
const TOP_HOLD_SEC = 0.55;
const BOTTOM_HOLD_SEC = 0.65;
const FADE_DURATION_SEC = 0.28;

export const PortfolioHoverPreview: React.FC<PortfolioHoverPreviewProps> = ({
  preview,
  visible,
  pointerRef,
}) => {
  const { reducedMotion } = useLenis();
  const [eligible, setEligible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 768;
  });

  const firstLabel = preview?.slides[0]?.label ?? '#FEATURED';
  const [activeSectionLabel, setActiveSectionLabel] = useState(firstLabel);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const activeLabelRef = useRef(firstLabel);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    const check = () => {
      setEligible(mq.matches && window.innerWidth >= 768 && !reducedMotion);
    };
    check();
    mq.addEventListener('change', check);
    window.addEventListener('resize', check);
    return () => {
      mq.removeEventListener('change', check);
      window.removeEventListener('resize', check);
    };
  }, [reducedMotion]);

  // Reset active section badge whenever the active preview changes or opens
  useEffect(() => {
    const initial = preview?.slides[0]?.label ?? '#FEATURED';
    activeLabelRef.current = initial;
    setActiveSectionLabel(initial);
  }, [preview, visible]);

  // Preload slide plates on desktop fine-pointer devices so first hover opens at 0ms
  useEffect(() => {
    if (!eligible || !preview) return;
    const preloaded: HTMLImageElement[] = [];
    for (const slide of preview.slides) {
      const img = new Image();
      img.decoding = 'async';
      img.src = slide.imageUrl;
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, [eligible, preview]);

  // 60fps cursor-following + smooth vertical portfolio auto-scroll loop
  useEffect(() => {
    if (!eligible || !visible || !preview) return;

    let disposed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const computeTargetPos = () => {
      const { x, y } = pointerRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let tx = x + CURSOR_OFFSET_X;
      if (tx + PREVIEW_WIDTH > vw - VIEWPORT_PADDING) {
        tx = Math.max(VIEWPORT_PADDING, x - PREVIEW_WIDTH - 22);
      }
      const ty = Math.max(
        VIEWPORT_PADDING,
        Math.min(vh - TOTAL_HEIGHT_ESTIMATE - VIEWPORT_PADDING, y + CURSOR_OFFSET_Y)
      );
      return { tx, ty };
    };

    const initialPos = computeTargetPos();
    let curX = initialPos.tx;
    let curY = initialPos.ty;

    if (containerRef.current) {
      containerRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
    }

    let phase: 'hold-top' | 'scroll' | 'hold-bottom' | 'fade-out' | 'fade-in' = 'hold-top';
    let phaseElapsed = 0;
    let scrollOffset = 0;

    if (trackRef.current) {
      trackRef.current.style.transform = 'translate3d(0, 0, 0)';
      trackRef.current.style.opacity = '1';
    }
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0)';
    }

    const updateActiveLabel = (offset: number) => {
      const probeY = offset + VIEWPORT_HEIGHT * 0.45;
      let matched = preview.slides[0]?.label ?? '#FEATURED';
      for (let i = 0; i < preview.slides.length; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;
        if (probeY >= el.offsetTop) {
          matched = preview.slides[i].label;
        }
      }
      if (matched !== activeLabelRef.current) {
        activeLabelRef.current = matched;
        setActiveSectionLabel(matched);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      // Smoothly track cursor
      const { tx, ty } = computeTargetPos();
      curX += (tx - curX) * 0.24;
      curY += (ty - curY) * 0.24;
      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      }

      // Advance vertical auto-scroll tour
      const track = trackRef.current;
      if (track) {
        const maxScroll = Math.max(0, track.scrollHeight - VIEWPORT_HEIGHT);

        if (phase === 'hold-top') {
          phaseElapsed += dt;
          if (phaseElapsed >= TOP_HOLD_SEC && maxScroll > 0) {
            phase = 'scroll';
            phaseElapsed = 0;
          }
        } else if (phase === 'scroll') {
          scrollOffset = Math.min(maxScroll, scrollOffset + SCROLL_SPEED_PX * dt);
          if (scrollOffset >= maxScroll) {
            phase = 'hold-bottom';
            phaseElapsed = 0;
          }
        } else if (phase === 'hold-bottom') {
          phaseElapsed += dt;
          if (phaseElapsed >= BOTTOM_HOLD_SEC) {
            phase = 'fade-out';
            phaseElapsed = 0;
          }
        } else if (phase === 'fade-out') {
          phaseElapsed += dt;
          const opacity = Math.max(0, 1 - phaseElapsed / FADE_DURATION_SEC);
          track.style.opacity = opacity.toFixed(3);
          if (phaseElapsed >= FADE_DURATION_SEC) {
            scrollOffset = 0;
            phase = 'fade-in';
            phaseElapsed = 0;
            updateActiveLabel(0);
          }
        } else if (phase === 'fade-in') {
          phaseElapsed += dt;
          const opacity = Math.min(1, phaseElapsed / FADE_DURATION_SEC);
          track.style.opacity = opacity.toFixed(3);
          if (phaseElapsed >= FADE_DURATION_SEC) {
            track.style.opacity = '1';
            phase = 'hold-top';
            phaseElapsed = 0;
          }
        }

        track.style.transform = `translate3d(0, ${-scrollOffset.toFixed(1)}px, 0)`;

        if (progressBarRef.current) {
          const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollOffset / maxScroll)) : 0;
          progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        }

        if (phase === 'scroll' || phase === 'hold-bottom') {
          updateActiveLabel(scrollOffset);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [eligible, visible, preview, pointerRef]);

  if (!eligible || typeof document === 'undefined' || !preview) {
    return null;
  }

  return createPortal(
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="portfolio-hover-preview"
      className={`pointer-events-none fixed top-0 left-0 z-[85] w-[360px] rounded-none border border-white/25 bg-[#050505] shadow-[0_24px_64px_rgba(0,0,0,0.92)] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ willChange: 'transform, opacity' }}
    >
      {/* Top obsidian HUD chrome bar */}
      <div className="relative flex h-8 items-center justify-between border-b border-white/15 bg-black px-3">
        <div className="flex min-w-0 items-center gap-2 pr-2">
          <span className="h-1.5 w-1.5 shrink-0 animate-pulse bg-white" />
          <span className="truncate font-mono text-[9px] tracking-[0.16em] text-[#A6A6AB] uppercase">
            {preview.domainLabel}
          </span>
        </div>
        <span
          data-testid="portfolio-preview-section"
          className="shrink-0 border border-white/25 bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.2em] text-white uppercase"
        >
          {activeSectionLabel}
        </span>

        {/* Scroll progress hairline */}
        <div
          ref={progressBarRef}
          className="pointer-events-none absolute bottom-0 left-0 h-[1px] w-full origin-left bg-white/80"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Full-color smooth auto-scroll showcase viewport */}
      <div className="relative h-[224px] w-full overflow-hidden bg-[#0c0c0c]">
        <div
          ref={trackRef}
          className="w-full"
          style={{ willChange: 'transform, opacity' }}
        >
          {preview.slides.map((slide, idx) => (
            <div
              key={`${slide.hash}-${idx}`}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className="w-full border-b border-white/15 last:border-b-0"
            >
              <img
                src={slide.imageUrl}
                alt={slide.alt}
                loading="eager"
                decoding="async"
                className="block h-auto w-full select-none"
                style={{ aspectRatio: String(slide.aspectRatio) }}
              />
            </div>
          ))}
        </div>

        {/* Subtle bottom edge vignette inside preview frame */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/55 to-transparent" />
      </div>

      {/* Bottom micro-bar */}
      <div className="flex items-center justify-between border-t border-white/15 bg-black px-3 py-1.5 font-mono text-[8px] tracking-[0.2em] text-[#7B7B82] uppercase">
        <span>AUTO-SCROLL PREVIEW</span>
        <span className="text-[#A6A6AB]">CLICK TO VISIT ↗</span>
      </div>
    </div>,
    document.body
  );
};
