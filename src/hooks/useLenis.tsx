import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Lenis from 'lenis';

export interface LenisScrollState {
  scroll: number;
  velocity: number;
}

export type ScrollListener = (state: LenisScrollState) => void;

const globalScrollListeners = new Set<ScrollListener>();
let globalScrollVelocity = 0;

export function subscribeGlobalScroll(listener: ScrollListener): () => void {
  globalScrollListeners.add(listener);
  return () => {
    globalScrollListeners.delete(listener);
  };
}

export function getGlobalScrollVelocity(): number {
  return globalScrollVelocity;
}

function notifyGlobalScroll(state: LenisScrollState) {
  globalScrollVelocity = state.velocity;
  for (const listener of globalScrollListeners) {
    listener(state);
  }
}

interface LenisContextValue {
  velocityRef: React.MutableRefObject<number>;
  scrollYRef: React.MutableRefObject<number>;
  stop: () => void;
  start: () => void;
  acquireScrollLock: () => void;
  releaseScrollLock: () => void;
  subscribeScroll: (listener: ScrollListener) => () => void;
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  reducedMotion: boolean;
}

const LenisContext = createContext<LenisContextValue | null>(null);

export const LenisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef<number>(0);
  const scrollYRef = useRef<number>(0);
  const lockCountRef = useRef<number>(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      globalScrollVelocity = 0;
      velocityRef.current = 0;
      scrollYRef.current = window.scrollY;
      const onScroll = () => {
        const y = window.scrollY;
        scrollYRef.current = y;
        velocityRef.current = 0;
        notifyGlobalScroll({ scroll: y, velocity: 0 });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      lerp: 0.105,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    if (lockCountRef.current > 0) {
      lenis.stop();
    }

    lenis.on('scroll', (e: Lenis) => {
      velocityRef.current = e.velocity;
      scrollYRef.current = e.scroll;
      notifyGlobalScroll({ scroll: e.scroll, velocity: e.velocity });
    });

    let rafId = 0;
    const raf = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(raf);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        velocityRef.current = 0;
        globalScrollVelocity = 0;
      } else {
        startRaf();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    startRaf();

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) cancelAnimationFrame(rafId);
      globalScrollVelocity = 0;
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = 'hidden';
  }, []);

  const start = useCallback(() => {
    if (lockCountRef.current > 0) return;
    document.documentElement.style.overflow = '';
    lenisRef.current?.start();
  }, []);

  const acquireScrollLock = useCallback(() => {
    const prev = lockCountRef.current;
    lockCountRef.current = prev + 1;
    if (prev === 0) {
      lenisRef.current?.stop();
      document.documentElement.style.overflow = 'hidden';
    }
  }, []);

  const releaseScrollLock = useCallback(() => {
    const next = Math.max(0, lockCountRef.current - 1);
    lockCountRef.current = next;
    if (next === 0) {
      document.documentElement.style.overflow = '';
      lenisRef.current?.start();
    }
  }, []);

  const subscribeScroll = useCallback((listener: ScrollListener) => {
    return subscribeGlobalScroll(listener);
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement, offset = 0) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset,
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'auto' });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target });
    } else {
      target.scrollIntoView();
    }
  }, []);

  const value = useMemo<LenisContextValue>(
    () => ({
      velocityRef,
      scrollYRef,
      stop,
      start,
      acquireScrollLock,
      releaseScrollLock,
      subscribeScroll,
      scrollTo,
      reducedMotion,
    }),
    [stop, start, acquireScrollLock, releaseScrollLock, subscribeScroll, scrollTo, reducedMotion]
  );

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
};

export function useLenis() {
  const ctx = useContext(LenisContext);
  if (!ctx) {
    throw new Error('useLenis must be used within LenisProvider');
  }
  return ctx;
}
