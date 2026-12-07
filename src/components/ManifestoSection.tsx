import React from 'react';
import { ScrollDisintegrationText } from './ScrollDisintegrationText';
import { ScrollFocusBlock } from './ScrollFocusBlock';

const EDITORIAL_BEATS = [
  {
    index: '01 / ARCHITECTURE',
    headline: 'Systems outlast surface.',
    body: 'Whether directing an AI-built audio utility, an offline time ledger, or a multi-pass Blender Cycles rig, reliability comes from clear intent and structure beneath the surface.',
  },
  {
    index: '02 / REDUCTION',
    headline: 'Contrast is the first filter.',
    body: 'Stripping an interface down to obsidian hairlines and monochrome hierarchy forces every typographic grid, timing curve, and shader edge to justify its presence.',
  },
  {
    index: '03 / WORKFLOW',
    headline: 'AI-assisted craft, human intent.',
    body: 'AI-assisted development workflows accelerate iteration across code, speech pipelines, and 3D lookdev—while every architectural boundary, UX edge case, and final cut remains authored by hand.',
  },
];

export const ManifestoSection: React.FC = () => {
  return (
    <section
      id="manifesto"
      className="relative w-full border-t border-white/10 bg-black px-6 py-16 md:px-14 md:py-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-12 flex items-center justify-center gap-4 font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase md:mb-16">
          <span className="h-[1px] w-12 bg-white/15 sm:w-16" />
          <span>III · MANIFESTO</span>
          <span className="h-[1px] w-12 bg-white/15 sm:w-16" />
        </div>

        {/* Horizontal 3-column architectural manifesto grid */}
        <div className="grid grid-cols-1 divide-y divide-white/12 border border-white/12 bg-black lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {EDITORIAL_BEATS.map((beat) => (
            <article
              key={beat.index}
              className="relative flex flex-col justify-between p-7 text-left sm:p-8 lg:p-10"
            >
              <div>
                <p className="mb-4 font-mono text-[10px] tracking-[0.26em] text-[#626268] uppercase">
                  {beat.index}
                </p>

                <ScrollDisintegrationText
                  as="h2"
                  align="left"
                  text={beat.headline}
                  className="font-serif text-3xl leading-[1.12] font-light tracking-[-0.02em] text-white sm:text-4xl xl:text-[42px]"
                />
              </div>

              <ScrollFocusBlock
                as="p"
                strength="editorial"
                className="mt-5 font-sans text-[16px] leading-[1.5] font-medium tracking-[0.01em] text-[#A6A6AB] md:text-[17px]"
              >
                {beat.body}
              </ScrollFocusBlock>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
