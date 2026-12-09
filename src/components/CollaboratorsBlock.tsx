import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  COLLABORATORS,
  type Collaborator,
  type CollaboratorPortfolioPreview,
} from '../data/collaborators';
import {
  useFloatingPreview,
  type WebPreviewPayload,
} from '../context/FloatingPreviewContext';
import { ScrollFocusBlock } from './ScrollFocusBlock';
import { WatercolorImage } from './WatercolorImage';

interface CollaboratorsBlockProps {
  onInquireCollaborator: (collaborator: Collaborator) => void;
}

function toWebPayload(
  member: Collaborator,
  preview: CollaboratorPortfolioPreview
): WebPreviewPayload {
  return {
    kind: 'web',
    id: `collab-${member.id}`,
    domainLabel: preview.domainLabel,
    slides: preview.slides,
    footerHint: 'CLICK TO VISIT ↗',
  };
}

export const CollaboratorsBlock: React.FC<CollaboratorsBlockProps> = ({
  onInquireCollaborator,
}) => {
  const isSingle = COLLABORATORS.length === 1;
  const { showPreview, movePreview, hidePreview } = useFloatingPreview();
  const [hoveredMemberId, setHoveredMemberId] = useState<string | null>(null);

  // Preload portfolio preview plates on desktop fine-pointer devices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches || window.innerWidth < 768) return;
    const preloaded: HTMLImageElement[] = [];
    for (const member of COLLABORATORS) {
      if (!member.portfolioPreview) continue;
      for (const slide of member.portfolioPreview.slides) {
        const img = new Image();
        img.decoding = 'async';
        img.src = slide.imageUrl;
        preloaded.push(img);
      }
    }
    return () => {
      preloaded.length = 0;
    };
  }, []);

  const handleCardEnter = (
    e: React.PointerEvent<HTMLElement>,
    member: Collaborator
  ) => {
    if (e.pointerType !== 'mouse') return;
    setHoveredMemberId(member.id);
    if (!member.portfolioPreview) return;
    showPreview(
      toWebPayload(member, member.portfolioPreview),
      e.clientX,
      e.clientY
    );
  };

  const handleCardMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    movePreview(e.clientX, e.clientY);
  };

  const handleCardLeave = (member: Collaborator) => {
    setHoveredMemberId(null);
    if (member.portfolioPreview) {
      hidePreview(`collab-${member.id}`);
    }
  };

  const countLabel = `${String(COLLABORATORS.length).padStart(2, '0')} ${
    COLLABORATORS.length === 1 ? 'SPECIALIST' : 'SPECIALISTS'
  }`;

  return (
    <div className="mx-auto mt-16 max-w-4xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3 font-mono text-[10px] tracking-[0.24em] text-[#626268] uppercase">
        <span>MIGHTIEST COLLECTIVE // TRUSTED COLLABORATORS</span>
        <span>{countLabel}</span>
      </div>

      <ScrollFocusBlock
        as="p"
        strength="subtle"
        className="font-sans text-[15px] leading-[1.55] font-normal text-[#8E8E93] sm:text-base"
      >
        All featured works in this portfolio are directed and built by Neil Albert Germio. For
        expanded client scopes across WordPress, Wix CMS/Velo, workflow automations, and
        ongoing technical operations, MIGHTIEST partners with vetted specialists—hover a dossier
        to preview their live portfolio.
      </ScrollFocusBlock>

      <div
        className={`mt-6 ${
          isSingle ? 'grid grid-cols-1 gap-6' : 'grid grid-cols-1 gap-6 md:grid-cols-2'
        }`}
      >
        {COLLABORATORS.map((member) => {
          const hasPreview = Boolean(member.portfolioPreview);
          return (
            <ScrollFocusBlock key={member.id} strength="subtle">
              <article
                data-cursor={hasPreview ? 'PREVIEW' : undefined}
                onPointerEnter={(e) => handleCardEnter(e, member)}
                onPointerMove={handleCardMove}
                onPointerLeave={() => handleCardLeave(member)}
                className={`group rounded-none border border-white/15 bg-black p-5 transition-colors duration-500 hover:border-white/35 sm:p-7 ${
                  isSingle
                    ? 'grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center md:gap-8'
                    : 'flex h-full flex-col gap-6'
                }`}
              >
                {/* Portrait / Obsidian Unrevealed Dossier Frame */}
                <div className={isSingle ? 'mx-auto w-full max-w-[230px] md:col-span-4 md:max-w-none' : 'mx-auto w-full max-w-[220px]'}>
                  {member.portfolioUrl ? (
                    <a
                      href={member.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="VISIT"
                      aria-label={`Open ${member.name}'s portfolio website`}
                      className="group/portrait block focus:outline-none"
                    >
                      <PortraitPlate
                        member={member}
                        isHovered={hoveredMemberId === member.id}
                      />
                    </a>
                  ) : (
                    <PortraitPlate
                      member={member}
                      isHovered={hoveredMemberId === member.id}
                    />
                  )}
                </div>

                {/* Specialist Dossier Details */}
                <div className={isSingle ? 'md:col-span-8' : 'flex flex-1 flex-col'}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tracking-[0.22em] text-[#8E8E93] uppercase">
                    <span>{member.code}</span>
                    {member.credential && (
                      <>
                        <span className="text-white/25">·</span>
                        <span className="text-[#D4D4D8]">{member.credential}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-serif text-3xl font-light tracking-[-0.01em] text-white sm:text-4xl">
                    {member.name}
                  </h3>

                  <p className="mt-1.5 font-mono text-[11px] tracking-[0.16em] text-[#D4D4D8] uppercase">
                    {member.role}
                  </p>

                  <p className="mt-4 font-sans text-[15px] leading-[1.55] font-normal text-[#A6A6AB]">
                    {member.bio}
                  </p>

                  {/* Specialty Chips */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {member.specialties.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-none border border-white/15 bg-[#050505] px-2.5 py-1 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                    {member.portfolioUrl && (
                      <a
                        href={member.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-cursor="VISIT"
                        className="inline-flex items-center gap-2 rounded-none border border-white/25 bg-black px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
                      >
                        <span>VIEW PORTFOLIO</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onPointerEnter={(e) => {
                        e.stopPropagation();
                        if (member.portfolioPreview) {
                          hidePreview(`collab-${member.id}`);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === 'mouse' && member.portfolioPreview) {
                          showPreview(
                            toWebPayload(member, member.portfolioPreview),
                            e.clientX,
                            e.clientY
                          );
                        }
                      }}
                      onClick={() => {
                        hidePreview();
                        onInquireCollaborator(member);
                      }}
                      data-cursor="INQUIRE"
                      className="inline-flex items-center gap-2 rounded-none border border-white/15 bg-[#050505] px-4 py-2.5 font-mono text-[10px] tracking-[0.2em] text-[#D4D4D8] uppercase transition-colors duration-300 hover:border-white hover:text-white"
                    >
                      <span>INQUIRE ABOUT THIS SCOPE</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {member.links?.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.18em] text-[#8E8E93] uppercase transition-colors hover:text-white"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              </article>
            </ScrollFocusBlock>
          );
        })}
      </div>
    </div>
  );
};

const PortraitPlate: React.FC<{ member: Collaborator; isHovered: boolean }> = ({
  member,
  isHovered,
}) => {
  const { portrait, isUnrevealedPortrait, name } = member;
  return (
    <div>
      <div className="corner-brackets rounded-none border border-white/15 bg-black p-2 transition-colors duration-500 group-hover/portrait:border-white/40 group-hover:border-white/30">
        <div
          className="overflow-hidden bg-[#050505]"
          style={{ aspectRatio: String(portrait.aspectRatio || 0.75) }}
        >
          <WatercolorImage
            src={portrait.sources.w960}
            srcSet={`${portrait.sources.w480} 480w, ${portrait.sources.w960} 960w, ${portrait.sources.w1600} 1600w`}
            sizes="(max-width: 768px) 60vw, 240px"
            width={portrait.width}
            height={portrait.height}
            alt={
              isUnrevealedPortrait
                ? `${name} — Masked Studio Silhouette Portrait`
                : `${name} — Studio Portrait`
            }
            loading="eager"
            decoding="async"
            hovered={isHovered}
            grayscaleAtRest={true}
            bloomColorOnHover={!isUnrevealedPortrait}
            restAmount={0.76}
            restFlow={0.72}
            restDirectionDeg={228}
            restDirectionStrength={0.74}
            restContrast={1.08}
            className="h-full w-full"
            imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover/portrait:scale-[1.03]"
          />
        </div>
      </div>
      <p className="mt-2.5 border-t border-white/10 pt-2 text-center font-mono text-[9px] tracking-[0.2em] text-[#7B7B82] uppercase">
        {isUnrevealedPortrait ? 'PORTRAIT SEALED // UNREVEALED' : name.toUpperCase()}
      </p>
    </div>
  );
};
