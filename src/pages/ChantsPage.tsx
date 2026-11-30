import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAnanta, formatSeconds } from '../context/AnantaContext';
import {
  useChantsLibrary,
  CatalogChant,
  ChantStanza,
  ChantTradition,
} from '../hooks/useChantsLibrary';

type BrowseTab = 'popular' | 'audio' | 'deities' | 'traditions' | 'all';

// Real-world devotional popularity order for the dedicated "Popular" tab
const POPULAR_ORDER: string[] = [
  'hanuman-chalisa',
  'hanuman-bajrang-baan',
  'gayatri-mantra',
  'mahamrityunjaya-mantra',
  'om-namah-shivaya',
  'vishnu-sahasranamam',
  'sree-lalitha-sahasra-nama-stotram',
  'shiv-tandav-stotram',
  'ashtalakshmi-stotram',
  'ganapati-atharvashirsha',
  'sri-suktam',
  'mahishasura-mardini-stotra',
  'kaal-bhairav-ashtakam',
  'aditya-hridayam',
  'nirvana-shatakam-atma-shatakam',
  'ram-raksha-stotra',
  'sankata-mochana-hanuman-ashtakam',
  'rudrashtakam',
  'lingashtakam',
  'madhurashtakam',
  'bhaja-govindam',
  'sri-rudram-namakam-chamakam',
  'sri-rudram-namakam',
  'sri-rudram-chamakam',
  'kanakadhara-stotram',
  'shiva-panchakshari-stotram',
  'bilvaashtakam',
  'achyut-ashtakam',
  'achyutam-keshavam-krishna-damodaram',
  'kasi-vishwanathashtakam',
  'dakshina-murthy-stotram',
  'guru-paduka-stotram',
  'maha-lakshmi-ashtakam',
  'durga-suktam',
  'devi-mahatmyam-devi-kavacham',
  'narayana-suktam',
  'purusha-sukta',
  'mantra-pushpam',
  'bhavani-ashtakam',
  'vakratunda-mahakaya',
  'saraswati-vandana-ya-kundendu-tushar-har-dhawla',
  'nava-graha-stotram',
  'shiva-mahimna-stotram',
  'sree-annapurna-stotram-sri-annapurna-ashtakam',
  'harivarasanam-hariharatmaja-ashtakam',
  'chandrasekhara-ashtakam',
  'damodara-ashtakam',
  'govindashtakam',
  'jagannatha-ashtakam',
  'gurvashtakam',
  'subrahmanya-bhujanga-stotram',
  'nasadiya-sukta-hymn-of-creation',
  'shanti-mantra-asato-ma-sadgamaya',
];

const POPULAR_RANK_MAP = new Map<string, number>(
  POPULAR_ORDER.map((slug, idx) => [slug, idx + 1])
);

const DEITY_SHELVES: { name: string; glyph: string; subtitle: string }[] = [
  { name: 'Shiva', glyph: 'शि', subtitle: 'Rudram, Bhairava, Dakshinamurthy & Ashtakams' },
  { name: 'Vishnu', glyph: 'वि', subtitle: 'Sahasranamam, Narayana, Narasimha & Venkateswara' },
  { name: 'Devi & Shakti', glyph: 'दे', subtitle: 'Lalita Sahasranamam, Durga, Kali & Mahavidyas' },
  { name: 'Hanuman', glyph: 'हं', subtitle: 'Chalisa, Sankata Mochana, Kavacham & Ashtakams' },
  { name: 'Ganesha', glyph: 'गं', subtitle: 'Atharvashirsha, Sankata Nashana & Sahasranama' },
  { name: 'Krishna', glyph: 'कृ', subtitle: 'Bhaja Govindam, Madhurashtakam & Achyutashtakam' },
  { name: 'Rama', glyph: 'रा', subtitle: 'Ram Raksha Stotra, Ramashtakam & Stutis' },
  { name: 'Lakshmi', glyph: 'श्री', subtitle: 'Sri Suktam, Ashtalakshmi & Kanakadhara' },
  { name: 'Surya & Navagraha', glyph: 'सू', subtitle: 'Gayatri, Aditya Hridayam & Nine Planets' },
  { name: 'Saraswati', glyph: 'स', subtitle: 'Vedic Suktas, Vandana & Sharada Ashtakams' },
  { name: 'Subrahmanya & Guru', glyph: 'गु', subtitle: 'Kartikeya, Ayyappa, Dattatreya & Guru Hymns' },
  { name: 'Vedic & Universal', glyph: 'ॐ', subtitle: 'Nasadiya Sukta, Upanishads, Shanti & Sacred Rivers' },
];

const TRADITION_SHELVES: { value: ChantTradition; label: string; glyph: string; subtitle: string }[] = [
  {
    value: 'Vedic',
    label: 'Vedic & Suktas',
    glyph: 'वे',
    subtitle: 'Rigveda, Yajurveda, Sri Rudram, Suktas, Ghanapatham & Shanti Mantras',
  },
  {
    value: 'Upanishad',
    label: 'Upanishads',
    glyph: 'उ',
    subtitle: 'Taittiriya, Kena, Mundaka, Mandukya, Maha Narayana & Shiva Sankalpa',
  },
  {
    value: 'Ashtakam',
    label: 'Ashtakams & Shatakams',
    glyph: 'अ',
    subtitle: 'Classical 8-verse & 6-verse poetic gems by Adi Shankara and Tulsidas',
  },
  {
    value: 'Stotra',
    label: 'Stotras & Kavachams',
    glyph: 'स्तो',
    subtitle: 'Sahasranamas, Ashtottaras, Hridayams & protective Kavachams',
  },
  {
    value: 'Bhajan',
    label: 'Bhajans & Chalisas',
    glyph: 'भ',
    subtitle: 'Chalisas, devotional Stutis, Aartis & contemplative songs',
  },
];

const PAGE_SIZE = 40;

const INTENTION_OPTIONS = [
  'Daily Practice',
  'Peace & Healing',
  'Wisdom & Advaita',
  'Protection & Courage',
  'Grace & Abundance',
];

const FORM_OPTIONS = [
  'Suktam',
  'Ashtakam',
  'Sahasranama',
  'Ashtottara',
  'Kavacham',
  'Chalisa & Aarti',
  'Keerthana',
  'Upanishad',
  'Stotra & Mantra',
];

const LINEAGE_OPTIONS = [
  'Vedic & Upanishads',
  'Adi Shankaracharya',
  'Epics & Puranas',
  'Tulsidas & Bhakti Saints',
  'Classical Tradition',
];

function getPopScore(c: CatalogChant): number {
  const explicit = POPULAR_RANK_MAP.get(c.slug);
  if (explicit !== undefined) return explicit;
  if (c.audioUrl) return 100 + (c.curatedRank ?? 50);
  return 200 + (c.curatedRank ?? 500);
}

function searchScore(c: CatalogChant, q: string): number {
  const title = c.title.toLowerCase();
  const titleCompact = title.replace(/\s+/g, '');
  const qCompact = q.replace(/\s+/g, '');
  const deity = c.deity.toLowerCase();
  const trad = c.tradition.toLowerCase();
  const form = (c.form || '').toLowerCase();
  const lineage = (c.lineage || '').toLowerCase();
  const translit = c.previewTranslit.toLowerCase();
  const skt = (c.sanskritTitle || '').toLowerCase();

  let score = 0;
  if (title === q || titleCompact === qCompact) score += 200;
  else if (title.startsWith(q) || titleCompact.startsWith(qCompact)) score += 120;
  else if (new RegExp(`\\b${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(title)) score += 85;
  else if (title.includes(q) || titleCompact.includes(qCompact)) score += 55;
  else if (deity.includes(q)) score += 35;
  else if (trad.includes(q) || form.includes(q) || lineage.includes(q)) score += 25;
  else if (skt.includes(q) || translit.includes(q)) score += 15;

  if (score === 0) return 0;
  if (c.audioUrl) score += 20;
  if (c.hasMeaning) score += 10;
  return score;
}

function sortByPopular(list: CatalogChant[]): CatalogChant[] {
  return [...list].sort(
    (a, b) => getPopScore(a) - getPopScore(b) || a.title.localeCompare(b.title)
  );
}

export const ChantsPage: React.FC = () => {
  const { chants, loadShard } = useChantsLibrary();
  const {
    activeTrack,
    isPlaying,
    isBuffering,
    currentTimeSec,
    loop,
    tanpuraOn,
    playTrack,
    togglePlay,
    toggleLoop,
    toggleTanpura,
    seekTo,
  } = useAnanta();

  const activeChantId = activeTrack.id.startsWith('chant-')
    ? activeTrack.id.slice('chant-'.length)
    : null;

  const [tab, setTab] = useState<BrowseTab>('popular');
  const [activeDeity, setActiveDeity] = useState<string | null>(null);
  const [activeTradition, setActiveTradition] = useState<ChantTradition | null>(null);
  const [onlyAudio, setOnlyAudio] = useState(false);
  const [onlyEnglish, setOnlyEnglish] = useState(false);
  const [purposeFilter, setPurposeFilter] = useState<string>('all');
  const [formFilter, setFormFilter] = useState<string>('all');
  const [lineageFilter, setLineageFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (activeChantId) return activeChantId;
    try {
      const saved = sessionStorage.getItem('ananta_last_chant_id');
      if (saved) return saved;
    } catch {}
    return '1';
  });
  const [selectedStanzas, setSelectedStanzas] = useState<ChantStanza[] | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [japaCount, setJapaCount] = useState(0);

  useEffect(() => {
    if (activeChantId && chants.some((c) => c.id === activeChantId)) {
      setSelectedId(activeChantId);
    }
  }, [activeChantId, chants]);

  const selected = useMemo(
    () => chants.find((c) => c.id === selectedId) || chants[0],
    [chants, selectedId]
  );

  useEffect(() => {
    if (!selected) return;
    try {
      sessionStorage.setItem('ananta_last_chant_id', selected.id);
    } catch {}
    setPreviewIdx(0);
    setJapaCount(0);
    let active = true;
    loadShard(selected.shardUrl).then((shard) => {
      if (active) setSelectedStanzas(shard?.stanzas || null);
    });
    return () => {
      active = false;
    };
  }, [selected, loadShard]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [tab, activeDeity, activeTradition, onlyAudio, onlyEnglish, purposeFilter, formFilter, lineageFilter, query]);

  const switchTab = (next: BrowseTab) => {
    setTab(next);
    setActiveDeity(null);
    setActiveTradition(null);
    setOnlyAudio(false);
    setOnlyEnglish(false);
    setPurposeFilter('all');
    setFormFilter('all');
    setLineageFilter('all');
    setQuery('');
  };

  const activeFilterCount =
    (purposeFilter !== 'all' ? 1 : 0) +
    (formFilter !== 'all' ? 1 : 0) +
    (lineageFilter !== 'all' ? 1 : 0);

  const matchesExtraFilters = (c: CatalogChant) => {
    if (onlyAudio && !c.audioUrl) return false;
    if (onlyEnglish && !c.hasMeaning) return false;
    if (purposeFilter !== 'all' && !(c.intentions || []).includes(purposeFilter)) return false;
    if (formFilter !== 'all' && c.form !== formFilter) return false;
    if (lineageFilter !== 'all' && c.lineage !== lineageFilter) return false;
    return true;
  };

  const totalAudioCount = useMemo(
    () => chants.filter((c) => Boolean(c.audioUrl)).length,
    [chants]
  );

  const deityCountMap = useMemo(() => {
    const map = new Map<string, { total: number; audio: number }>();
    for (const c of chants) {
      const cur = map.get(c.deity) || { total: 0, audio: 0 };
      cur.total++;
      if (c.audioUrl) cur.audio++;
      map.set(c.deity, cur);
    }
    return map;
  }, [chants]);

  const traditionCountMap = useMemo(() => {
    const map = new Map<string, { total: number; audio: number }>();
    for (const c of chants) {
      const cur = map.get(c.tradition) || { total: 0, audio: 0 };
      cur.total++;
      if (c.audioUrl) cur.audio++;
      map.set(c.tradition, cur);
    }
    return map;
  }, [chants]);

  const trimmedQuery = query.trim().toLowerCase();
  const isSearching = trimmedQuery.length > 0;

  const searchResults = useMemo(() => {
    if (!isSearching) return [];
    return chants
      .map((c) => ({ c, score: searchScore(c, trimmedQuery) }))
      .filter((x) => x.score > 0 && matchesExtraFilters(x.c))
      .sort((a, b) => b.score - a.score || getPopScore(a.c) - getPopScore(b.c))
      .map((x) => x.c);
  }, [chants, isSearching, trimmedQuery, onlyAudio, onlyEnglish, purposeFilter, formFilter, lineageFilter]);

  // Curated Popular shelf (top 50 beloved chants in popularity order)
  const popularList = useMemo(
    () =>
      chants
        .filter((c) => POPULAR_RANK_MAP.has(c.slug) && matchesExtraFilters(c))
        .sort((a, b) => getPopScore(a) - getPopScore(b)),
    [chants, onlyAudio, onlyEnglish, purposeFilter, formFilter, lineageFilter]
  );

  const activeFlatList = useMemo(() => {
    let base = chants;
    if (tab === 'audio') {
      base = chants.filter((c) => Boolean(c.audioUrl));
    } else if (tab === 'deities' && activeDeity) {
      base = chants.filter((c) => c.deity === activeDeity);
    } else if (tab === 'traditions' && activeTradition) {
      base = chants.filter((c) => c.tradition === activeTradition);
    }
    return sortByPopular(base.filter(matchesExtraFilters));
  }, [chants, tab, activeDeity, activeTradition, onlyAudio, onlyEnglish, purposeFilter, formFilter, lineageFilter]);

  if (!selected) return null;

  const isLoaded = activeTrack.id === `chant-${selected.id}`;
  const playing = isLoaded && isPlaying;
  const duration = isLoaded ? activeTrack.durationSec || selected.durationSec : selected.durationSec;
  const sec = isLoaded ? currentTimeSec : 0;
  const pct = duration > 0 ? Math.min(100, (sec / duration) * 100) : 0;

  const isMultiVerse = Boolean(
    (selectedStanzas && selectedStanzas.length > 1) || selected.stanzaCount > 1
  );

  const activeStanza: ChantStanza =
    selectedStanzas && selectedStanzas.length > 0
      ? selectedStanzas[previewIdx] || selectedStanzas[0]
      : {
          label: 'Mūla Mantra',
          text: selected.previewSanskrit,
          translit: selected.previewTranslit,
          meaning: selected.previewMeaning,
        };

  const handleSelectOrPlay = (c: CatalogChant) => {
    setSelectedId(c.id);
    if (!c.audioUrl) return;
    if (activeTrack.id === `chant-${c.id}` && activeTrack.audioUrl === c.audioUrl) {
      togglePlay();
    } else {
      playTrack({
        id: `chant-${c.id}`,
        title: c.title,
        subtitle: c.deity,
        speakerOrDeity: c.deity,
        durationSec: c.durationSec,
        freqHz: c.freqHz,
        audioUrl: c.audioUrl,
      });
    }
  };

  const stepChant = (dir: -1 | 1) => {
    const list = isSearching
      ? searchResults
      : tab === 'popular'
      ? popularList
      : activeFlatList;
    const pool = list.length > 0 ? list : chants;
    const idx = pool.findIndex((c) => c.id === selected.id);
    const next = pool[(idx + dir + pool.length) % pool.length] || pool[0];
    if (next) handleSelectOrPlay(next);
  };

  const stepPreviewStanza = (dir: -1 | 1) => {
    if (!selectedStanzas || selectedStanzas.length <= 1) return;
    setPreviewIdx((i) => (i + dir + selectedStanzas.length) % selectedStanzas.length);
  };

  const renderChantRow = (c: CatalogChant, idx: number) => {
    const isSel = c.id === selected.id;
    const rowPlaying = activeTrack.id === `chant-${c.id}` && isPlaying;
    const hasFullHymn = c.stanzaCount > 1;

    return (
      <div
        key={c.id}
        className="hairline-b w-full py-3.5 flex items-center justify-between gap-4 group"
      >
        <button
          type="button"
          onClick={() => handleSelectOrPlay(c)}
          className="flex items-baseline gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
        >
          <span
            style={{ color: rowPlaying || c.audioUrl ? 'var(--accent)' : 'var(--ink-muted)' }}
            className="text-[11.5px] tabular-nums w-6 shrink-0 inline-flex items-center"
            title={c.audioUrl ? 'Play audio recitation' : undefined}
          >
            {rowPlaying ? (
              '●'
            ) : c.audioUrl ? (
              <span className="material-symbols-outlined text-[15px]">volume_up</span>
            ) : (
              String(idx + 1).padStart(2, '0')
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span
                style={{ color: isSel ? 'var(--accent)' : undefined }}
                className="font-serif text-[18px] leading-snug truncate group-hover:opacity-75 transition-opacity"
              >
                {c.title}
              </span>
              {c.hasMeaning && (
                <span
                  style={{ color: 'var(--ink-muted)' }}
                  className="text-[10px] uppercase tracking-[0.14em] shrink-0"
                  title="Includes English translation"
                >
                  EN
                </span>
              )}
            </div>
            <p style={{ color: 'var(--ink-muted)' }} className="text-[11.5px] truncate mt-0.5">
              {c.deity} · {c.tradition}
            </p>
          </div>
        </button>

        <div className="flex items-baseline gap-4 shrink-0 text-[12px]">
          <Link
            to={`/chants/${c.id}`}
            style={{ color: hasFullHymn ? 'var(--accent)' : 'var(--ink-muted)' }}
            className={
              hasFullHymn ? 'hover:underline underline-offset-4 font-medium' : 'hover:opacity-80'
            }
            title={`Open Samhitā edition of ${c.title}`}
          >
            {hasFullHymn ? 'Samhitā →' : 'Mālā'}
          </Link>
          <span
            style={{ color: 'var(--ink-muted)' }}
            className="hidden sm:inline tabular-nums w-16 text-right"
          >
            {c.audioUrl
              ? c.duration
              : hasFullHymn
              ? `${c.stanzaCount} v.`
              : 'Mantra'}
          </span>
        </div>
      </div>
    );
  };

  const renderFilterStrip = (count: number, hideAudioToggle = false) => (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[12px] pt-1">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <label className="inline-flex items-center gap-1">
          <span style={{ color: 'var(--ink-muted)' }}>Purpose:</span>
          <select
            aria-label="Filter by purpose"
            value={purposeFilter}
            onChange={(e) => setPurposeFilter(e.target.value)}
            style={{ color: purposeFilter !== 'all' ? 'var(--accent)' : 'var(--ink-primary)' }}
            className="bg-transparent font-medium focus:outline-none cursor-pointer"
          >
            <option
              value="all"
              style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
            >
              All
            </option>
            {INTENTION_OPTIONS.map((opt) => (
              <option
                key={opt}
                value={opt}
                style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
              >
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1">
          <span style={{ color: 'var(--ink-muted)' }}>Form:</span>
          <select
            aria-label="Filter by hymn form"
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            style={{ color: formFilter !== 'all' ? 'var(--accent)' : 'var(--ink-primary)' }}
            className="bg-transparent font-medium focus:outline-none cursor-pointer"
          >
            <option
              value="all"
              style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
            >
              All
            </option>
            {FORM_OPTIONS.map((opt) => (
              <option
                key={opt}
                value={opt}
                style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
              >
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1">
          <span style={{ color: 'var(--ink-muted)' }}>Lineage:</span>
          <select
            aria-label="Filter by lineage"
            value={lineageFilter}
            onChange={(e) => setLineageFilter(e.target.value)}
            style={{ color: lineageFilter !== 'all' ? 'var(--accent)' : 'var(--ink-primary)' }}
            className="bg-transparent font-medium focus:outline-none cursor-pointer"
          >
            <option
              value="all"
              style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
            >
              All
            </option>
            {LINEAGE_OPTIONS.map((opt) => (
              <option
                key={opt}
                value={opt}
                style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
              >
                {opt}
              </option>
            ))}
          </select>
        </label>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setPurposeFilter('all');
              setFormFilter('all');
              setLineageFilter('all');
            }}
            style={{ color: 'var(--ink-muted)' }}
            className="hover:opacity-80 underline underline-offset-4 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-4">
        {!hideAudioToggle && (
          <button
            type="button"
            role="switch"
            aria-checked={onlyAudio}
            onClick={() => setOnlyAudio((v) => !v)}
            style={{ color: onlyAudio ? 'var(--accent)' : 'var(--ink-muted)' }}
            className={`inline-flex items-center gap-1 cursor-pointer ${
              onlyAudio ? 'font-medium' : 'hover:opacity-80'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">volume_up</span>
            <span>Audio</span>
          </button>
        )}

        <button
          type="button"
          role="switch"
          aria-checked={onlyEnglish}
          onClick={() => setOnlyEnglish((v) => !v)}
          style={{ color: onlyEnglish ? 'var(--accent)' : 'var(--ink-muted)' }}
          className={`cursor-pointer ${onlyEnglish ? 'font-medium' : 'hover:opacity-80'}`}
        >
          English
        </button>

        <span style={{ color: 'var(--ink-muted)' }} className="tabular-nums opacity-75">
          {count}
        </span>
      </div>
    </div>
  );

  const showDeityGrid = !isSearching && tab === 'deities' && !activeDeity;
  const showTraditionGrid = !isSearching && tab === 'traditions' && !activeTradition;
  const showPopular = !isSearching && tab === 'popular';

  return (
    <div className="pt-10 pb-24 md:pt-14 md:pb-28 space-y-14">
      {/* Active Sanctuary Stage */}
      <section className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.16em]"
            >
              {selected.sourceBadge} · {selected.deity}
              {selected.audioUrl ? ` · ${selected.freqHz}Hz` : ` · ${selected.tradition}`}
            </p>
            <h1 className="font-serif text-[30px] md:text-[36px] leading-tight font-normal mt-1">
              {selected.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 pt-2 shrink-0">
            <button
              type="button"
              onClick={() => stepChant(-1)}
              style={{ color: 'var(--ink-muted)' }}
              className="hover:opacity-75 cursor-pointer"
              title="Previous chant"
            >
              <span className="material-symbols-outlined text-[19px] block">skip_previous</span>
            </button>

            {selected.audioUrl ? (
              <button
                type="button"
                onClick={() => handleSelectOrPlay(selected)}
                style={{
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                  borderRadius: '9999px',
                }}
                className="w-10 h-10 border flex items-center justify-center hover:opacity-80 cursor-pointer transition-opacity"
                aria-label={playing ? 'Pause' : 'Play'}
              >
                <span
                  className={`material-symbols-outlined text-[22px] ${
                    playing && isBuffering ? 'animate-spin' : ''
                  }`}
                >
                  {playing ? (isBuffering ? 'progress_activity' : 'pause') : 'play_arrow'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={toggleTanpura}
                style={{
                  borderColor: tanpuraOn ? 'var(--accent)' : 'var(--rule)',
                  color: tanpuraOn ? 'var(--accent)' : 'var(--ink-secondary)',
                  borderRadius: '9999px',
                }}
                className="w-10 h-10 border flex items-center justify-center hover:opacity-80 cursor-pointer transition-opacity"
                title={tanpuraOn ? 'Stop 432Hz Tanpura' : 'Chant with 432Hz Tanpura drone'}
                aria-label="Toggle Tanpura drone"
              >
                <span className="material-symbols-outlined text-[20px]">music_note</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => stepChant(1)}
              style={{ color: 'var(--ink-muted)' }}
              className="hover:opacity-75 cursor-pointer"
              title="Next chant"
            >
              <span className="material-symbols-outlined text-[19px] block">skip_next</span>
            </button>

            {selected.audioUrl && (
              <>
                <button
                  type="button"
                  onClick={toggleTanpura}
                  style={{ color: tanpuraOn ? 'var(--accent)' : 'var(--ink-muted)' }}
                  className="hover:opacity-75 cursor-pointer ml-1"
                  title="Toggle 432Hz Tanpura drone"
                >
                  <span className="material-symbols-outlined text-[17px] block">music_note</span>
                </button>

                <button
                  type="button"
                  onClick={toggleLoop}
                  style={{ color: loop ? 'var(--accent-teal)' : 'var(--ink-muted)' }}
                  className="hover:opacity-75 cursor-pointer"
                  title="Loop"
                >
                  <span className="material-symbols-outlined text-[17px] block">repeat</span>
                </button>
              </>
            )}
          </div>
        </div>

        {selected.audioUrl && (
          <div className="space-y-1.5">
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if (!isLoaded) handleSelectOrPlay(selected);
                seekTo(((e.clientX - rect.left) / rect.width) * duration);
              }}
              style={{ backgroundColor: 'var(--rule)' }}
              className="w-full h-[1.5px] cursor-pointer"
            >
              <div
                style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }}
                className="h-full transition-all"
              />
            </div>
            <div
              style={{ color: 'var(--ink-muted)' }}
              className="flex justify-between text-[11px] tabular-nums"
            >
              <span>{formatSeconds(sec)}</span>
              <span>{formatSeconds(duration)}</span>
            </div>
          </div>
        )}

        <div className="space-y-4 pt-1">
          {isMultiVerse && selectedStanzas && selectedStanzas.length > 1 && (
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
              <span style={{ color: 'var(--ink-muted)' }}>
                {activeStanza.section ? `${activeStanza.section} · ` : ''}
                {activeStanza.label || `Passage ${previewIdx + 1}`}
              </span>
              <div className="inline-flex items-center gap-2.5 tabular-nums">
                <button
                  type="button"
                  onClick={() => stepPreviewStanza(-1)}
                  style={{ color: 'var(--ink-muted)' }}
                  className="hover:opacity-80 cursor-pointer px-1"
                  title="Previous stanza"
                >
                  ‹
                </button>
                <span style={{ color: 'var(--ink-muted)' }}>
                  {previewIdx + 1} / {selectedStanzas.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepPreviewStanza(1)}
                  style={{ color: 'var(--ink-muted)' }}
                  className="hover:opacity-80 cursor-pointer px-1"
                  title="Next stanza"
                >
                  ›
                </button>
              </div>
            </div>
          )}

          <p
            style={{ color: 'var(--accent)' }}
            className="font-serif text-[21px] md:text-[23px] leading-[1.85] whitespace-pre-line"
          >
            {activeStanza.text}
          </p>

          {activeStanza.translit && (
            <p
              style={{ color: 'var(--ink-secondary)' }}
              className="font-serif italic text-[15.5px] leading-relaxed whitespace-pre-line"
            >
              {activeStanza.translit}
            </p>
          )}

          {(activeStanza.meaning || selected.previewMeaning) && (
            <p style={{ color: 'var(--ink-muted)' }} className="text-[14px] leading-relaxed">
              {activeStanza.meaning || selected.previewMeaning}
            </p>
          )}
        </div>

        {isMultiVerse ? (
          <div className="pt-2 flex flex-wrap items-center gap-6 text-[13px]">
            <Link
              to={`/chants/${selected.id}`}
              style={{ color: 'var(--accent)' }}
              className="inline-flex items-center gap-1.5 font-medium hover:underline underline-offset-4"
            >
              <span className="material-symbols-outlined text-[16px]">auto_stories</span>
              <span>
                Samhitā Edition · All {selectedStanzas?.length || selected.stanzaCount} Passages →
              </span>
            </Link>

            <Link
              to={`/chants/${selected.id}?mode=parayana`}
              style={{ color: 'var(--ink-secondary)' }}
              className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity"
            >
              <span className="material-symbols-outlined text-[16px]">lyrics</span>
              <span>Pārāyaṇa Chant-Along</span>
            </Link>
          </div>
        ) : (
          <div className="pt-2 flex flex-wrap items-center gap-4 text-[12.5px]">
            <button
              type="button"
              onClick={() => setJapaCount((c) => (c < 108 ? c + 1 : 108))}
              style={{ color: 'var(--accent)' }}
              className="inline-flex items-center gap-1.5 font-medium hover:opacity-80 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">radio_button_checked</span>
              <span>Japa Counter · {japaCount} / 108 (+1)</span>
            </button>
            {japaCount > 0 && (
              <button
                type="button"
                onClick={() => setJapaCount(0)}
                style={{ color: 'var(--ink-muted)' }}
                className="hover:opacity-80 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* Fine-Press Archive Navigation                                     */}
      {/* ================================================================= */}
      <section className="space-y-5">
        <div className="hairline-b pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-5 text-[13px]">
            {(
              [
                { label: 'Popular', value: 'popular' },
                { label: `With Audio · ${totalAudioCount}`, value: 'audio' },
                { label: 'Deities', value: 'deities' },
                { label: 'Traditions', value: 'traditions' },
                { label: `All · ${chants.length}`, value: 'all' },
              ] as { label: string; value: BrowseTab }[]
            ).map((t) => {
              const active = !isSearching && tab === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => switchTab(t.value)}
                  style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
                  className={`cursor-pointer ${
                    active ? 'font-medium underline underline-offset-8' : 'hover:opacity-80'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 sm:w-52">
            <span
              style={{ color: 'var(--ink-muted)' }}
              className="material-symbols-outlined text-[15px]"
            >
              search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chants or deities…"
              className="w-full bg-transparent text-[13px] focus:outline-none"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={{ color: 'var(--ink-muted)' }}
                className="text-[11px] hover:opacity-80 cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* 1) LIVE SEARCH RESULTS */}
        {isSearching && (
          <div className="space-y-3">
            <p
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.2em]"
            >
              Search Results · {searchResults.length}
            </p>
            <div className="hairline-t">
              {searchResults.slice(0, visibleCount).map((c, idx) => renderChantRow(c, idx))}
              {searchResults.length === 0 && (
                <p
                  style={{ color: 'var(--ink-muted)' }}
                  className="py-10 text-center text-[13.5px] italic"
                >
                  No chants found for “{query}”.
                </p>
              )}
            </div>
            {visibleCount < searchResults.length && (
              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                  style={{ color: 'var(--accent)' }}
                  className="text-[13px] font-medium hover:underline underline-offset-4 cursor-pointer"
                >
                  Show more ({searchResults.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2) DEDICATED POPULAR TAB */}
        {showPopular && (
          <div className="space-y-4">
            <p
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.2em]"
            >
              Most Beloved Mantras, Suktas & Stotras · {popularList.length}
            </p>
            <div className="hairline-t">
              {popularList.map((c, idx) => renderChantRow(c, idx))}
              {popularList.length === 0 && (
                <p
                  style={{ color: 'var(--ink-muted)' }}
                  className="py-10 text-center text-[13.5px] italic"
                >
                  No popular chants match the selected filter.
                </p>
              )}
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-[13px]">
              <button
                type="button"
                onClick={() => switchTab('deities')}
                style={{ color: 'var(--accent)' }}
                className="font-medium hover:underline underline-offset-4 cursor-pointer"
              >
                Browse by Deity (12 collections) →
              </button>
              <button
                type="button"
                onClick={() => switchTab('all')}
                style={{ color: 'var(--ink-muted)' }}
                className="hover:opacity-80 cursor-pointer"
              >
                Explore full {chants.length}-hymn archive →
              </button>
            </div>
          </div>
        )}

        {/* 3) DEITIES INDEX */}
        {showDeityGrid && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {DEITY_SHELVES.map((d) => {
              const stats = deityCountMap.get(d.name) || { total: 0, audio: 0 };
              if (stats.total === 0) return null;
              return (
                <button
                  key={d.name}
                  type="button"
                  onClick={() => {
                    setActiveDeity(d.name);
                    setOnlyAudio(false);
                    setOnlyEnglish(false);
                  }}
                  className="hairline-b py-5 flex items-start gap-4 text-left group cursor-pointer"
                >
                  <span
                    style={{ color: 'var(--accent)' }}
                    className="font-serif text-[26px] leading-none w-9 shrink-0 pt-0.5 text-center"
                  >
                    {d.glyph}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-[19px] group-hover:opacity-75 transition-opacity">
                        {d.name}
                      </span>
                      <span
                        style={{ color: 'var(--ink-muted)' }}
                        className="text-[11.5px] tabular-nums shrink-0"
                      >
                        {stats.audio > 0 ? `${stats.audio} audio · ` : ''}
                        {stats.total}
                      </span>
                    </div>
                    <p
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[12px] leading-relaxed mt-0.5 line-clamp-1"
                    >
                      {d.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 4) TRADITIONS INDEX */}
        {showTraditionGrid && (
          <div className="hairline-t">
            {TRADITION_SHELVES.map((tr) => {
              const stats = traditionCountMap.get(tr.value) || { total: 0, audio: 0 };
              if (stats.total === 0) return null;
              return (
                <button
                  key={tr.value}
                  type="button"
                  onClick={() => {
                    setActiveTradition(tr.value);
                    setOnlyAudio(false);
                    setOnlyEnglish(false);
                  }}
                  className="hairline-b w-full py-5 flex items-start gap-5 text-left group cursor-pointer"
                >
                  <span
                    style={{ color: 'var(--accent)' }}
                    className="font-serif text-[26px] leading-none w-10 shrink-0 pt-0.5 text-center"
                  >
                    {tr.glyph}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-serif text-[20px] group-hover:opacity-75 transition-opacity">
                        {tr.label}
                      </span>
                      <span
                        style={{ color: 'var(--ink-muted)' }}
                        className="text-[12px] tabular-nums shrink-0"
                      >
                        {stats.audio > 0 ? `${stats.audio} audio · ` : ''}
                        {stats.total} →
                      </span>
                    </div>
                    <p
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[13px] leading-relaxed mt-1"
                    >
                      {tr.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* 5) WITH AUDIO / DRILLED-IN DEITY / DRILLED-IN TRADITION / ALL */}
        {!isSearching && !showPopular && !showDeityGrid && !showTraditionGrid && (
          <div className="space-y-3">
            {(activeDeity || activeTradition) && (
              <div className="flex items-center justify-between gap-3 pb-1">
                <div className="flex items-center gap-2 text-[13px]">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDeity(null);
                      setActiveTradition(null);
                    }}
                    style={{ color: 'var(--ink-muted)' }}
                    className="hover:opacity-80 cursor-pointer"
                  >
                    ← {activeDeity ? 'All Deities' : 'All Traditions'}
                  </button>
                  <span style={{ color: 'var(--ink-muted)' }}>/</span>
                  <span className="font-serif text-[19px]">
                    {activeDeity ||
                      TRADITION_SHELVES.find((t) => t.value === activeTradition)?.label}
                  </span>
                </div>
              </div>
            )}

            {tab === 'all' && renderFilterStrip(activeFlatList.length)}

            <div className="hairline-t">
              {activeFlatList.slice(0, visibleCount).map((c, idx) => renderChantRow(c, idx))}
              {activeFlatList.length === 0 && (
                <p
                  style={{ color: 'var(--ink-muted)' }}
                  className="py-10 text-center text-[13.5px] italic"
                >
                  No chants match the selected filter.
                </p>
              )}
            </div>

            {visibleCount < activeFlatList.length && (
              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                  style={{ color: 'var(--accent)' }}
                  className="text-[13px] font-medium hover:underline underline-offset-4 cursor-pointer"
                >
                  Show more ({activeFlatList.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
