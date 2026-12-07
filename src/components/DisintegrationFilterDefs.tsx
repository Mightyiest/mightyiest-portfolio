import React from 'react';

export const IMAGE_STEP_COUNT = 12;
export const TEXT_STEP_COUNT = 10;

interface SmokeStepConfig {
  id: string;
  scale: string;
  blur: string;
}

const IMAGE_STEPS: SmokeStepConfig[] = Array.from(
  { length: IMAGE_STEP_COUNT },
  (_, idx) => {
    const step = idx + 1;
    const t = step / IMAGE_STEP_COUNT;
    return {
      id: `disintegrate-${step}`,
      scale: (t * t * 34 + t * 8).toFixed(1),
      blur: (t * t * 5.2 + t * 1.0).toFixed(2),
    };
  }
);

const TEXT_STEPS: SmokeStepConfig[] = Array.from(
  { length: TEXT_STEP_COUNT },
  (_, idx) => {
    const step = idx + 1;
    const t = step / TEXT_STEP_COUNT;
    return {
      id: `disintegrate-text-${step}`,
      scale: (t * t * 20 + t * 5).toFixed(1),
      blur: (t * t * 3.8 + t * 0.7).toFixed(2),
    };
  }
);

function renderSmokeWaveFilter(
  step: SmokeStepConfig,
  baseFrequency: string,
  seed: number
) {
  return (
    <filter
      key={step.id}
      id={step.id}
      x="-15%"
      y="-15%"
      width="130%"
      height="130%"
      colorInterpolationFilters="sRGB"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency={baseFrequency}
        numOctaves={1}
        seed={seed}
        result="smokeFlow"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="smokeFlow"
        scale={step.scale}
        xChannelSelector="R"
        yChannelSelector="G"
        result="warped"
      />
      <feGaussianBlur in="warped" stdDeviation={step.blur} />
    </filter>
  );
}

export const DisintegrationFilterDefs: React.FC = () => {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
    >
      <defs>
        {IMAGE_STEPS.map((step) =>
          renderSmokeWaveFilter(step, '0.006 0.013', 11)
        )}
        {TEXT_STEPS.map((step) =>
          renderSmokeWaveFilter(step, '0.011 0.022', 19)
        )}
      </defs>
    </svg>
  );
};
