import React, { useEffect, useId, useRef } from 'react';
import { useLenis } from '../hooks/useLenis';

interface GooeyMorphTextProps {
  phrases: readonly string[];
  className?: string;
  dwellMs?: number;
  morphMs?: number;
}

export const GooeyMorphText: React.FC<GooeyMorphTextProps> = ({
  phrases,
  className = '',
  dwellMs = 3400,
  morphMs = 1150,
}) => {
  const { reducedMotion } = useLenis();
  const rawId = useId();
  const filterId = `gooey-morph-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const wrapperRef = useRef<HTMLSpanElement>(null);
  const layerARef = useRef<HTMLSpanElement>(null);
  const layerBRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const layerA = layerARef.current;
    const layerB = layerBRef.current;

    if (!wrapper || !layerA || !layerB || phrases.length === 0) return;

    if (reducedMotion || phrases.length <= 1) {
      wrapper.style.filter = 'none';
      layerA.textContent = phrases[0];
      layerA.style.opacity = '1';
      layerA.style.filter = 'none';
      layerB.textContent = '';
      layerB.style.opacity = '0';
      layerB.style.filter = 'none';
      return;
    }

    let currentIdx = 0;
    let isVisible = true;
    let isPaused = document.hidden;
    let rafId = 0;
    let dwellTimerId = 0;
    let morphStart = 0;

    const setRestingState = () => {
      wrapper.style.filter = 'none';
      layerA.textContent = phrases[currentIdx];
      layerA.style.opacity = '1';
      layerA.style.filter = 'none';
      layerB.textContent = phrases[(currentIdx + 1) % phrases.length];
      layerB.style.opacity = '0';
      layerB.style.filter = 'none';
    };

    const clearScheduled = () => {
      if (dwellTimerId) {
        window.clearTimeout(dwellTimerId);
        dwellTimerId = 0;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const morphTick = (now: number) => {
      rafId = 0;
      if (isPaused || !isVisible) {
        setRestingState();
        return;
      }

      const elapsed = now - morphStart;
      const rawT = Math.min(1, elapsed / morphMs);
      const eased =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      const outBlur = (eased * 7.5).toFixed(2);
      const outOpacity = Math.pow(Math.max(0, 1 - eased), 0.55).toFixed(3);
      const inBlur = ((1 - eased) * 7.5).toFixed(2);
      const inOpacity = Math.pow(Math.max(0, eased), 0.55).toFixed(3);

      layerA.style.filter = `blur(${outBlur}px)`;
      layerA.style.opacity = outOpacity;
      layerB.style.filter = `blur(${inBlur}px)`;
      layerB.style.opacity = inOpacity;

      if (rawT < 1) {
        rafId = requestAnimationFrame(morphTick);
      } else {
        currentIdx = (currentIdx + 1) % phrases.length;
        setRestingState();
        scheduleDwell();
      }
    };

    const startMorph = () => {
      if (isPaused || !isVisible) return;
      const nextIdx = (currentIdx + 1) % phrases.length;
      layerA.textContent = phrases[currentIdx];
      layerB.textContent = phrases[nextIdx];
      wrapper.style.filter = `url(#${filterId})`;
      morphStart = performance.now();
      rafId = requestAnimationFrame(morphTick);
    };

    const scheduleDwell = () => {
      clearScheduled();
      if (isPaused || !isVisible) return;
      dwellTimerId = window.setTimeout(() => {
        dwellTimerId = 0;
        startMorph();
      }, dwellMs);
    };

    const syncPlayback = () => {
      const shouldPause = document.hidden || !isVisible;
      if (shouldPause === isPaused) return;
      isPaused = shouldPause;
      if (isPaused) {
        clearScheduled();
        setRestingState();
      } else {
        scheduleDwell();
      }
    };

    setRestingState();
    if (!isPaused && isVisible) {
      scheduleDwell();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          syncPlayback();
        }
      },
      { threshold: 0 }
    );
    observer.observe(wrapper);
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      clearScheduled();
    };
  }, [phrases, dwellMs, morphMs, reducedMotion, filterId]);

  if (!phrases.length) return null;

  if (reducedMotion || phrases.length <= 1) {
    return <p className={className}>{phrases[0]}</p>;
  }

  return (
    <p className={`relative ${className}`}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id={filterId}
            x="-12%"
            y="-30%"
            width="124%"
            height="160%"
          >
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
            />
          </filter>
        </defs>
      </svg>

      <span
        ref={wrapperRef}
        className="inline-grid place-items-center"
      >
        <span
          ref={layerARef}
          className="col-start-1 row-start-1 will-change-[filter,opacity]"
        >
          {phrases[0]}
        </span>
        <span
          ref={layerBRef}
          aria-hidden="true"
          className="col-start-1 row-start-1 will-change-[filter,opacity]"
          style={{ opacity: 0 }}
        >
          {phrases[1 % phrases.length]}
        </span>
      </span>
    </p>
  );
};
