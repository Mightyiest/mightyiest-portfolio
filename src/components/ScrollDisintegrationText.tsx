import React, { useEffect, useMemo, useRef } from 'react';
import { subscribeGlobalScroll, useLenis } from '../hooks/useLenis';

interface CharMeta {
  char: string;
  isSpace: boolean;
  dx: number;
  dy: number;
  rot: number;
  blurWeight: number;
  delay: number;
}

interface ScrollDisintegrationTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p';
  align?: 'left' | 'center';
}

// Deterministic pseudo-random helper so glyph scatter is stable across renders
function seeded(index: number, salt: number): number {
  const x = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const ScrollDisintegrationText: React.FC<ScrollDisintegrationTextProps> = ({
  text,
  className = '',
  as: Tag = 'h2',
  align = 'left',
}) => {
  const { reducedMotion } = useLenis();
  const containerRef = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const words = useMemo(() => {
    let globalIdx = 0;
    return text.split(' ').map((word) => {
      const chars: CharMeta[] = Array.from(word).map((char) => {
        const idx = globalIdx++;
        return {
          char,
          isSpace: false,
          dx: (seeded(idx, 1) - 0.5) * 90,
          dy: (seeded(idx, 2) - 0.5) * 48 - 10,
          rot: (seeded(idx, 3) - 0.5) * 18,
          blurWeight: 0.65 + seeded(idx, 4) * 0.7,
          delay: seeded(idx, 5) * 0.28,
        };
      });
      globalIdx++;
      return chars;
    });
  }, [text]);

  useEffect(() => {
    if (reducedMotion) return;

    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let isNearViewport = true;
    let lastScrollTime = 0;
    let flatIndex = 0;
    const flatMetas: CharMeta[] = [];
    for (const w of words) {
      for (const c of w) {
        flatMetas[flatIndex++] = c;
      }
    }
    const wasCrisp = new Array<boolean>(flatMetas.length).fill(false);

    const renderLoop = () => {
      rafId = 0;
      if (!isNearViewport) return;

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // Center of the text block in viewport normalized [0..1]
      const centerRatio = (rect.top + rect.height * 0.5) / vh;

      // Focal crisp band: [0.30 .. 0.72] -> intensity = 0
      // Above 0.30 (scrolling past top) or below 0.72 (entering from bottom) -> disintegrates
      let rawIntensity = 0;
      let verticalDir = 0;

      if (centerRatio < 0.3) {
        rawIntensity = Math.min(1, (0.3 - centerRatio) / 0.34);
        verticalDir = -1;
      } else if (centerRatio > 0.72) {
        rawIntensity = Math.min(1, (centerRatio - 0.72) / 0.34);
        verticalDir = 1;
      }

      // Smooth cubic curve
      const intensity = rawIntensity * rawIntensity * (3 - 2 * rawIntensity);

      for (let i = 0; i < flatMetas.length; i++) {
        const span = charRefs.current[i];
        const meta = flatMetas[i];
        if (!span || !meta) continue;

        const local = Math.max(
          0,
          Math.min(1, (intensity - meta.delay * 0.55) / (1 - meta.delay * 0.55))
        );
        if (local <= 0.004) {
          if (!wasCrisp[i]) {
            span.style.transform = 'none';
            span.style.filter = 'none';
            span.style.opacity = '1';
            wasCrisp[i] = true;
          }
        } else {
          wasCrisp[i] = false;
          const tx = meta.dx * local;
          const ty = (meta.dy + verticalDir * 28) * local;
          const rot = meta.rot * local;
          const blurPx = (local * 7.2 * meta.blurWeight).toFixed(2);
          const opacity = Math.max(0.05, 1 - local * 0.92).toFixed(3);

          span.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) rotate(${rot.toFixed(1)}deg)`;
          span.style.filter = `blur(${blurPx}px)`;
          span.style.opacity = opacity;
        }
      }

      const recentlyScrolled = performance.now() - lastScrollTime < 180;
      if (isNearViewport && (intensity > 0.004 || recentlyScrolled)) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const startLoop = () => {
      if (!rafId && isNearViewport) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const onScroll = () => {
      lastScrollTime = performance.now();
      startLoop();
    };

    window.addEventListener('resize', startLoop, { passive: true });
    const unsubscribeScroll = subscribeGlobalScroll(onScroll);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isNearViewport = entry.isIntersecting;
          if (isNearViewport) {
            startLoop();
          } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { rootMargin: '260px 0px', threshold: 0 }
    );

    observer.observe(container);
    startLoop();

    return () => {
      observer.disconnect();
      unsubscribeScroll();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', startLoop);
    };
  }, [reducedMotion, words]);

  let runningIdx = 0;

  return (
    <div ref={containerRef} className="relative isolate overflow-visible">
      <Tag
        className={`relative z-10 flex flex-wrap ${
          align === 'center' ? 'justify-center text-center' : 'justify-start text-left'
        } gap-x-[0.28em] gap-y-1 ${className}`}
      >
        {words.map((wordChars, wIdx) => (
          <span key={wIdx} className="inline-flex whitespace-nowrap">
            {wordChars.map((meta, cIdx) => {
              const refIndex = runningIdx++;
              return (
                <span
                  key={`${wIdx}-${cIdx}`}
                  ref={(el) => {
                    charRefs.current[refIndex] = el;
                  }}
                  className="inline-block"
                >
                  {meta.char}
                </span>
              );
            })}
          </span>
        ))}
      </Tag>
    </div>
  );
};
