import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Film, X } from 'lucide-react';
import type { MotionReel } from '../data/reels';
import { useScrollLock } from '../hooks/useScrollLock';

interface VideoReelModalProps {
  reel: MotionReel | null;
  onClose: () => void;
}

export const VideoReelModal: React.FC<VideoReelModalProps> = ({
  reel,
  onClose,
}) => {
  useScrollLock(Boolean(reel));

  useEffect(() => {
    if (!reel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reel, onClose]);

  const isVertical = reel?.aspect === '9:16';

  return (
    <AnimatePresence>
      {reel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.32, ease: [0.19, 1, 0.22, 1] },
          }}
          exit={{
            opacity: 0,
            transition: { duration: 0.24, ease: [0.19, 1, 0.22, 1] },
          }}
          onClick={onClose}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={`Motion Reel Cinema: ${reel.title}`}
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-black/96 backdrop-blur-md"
        >
          {/* Top Cinema Header Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#040404]/95 px-4 py-3 backdrop-blur-md md:px-8"
          >
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.22em] text-[#A6A6AB] uppercase">
              <span className="text-white">{reel.title}</span>
              <span className="text-white/25">·</span>
              <span className="text-[#8E8E93]">{reel.category}</span>
            </div>

            <div className="flex items-center gap-2">
              {reel.externalUrl && (
                <a
                  href={reel.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="LIVE"
                  className="inline-flex items-center gap-1.5 border border-white/20 bg-black px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:text-white"
                >
                  <span>OPEN EXTERNAL SOURCE</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              )}

              <button
                type="button"
                onClick={onClose}
                data-cursor="CLOSE"
                aria-label="Close cinema player"
                className="flex items-center gap-1.5 border border-white/25 bg-black px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:bg-white hover:text-black"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">CLOSE</span>
              </button>
            </div>
          </div>

          {/* Center Aspect-Adaptive Stage */}
          <div className="flex flex-1 items-center justify-center px-4 py-6 md:px-10 md:py-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { duration: 0.36, ease: [0.19, 1, 0.22, 1] },
              }}
              exit={{
                opacity: 0,
                scale: 0.985,
                transition: { duration: 0.2, ease: [0.19, 1, 0.22, 1] },
              }}
              onClick={(e) => e.stopPropagation()}
              className={`corner-brackets relative overflow-hidden border border-white/15 bg-[#040404] ${
                isVertical
                  ? 'mx-auto aspect-[9/16] h-[68vh] max-h-[75vh] w-auto max-w-[calc(100vw-2rem)] sm:h-[75vh]'
                  : 'aspect-video w-full max-w-5xl'
              }`}
            >
              {reel.sourceType === 'youtube' && reel.embedUrl && (
                <iframe
                  src={reel.embedUrl}
                  title={reel.title}
                  className="h-full w-full border-0 bg-black"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}

              {reel.sourceType === 'gdrive' && reel.embedUrl && (
                <iframe
                  src={reel.embedUrl}
                  title={reel.title}
                  className="h-full w-full border-0 bg-black"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              )}

              {reel.sourceType === 'video' && reel.embedUrl && (
                <video
                  src={reel.embedUrl}
                  poster={reel.poster?.sources.w960}
                  controls
                  playsInline
                  autoPlay
                  className="h-full w-full bg-black object-contain"
                />
              )}

              {(reel.sourceType === 'slot' || !reel.embedUrl) && (
                <div className="flex h-full w-full flex-col justify-between bg-[#060606] p-6 sm:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase">
                    <span className="inline-flex items-center gap-2 text-white">
                      <Film className="h-3.5 w-3.5" />
                      <span>COMING SOON</span>
                    </span>
                    <span className="border border-white/20 px-2.5 py-0.5 text-[#D4D4D8]">
                      {reel.aspect}
                    </span>
                  </div>

                  <div className="my-auto py-6">
                    <h3 className="font-serif text-2xl font-light text-white sm:text-4xl">
                      {reel.title}
                    </h3>
                    <p className="mt-1 font-serif text-sm italic text-[#8E8E93] sm:text-base">
                      {reel.subtitle}
                    </p>
                    <p className="mt-4 max-w-xl font-sans text-[15px] leading-[1.45] font-normal text-[#A6A6AB] sm:text-base">
                      Coming soon — AI-directed commercial video reel combining
                      generative visuals, motion design, and sound.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-[9px] tracking-[0.2em] text-[#7B7B82] uppercase">
                    <span>ASPECT // {reel.aspect}</span>
                    <span>YEAR // {reel.circa}</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Bottom Cinema Metadata Ledger */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 border-t border-white/10 bg-[#040404]/95 px-4 py-4 backdrop-blur-md md:px-8"
          >
            <div className="mx-auto flex max-w-5xl flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-serif text-lg font-light tracking-[0.04em] text-white uppercase sm:text-xl">
                    {reel.title}
                  </h2>
                  <span className="font-serif text-xs italic text-[#8E8E93] sm:text-sm">
                    {reel.subtitle}
                  </span>
                </div>
                <p className="mt-1 max-w-2xl font-sans text-[15px] leading-[1.45] font-normal text-[#A6A6AB]">
                  {reel.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
                {reel.tools.map((tool) => (
                  <span
                    key={tool}
                    className="border border-white/15 bg-black px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase"
                  >
                    {tool}
                  </span>
                ))}
                <span className="ml-1 font-mono text-[9px] tracking-[0.2em] text-[#626268] uppercase">
                  {reel.circa}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
