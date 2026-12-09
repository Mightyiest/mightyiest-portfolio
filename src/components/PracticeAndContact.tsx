import React from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { PORTRAIT_MEDIA } from '../data/gallery';
import { type Collaborator } from '../data/collaborators';
import { useLenis } from '../hooks/useLenis';
import { resolvePublicAsset } from '../utils/publicAsset';
import { CollaboratorsBlock } from './CollaboratorsBlock';
import { InquiryForm, type InquiryPrefill } from './InquiryForm';
import { ScrollDisintegrationText } from './ScrollDisintegrationText';
import { ScrollFocusBlock } from './ScrollFocusBlock';
import { WatercolorImage } from './WatercolorImage';

const RESUME_PDF_URL = resolvePublicAsset('/Neil-Albert-Germio-Resume-2026.pdf');

const CHRONOLOGY = [
  {
    year: '2026',
    title: 'LUMINA DENTAL STUDIO // CLIENT-READY WEB PLATFORM',
    notes:
      'Designed and built a turnkey dental marketing site, 4-step booking engine, and 7-role clinic EHR/billing workstation with complete white-label client handoff instructions.',
  },
  {
    year: '2026',
    title: 'AUTOCAPTION STUDIO & AI-ASSISTED TOOLING',
    notes:
      'Directed and built a local Faster-Whisper + HyperFrames/Remotion 4 motion rendering workflow with MCP automation through AI-assisted iteration.',
  },
  {
    year: '2026',
    title: 'TAPTAP & TRUEHOUR CROSS-PLATFORM BUILDS',
    notes:
      'Designed and shipped a ~4.5 MB Rust/Tauri v2 spatial keyboard companion and an offline-first PyQt6/SQLite time ledger using AI-assisted product workflows.',
  },
  {
    year: '2026',
    title: 'MIGHTIEST VISUAL IDENTITY & 3D CREST',
    notes:
      'Authored the forged obsidian-and-chrome MIGHTIEST identity, chrome crest master, and monochrome editorial archive.',
  },
  {
    year: '2026',
    title: 'REVIVE DENTAL (US) & KOLASHOTS 3D CAMPAIGNS',
    notes:
      'Directed commercial Blender Cycles product renders, anatomical orthodontic/implant visualizations, and vertical social motion reels.',
  },
];

export const PracticeAndContact: React.FC = () => {
  const { scrollTo } = useLenis();
  const [inquiryPrefill, setInquiryPrefill] = React.useState<InquiryPrefill | null>(null);
  const [portraitHovered, setPortraitHovered] = React.useState(false);

  const handleInquireCollaborator = (collaborator: Collaborator) => {
    setInquiryPrefill({
      projectType: 'COLLABORATION',
      briefStarter: collaborator.inquiryStarter,
      token: Date.now(),
    });
    scrollTo('#inquire', -12);
  };

  return (
    <>
      {/* V · Practice & Profile */}
      <section
        id="practice"
        className="w-full border-t border-white/10 bg-[#040404] px-5 py-16 md:px-10 md:py-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="text-center">
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase">
              V · PRACTICE &amp; PROFILE
            </p>
            <ScrollDisintegrationText
              as="h2"
              align="center"
              text="Multimedia Artist & Product Builder."
              className="mt-4 font-serif text-4xl font-light tracking-[-0.02em] text-white sm:text-5xl md:text-6xl"
            />
          </div>

          {/* Centered Portrait & Bio */}
          <div className="mx-auto mt-10 flex max-w-2xl flex-col items-center text-center">
            <ScrollFocusBlock strength="liquid" className="group w-full max-w-[280px]">
              <div
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setPortraitHovered(true);
                }}
                onPointerLeave={() => setPortraitHovered(false)}
                className="corner-brackets border border-white/15 bg-black p-2 transition-colors duration-500 group-hover:border-white/40"
              >
                <div
                  className="overflow-hidden bg-[#050505]"
                  style={{ aspectRatio: String(PORTRAIT_MEDIA.aspectRatio || 0.75) }}
                >
                  <WatercolorImage
                    src={PORTRAIT_MEDIA.sources.w960}
                    srcSet={`${PORTRAIT_MEDIA.sources.w480} 480w, ${PORTRAIT_MEDIA.sources.w960} 960w, ${PORTRAIT_MEDIA.sources.w1600} 1600w`}
                    sizes="(max-width: 640px) 78vw, 280px"
                    width={PORTRAIT_MEDIA.width}
                    height={PORTRAIT_MEDIA.height}
                    alt="Neil Albert Germio — Studio Portrait"
                    loading="eager"
                    decoding="async"
                    hovered={portraitHovered}
                    bloomColorOnHover={true}
                    restAmount={0.78}
                    restFlow={0.72}
                    restDirectionDeg={228}
                    restDirectionStrength={0.74}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:scale-[1.02]"
                  />
                </div>
              </div>
              <p className="mt-3 border-t border-white/10 pt-2.5 text-center font-mono text-[9px] tracking-[0.22em] text-[#8E8E93] uppercase">
                NEIL ALBERT GERMIO
              </p>
            </ScrollFocusBlock>

            <ScrollFocusBlock
              as="p"
              strength="editorial"
              className="mx-auto mt-7 max-w-lg font-sans text-[17px] leading-[1.48] font-medium tracking-[0.01em] text-[#A6A6AB] md:text-[19px]"
            >
              Neil Albert Germio is a Multimedia Artist, AI-Assisted Product Builder, and founder
              of MIGHTIEST. Coming from 3D direction, graphic design, and motion editing rather
              than a traditional coding background, he uses AI-assisted workflows to turn concepts
              into working desktop utilities and web apps—when an idea is worth making, he designs
              it, directs it, and builds it.
            </ScrollFocusBlock>

            <div className="mt-7">
              <a
                href={RESUME_PDF_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-white/25 bg-black px-5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-white uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                <span>VIEW RESUME (PDF)</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Centered Chronology Ledger */}
          <div className="mx-auto mt-14 max-w-4xl">
            <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3 font-mono text-[10px] tracking-[0.24em] text-[#626268] uppercase">
              <span>SELECTED CHRONOLOGY</span>
              <span>2026</span>
            </div>

            <div className="divide-y divide-white/10 border-b border-white/10">
              {CHRONOLOGY.map((entry) => (
                <ScrollFocusBlock key={entry.title} strength="subtle">
                  <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-4">
                    <span className="font-mono text-xs tracking-[0.16em] text-white sm:col-span-3">
                      {entry.year}
                    </span>
                    <div className="sm:col-span-9">
                      <p className="font-serif text-lg tracking-[0.04em] text-white uppercase">
                        {entry.title}
                      </p>
                      <p className="mt-1 font-sans text-[15px] leading-[1.45] font-normal text-[#A6A6AB] sm:text-base">
                        {entry.notes}
                      </p>
                    </div>
                  </div>
                </ScrollFocusBlock>
              ))}
            </div>
          </div>

          <CollaboratorsBlock onInquireCollaborator={handleInquireCollaborator} />
        </div>
      </section>

      {/* VI · Inquiries & Links */}
      <footer
        id="inquire"
        className="w-full border-t border-white/10 bg-black px-5 pt-16 pb-10 md:px-10 md:pt-24"
      >
        <div className="mx-auto max-w-[1440px]">
          <div className="border-b border-white/10 pb-14 text-center">
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#7B7B82] uppercase">
              VI · INQUIRIES &amp; LINKS
            </p>
            <ScrollDisintegrationText
              as="h2"
              align="center"
              text="Build, Direct, or Collaborate."
              className="mt-4 font-serif text-4xl font-light tracking-[-0.02em] text-white sm:text-5xl md:text-6xl"
            />

            <ScrollFocusBlock
              strength="editorial"
              className="mx-auto mt-8 flex max-w-xl flex-col items-center gap-6"
            >
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase">
                LEAVE YOUR BRIEF &amp; HANDLE — NEIL WILL REACH OUT DIRECTLY
              </p>

              <InquiryForm prefill={inquiryPrefill} />

              <div className="flex flex-wrap items-center justify-center gap-4 pt-1 font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase sm:gap-6">
                <a
                  href={RESUME_PDF_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#A6A6AB]"
                >
                  <span>RESUME (PDF)</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
                <a
                  href="https://github.com/Mightyiest"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-white transition-colors hover:text-[#A6A6AB]"
                >
                  <span>GITHUB</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            </ScrollFocusBlock>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-8 font-mono text-[10px] tracking-[0.24em] text-[#626268] uppercase sm:flex-row">
            <div className="flex items-center gap-3">
              <span className="text-white/50">†</span>
              <span>NEIL ALBERT GERMIO · MIGHTIEST © 2026</span>
            </div>

            <button
              type="button"
              onClick={() => scrollTo('#sanctuary')}
              data-cursor="APEX"
              className="flex items-center gap-2 text-[#A6A6AB] transition-colors hover:text-white"
            >
              <span>RETURN TO APEX</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
