import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { FloatingHoverPreview } from '../components/FloatingHoverPreview';

export interface FloatingPreviewSlide {
  hash: string;
  label: string;
  imageUrl: string;
  aspectRatio: number;
  alt: string;
}

export interface WebPreviewPayload {
  kind: 'web';
  id: string;
  domainLabel: string;
  slides: FloatingPreviewSlide[];
  footerHint?: string;
}

export interface VideoPreviewPayload {
  kind: 'video';
  id: string;
  code: string;
  title: string;
  aspect: '16:9' | '9:16';
  videoUrl: string;
  posterUrl?: string;
}

export type FloatingPreviewPayload = WebPreviewPayload | VideoPreviewPayload;

interface FloatingPreviewContextValue {
  showPreview: (
    payload: FloatingPreviewPayload,
    clientX: number,
    clientY: number
  ) => void;
  movePreview: (clientX: number, clientY: number) => void;
  hidePreview: (id?: string) => void;
  clearPreview: () => void;
}

const NOOP = () => {};

const FloatingPreviewContext = createContext<FloatingPreviewContextValue>({
  showPreview: NOOP,
  movePreview: NOOP,
  hidePreview: NOOP,
  clearPreview: NOOP,
});

export const FloatingPreviewProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activePreview, setActivePreview] = useState<FloatingPreviewPayload | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: -500, y: -500 });

  const showPreview = useCallback(
    (payload: FloatingPreviewPayload, clientX: number, clientY: number) => {
      pointerRef.current = { x: clientX, y: clientY };
      setActivePreview((prev) => (prev?.id === payload.id ? prev : payload));
    },
    []
  );

  const movePreview = useCallback((clientX: number, clientY: number) => {
    pointerRef.current = { x: clientX, y: clientY };
  }, []);

  const hidePreview = useCallback((id?: string) => {
    setActivePreview((prev) => {
      if (!prev) return null;
      if (id && prev.id !== id) return prev;
      return null;
    });
  }, []);

  const clearPreview = useCallback(() => {
    setActivePreview(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePreview(null);
      }
    };
    const onBlur = () => setActivePreview(null);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const value = useMemo<FloatingPreviewContextValue>(
    () => ({
      showPreview,
      movePreview,
      hidePreview,
      clearPreview,
    }),
    [showPreview, movePreview, hidePreview, clearPreview]
  );

  return (
    <FloatingPreviewContext.Provider value={value}>
      {children}
      <FloatingHoverPreview preview={activePreview} pointerRef={pointerRef} />
    </FloatingPreviewContext.Provider>
  );
};

export function useFloatingPreview(): FloatingPreviewContextValue {
  return useContext(FloatingPreviewContext);
}
