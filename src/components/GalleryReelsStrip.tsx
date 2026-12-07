import React from 'react';
import { Play } from 'lucide-react';
import type { MotionReel } from '../data/reels';
import { buildPlateSrcSet } from '../utils/plateMedia';
import { ScrollFocusBlock } from './ScrollFocusBlock';

interface GalleryReelsStripProps {
  reels: MotionReel[];
  onOpenReel?: (reelId: string) => void;
}

const WORKFLOW_TOOL_TAGS = [
  'ANTIGRAVITY IDE',
  'GOOGLE FLOW',
  'NANO BANANA 2.1',
  'OMNI 1.2',
  'KLING',
  'ADOBE FIREFLY',
  'ELEVENLABS',
  'ADOBE AFTER EFFECTS 2027',
  'ADOBE PREMIERE PRO 2027',
] as const;

const ReelCell: React.FC<{
  reel: MotionReel;
  onOpenReel?: (reelId: string) => void;
  aspectClass?: string;
  className?: string;
  sizes?: string;
}> = ({
  reel,
  onOpenReel,
  aspectClass = 'aspect-video',
  className = '',
  sizes = '(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 320px',
}) => {
  const isSlot = reel.sourceType === 'slot' || !reel.poster;

  return (
    <button
      type="button"
      onClick={() => onOpenReel?.(reel.id)}
      data-cursor="PLAY"
      className={`group relative flex w-full flex-col justify-between bg-black p-3 text-left transition-colors hover:bg-[#080808] focus:outline-none ${className}`}
    >
      <div
        className={`relative ${aspectClass} w-full overflow-hidden border border-white/10 bg-black`}
      >
        {isSlot ? (
          <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-white/15 bg-[#050505] p-3 text-center">
            <span className="font-mono text-[9px] tracking-[0.24em] text-[#A6A6AB] uppercase">
              GENAI COMMERCIAL SLOT
            </span>
            <span className="mt-1 font-serif text-xs italic text-[#7B7B82]">
              AI-Directed Ad Cut Ready
            </span>
          </div>
        ) : (
          <img
            src={reel.poster!.sources.w480}
            srcSet={buildPlateSrcSet(reel.poster!.sources, true)}
            sizes={sizes}
            alt={`${reel.title} reel preview`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-105 group-hover:grayscale-0 group-hover:contrast-100"
          />
        )}

        <span className="absolute right-2 bottom-2 flex items-center gap-1 border border-white/30 bg-black/85 px-2 py-1 font-mono text-[9px] tracking-[0.2em] text-white uppercase transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
          <Play className="h-2.5 w-2.5 fill-current" />
          <span>{isSlot ? 'SLOT' : 'PLAY'}</span>
        </span>
      </div>

      <div className="mt-2.5">
        <p className="truncate font-serif text-xs tracking-[0.07em] text-white uppercase">
          {reel.title}
        </p>
        <p className="truncate font-serif text-[11px] italic text-[#8E8E93]">
          {reel.subtitle}
        </p>
      </div>
    </button>
  );
};

/** Motion & GenAI Reels showcase strip above the archive filter bar. */
export const GalleryReelsStrip: React.FC<GalleryReelsStripProps> = ({
  reels,
  onOpenReel,
}) => {
  const archiveReels = reels.filter((r) => r.category !== 'SOFTWARE DEMO');
  if (archiveReels.length === 0) return null;

  const carMontageReels = archiveReels.filter((r) => r.category === 'AUTOMOTIVE 3D');
  const clientReels = archiveReels.filter((r) => r.category === 'CLIENT REELS');
  const genaiKeynote = archiveReels.filter((r) => r.category === 'GENAI LONG FORM');
  const genaiCommercials = archiveReels.filter((r) => r.category === 'GENAI COMMERCIAL');
  const genaiShorts = archiveReels.filter((r) => r.category === 'GENAI SHORTS');

  const leadKeynote = genaiKeynote[0];
  const genaiTotal = genaiKeynote.length + genaiCommercials.length + genaiShorts.length;

  return (
    <div className="mt-10 border-t border-white/10 pt-6 text-left">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
        <span>MOTION &amp; GENAI REELS</span>
        <span>{String(archiveReels.length).padStart(2, '0')} PLAYABLE CUTS</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {carMontageReels.length > 0 && (
          <ScrollFocusBlock
            strength="liquid"
            className="border border-white/15 bg-[#040404]"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#070707] px-4 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
              <span className="text-[#D4D4D8]">CAR MONTAGE · 3D AUTOMOTIVE</span>
              <span className="text-[#7B7B82]">
                {String(carMontageReels.length).padStart(2, '0')} CUTS
              </span>
            </div>
            <div className="grid grid-cols-1 gap-px bg-white/12 sm:grid-cols-2">
              {carMontageReels.map((reel) => (
                <ReelCell key={reel.id} reel={reel} onOpenReel={onOpenReel} />
              ))}
            </div>
          </ScrollFocusBlock>
        )}

        {clientReels.length > 0 && (
          <ScrollFocusBlock
            strength="liquid"
            className="border border-white/15 bg-[#040404]"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#070707] px-4 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
              <span className="text-[#D4D4D8]">CLIENT 3D REELS · REVIVE DENTAL</span>
              <span className="text-[#7B7B82]">
                {String(clientReels.length).padStart(2, '0')} CUTS
              </span>
            </div>
            <div className="grid grid-cols-1 gap-px bg-white/12 sm:grid-cols-2">
              {clientReels.map((reel, idx) => {
                const isWideTail = clientReels.length === 3 && idx === 2;
                return (
                  <ReelCell
                    key={reel.id}
                    reel={reel}
                    onOpenReel={onOpenReel}
                    className={isWideTail ? 'sm:col-span-2' : ''}
                    aspectClass={isWideTail ? 'aspect-video sm:aspect-[32/9]' : 'aspect-video'}
                    sizes={
                      isWideTail
                        ? '(max-width: 640px) 92vw, (max-width: 1024px) 90vw, 640px'
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </ScrollFocusBlock>
        )}
      </div>

      {genaiTotal > 0 && (
        <ScrollFocusBlock
          strength="liquid"
          className="mt-6 border border-white/15 bg-[#040404]"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 bg-[#070707] px-4 py-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[#D4D4D8]">GENAI COMMERCIAL &amp; AI PRODUCTION</span>
              <span className="text-[9px] text-[#7B7B82]">
                STITCHED, ENHANCED &amp; DIRECTED · ADOBE AFTER EFFECTS &amp; PREMIERE PRO 2027
              </span>
            </div>
            <span className="text-[#7B7B82]">
              {String(genaiTotal).padStart(2, '0')} PLAYABLE CUTS
            </span>
          </div>

          <div className="grid grid-cols-1 border-b border-white/12 lg:grid-cols-12">
            {leadKeynote && (
              <div className="border-b border-white/12 lg:col-span-7 lg:border-r lg:border-b-0">
                <button
                  type="button"
                  onClick={() => onOpenReel?.(leadKeynote.id)}
                  data-cursor="PLAY"
                  className="group relative flex h-full w-full flex-col justify-between bg-black p-4 text-left transition-colors hover:bg-[#080808] focus:outline-none sm:p-5"
                >
                  <div className="relative aspect-video w-full overflow-hidden border border-white/10 bg-black">
                    {leadKeynote.poster && (
                      <img
                        src={leadKeynote.poster.sources.w960}
                        srcSet={buildPlateSrcSet(leadKeynote.poster.sources, true)}
                        sizes="(max-width: 1024px) 92vw, 56vw"
                        alt={`${leadKeynote.title} reel preview`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover grayscale contrast-[1.06] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.03] group-hover:grayscale-0 group-hover:contrast-100"
                      />
                    )}
                    <span className="absolute top-3 left-3 border border-white/20 bg-black/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.22em] text-[#D4D4D8] uppercase">
                      {leadKeynote.code} · {leadKeynote.category}
                    </span>
                    <span className="absolute right-3 bottom-3 flex items-center gap-1.5 border border-white/30 bg-black/85 px-2.5 py-1 font-mono text-[9px] tracking-[0.22em] text-white uppercase transition-colors group-hover:border-white group-hover:bg-white group-hover:text-black">
                      <Play className="h-2.5 w-2.5 fill-current" />
                      <span>PLAY</span>
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="font-serif text-sm tracking-[0.08em] text-white uppercase sm:text-base">
                        {leadKeynote.title}
                      </p>
                      <p className="mt-0.5 font-serif text-xs italic text-[#8E8E93]">
                        {leadKeynote.subtitle}
                      </p>
                    </div>
                    <span className="font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
                      16:9 KEYNOTE FILM
                    </span>
                  </div>
                </button>
              </div>
            )}

            <div className="flex flex-col justify-between bg-black p-5 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
                  <span className="text-[#D4D4D8]">AI PRODUCTION WORKFLOW</span>
                  <span className="text-[#7B7B82]">PIPELINE SPEC</span>
                </div>

                <h4 className="mt-4 font-serif text-base tracking-[0.07em] text-white uppercase">
                  Character-Locked &amp; Registry-Driven Direction
                </h4>

                <p className="mt-3 font-serif text-xs leading-relaxed text-[#A6A6AB]">
                  Scene-to-scene continuity is engineered inside{' '}
                  <span className="text-white">Antigravity IDE</span> through a
                  Git-tracked Markdown{' '}
                  <span className="font-mono text-[11px] text-[#D4D4D8]">
                    ASSET_REGISTRY.md
                  </span>{' '}
                  that locks character morphology, wardrobe, camera angles, and
                  key lighting before a single frame is generated.
                </p>

                <p className="mt-2.5 font-serif text-xs leading-relaxed text-[#8E8E93]">
                  Custom prompt-compiler and script-pacing helper skills drive
                  multi-model generation across Google Flow, Nano Banana 2.1,
                  Omni 1.2, Kling, and Adobe Firefly, before every cut is{' '}
                  <span className="text-[#D4D4D8]">
                    stitched, enhanced, and directed in Adobe After Effects &amp;
                    Premiere Pro 2027
                  </span>{' '}
                  with synchronized voiceover and editorial pacing.
                </p>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <span className="block font-mono text-[9px] tracking-[0.22em] text-[#7B7B82] uppercase">
                  ACTIVE STACK
                </span>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {WORKFLOW_TOOL_TAGS.map((tool) => (
                    <span
                      key={tool}
                      className="border border-white/15 bg-[#060606] px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {genaiCommercials.length > 0 && (
            <div className="border-b border-white/12">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 bg-[#060606] px-4 py-2 font-mono text-[9px] tracking-[0.22em] uppercase">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-[#B8B8BE]">
                    ROSELUXE // GENAI COMMERCIAL DRAFTS
                  </span>
                  <span className="text-[#7B7B82]">
                    STITCHED, ENHANCED &amp; DIRECTED · ADOBE AFTER EFFECTS &amp; PREMIERE PRO 2027
                  </span>
                </div>
                <span className="text-[#7B7B82]">
                  {String(genaiCommercials.length).padStart(2, '0')} CUTS
                </span>
              </div>
              <div className="grid grid-cols-1 gap-px bg-white/12 sm:grid-cols-3">
                {genaiCommercials.map((reel) => (
                  <ReelCell
                    key={reel.id}
                    reel={reel}
                    onOpenReel={onOpenReel}
                    aspectClass="aspect-[3/4]"
                    sizes="(max-width: 640px) 92vw, 33vw"
                  />
                ))}
              </div>
            </div>
          )}

          {genaiShorts.length > 0 && (
            <div>
              <div className="flex items-center justify-between border-b border-white/10 bg-[#060606] px-4 py-2 font-mono text-[9px] tracking-[0.22em] uppercase">
                <span className="text-[#B8B8BE]">
                  REVIVE DENTAL // CHARACTER-LOCKED AI SHORTS
                </span>
                <span className="text-[#7B7B82]">
                  {String(genaiShorts.length).padStart(2, '0')} CUTS
                </span>
              </div>
              <div className="grid grid-cols-2 gap-px bg-white/12 sm:grid-cols-3 lg:grid-cols-5">
                {genaiShorts.map((reel, idx) => {
                  const isTail = genaiShorts.length === 5 && idx === 4;
                  return (
                    <ReelCell
                      key={reel.id}
                      reel={reel}
                      onOpenReel={onOpenReel}
                      className={isTail ? 'col-span-2 sm:col-span-2 lg:col-span-1' : ''}
                      aspectClass={
                        isTail ? 'aspect-[16/10] sm:aspect-[3/2] lg:aspect-[3/4]' : 'aspect-[3/4]'
                      }
                      sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 20vw"
                    />
                  );
                })}
              </div>
            </div>
          )}
        </ScrollFocusBlock>
      )}
    </div>
  );
};
