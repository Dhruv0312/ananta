import { useState, useEffect, useCallback } from 'react';
import { CHANTS } from '../data/anantaData';

export interface ChantStanza {
  label?: string;
  section?: string;
  text: string;
  translit?: string;
  meaning?: string;
}

export type ChantTradition = 'Vedic' | 'Stotra' | 'Ashtakam' | 'Upanishad' | 'Bhajan';

export interface CatalogChant {
  id: string;
  slug: string;
  title: string;
  sanskritTitle?: string;
  sourceBadge: string;
  tradition: ChantTradition;
  deity: string;
  stanzaCount: number;
  duration: string;
  durationSec: number;
  freqHz: number;
  audioUrl?: string;
  hasMeaning?: boolean;
  curatedRank?: number;
  form?: string;
  lineage?: string;
  intentions?: string[];
  previewSanskrit: string;
  previewTranslit: string;
  previewMeaning: string;
  shardUrl: string;
}

export interface ChantShard {
  id: string;
  slug: string;
  title: string;
  sanskritTitle?: string;
  deity: string;
  tradition: string;
  sourceBadge: string;
  stanzas: ChantStanza[];
}

const FALLBACK_CATALOG: CatalogChant[] = CHANTS.map((c) => ({
  id: c.id,
  slug: c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
  title: c.title,
  sourceBadge: c.sourceBadge,
  tradition: c.tradition,
  deity: c.deity,
  stanzaCount: 1,
  duration: c.duration,
  durationSec: c.durationSec,
  freqHz: c.freqHz,
  audioUrl: c.audioUrl,
  hasMeaning: true,
  previewSanskrit: c.sanskrit,
  previewTranslit: c.translit,
  previewMeaning: c.meaning,
  shardUrl: `/library/chants/${c.id}.json`,
}));

let catalogCache: CatalogChant[] | null = null;
let catalogPromise: Promise<CatalogChant[]> | null = null;
const shardCache = new Map<string, ChantShard>();

async function fetchCatalog(): Promise<CatalogChant[]> {
  if (catalogCache) return catalogCache;
  if (!catalogPromise) {
    catalogPromise = fetch('/library/chants-catalog.json?v=16')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CatalogChant[] | null) => {
        if (Array.isArray(data) && data.length > 0) {
          catalogCache = data;
          return data;
        }
        return FALLBACK_CATALOG;
      })
      .catch(() => FALLBACK_CATALOG);
  }
  return catalogPromise;
}

export async function loadChantShard(idOrUrl: string): Promise<ChantShard | null> {
  const key = idOrUrl.startsWith('/') ? idOrUrl : `/library/chants/${idOrUrl}.json`;
  const cached = shardCache.get(key);
  if (cached) return cached;
  try {
    const res = await fetch(`${key}?v=16`);
    if (!res.ok) return null;
    const data = (await res.json()) as ChantShard;
    if (data && Array.isArray(data.stanzas)) {
      shardCache.set(key, data);
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export function useChantsLibrary(enabled = true) {
  const [chants, setChants] = useState<CatalogChant[]>(catalogCache || FALLBACK_CATALOG);
  const [loaded, setLoaded] = useState<boolean>(Boolean(catalogCache));

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetchCatalog().then((list) => {
      if (!active) return;
      setChants(list);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [enabled]);

  const loadShard = useCallback((idOrUrl: string) => loadChantShard(idOrUrl), []);

  return { chants, loaded, loadShard };
}
