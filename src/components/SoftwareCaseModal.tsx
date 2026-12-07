import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Play, X } from 'lucide-react';
import type { SoftwareProject } from '../data/softwareProjects';
import { useScrollLock } from '../hooks/useScrollLock';
import { buildPlateSrcSet } from '../utils/plateMedia';
import { AutoCaptionPreview } from './AutoCaptionPreview';

interface SoftwareCaseModalProps {
  project: SoftwareProject | null;
  onClose: () => void;
  onOpenReel: (reelId: string) => void;
  onOpenInteractiveDemo: (demoId: 'daily-wisdom') => void;
}

export const SoftwareCaseModal: React.FC<SoftwareCaseModalProps> = ({
  project,
  onClose,
  onOpenReel,
  onOpenInteractiveDemo,
}) => {
  useScrollLock(Boolean(project));

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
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
          aria-label={`Engineering Case Study: ${project.title}`}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/95 px-4 py-6 backdrop-blur-md sm:px-6 md:px-10 md:py-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.42, ease: [0.19, 1, 0.22, 1] },
            }}
            exit={{
              opacity: 0,
              y: 12,
              transition: { duration: 0.22, ease: [0.19, 1, 0.22, 1] },
            }}
            onClick={(e) => e.stopPropagation()}
            className="mx-auto w-full max-w-5xl border border-white/15 bg-[#040404]"
          >
            {/* Top Inspection Bar */}
            <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#040404]/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.22em] text-[#A6A6AB] uppercase">
                <span className="text-white">{project.folio}</span>
                <span className="text-white/25">/</span>
                <span className="text-[#D4D4D8]">{project.title}</span>
                <span className="hidden text-white/25 sm:inline">·</span>
                <span className="hidden border border-white/15 px-2 py-0.5 text-[9px] text-[#8E8E93] sm:inline">
                  {project.status}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                data-cursor="CLOSE"
                aria-label="Close engineering case study"
                className="flex items-center gap-1.5 border border-white/25 bg-black px-3 py-1.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors hover:bg-white hover:text-black"
              >
                <X className="h-3.5 w-3.5" />
                <span>CLOSE</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-8 md:p-10">
              {/* Header & Triggers */}
              <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
                <div>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.22em] text-[#7B7B82] uppercase">
                    <span>{project.role}</span>
                    <span className="text-white/25">·</span>
                    <span className="tabular-nums">{project.circa}</span>
                  </div>
                  <h2 className="mt-2 font-serif text-3xl font-light tracking-[-0.02em] text-white sm:text-4xl md:text-5xl">
                    {project.title}
                  </h2>
                  <p className="mt-1 font-serif text-base italic text-[#8E8E93] sm:text-lg">
                    {project.subtitle}
                  </p>
                </div>

                {/* Direct Launch & Source Triggers */}
                <div className="flex flex-wrap items-center gap-2">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="LIVE"
                      className="inline-flex items-center gap-1.5 border border-white bg-white px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-black uppercase transition-colors hover:bg-transparent hover:text-white"
                    >
                      <span>{project.liveLabel ?? 'LAUNCH LIVE DEMO'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="VIEW"
                      className="inline-flex items-center gap-1.5 border border-white/25 bg-black px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:text-white"
                    >
                      <span>VIEW SOURCE</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {project.demoReels
                    ? project.demoReels.map((demo) => (
                        <button
                          key={demo.reelId}
                          type="button"
                          onClick={() => onOpenReel(demo.reelId)}
                          data-cursor="PLAY"
                          className="inline-flex items-center gap-1.5 border border-white/25 bg-[#080808] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>{demo.label}</span>
                        </button>
                      ))
                    : project.reelId && (
                        <button
                          type="button"
                          onClick={() => onOpenReel(project.reelId!)}
                          data-cursor="PLAY"
                          className="inline-flex items-center gap-1.5 border border-white/25 bg-[#080808] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>WATCH VIDEO DEMO</span>
                        </button>
                      )}

                  {project.interactiveDemoId && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenInteractiveDemo(project.interactiveDemoId!)
                      }
                      data-cursor="TRY"
                      className="inline-flex items-center gap-1.5 border border-white/30 bg-[#080808] px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>TRY INTERACTIVE</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Full True-Color Preview Frame */}
              <div className="corner-brackets group mt-8 border border-white/15 bg-black">
                {project.previewKind === 'autocaption-schematic' ? (
                  <AutoCaptionPreview className="min-h-[280px] sm:min-h-[340px]" />
                ) : project.previewKind === 'image' && project.media ? (
                  <div className="relative overflow-hidden bg-black">
                    <img
                      src={
                        project.media.sources.w1600 ||
                        project.media.sources.w960
                      }
                      srcSet={buildPlateSrcSet(project.media.sources, true)}
                      sizes="(max-width: 1024px) 95vw, 960px"
                      width={project.media.width}
                      height={project.media.height}
                      alt={`${project.folio} — ${project.title} full color UI inspection`}
                      className="max-h-[58vh] w-full object-contain bg-black grayscale-0 contrast-100"
                    />
                  </div>
                ) : (
                  <div className="flex min-h-[180px] flex-col justify-between bg-[#060606] p-6 sm:p-8">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#7B7B82] uppercase">
                      <span>{project.folio} · {project.circa}</span>
                      <span className="border border-white/20 px-2.5 py-1 text-white">
                        {project.status}
                      </span>
                    </div>
                    <div className="my-4 border-t border-white/10 pt-5">
                      <p className="font-serif text-xl font-light text-white sm:text-2xl">
                        Full-Stack Transactional System Architecture
                      </p>
                      <p className="mt-1 font-serif text-sm italic text-[#8E8E93]">
                        In active development
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Overview Summary */}
              <p className="mt-8 border-l border-white/25 pl-4 font-sans text-base leading-[1.48] font-normal text-[#D4D4D8] sm:text-[17px]">
                {project.summary}
              </p>

              {/* Project Story: The Idea -> How It's Built -> Result */}
              <div className="mt-10 grid grid-cols-1 gap-6 border-t border-white/10 pt-8 md:grid-cols-12">
                <div className="space-y-6 md:col-span-8">
                  <section className="border border-white/10 bg-[#070707] p-5">
                    <h3 className="font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
                      THE IDEA
                    </h3>
                    <p className="mt-3 font-sans text-[15px] leading-[1.48] font-normal text-[#D4D4D8] sm:text-base">
                      {project.problem}
                    </p>
                  </section>

                  <section className="border border-white/10 bg-[#070707] p-5">
                    <h3 className="font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
                      HOW IT&apos;S BUILT
                    </h3>
                    <ol className="mt-3 space-y-3">
                      {project.architecture.map((decision, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 border-t border-white/10 pt-3 first:border-t-0 first:pt-0"
                        >
                          <span className="mt-0.5 font-mono text-[10px] tracking-[0.18em] text-[#626268] tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-sans text-[15px] leading-[1.48] font-normal text-[#D4D4D8] sm:text-base">
                            {decision}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section className="border border-white/10 bg-[#070707] p-5">
                    <h3 className="font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
                      RESULT
                    </h3>
                    <p className="mt-3 font-sans text-[15px] leading-[1.48] font-normal text-[#D4D4D8] sm:text-base">
                      {project.outcome}
                    </p>
                  </section>
                </div>

                {/* Right Column: Metrics Table + Stack Tags */}
                <aside className="space-y-6 md:col-span-4">
                  {project.metrics.length > 0 && (
                    <div className="border border-white/10 bg-[#070707]">
                      <div className="border-b border-white/10 px-4 py-3 font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
                        KEY METRICS
                      </div>
                      <dl className="divide-y divide-white/10">
                        {project.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className="flex items-baseline justify-between gap-3 px-4 py-3"
                          >
                            <dt className="font-mono text-[9px] tracking-[0.18em] text-[#8E8E93] uppercase">
                              {metric.label}
                            </dt>
                            <dd className="text-right font-mono text-xs tracking-[0.08em] text-white tabular-nums">
                              {metric.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}

                  <div className="border border-white/10 bg-[#070707] p-4">
                    <h3 className="font-mono text-[10px] tracking-[0.24em] text-[#7B7B82] uppercase">
                      STACK &amp; RUNTIME
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.stack.map((item) => (
                        <span
                          key={item}
                          className="border border-white/15 bg-black px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
