import { useCallback, useEffect, useState } from 'react';

const HASH_PREFIX = '#plate/';

function parsePlateHash(): string | null {
  const h = window.location.hash;
  if (h.startsWith(HASH_PREFIX)) {
    const id = decodeURIComponent(h.slice(HASH_PREFIX.length)).trim();
    return id || null;
  }
  return null;
}

export function useHashPlate() {
  const [activePlateId, setActivePlateIdState] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parsePlateHash();
  });

  useEffect(() => {
    const onHashChange = () => {
      setActivePlateIdState(parsePlateHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setActivePlateId = useCallback((id: string | null) => {
    setActivePlateIdState(id);
    if (id) {
      const targetHash = `${HASH_PREFIX}${encodeURIComponent(id)}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    } else if (window.location.hash.startsWith(HASH_PREFIX)) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  return { activePlateId, setActivePlateId };
}
