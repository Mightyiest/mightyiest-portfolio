import React from 'react';

interface AutoCaptionPreviewProps {
  className?: string;
}

interface CueToken {
  time: string;
  word: string;
  widthClass: string;
  active?: boolean;
}

const CUE_TOKENS: CueToken[] = [
  { time: '04.18', word: 'FRAME', widthClass: 'w-[21%]' },
  { time: '04.36', word: 'SYNCED', widthClass: 'w-[24%]' },
  {
    time: '04.58',
    word: 'CADENCE',
    widthClass: 'w-[30%]',
    active: true,
  },
  { time: '04.84', word: 'PARITY', widthClass: 'w-[25%]' },
];

// Deterministic normalized RMS vocal energy envelope (40 samples)
const RMS_ENVELOPE: readonly number[] = [
  18, 26, 44, 62, 54, 38, 22, 16, 30, 58,
  74, 68, 49, 34, 24, 20, 42, 78, 92, 86,
  72, 84, 90, 66, 48, 32, 20, 28, 52, 69,
  61, 43, 29, 19, 24, 46, 60, 42, 26, 16,
];

const PIPELINE_STAGES = [
  'WHISPER',
  'HYPERFRAMES',
  'MP4',
] as const;

export const AutoCaptionPreview: React.FC<AutoCaptionPreviewProps> = ({
  className = '',
}) => {
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#040404] text-white select-none ${className}`}
    >
      {/* Subtle archival coordinate grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center border-b border-white/10 bg-[#080808]/95 px-3.5 py-2.5 sm:px-5">
        <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.18em] text-[#D4D4D8] uppercase sm:text-[10px] sm:tracking-[0.22em]">
          <span className="inline-block h-1.5 w-1.5 shrink-0 bg-white/75 transition-colors duration-500 group-hover:bg-[#E2C290]" />
          <span>AUTOCAPTION · 60FPS</span>
        </div>
      </div>

      {/* Center Kinetic Timeline & Waveform */}
      <div className="relative z-10 flex flex-1 flex-col justify-center gap-4 px-3.5 py-5 sm:px-5 sm:py-6">
        {/* Word Timing Markers */}
        <div className="relative border border-white/10 bg-black/80 p-2.5 sm:p-3">
          {/* Hairline Playhead Needle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-[58%] z-20 w-[1px] bg-white/70 transition-colors duration-500 group-hover:bg-[#E2C290]"
          >
            <span className="absolute -top-[1px] -left-[3px] h-[5px] w-[7px] bg-white transition-colors duration-500 group-hover:bg-[#E2C290]" />
          </div>

          {/* Cue Lane */}
          <div className="flex items-stretch gap-1">
            {CUE_TOKENS.map((cue) => (
              <div
                key={cue.time}
                className={`${cue.widthClass} flex flex-col justify-between border px-1.5 py-1.5 transition-colors duration-500 sm:px-2.5 sm:py-2 ${
                  cue.active
                    ? 'border-white/40 bg-white/[0.08] group-hover:border-[#E2C290]/70 group-hover:bg-[#E2C290]/10'
                    : 'border-white/10 bg-[#070707]'
                }`}
              >
                <span className="font-mono text-[8px] tracking-[0.16em] text-[#626268] tabular-nums">
                  {cue.time}
                </span>
                <p
                  className={`mt-1.5 truncate font-serif text-xs tracking-[0.06em] uppercase transition-colors duration-500 sm:text-sm ${
                    cue.active
                      ? 'text-white group-hover:text-[#F3DFC1]'
                      : 'text-[#8E8E93]'
                  }`}
                >
                  {cue.word}
                </p>
              </div>
            ))}
          </div>

          {/* Waveform Bar Array */}
          <div className="mt-3 border-t border-white/10 pt-2.5">
            <div
              aria-hidden="true"
              className="flex h-10 items-end gap-[2px] sm:h-12 sm:gap-[3px]"
            >
              {RMS_ENVELOPE.map((amp, idx) => {
                const inActiveWindow = idx >= 17 && idx <= 26;
                return (
                  <span
                    key={idx}
                    style={{ height: `${amp}%` }}
                    className={`flex-1 transition-colors duration-500 ${
                      inActiveWindow
                        ? 'bg-white/75 group-hover:bg-[#E2C290]'
                        : 'bg-white/20 group-hover:bg-white/30'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Render-Engine Pipeline */}
      <div className="relative z-10 flex flex-wrap items-center border-t border-white/10 bg-[#080808]/95 px-3.5 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {PIPELINE_STAGES.map((stage, index) => (
            <React.Fragment key={stage}>
              <span
                className={`border px-2 py-1 font-mono text-[8px] tracking-[0.18em] uppercase transition-colors duration-500 sm:text-[9px] ${
                  index === PIPELINE_STAGES.length - 1
                    ? 'border-white/30 bg-white/[0.06] text-white group-hover:border-[#E2C290]/60 group-hover:text-[#F3DFC1]'
                    : 'border-white/15 bg-black text-[#A6A6AB]'
                }`}
              >
                {stage}
              </span>
              {index < PIPELINE_STAGES.length - 1 && (
                <span
                  aria-hidden="true"
                  className="font-mono text-[9px] text-[#626268]"
                >
                  -&gt;
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};
