import React, { useEffect, useRef } from 'react';
import { CURATED_PLATES } from '../data/gallery';
import { subscribeGlobalScroll, useLenis } from '../hooks/useLenis';
import { IMAGE_STEP_COUNT } from './DisintegrationFilterDefs';
import { GooeyMorphText } from './GooeyMorphText';

const HERO_MORPH_PHRASES = [
  'Study of Form, Code & Permanence',
  'Multimedia Art & AI-Built Systems',
  'When an Idea Is Worth Making, Build It',
] as const;

interface HeroProps {
  onOpenHeroPlate: (plateId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenHeroPlate }) => {
  const heroPlate = CURATED_PLATES[0];
  const { scrollTo, reducedMotion } = useLenis();

  const sectionRef = useRef<HTMLElement>(null);
  const emblemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    const emblem = emblemRef.current;
    if (!sec || !emblem) return;

    if (reducedMotion) {
      emblem.style.filter = 'none';
      emblem.style.transform = 'none';
      emblem.style.opacity = '1';
      return;
    }

    let rafId = 0;
    let isVisible = true;
    let lastFilter = '';
    let lastOpacity = '';
    let lastTransform = '';

    const update = () => {
      rafId = 0;
      if (!isVisible) return;

      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const scrollProgress = Math.max(0, Math.min(1, -rect.top / (vh * 0.85)));

      let nextFilter: string;
      let nextTransform: string;
      let nextOpacity: string;

      if (scrollProgress <= 0.02) {
        nextFilter = 'none';
        nextTransform = 'none';
        nextOpacity = '1';
      } else {
        const step = Math.min(
          IMAGE_STEP_COUNT,
          Math.max(1, Math.ceil(scrollProgress * IMAGE_STEP_COUNT))
        );
        nextFilter = `url(#disintegrate-${step})`;
        const ty = -scrollProgress * 24;
        const scale = 1 + scrollProgress * 0.04;
        const opacity = 1 - scrollProgress * 0.82;
        nextTransform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        nextOpacity = opacity.toFixed(3);
      }

      if (lastFilter !== nextFilter) {
        emblem.style.filter = nextFilter;
        lastFilter = nextFilter;
      }
      if (lastTransform !== nextTransform) {
        emblem.style.transform = nextTransform;
        lastTransform = nextTransform;
      }
      if (lastOpacity !== nextOpacity) {
        emblem.style.opacity = nextOpacity;
        lastOpacity = nextOpacity;
      }
    };

    const scheduleUpdate = () => {
      if (!isVisible || rafId) return;
      rafId = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          if (isVisible) {
            scheduleUpdate();
          } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );

    observer.observe(sec);
    const unsubscribeScroll = subscribeGlobalScroll(scheduleUpdate);
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    scheduleUpdate();

    return () => {
      observer.disconnect();
      unsubscribeScroll();
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <section
      id="sanctuary"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-black px-5 pt-20 pb-6 md:px-12 md:pt-20 md:pb-7"
    >
      {/* Top Specimen Header Rule */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between border-b border-white/10 pb-3 font-mono text-[10px] tracking-[0.22em] text-[#7B7B82] uppercase sm:tracking-[0.26em]">
        <span>NEIL ALBERT GERMIO · MIGHTIEST</span>
        <span className="hidden sm:inline">
          MULTIMEDIA ARTIST · PRODUCT BUILDER · 2026
        </span>
      </div>

      {/* Centerpiece: Stationary 32-Bit Brushed Chrome Crest Render */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4">
        <div
          ref={emblemRef}
          onClick={() => onOpenHeroPlate(heroPlate.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenHeroPlate(heroPlate.id);
            }
          }}
          data-cursor="INSPECT"
          aria-label="Inspect MIGHTIEST Chrome Crest in Lightbox"
          className="group relative aspect-[16/9] w-[min(95vw,calc(62vh*16/9),1380px)] cursor-pointer select-none focus:outline-none"
          style={{ willChange: 'transform, opacity, filter' }}
        >
          <div className="relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.015]">
            <img
              src={heroPlate.media.sources.w1600}
              srcSet={`${heroPlate.media.sources.w480} 480w, ${heroPlate.media.sources.w960} 960w, ${heroPlate.media.sources.w1600} 1600w${
                heroPlate.media.sources.w2400 ? `, ${heroPlate.media.sources.w2400} 2400w` : ''
              }`}
              sizes="(max-width: 640px) 95vw, 90vw"
              width={heroPlate.media.width}
              height={heroPlate.media.height}
              alt="MIGHTIEST — Brushed Chrome Gothic Crest"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-contain drop-shadow-[0_14px_42px_rgba(255,255,255,0.08)]"
            />

            {/* Alpha-Masked Specular Sheen — illuminates only the crest metal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              style={{
                maskImage: `url(${heroPlate.media.sources.w1600})`,
                WebkitMaskImage: `url(${heroPlate.media.sources.w1600})`,
                maskSize: '100% 100%',
                WebkitMaskSize: '100% 100%',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
              }}
            >
              <div
                className="masked-sheen-bar h-full w-[40%]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0.48) 50%, rgba(255,255,255,0.08) 62%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </div>

        <GooeyMorphText
          phrases={HERO_MORPH_PHRASES}
          className="mt-4 text-center font-serif text-sm tracking-[0.14em] text-[#8E8E93] italic sm:tracking-[0.18em] md:text-base"
        />
      </div>

      {/* Bottom Archival Caption + Navigation CTAs */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-end">
        <div className="font-serif leading-snug text-[#EAEAE6]">
          <p className="text-sm tracking-[0.12em] text-white uppercase">
            MIGHTIEST
          </p>
          <p className="mt-0.5 text-xs italic text-[#8E8E93]">
            Neil Albert Germio · 2026
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center justify-start gap-2 sm:w-auto sm:justify-end sm:gap-3">
          <button
            type="button"
            onClick={() => scrollTo('#engineering', -12)}
            data-cursor="WORK"
            className="border border-white/35 bg-white px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-black uppercase transition-colors hover:bg-transparent hover:text-white sm:px-4 sm:tracking-[0.22em]"
          >
            SHIPPED SOFTWARE
          </button>

          <button
            type="button"
            onClick={() => scrollTo('#archive', -12)}
            data-cursor="ARCHIVE"
            className="border border-white/25 px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black sm:px-4 sm:tracking-[0.22em]"
          >
            VISUAL ARCHIVE
          </button>

          <button
            type="button"
            onClick={() => scrollTo('#engineering', -12)}
            aria-label="Scroll to Shipped Software"
            className="group hidden items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-[#8E8E93] uppercase transition-colors hover:text-white sm:flex"
          >
            <span className="hidden md:inline">SCROLL TO EXPLORE</span>
            <span className="relative block h-8 w-[1px] overflow-hidden bg-white/15">
              <span className="absolute top-0 left-0 h-3 w-full animate-bounce bg-white" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
