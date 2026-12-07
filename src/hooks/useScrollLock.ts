import { useEffect } from 'react';
import { useLenis } from './useLenis';

/**
 * Reference-counted scroll lock tied to a boolean open/active state.
 * Safe when multiple overlays overlap; restores Lenis only when all locks release.
 */
export function useScrollLock(locked: boolean): void {
  const { acquireScrollLock, releaseScrollLock } = useLenis();

  useEffect(() => {
    if (!locked) return;
    acquireScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [locked, acquireScrollLock, releaseScrollLock]);
}
