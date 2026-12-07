import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import { useLenis } from '../hooks/useLenis';
import { useScrollLock } from '../hooks/useScrollLock';

export type QuoteCategory = 'stoic' | 'mindset' | 'bible' | 'quran';
type CategoryFilter = 'all' | QuoteCategory;
type FontOption = 'serif' | 'sans' | 'mono';

interface DemoQuote {
  id: string;
  text?: string;
  parts?: readonly string[];
  author: string;
  category: QuoteCategory;
}

const SAMPLE_QUOTES: readonly DemoQuote[] = [
  // Stoic (3)
  {
    id: 'stoic-1',
    text: 'You have power over your mind - not outside events. Realize this, and you will find strength.',
    author: 'Marcus Aurelius',
    category: 'stoic',
  },
  {
    id: 'stoic-2',
    text: 'The impediment to action advances action. What stands in the way becomes the way.',
    author: 'Marcus Aurelius',
    category: 'stoic',
  },
  {
    id: 'stoic-3',
    text: 'Luck is what happens when preparation meets opportunity.',
    author: 'Seneca',
    category: 'stoic',
  },

  // Mindset (3)
  {
    id: 'mindset-1',
    text: 'Work hard in silence. Let success make the noise.',
    author: 'Frank Ocean',
    category: 'mindset',
  },
  {
    id: 'mindset-2',
    text: "Don't stop when you're tired. Stop when you're done.",
    author: 'David Goggins',
    category: 'mindset',
  },
  {
    id: 'mindset-3',
    text: 'Your level of success will seldom exceed your level of personal development.',
    author: 'Jim Rohn',
    category: 'mindset',
  },

  // Bible (3, including multi-verse fade slideshow)
  {
    id: 'bible-1',
    parts: [
      'Love is patient, love is kind. It does not envy, it does not boast, it is not proud.',
      'It is not rude, it is not self-seeking, it is not easily angered, it keeps no account of wrongs.',
      'Love takes no pleasure in evil, but rejoices in the truth.',
      'It bears all things, believes all things, hopes all things, endures all things.',
    ],
    author: '1 Corinthians 13:4-7',
    category: 'bible',
  },
  {
    id: 'bible-2',
    text: 'Commit to the Lord whatever you do, and he will establish your plans.',
    author: 'Proverbs 16:3',
    category: 'bible',
  },
  {
    id: 'bible-3',
    text: 'A gentle answer turns away wrath, but a harsh word stirs up anger.',
    author: 'Proverbs 15:1',
    category: 'bible',
  },

  // Quran (3, including multi-verse fade slideshow)
  {
    id: 'quran-1',
    text: 'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.',
    author: 'Quran 94:5-6',
    category: 'quran',
  },
  {
    id: 'quran-2',
    text: 'Allah does not burden a soul beyond that it can bear.',
    author: 'Quran 2:286',
    category: 'quran',
  },
  {
    id: 'quran-3',
    parts: [
      'O mankind, indeed We have created you from male and female and made you peoples and tribes that you may know one another.',
      'Indeed, the most noble of you in the sight of Allah is the most righteous of you. Indeed, Allah is Knowing and Acquainted.',
    ],
    author: 'Quran 49:13',
    category: 'quran',
  },
];

const CATEGORY_TABS: readonly { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'ALL' },
  { id: 'stoic', label: 'STOIC' },
  { id: 'mindset', label: 'MINDSET' },
  { id: 'bible', label: 'BIBLE' },
  { id: 'quran', label: 'QURAN' },
];

const FONT_TABS: readonly { id: FontOption; label: string }[] = [
  { id: 'serif', label: 'SERIF' },
  { id: 'sans', label: 'SANS' },
  { id: 'mono', label: 'MONO' },
];

function formatClock(now: Date): { time: string; date: string } {
  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const date = now
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
    .toUpperCase();
  return { time, date };
}

function getQuoteSizeClass(text: string, font: FontOption): string {
  const len = text.length;
  if (font === 'mono') {
    if (len > 140) return 'text-base sm:text-xl md:text-2xl';
    if (len > 95) return 'text-lg sm:text-2xl md:text-[26px]';
    return 'text-xl sm:text-2xl md:text-[30px]';
  }
  if (len > 140) return 'text-lg sm:text-2xl md:text-[28px]';
  if (len > 95) return 'text-xl sm:text-3xl md:text-[32px]';
  return 'text-2xl sm:text-3xl md:text-4xl';
}

interface WallpaperDemoModalProps {
  open: boolean;
  onClose: () => void;
  steamUrl: string;
}

export const WallpaperDemoModal: React.FC<WallpaperDemoModalProps> = ({
  open,
  onClose,
  steamUrl,
}) => {
  const { reducedMotion } = useLenis();
  useScrollLock(open);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [font, setFont] = useState<FontOption>('serif');
  const [showClock, setShowClock] = useState(true);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [partIndex, setPartIndex] = useState(0);
  const [clock, setClock] = useState(() => formatClock(new Date()));

  const pool = useMemo(() => {
    if (category === 'all') return SAMPLE_QUOTES;
    return SAMPLE_QUOTES.filter((q) => q.category === category);
  }, [category]);

  const safeQuoteIndex = quoteIndex % Math.max(1, pool.length);
  const activeQuote = pool[safeQuoteIndex] ?? SAMPLE_QUOTES[0];
  const parts = activeQuote.parts;
  const totalParts = parts ? parts.length : 1;
  const safePartIndex = parts ? partIndex % parts.length : 0;
  const displayText = parts
    ? parts[safePartIndex]
    : activeQuote.text ?? '';

  const goPrev = useCallback(() => {
    setQuoteIndex((idx) => (idx - 1 + pool.length) % pool.length);
    setPartIndex(0);
  }, [pool.length]);

  const goNext = useCallback(() => {
    setQuoteIndex((idx) => (idx + 1) % pool.length);
    setPartIndex(0);
  }, [pool.length]);

  const handleSelectCategory = (nextCat: CategoryFilter) => {
    setCategory(nextCat);
    setQuoteIndex(0);
    setPartIndex(0);
  };

  // Update live clock every second while visible
  useEffect(() => {
    if (!open || !showClock) return;
    setClock(formatClock(new Date()));
    const timer = window.setInterval(() => {
      setClock(formatClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, showClock]);

  // Multi-verse fade slideshow (matches 4s default interval in v1.6.0)
  useEffect(() => {
    if (!open || reducedMotion || !parts || parts.length <= 1) return;
    const timer = window.setTimeout(() => {
      setPartIndex((prev) => (prev + 1) % parts.length);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [open, reducedMotion, parts, safePartIndex, activeQuote.id]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, goPrev, goNext]);

  const fontClass =
    font === 'serif'
      ? 'font-serif italic'
      : font === 'sans'
      ? 'font-sans font-medium tracking-[-0.01em]'
      : 'font-mono tracking-[-0.02em]';

  const authorFontClass =
    font === 'serif'
      ? 'font-serif tracking-[0.2em]'
      : font === 'sans'
      ? 'font-sans font-semibold tracking-[0.22em]'
      : 'font-mono tracking-[0.18em]';

  return (
    <AnimatePresence>
      {open && (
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
          aria-label="Daily Wisdom & Verses Interactive Preview"
          className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-black/96 backdrop-blur-md"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#040404]/95 px-4 py-3 backdrop-blur-md md:px-8"
          >
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.22em] uppercase">
              <span className="text-white">DAILY WISDOM &amp; VERSES</span>
              <span className="text-white/25">·</span>
              <span className="text-[#8E8E93]">INTERACTIVE PREVIEW</span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={steamUrl}
                target="_blank"
                rel="noreferrer"
                data-cursor="LIVE"
                className="inline-flex items-center gap-1.5 border border-white/20 bg-black px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:text-white"
              >
                <span>STEAM WORKSHOP</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>

              <button
                type="button"
                onClick={onClose}
                data-cursor="CLOSE"
                aria-label="Close interactive wallpaper preview"
                className="flex items-center gap-1.5 border border-white/25 bg-black px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:bg-white hover:text-black"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">CLOSE</span>
              </button>
            </div>
          </div>

          {/* Center Pure #000000 16:9 Stage */}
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
              className="corner-brackets relative flex aspect-video min-h-[340px] w-full max-w-5xl flex-col items-center justify-center overflow-hidden border border-white/15 bg-black px-6 py-12 sm:px-14"
            >
              {/* Top-Left Minimal Clock & Date */}
              {showClock && (
                <div
                  aria-live="off"
                  className="pointer-events-none absolute top-5 left-5 flex flex-col gap-1 sm:top-7 sm:left-8"
                >
                  <span className="font-serif text-xl tracking-[0.04em] text-white/85 tabular-nums sm:text-2xl">
                    {clock.time}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.2em] text-[#7B7B82] uppercase">
                    {clock.date}
                  </span>
                </div>
              )}

              {/* Centered Quote Display */}
              <div className="mx-auto flex w-full max-w-3xl flex-col items-center text-center select-none">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeQuote.id}-${safePartIndex}`}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.38, ease: [0.19, 1, 0.22, 1] },
                    }}
                    exit={
                      reducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: -6,
                            transition: { duration: 0.22, ease: [0.19, 1, 0.22, 1] },
                          }
                    }
                    className="flex flex-col items-center"
                  >
                    <blockquote
                      className={`leading-[1.38] text-white ${fontClass} ${getQuoteSizeClass(
                        displayText,
                        font
                      )}`}
                    >
                      &ldquo;{displayText}&rdquo;
                    </blockquote>
                    <p
                      className={`mt-5 text-xs text-[#A6A6AB] uppercase sm:text-sm ${authorFontClass}`}
                    >
                      — {activeQuote.author}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Multi-Verse Slideshow Dots */}
                {totalParts > 1 && (
                  <div
                    role="group"
                    aria-label="Verse passage parts"
                    className="mt-5 flex items-center gap-2"
                  >
                    {parts!.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPartIndex(idx)}
                        aria-label={`Verse part ${idx + 1} of ${totalParts}`}
                        className={`h-1.5 w-1.5 transition-all ${
                          idx === safePartIndex
                            ? 'scale-125 bg-white'
                            : 'bg-white/25 hover:bg-white/55'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Minimal Bottom-Right Quote Controls */}
              <div className="absolute right-5 bottom-5 flex items-center gap-2 sm:right-7 sm:bottom-6">
                <span className="mr-1 font-mono text-[10px] tracking-[0.2em] text-[#626268] tabular-nums">
                  {String(safeQuoteIndex + 1).padStart(2, '0')} /{' '}
                  {String(pool.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={goPrev}
                  data-cursor="PREV"
                  aria-label="Previous quote"
                  className="flex h-8 w-8 items-center justify-center border border-white/15 bg-[#050505] text-[#D4D4D8] transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  data-cursor="NEXT"
                  aria-label="Next quote"
                  className="flex h-8 w-8 items-center justify-center border border-white/15 bg-[#050505] text-[#D4D4D8] transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>

          {/* Single Clean Bottom Control Strip */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 border-t border-white/10 bg-[#040404]/95 px-4 py-3.5 backdrop-blur-md md:px-8"
          >
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
              {/* Category Selector */}
              <div
                role="group"
                aria-label="Filter quote category"
                className="flex flex-wrap items-center gap-1"
              >
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectCategory(tab.id)}
                      aria-pressed={active}
                      className={`border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                        active
                          ? 'border-white bg-white text-black'
                          : 'border-white/15 bg-black text-[#8E8E93] hover:border-white/40 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Font + Clock Toggle + Sample Note */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="group"
                  aria-label="Quote font family"
                  className="flex items-center border border-white/15 bg-black"
                >
                  {FONT_TABS.map((tab) => {
                    const active = font === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFont(tab.id)}
                        aria-pressed={active}
                        className={`px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                          active
                            ? 'bg-white text-black'
                            : 'text-[#8E8E93] hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowClock((prev) => !prev)}
                  aria-pressed={showClock}
                  className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    showClock
                      ? 'border-white/45 bg-[#080808] text-white'
                      : 'border-white/15 bg-black text-[#7B7B82] hover:text-white'
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  <span>CLOCK</span>
                </button>

                <span className="hidden font-mono text-[9px] tracking-[0.18em] text-[#626268] uppercase lg:inline">
                  SAMPLE · 12 OF 130 QUOTES
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
