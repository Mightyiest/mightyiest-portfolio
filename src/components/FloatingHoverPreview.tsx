import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { VolumeX } from 'lucide-react';
import type { FloatingPreviewPayload } from '../context/FloatingPreviewContext';
import { useLenis } from '../hooks/useLenis';

interface FloatingHoverPreviewProps {
  preview: FloatingPreviewPayload | null;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

const CURSOR_OFFSET_X = 26;
const CURSOR_OFFSET_Y = -28;
const VIEWPORT_PADDING = 16;

const SCROLL_SPEED_PX = 72;
const TOP_HOLD_SEC = 0.55;
const BOTTOM_HOLD_SEC = 0.65;
const FADE_DURATION_SEC = 0.28;

function getPreviewDimensions(preview: FloatingPreviewPayload | null) {
  if (!preview || preview.kind === 'web') {
    return { width: 360, viewportHeight: 224, totalHeight: 286 };
  }
  if (preview.aspect === '9:16') {
    return { width: 212, viewportHeight: 336, totalHeight: 398 };
  }
  return { width: 360, viewportHeight: 202, totalHeight: 264 };
}

export const FloatingHoverPreview: React.FC<FloatingHoverPreviewProps> = ({
  preview,
  pointerRef,
}) => {
  const { reducedMotion } = useLenis();
  const [eligible, setEligible] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 768;
  });

  const initialWebLabel =
    preview?.kind === 'web' ? preview.slides[0]?.label ?? '#FEATURED' : '#PREVIEW';
  const [activeSectionLabel, setActiveSectionLabel] = useState(initialWebLabel);
  const [videoReady, setVideoReady] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeLabelRef = useRef(initialWebLabel);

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

  // Reset active section label & video ready flag cleanly on payload switch
  useEffect(() => {
    setVideoReady(false);
    if (preview?.kind === 'web') {
      const first = preview.slides[0]?.label ?? '#PREVIEW';
      activeLabelRef.current = first;
      setActiveSectionLabel(first);
    }
  }, [preview]);

  // Preload slide plates on desktop fine-pointer devices
  useEffect(() => {
    if (!eligible || !preview || preview.kind !== 'web') return;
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

  // Enforce strict muted playback on native video preview
  useEffect(() => {
    if (!preview || preview.kind !== 'video' || !preview.videoUrl) return;
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.volume = 0;
    v.play().catch(() => {});
  }, [preview]);

  // 60fps cursor tracking + adaptive web auto-scroll / video progress loop
  useEffect(() => {
    if (!eligible || !preview) return;

    const { width: boxW, viewportHeight, totalHeight } = getPreviewDimensions(preview);
    let disposed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const computeTargetPos = () => {
      const { x, y } = pointerRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let tx = x + CURSOR_OFFSET_X;
      if (tx + boxW > vw - VIEWPORT_PADDING) {
        tx = Math.max(VIEWPORT_PADDING, x - boxW - 22);
      }
      const ty = Math.max(
        VIEWPORT_PADDING,
        Math.min(vh - totalHeight - VIEWPORT_PADDING, y + CURSOR_OFFSET_Y)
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

    const updateWebLabel = (offset: number) => {
      if (preview.kind !== 'web') return;
      const probeY = offset + viewportHeight * 0.45;
      let matched = preview.slides[0]?.label ?? '#PREVIEW';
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

      const { tx, ty } = computeTargetPos();
      curX += (tx - curX) * 0.24;
      curY += (ty - curY) * 0.24;
      if (containerRef.current) {
        containerRef.current.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      }

      if (preview.kind === 'web') {
        const track = trackRef.current;
        if (track) {
          const maxScroll = Math.max(0, track.scrollHeight - viewportHeight);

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
              updateWebLabel(0);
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
            updateWebLabel(scrollOffset);
          }
        }
      } else if (progressBarRef.current) {
        const v = videoRef.current;
        if (v && v.duration > 0) {
          const p = Math.min(1, Math.max(0, v.currentTime / v.duration));
          progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [eligible, preview, pointerRef]);

  if (!eligible || typeof document === 'undefined' || !preview) {
    return null;
  }

  const { width, viewportHeight } = getPreviewDimensions(preview);
  const isVideo = preview.kind === 'video';

  return createPortal(
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="portfolio-hover-preview"
      data-preview-kind={preview.kind}
      data-preview-id={preview.id}
      className="pointer-events-none fixed top-0 left-0 z-[85] rounded-none border border-white/25 bg-[#050505] opacity-100 shadow-[0_24px_64px_rgba(0,0,0,0.92)] transition-opacity duration-200"
      style={{
        width: `${width}px`,
        willChange: 'transform, opacity',
      }}
    >
      {/* Top obsidian HUD chrome bar */}
      <div className="relative flex h-8 items-center justify-between border-b border-white/15 bg-black px-3">
        <div className="flex min-w-0 items-center gap-2 pr-2">
          <span className="h-1.5 w-1.5 shrink-0 animate-pulse bg-white" />
          <span className="truncate font-mono text-[9px] tracking-[0.16em] text-[#A6A6AB] uppercase">
            {isVideo ? preview.code : preview.domainLabel}
          </span>
        </div>

        <span
          data-testid="portfolio-preview-section"
          className="inline-flex shrink-0 items-center gap-1 border border-white/25 bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.2em] text-white uppercase"
        >
          {isVideo ? (
            <>
              <VolumeX className="h-2.5 w-2.5" />
              <span>MUTED · {preview.aspect}</span>
            </>
          ) : (
            activeSectionLabel
          )}
        </span>

        {/* Progress hairline */}
        <div
          ref={progressBarRef}
          className="pointer-events-none absolute bottom-0 left-0 h-[1px] w-full origin-left bg-white/80"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Viewport Window */}
      <div
        className="relative w-full overflow-hidden bg-[#0c0c0c]"
        style={{ height: `${viewportHeight}px` }}
      >
        {isVideo ? (
          <>
            {preview.posterUrl && (
              <img
                src={preview.posterUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <video
              key={preview.id}
              ref={videoRef}
              src={preview.videoUrl}
              poster={preview.posterUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onPlaying={() => setVideoReady(true)}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                videoReady ? 'opacity-100' : 'opacity-0'
              }`}
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/55 to-transparent" />
          </>
        ) : (
          <>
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
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/55 to-transparent" />
          </>
        )}
      </div>

      {/* Bottom micro-bar */}
      <div className="flex items-center justify-between gap-2 border-t border-white/15 bg-black px-3 py-1.5 font-mono text-[8px] tracking-[0.2em] text-[#7B7B82] uppercase">
        <span className="truncate">
          {isVideo ? preview.title : 'AUTO-SCROLL PREVIEW'}
        </span>
        <span className="shrink-0 text-[#A6A6AB]">
          {isVideo ? 'NO SOUND' : preview.footerHint ?? 'CLICK TO VISIT ↗'}
        </span>
      </div>
    </div>,
    document.body
  );
};
