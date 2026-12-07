import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { getMediaAsset, PORTRAIT_MEDIA, type MediaAsset } from '../data/gallery';
import { subscribeGlobalScroll, useLenis } from '../hooks/useLenis';
import { useScrollLock } from '../hooks/useScrollLock';

interface NavbarProps {
  activeSection: string;
  onOpenPlate?: (plateId: string) => void;
  onReplayIntro: () => void;
}

type PreviewKind = 'image' | 'manifesto' | 'archive-grid' | 'inquire';

interface CurtainMenuItem {
  num: string;
  label: string;
  sub: string;
  target: string;
  fig: string;
  title: string;
  subtitle: string;
  circa: string;
  kind: PreviewKind;
  media?: MediaAsset;
  isTransparent?: boolean;
  alignTop?: boolean;
}

const MANIFESTO_PREVIEW_PILLARS = [
  { code: '01 / ARCHITECTURE', headline: 'Systems outlast surface.' },
  { code: '02 / REDUCTION', headline: 'Contrast is the first filter.' },
  { code: '03 / WORKFLOW', headline: 'AI-assisted craft, human intent.' },
] as const;

const ARCHIVE_MOSAIC_TILES = [
  {
    label: '01 · 3D',
    asset: getMediaAsset('ferrari-599-hero'),
  },
  {
    label: '02 · PRODUCT',
    asset: getMediaAsset('kolashots-intro'),
  },
  {
    label: '03 · DESIGN',
    asset: getMediaAsset('revive-dr-glasper'),
  },
  {
    label: '04 · ILLUS.',
    asset: getMediaAsset('illus-silksong'),
  },
] as const;

const INQUIRE_CREST = getMediaAsset('mightyiest-forged');

const MENU_ITEMS: CurtainMenuItem[] = [
  {
    num: '01',
    label: 'SANCTUARY',
    sub: 'Chrome Crest & Focused Monograph',
    target: '#sanctuary',
    fig: 'I · SANCTUARY',
    title: 'MIGHTIEST INSIGNIA',
    subtitle: 'Brushed Chrome Crest Centerpiece',
    circa: '2026',
    kind: 'image',
    media: getMediaAsset('mightyiest-crest-render'),
    isTransparent: true,
  },
  {
    num: '02',
    label: 'ENGINEERING',
    sub: 'Shipped Software, Native Tools & Systems',
    target: '#engineering',
    fig: 'II · ENGINEERING',
    title: 'SHIPPED SOFTWARE',
    subtitle: 'AutoCaption · TapTap · TrueHour · Daily Wisdom',
    circa: '2026',
    kind: 'image',
    media: getMediaAsset('software-autocaption'),
    alignTop: true,
  },
  {
    num: '03',
    label: 'MANIFESTO',
    sub: 'Architecture, Reduction & AI-Assisted Craft',
    target: '#manifesto',
    fig: 'III · MANIFESTO',
    title: 'DESIGN PRINCIPLES',
    subtitle: 'Architecture, Reduction & Craft',
    circa: '2026',
    kind: 'manifesto',
  },
  {
    num: '04',
    label: 'ARCHIVE',
    sub: 'Motion Reels, 3D Lookdev & Specimen Plates',
    target: '#archive',
    fig: 'IV · ARCHIVE',
    title: 'SELECTED WORKS & REELS',
    subtitle: '16 Series · 47 Specimen Plates',
    circa: '2025–2026',
    kind: 'archive-grid',
  },
  {
    num: '05',
    label: 'PRACTICE',
    sub: 'Neil Albert Germio · Bio & Chronology',
    target: '#practice',
    fig: 'V · PRACTICE',
    title: 'NEIL ALBERT GERMIO',
    subtitle: 'Multimedia Artist & Product Builder',
    circa: '2026',
    kind: 'image',
    media: PORTRAIT_MEDIA,
    alignTop: true,
  },
  {
    num: '06',
    label: 'INQUIRE',
    sub: 'Direct Contact, GitHub & Archival Links',
    target: '#inquire',
    fig: 'VI · INQUIRE',
    title: 'DIRECT CONTACT',
    subtitle: 'Commissions, Builds & Links',
    circa: '2026',
    kind: 'inquire',
  },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onReplayIntro,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const { scrollTo } = useLenis();

  useScrollLock(menuOpen);

  useEffect(() => {
    const updateProgress = (scroll: number) => {
      if (!progressBarRef.current) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scroll / maxScroll)) : 0;
      progressBarRef.current.style.transform = `scaleX(${progress})`;
    };

    updateProgress(window.scrollY);
    const unsubscribe = subscribeGlobalScroll(({ scroll }) => {
      updateProgress(scroll);
    });
    const onResize = () => updateProgress(window.scrollY);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const matchIdx = MENU_ITEMS.findIndex((item) => activeSection.includes(item.label));
    setHoveredIdx(matchIdx >= 0 ? matchIdx : 0);
  }, [menuOpen, activeSection]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const navigateTo = (target: string) => {
    setMenuOpen(false);
    setTimeout(() => {
      scrollTo(target, -12);
    }, 180);
  };

  const activePreview = MENU_ITEMS[hoveredIdx] ?? MENU_ITEMS[0];

  return (
    <>
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-white/10 bg-black/75 backdrop-blur-md">
        <div className="mx-auto flex h-[57px] max-w-[1440px] items-center justify-between px-5 md:px-10">
          {/* Brand + Live Section Indicator */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => scrollTo('#sanctuary')}
              className="group flex items-center gap-2.5 text-left focus:outline-none"
              data-cursor="APEX"
            >
              <span className="font-engraved text-sm tracking-[0.26em] text-white transition-opacity group-hover:opacity-75">
                MIGHTIEST
              </span>
              <span className="text-[10px] text-white/35">†</span>
            </button>
            <span className="hidden h-3 w-[1px] bg-white/15 sm:inline-block" />
            <span className="hidden font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase sm:inline-block">
              {activeSection}
            </span>
          </div>

          {/* Minimal Desktop Nav */}
          <nav className="hidden items-center gap-6 lg:gap-8 md:flex" aria-label="Primary Navigation">
            {[
              { label: 'SOFTWARE', target: '#engineering', matchKey: 'ENGINEERING' },
              { label: 'MANIFESTO', target: '#manifesto', matchKey: 'MANIFESTO' },
              { label: 'ARCHIVE', target: '#archive', matchKey: 'ARCHIVE' },
              { label: 'PRACTICE', target: '#practice', matchKey: 'PRACTICE' },
              { label: 'INQUIRE', target: '#inquire', matchKey: 'INQUIRE' },
            ].map((item) => {
              const isActive = activeSection.includes(item.matchKey);
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => scrollTo(item.target, -12)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group relative py-1 font-mono text-[11px] tracking-[0.2em] transition-colors lg:tracking-[0.22em] ${
                    isActive ? 'text-white' : 'text-[#A6A6AB] hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1px] w-full bg-white transition-transform duration-300 ease-out ${
                      isActive
                        ? 'origin-left scale-x-100'
                        : 'origin-right scale-x-0 group-hover:origin-left group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Menu Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation curtain' : 'Open navigation curtain'}
            data-cursor="MENU"
            className="flex items-center gap-2 border border-white/15 bg-black/50 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.24em] text-white transition-colors hover:border-white/60 hover:bg-white hover:text-black"
          >
            <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
            <span className="text-[9px]">{menuOpen ? '×' : '≡'}</span>
          </button>
        </div>

        {/* Scroll-progress hairline */}
        <div
          ref={progressBarRef}
          aria-hidden="true"
          style={{ transform: 'scaleX(0)' }}
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1px] origin-left bg-white/75 will-change-transform"
        />
      </header>

      {/* Full-screen Liquid Obsidian Curtain Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.96 }}
            animate={{
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              transition: { duration: 0.72, ease: [0.19, 1, 0.22, 1] },
            }}
            exit={{
              clipPath: 'inset(0% 0% 100% 0%)',
              opacity: 0.96,
              transition: { duration: 0.52, ease: [0.19, 1, 0.22, 1] },
            }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#030303] px-6 pt-16 pb-8 md:px-14 md:pt-20 md:pb-10"
            role="dialog"
            aria-modal="true"
            aria-label="Archive Navigation"
          >
            {/* Curtain top bar */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-mono text-[10px] tracking-[0.28em] text-[#8E8E93] uppercase">
                NAVIGATION · 2026
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="border border-white/25 px-3 py-1 font-mono text-[10px] tracking-[0.24em] text-white transition-colors hover:bg-white hover:text-black"
              >
                [ESC] CLOSE
              </button>
            </div>

            {/* Split Editorial Links + Floating Specimen Preview */}
            <div className="my-auto grid grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12">
              <div className="flex flex-col divide-y divide-white/10 lg:col-span-7">
                {MENU_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.num}
                    type="button"
                    initial={{ opacity: 0, y: 26 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        delay: 0.12 + idx * 0.05,
                        duration: 0.55,
                        ease: [0.19, 1, 0.22, 1],
                      },
                    }}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => navigateTo(item.target)}
                    data-cursor="OPEN"
                    className="group flex items-baseline justify-between py-3.5 text-left transition-colors hover:pl-3 md:py-4"
                  >
                    <div className="flex items-baseline gap-5 md:gap-8">
                      <span className="font-mono text-xs tracking-[0.2em] text-[#626268] group-hover:text-white">
                        {item.num}
                      </span>
                      <div>
                        <span className="block font-serif text-3xl font-light tracking-[-0.02em] text-white/85 transition-colors group-hover:text-white sm:text-4xl md:text-5xl">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block font-serif text-xs italic text-[#7B7B82] group-hover:text-[#A6A6AB] sm:text-sm">
                          {item.sub}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-xs tracking-[0.2em] text-[#626268] opacity-0 transition-opacity group-hover:text-white group-hover:opacity-100">
                      ENTER →
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Desktop Specimen Preview Plate */}
              <div className="hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end">
                <div className="w-full max-w-[360px] border border-white/15 bg-black p-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePreview.num}
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.32, ease: [0.19, 1, 0.22, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => navigateTo(activePreview.target)}
                        data-cursor="OPEN"
                        className="group block w-full overflow-hidden bg-black text-left focus:outline-none"
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden bg-black">
                          {activePreview.kind === 'image' && activePreview.media && (
                            <img
                              src={activePreview.media.sources.w960}
                              alt={activePreview.title}
                              className={`h-full w-full ${
                                activePreview.isTransparent
                                  ? 'object-contain p-5'
                                  : `object-cover ${
                                      activePreview.alignTop ? 'object-top' : 'object-center'
                                    } grayscale contrast-[1.06] transition-[filter] duration-500 group-hover:grayscale-0 group-hover:contrast-100`
                              }`}
                            />
                          )}

                          {activePreview.kind === 'manifesto' && (
                            <div className="flex h-full w-full flex-col justify-between border border-white/10 bg-[#040404] p-5">
                              <span className="font-mono text-[9px] tracking-[0.24em] text-[#7B7B82] uppercase">
                                THREE CORE PILLARS
                              </span>
                              <div className="divide-y divide-white/10">
                                {MANIFESTO_PREVIEW_PILLARS.map((pillar) => (
                                  <div key={pillar.code} className="py-3 first:pt-0 last:pb-0">
                                    <p className="font-mono text-[8px] tracking-[0.22em] text-[#626268] uppercase">
                                      {pillar.code}
                                    </p>
                                    <p className="mt-1 font-serif text-lg leading-snug font-light text-white">
                                      {pillar.headline}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              <span className="font-mono text-[9px] tracking-[0.22em] text-[#A6A6AB] uppercase">
                                ENTER SECTION →
                              </span>
                            </div>
                          )}

                          {activePreview.kind === 'archive-grid' && (
                            <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-px border border-white/10 bg-white/15">
                              {ARCHIVE_MOSAIC_TILES.map((tile) => (
                                <div key={tile.label} className="relative overflow-hidden bg-black">
                                  <img
                                    src={tile.asset.sources.w480}
                                    alt={tile.label}
                                    className="h-full w-full object-cover object-top grayscale contrast-[1.06] transition-[filter] duration-500 group-hover:grayscale-0 group-hover:contrast-100"
                                  />
                                  <span className="absolute right-1.5 bottom-1.5 bg-black/85 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.16em] text-[#D4D4D8] uppercase">
                                    {tile.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {activePreview.kind === 'inquire' && (
                            <div className="flex h-full w-full flex-col justify-between border border-white/10 bg-[#040404] p-5">
                              <img
                                src={INQUIRE_CREST.sources.w480}
                                alt="MIGHTIEST"
                                className="h-14 w-auto self-start object-contain opacity-85"
                              />
                              <div>
                                <p className="font-mono text-[9px] tracking-[0.24em] text-[#7B7B82] uppercase">
                                  INQUIRIES &amp; COMMISSIONS
                                </p>
                                <p className="mt-2 font-serif text-2xl leading-tight font-light text-white">
                                  Build, Direct, or Collaborate.
                                </p>
                              </div>
                              <div className="space-y-1 border-t border-white/10 pt-3 font-mono text-[9px] tracking-[0.18em] text-[#A6A6AB]">
                                <p className="text-white">DIRECT INQUIRY FORM</p>
                                <p>github.com/Mightyiest</p>
                                <p className="text-[#7B7B82]">RESPONSE DIRECTLY FROM NEIL</p>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="mt-4 border-t border-white/10 pt-3 font-serif text-[#EAEAE6]">
                          <p className="text-xs italic text-[#A6A6AB]">{activePreview.fig}</p>
                          <p className="mt-0.5 text-sm tracking-[0.08em] text-white uppercase">
                            {activePreview.title}
                          </p>
                          <p className="text-xs italic text-[#8E8E93]">
                            {activePreview.subtitle} · {activePreview.circa}
                          </p>
                        </div>
                      </button>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Bottom Keyboard Legend + Replay Intro Trigger */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.2em] text-[#626268] uppercase">
              <span>← / → NAVIGATE · Z ZOOM · I INFO · V DARKROOM</span>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  scrollTo('#sanctuary');
                  setTimeout(onReplayIntro, 240);
                }}
                className="flex items-center gap-2 border border-white/20 px-3 py-1.5 text-[#D4D4D8] transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                <RotateCcw className="h-3 w-3" />
                <span>REPLAY INTRO</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
