import React, { useEffect, useRef } from 'react';
import {
  getGlobalScrollVelocity,
  subscribeGlobalScroll,
  useLenis,
} from '../hooks/useLenis';
import { IMAGE_STEP_COUNT, TEXT_STEP_COUNT } from './DisintegrationFilterDefs';

export type ScrollFocusStrength = 'subtle' | 'editorial' | 'liquid';

interface Subscriber {
  el: HTMLElement;
  strength: ScrollFocusStrength;
  visible: boolean;
  lastFilter: string;
  lastOpacity: string;
  lastTransform: string;
  lastWillChange: string;
}

const subscribers = new Set<Subscriber>();
const elToSub = new WeakMap<HTMLElement, Subscriber>();

let sharedRafId = 0;
let settleTimerId = 0;
let unsubscribeScroll: (() => void) | null = null;
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null;
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        let becameVisible = false;
        for (const entry of entries) {
          const sub = elToSub.get(entry.target as HTMLElement);
          if (!sub) continue;
          if (sub.visible !== entry.isIntersecting) {
            sub.visible = entry.isIntersecting;
            if (entry.isIntersecting) {
              becameVisible = true;
            }
          }
        }
        if (becameVisible) {
          scheduleFocusTick();
        }
      },
      { rootMargin: '260px 0px', threshold: 0 }
    );
  }
  return sharedObserver;
}

function scheduleFocusTick() {
  if (subscribers.size === 0 || sharedRafId) return;
  sharedRafId = requestAnimationFrame(runFocusTick);
}

function runFocusTick() {
  sharedRafId = 0;
  if (subscribers.size === 0) return;

  const vh = window.innerHeight || 900;
  const fastFling = Math.abs(getGlobalScrollVelocity()) > 120;

  // Batch all layout reads for visible subscribers before DOM style mutations
  const measurements: Array<{
    sub: Subscriber;
    top: number;
    bottom: number;
    height: number;
  }> = [];

  for (const sub of subscribers) {
    if (!sub.visible) continue;
    const rect = sub.el.getBoundingClientRect();
    measurements.push({
      sub,
      top: rect.top,
      bottom: rect.bottom,
      height: rect.height,
    });
  }

  for (let i = 0; i < measurements.length; i++) {
    const { sub, top, bottom, height } = measurements[i];
    const { el, strength } = sub;

    if (bottom < -vh * 0.25 || top > vh * 1.25) {
      continue;
    }

    let rawIntensity = 0;
    let dir = 0;

    // Continuous edge-based focus ramp for tall elements so they morph cleanly in/out
    if (height > vh * 0.62) {
      const enterThreshold = vh * 0.46;
      const exitThreshold = vh * 0.54;
      const rampSpan = vh * 0.46;
      if (top > enterThreshold) {
        rawIntensity = Math.min(1, (top - enterThreshold) / rampSpan);
        dir = 1;
      } else if (bottom < exitThreshold) {
        rawIntensity = Math.min(1, (exitThreshold - bottom) / rampSpan);
        dir = -1;
      }
    } else {
      const centerRatio = (top + height * 0.5) / vh;
      if (centerRatio < 0.26) {
        rawIntensity = Math.min(1, (0.26 - centerRatio) / 0.34);
        dir = -1;
      } else if (centerRatio > 0.74) {
        rawIntensity = Math.min(1, (centerRatio - 0.74) / 0.34);
        dir = 1;
      }
    }

    const intensity = rawIntensity * rawIntensity * (3 - 2 * rawIntensity);

    let nextFilter: string;
    let nextOpacity: string;
    let nextTransform: string;
    let nextWillChange: string;

    if (intensity <= 0.004) {
      nextFilter = 'none';
      nextOpacity = '1';
      nextTransform = 'none';
      nextWillChange = 'auto';
    } else {
      nextWillChange = 'opacity, transform, filter';
      if (strength === 'liquid') {
        const step = Math.min(
          IMAGE_STEP_COUNT,
          Math.max(1, Math.ceil(intensity * IMAGE_STEP_COUNT))
        );
        nextFilter = fastFling ? 'none' : `url(#disintegrate-${step})`;
        nextOpacity = (1 - intensity * 0.78).toFixed(3);
        nextTransform = `translate3d(0, ${(dir * intensity * 20).toFixed(1)}px, 0) scale(${(1 - intensity * 0.025).toFixed(4)})`;
      } else if (strength === 'editorial') {
        const step = Math.min(
          TEXT_STEP_COUNT,
          Math.max(1, Math.ceil(intensity * TEXT_STEP_COUNT))
        );
        nextFilter = fastFling ? 'none' : `url(#disintegrate-text-${step})`;
        nextOpacity = (1 - intensity * 0.8).toFixed(3);
        nextTransform = `translate3d(0, ${(dir * intensity * 14).toFixed(1)}px, 0)`;
      } else {
        const subtleSteps = Math.max(1, Math.round(TEXT_STEP_COUNT * 0.75));
        const step = Math.min(
          TEXT_STEP_COUNT,
          Math.max(1, Math.ceil(intensity * subtleSteps))
        );
        nextFilter = fastFling ? 'none' : `url(#disintegrate-text-${step})`;
        nextOpacity = (1 - intensity * 0.72).toFixed(3);
        nextTransform = `translate3d(0, ${(dir * intensity * 10).toFixed(1)}px, 0)`;
      }
    }

    if (sub.lastFilter !== nextFilter) {
      el.style.filter = nextFilter;
      sub.lastFilter = nextFilter;
    }
    if (sub.lastOpacity !== nextOpacity) {
      el.style.opacity = nextOpacity;
      sub.lastOpacity = nextOpacity;
    }
    if (sub.lastTransform !== nextTransform) {
      el.style.transform = nextTransform;
      sub.lastTransform = nextTransform;
    }
    if (sub.lastWillChange !== nextWillChange) {
      el.style.willChange = nextWillChange;
      sub.lastWillChange = nextWillChange;
    }
  }

  if (fastFling) {
    if (settleTimerId) window.clearTimeout(settleTimerId);
    settleTimerId = window.setTimeout(() => {
      settleTimerId = 0;
      scheduleFocusTick();
    }, 90);
  }
}

function ensureListeners() {
  if (!unsubscribeScroll) {
    unsubscribeScroll = subscribeGlobalScroll(scheduleFocusTick);
    window.addEventListener('resize', scheduleFocusTick, { passive: true });
  }
}

function teardownListeners() {
  if (unsubscribeScroll) {
    unsubscribeScroll();
    unsubscribeScroll = null;
    window.removeEventListener('resize', scheduleFocusTick);
  }
  if (sharedObserver) {
    sharedObserver.disconnect();
    sharedObserver = null;
  }
  if (settleTimerId) {
    window.clearTimeout(settleTimerId);
    settleTimerId = 0;
  }
}

function registerSubscriber(sub: Subscriber) {
  elToSub.set(sub.el, sub);
  subscribers.add(sub);
  ensureListeners();
  getSharedObserver()?.observe(sub.el);
  scheduleFocusTick();
}

function unregisterSubscriber(sub: Subscriber) {
  getSharedObserver()?.unobserve(sub.el);
  elToSub.delete(sub.el);
  subscribers.delete(sub);
  if (subscribers.size === 0) {
    if (sharedRafId) {
      cancelAnimationFrame(sharedRafId);
      sharedRafId = 0;
    }
    teardownListeners();
  }
}

interface ScrollFocusBlockProps {
  children: React.ReactNode;
  className?: string;
  strength?: ScrollFocusStrength;
  as?: 'div' | 'article' | 'p';
}

export const ScrollFocusBlock: React.FC<ScrollFocusBlockProps> = ({
  children,
  className = '',
  strength = 'subtle',
  as: Tag = 'div',
}) => {
  const { reducedMotion } = useLenis();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.style.opacity = '1';
      el.style.filter = 'none';
      el.style.transform = 'none';
      el.style.willChange = 'auto';
      return;
    }

    const sub: Subscriber = {
      el,
      strength,
      visible: true,
      lastFilter: '',
      lastOpacity: '',
      lastTransform: '',
      lastWillChange: '',
    };
    registerSubscriber(sub);
    return () => {
      unregisterSubscriber(sub);
      el.style.opacity = '';
      el.style.filter = '';
      el.style.transform = '';
      el.style.willChange = '';
    };
  }, [reducedMotion, strength]);

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement & HTMLParagraphElement & HTMLElement>}
      className={className}
    >
      {children}
    </Tag>
  );
};
