import { useState, useEffect, useCallback, useMemo } from 'react';
import { Scripture } from '../data/anantaData';

export interface ShardedVerse {
  n: number;
  devanagari: string[];
  iast: string[];
  translation: string;
  translator?: string;
  wordMeanings?: string;
  audioStartSec?: number;
  audioEndSec?: number;
}

export interface AudioPart {
  label: string;
  audioUrl: string;
  durationSec: number;
}

export interface ShardedChapter {
  slug: string;
  number: number;
  sanskritLabel: string;
  subtitle: string;
  title: string;
  slokaRange: string;
  summary?: string;
  audioUrl?: string;
  audioDurationSec?: number;
  audioLabel?: string;
  audioParts?: AudioPart[];
  chapterStartSec?: number;
  chapterEndSec?: number;
  hindiAudioUrl?: string;
  hindiAudioDurationSec?: number;
  hindiStartSec?: number;
  hindiEndSec?: number;
  hindiLabel?: string;
  verses: ShardedVerse[];
}

interface CatalogEntry {
  slug: string;
  title: string;
  subtitle: string;
  symbol: string;
  tradition: 'vedic' | 'upanishad' | 'vedanta' | 'yoga' | 'commentary';
  traditionLabel: string;
  chaptersLabel: string;
  chaptersCount: number;
  versesLabel: string;
  versesCount: string;
  readingTime: string;
  source: string;
  recension: string;
  baseFreqHz: number;
  metaPath: string;
}

export interface ShardedMetaChapter {
  number: number;
  sanskritLabel: string;
  title: string;
  subtitle: string;
  versesCount: number;
  file: string;
}

export interface ShardedMeta {
  slug: string;
  title: string;
  chapters: ShardedMetaChapter[];
}

export interface SearchVerseEntry {
  slug: string;
  title: string;
  chapter: number;
  verse: number;
  snippet: string;
}

let cachedCatalog: CatalogEntry[] | null = null;
let cachedSearchIndex: SearchVerseEntry[] | null = null;
const chapterCache = new Map<string, ShardedChapter>();
const metaCache = new Map<string, ShardedMeta>();

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function useLibrary() {
  const [catalogEntries, setCatalogEntries] = useState<CatalogEntry[]>(cachedCatalog || []);

  useEffect(() => {
    if (cachedCatalog) return;
    let active = true;
    fetch('/library/catalog.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.shardedScriptures) return;
        cachedCatalog = data.shardedScriptures;
        setCatalogEntries(data.shardedScriptures);
      })
      .catch(() => {
        // Fallback silently to bundled SCRIPTURES
      });
    return () => {
      active = false;
    };
  }, []);

  const shardedSlugs = useMemo(
    () => new Set(catalogEntries.map((c) => c.slug)),
    [catalogEntries]
  );

  // Serve only complete, sharded texts from public/library/catalog.json
  const scriptures: Scripture[] = useMemo(
    () =>
      catalogEntries.map((c) => ({
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        symbol: c.symbol,
        symbolStyle: 'primary',
        tradition: c.tradition,
        traditionLabel: c.traditionLabel,
        chaptersLabel: c.chaptersLabel,
        chaptersCount: c.chaptersCount,
        versesLabel: c.versesLabel,
        versesCount: c.versesCount,
        readingTime: c.readingTime,
        source: c.source,
        recension: c.recension,
        rating: '5.0',
        reviews: '1.0k',
        bannerTag: `${c.traditionLabel} · Sharded`,
        discourseTitle: `${c.title} · Contemplative Drone`,
        discourseSpeaker: '432Hz Tanpura Drone',
        discourseSeries: c.traditionLabel,
        discourseDurationSec: 900,
        baseFreqHz: c.baseFreqHz || 136.1,
        chapters: Array.from({ length: c.chaptersCount }, (_, idx) => ({
          number: idx + 1,
          sanskritLabel: `अध्याय ${idx + 1}`,
          subtitle: `Chapter ${idx + 1}`,
          title: `Chapter ${idx + 1}`,
          slokaRange: '',
          devanagari: [],
          transliteration: [],
          translation: '',
          exegesisTitle: 'Summary',
          exegesisIntro: '',
          tenets: [],
        })),
      })),
    [catalogEntries]
  );

  const loadChapter = useCallback(async (slug: string, chapterNumber: number): Promise<ShardedChapter | null> => {
    const key = `${slug}:${chapterNumber}`;
    if (chapterCache.has(key)) return chapterCache.get(key)!;
    try {
      const res = await fetch(`/library/texts/${slug}/ch-${pad2(chapterNumber)}.json`);
      if (!res.ok) return null;
      const data: ShardedChapter = await res.json();
      chapterCache.set(key, data);
      return data;
    } catch {
      return null;
    }
  }, []);

  const loadSearchIndex = useCallback(async (): Promise<SearchVerseEntry[]> => {
    if (cachedSearchIndex) return cachedSearchIndex;
    try {
      const res = await fetch('/library/search-index.json');
      if (!res.ok) return [];
      const data: SearchVerseEntry[] = await res.json();
      cachedSearchIndex = data;
      return data;
    } catch {
      return [];
    }
  }, []);

  const loadMeta = useCallback(async (slug: string): Promise<ShardedMeta | null> => {
    if (metaCache.has(slug)) return metaCache.get(slug)!;
    try {
      const res = await fetch(`/library/texts/${slug}/meta.json`);
      if (!res.ok) return null;
      const data: ShardedMeta = await res.json();
      metaCache.set(slug, data);
      return data;
    } catch {
      return null;
    }
  }, []);

  return {
    scriptures,
    shardedSlugs,
    loadMeta,
    loadChapter,
    loadSearchIndex,
  };
}
