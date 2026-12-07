import React from 'react';
import { ChevronDown, ChevronRight, Download, Layers } from 'lucide-react';
import type { ArtworkPlate, ProjectStack } from '../data/gallery';
import { preloadHighRes } from '../utils/plateMedia';
import { ScrollFocusBlock } from './ScrollFocusBlock';

export interface GalleryDisciplineGroup {
  id: string;
  label: string;
  stacks: ProjectStack[];
}

interface GalleryIndexViewProps {
  isGroupedAllView: boolean;
  groupedSections: ReadonlyArray<GalleryDisciplineGroup>;
  stacks: ProjectStack[];
  expandedStacks: Record<string, boolean>;
  onToggleStack: (stackId: string) => void;
  onOpenPlate: (plateId: string, stackId?: string) => void;
  onHoverPlate: (plate: ArtworkPlate | null, clientX?: number, clientY?: number) => void;
  renderGroupHeader: (label: string, groupStacks: ProjectStack[]) => React.ReactNode;
}

/** Ledger index table view with expandable multi-plate project rows. */
export const GalleryIndexView: React.FC<GalleryIndexViewProps> = ({
  isGroupedAllView,
  groupedSections,
  stacks,
  expandedStacks,
  onToggleStack,
  onOpenPlate,
  onHoverPlate,
  renderGroupHeader,
}) => {
  const renderIndexEntry = (stack: ProjectStack) => {
    if (!stack.isStack) {
      const plate = stack.coverPlate;
      if (plate.blendDownload) {
        return (
          <ScrollFocusBlock key={stack.id} strength="subtle">
            <div className="group grid w-full grid-cols-12 items-center gap-3 py-5 transition-colors hover:bg-white/[0.03] md:gap-4 md:py-6">
              <button
                type="button"
                onClick={() => onOpenPlate(plate.id)}
                onMouseEnter={(e) => {
                  onHoverPlate(plate, e.clientX, e.clientY);
                  preloadHighRes(plate);
                }}
                onFocus={() => preloadHighRes(plate)}
                data-cursor="VIEW"
                className="col-span-9 grid grid-cols-11 items-center gap-3 text-left focus:outline-none md:col-span-11 md:gap-4"
              >
                <span className="col-span-2 font-serif text-xs italic text-[#8E8E93] md:col-span-1">
                  {plate.fig}
                </span>

                <div className="col-span-7 md:col-span-4">
                  <span className="block font-serif text-lg tracking-[0.06em] text-white uppercase transition-transform duration-300 group-hover:translate-x-1.5 md:text-xl">
                    {plate.title}
                  </span>
                  <span className="block font-serif text-xs italic text-[#7B7B82]">
                    {plate.subtitle}
                  </span>
                </div>

                <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase md:col-span-2 md:block">
                  {plate.series}
                </span>

                <span className="hidden font-serif text-xs italic text-[#8E8E93] md:col-span-3 md:block">
                  {plate.medium}
                </span>

                <span className="col-span-2 font-mono text-[10px] tracking-[0.18em] text-[#7B7B82] md:col-span-1">
                  {plate.circa}
                </span>
              </button>

              <div className="col-span-3 text-right md:col-span-1">
                <a
                  href={plate.blendDownload.url}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="GET"
                  title={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
                  aria-label={`Download ${plate.blendDownload.fileName} (${plate.blendDownload.sizeLabel})`}
                  className="inline-flex items-center gap-1 border border-white/25 bg-black px-2 py-1 font-mono text-[9px] tracking-[0.16em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
                >
                  <Download className="h-2.5 w-2.5" />
                  <span>.BLEND</span>
                </a>
              </div>
            </div>
          </ScrollFocusBlock>
        );
      }

      return (
        <ScrollFocusBlock key={stack.id} strength="subtle">
          <button
            type="button"
            onClick={() => onOpenPlate(plate.id)}
            onMouseEnter={(e) => {
              onHoverPlate(plate, e.clientX, e.clientY);
              preloadHighRes(plate);
            }}
            onFocus={() => preloadHighRes(plate)}
            data-cursor="VIEW"
            className="group grid w-full grid-cols-12 items-center gap-3 py-5 text-left transition-colors hover:bg-white/[0.03] focus:outline-none md:gap-4 md:py-6"
          >
            <span className="col-span-2 font-serif text-xs italic text-[#8E8E93] md:col-span-1">
              {plate.fig}
            </span>

            <div className="col-span-7 md:col-span-4">
              <span className="block font-serif text-lg tracking-[0.06em] text-white uppercase transition-transform duration-300 group-hover:translate-x-1.5 md:text-xl">
                {plate.title}
              </span>
              <span className="block font-serif text-xs italic text-[#7B7B82]">
                {plate.subtitle}
              </span>
            </div>

            <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase md:col-span-2 md:block">
              {plate.series}
            </span>

            <span className="hidden font-serif text-xs italic text-[#8E8E93] md:col-span-3 md:block">
              {plate.medium}
            </span>

            <span className="col-span-2 font-mono text-[10px] tracking-[0.18em] text-[#7B7B82] md:col-span-1">
              {plate.circa}
            </span>

            <span className="col-span-1 text-right font-mono text-[10px] tracking-[0.2em] text-white opacity-40 transition-opacity group-hover:opacity-100">
              ↗
            </span>
          </button>
        </ScrollFocusBlock>
      );
    }

    const isExpanded = Boolean(expandedStacks[stack.id]);

    return (
      <ScrollFocusBlock key={stack.id} strength="subtle">
        <div>
          <div className="group grid w-full grid-cols-12 items-center gap-3 py-5 transition-colors hover:bg-white/[0.03] md:gap-4 md:py-6">
            <button
              type="button"
              onClick={() => onToggleStack(stack.id)}
              onMouseEnter={(e) => {
                onHoverPlate(stack.coverPlate, e.clientX, e.clientY);
                preloadHighRes(stack.coverPlate);
              }}
              aria-expanded={isExpanded}
              className="col-span-10 grid grid-cols-11 items-center gap-3 text-left focus:outline-none md:col-span-11 md:gap-4"
            >
              <span className="col-span-2 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-[#A6A6AB] md:col-span-1">
                {isExpanded ? (
                  <ChevronDown className="h-3.5 w-3.5 text-white" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-[#8E8E93]" />
                )}
                <span className="tabular-nums">
                  {String(stack.plates.length).padStart(2, '0')}
                </span>
              </span>

              <div className="col-span-7 md:col-span-4">
                <span className="block font-serif text-lg tracking-[0.06em] text-white uppercase transition-transform duration-300 group-hover:translate-x-1.5 md:text-xl">
                  {stack.title}
                </span>
                <span className="block font-serif text-xs italic text-[#7B7B82]">
                  {stack.subtitle}
                </span>
              </div>

              <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[#8E8E93] uppercase md:col-span-2 md:block">
                {stack.series}
              </span>

              <span className="hidden items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-[#8E8E93] uppercase md:col-span-3 md:flex">
                <Layers className="h-3 w-3 text-[#626268]" />
                <span>{stack.plates.length} SAMPLES</span>
              </span>

              <span className="col-span-2 font-mono text-[10px] tracking-[0.18em] text-[#7B7B82] md:col-span-1">
                {stack.circa}
              </span>
            </button>

            <div className="col-span-2 text-right md:col-span-1">
              <button
                type="button"
                onClick={() => onOpenPlate(stack.coverPlate.id, stack.id)}
                data-cursor="VIEW"
                className="border border-white/20 px-2 py-1 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                OPEN ↗
              </button>
            </div>
          </div>

          {isExpanded && (
            <div className="divide-y divide-white/[0.06] border-t border-white/10 bg-[#050505]">
              {stack.plates.map((plate) => (
                <button
                  key={plate.id}
                  type="button"
                  onClick={() => onOpenPlate(plate.id, stack.id)}
                  onMouseEnter={(e) => {
                    onHoverPlate(plate, e.clientX, e.clientY);
                    preloadHighRes(plate);
                  }}
                  onFocus={() => preloadHighRes(plate)}
                  data-cursor="VIEW"
                  className="group/sub grid w-full grid-cols-12 items-center gap-3 py-3.5 pl-4 text-left transition-colors hover:bg-white/[0.04] focus:outline-none md:gap-4 md:pl-8"
                >
                  <span className="col-span-2 font-mono text-[10px] text-[#7B7B82] md:col-span-1">
                    {plate.fig}
                  </span>

                  <div className="col-span-7 md:col-span-4">
                    <span className="block font-serif text-sm tracking-[0.06em] text-[#E5E5E5] uppercase transition-transform duration-300 group-hover/sub:translate-x-1">
                      {plate.title}
                    </span>
                    <span className="block font-serif text-xs italic text-[#7B7B82]">
                      {plate.subtitle}
                    </span>
                  </div>

                  <span className="hidden font-mono text-[9px] tracking-[0.18em] text-[#626268] uppercase md:col-span-2 md:block">
                    {plate.dimensions}
                  </span>

                  <span className="hidden font-serif text-xs italic text-[#7B7B82] md:col-span-3 md:block">
                    {plate.medium}
                  </span>

                  <span className="col-span-2 font-mono text-[10px] tracking-[0.16em] text-[#626268] md:col-span-1">
                    {plate.circa}
                  </span>

                  <span className="col-span-1 text-right font-mono text-[10px] text-white opacity-40 transition-opacity group-hover/sub:opacity-100">
                    ↗
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </ScrollFocusBlock>
    );
  };

  return (
    <>
      {/* Ledger Header */}
      <div className="hidden grid-cols-12 gap-4 border-b border-white/15 py-3 font-mono text-[10px] tracking-[0.24em] text-[#626268] uppercase md:grid">
        <span className="col-span-1">FIG.</span>
        <span className="col-span-4">SPECIMEN</span>
        <span className="col-span-2">SERIES</span>
        <span className="col-span-3">MEDIUM</span>
        <span className="col-span-1">YEAR</span>
        <span className="col-span-1 text-right">INSPECT</span>
      </div>

      {/* Ledger Rows */}
      {isGroupedAllView ? (
        <div className="space-y-8 pt-6">
          {groupedSections.map((group) => (
            <div key={group.id}>
              {renderGroupHeader(group.label, group.stacks)}
              <div className="divide-y divide-white/10">
                {group.stacks.map(renderIndexEntry)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="divide-y divide-white/10">{stacks.map(renderIndexEntry)}</div>
      )}
    </>
  );
};
