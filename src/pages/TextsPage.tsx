import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Scripture } from '../data/anantaData';
import { useAnanta } from '../context/AnantaContext';
import { useLibrary } from '../hooks/useLibrary';

const TABS = [
  { label: 'All', value: 'all' },
  { label: 'Upanishads', value: 'upanishad' },
  { label: 'Vedanta', value: 'vedanta' },
  { label: 'Yoga', value: 'yoga' },
  { label: 'Saved', value: 'saved' },
];

export const TextsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tradition') || 'all');
  const [query, setQuery] = useState('');
  const [customTexts, setCustomTexts] = useState<Scripture[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [sanskrit, setSanskrit] = useState('');
  const [translation, setTranslation] = useState('');

  const { bookmarks, isBookmarked, toggleBookmark, showToast } = useAnanta();
  const { scriptures } = useLibrary();

  useEffect(() => {
    const t = searchParams.get('tradition');
    if (t) setTab(t === 'vedic' ? 'vedanta' : t);
  }, [searchParams]);

  const allTexts = useMemo(() => [...customTexts, ...scriptures], [customTexts, scriptures]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTexts.filter((s) => {
      const matchesTab =
        tab === 'all' ||
        (tab === 'saved'
          ? bookmarks.includes(s.slug)
          : tab === 'vedanta'
          ? s.tradition === 'vedanta' || s.tradition === 'vedic'
          : s.tradition === tab);
      const matchesQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.source.toLowerCase().includes(q) ||
        s.discourseSpeaker.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [allTexts, tab, query, bookmarks]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const entry: Scripture = {
      slug,
      title: title.trim(),
      subtitle: 'Personal passage added to your reading library.',
      symbol: 'स्व',
      symbolStyle: 'primary',
      tradition: 'upanishad',
      traditionLabel: 'Personal',
      chaptersLabel: '1 Part',
      chaptersCount: 1,
      versesLabel: 'Custom',
      versesCount: '1',
      readingTime: '5m',
      source: 'Personal Study',
      recension: 'Note',
      rating: '5.0',
      reviews: '1',
      bannerTag: 'Personal',
      discourseTitle: `${title.trim()} · Drone`,
      discourseSpeaker: 'Sanctuary',
      discourseSeries: 'Svadhyaya',
      discourseDurationSec: 900,
      baseFreqHz: 136.1,
      chapters: [
        {
          number: 1,
          sanskritLabel: 'I',
          subtitle: 'Svādhyāya',
          title: title.trim(),
          slokaRange: 'Passage',
          devanagari: [sanskrit.trim() || 'ॐ शान्तिः शान्तिः शान्तिः ॥'],
          transliteration: ['oṁ śāntiḥ śāntiḥ śāntiḥ ||'],
          translation: translation.trim() || '“May quiet clarity abide.”',
          exegesisTitle: 'Reflection',
          exegesisIntro: 'Personal contemplation note:',
          tenets: ['Pause in silence after reading.'],
        },
      ],
    };
    setCustomTexts((prev) => [entry, ...prev]);
    setTitle('');
    setSanskrit('');
    setTranslation('');
    setAddOpen(false);
    showToast(`Added ${entry.title}`);
  };

  return (
    <div className="py-10 md:py-14 space-y-10">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="font-serif text-[32px] md:text-[36px] font-normal">Scriptures</h1>
        <button
          type="button"
          onClick={() => setAddOpen((v) => !v)}
          style={{ color: 'var(--ink-secondary)' }}
          className="text-[13px] hover:underline underline-offset-4 cursor-pointer"
        >
          {addOpen ? 'Cancel' : '+ Add text'}
        </button>
      </div>

      {addOpen && (
        <form onSubmit={handleCreate} className="hairline-t hairline-b py-6 space-y-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title..."
            className="w-full bg-transparent font-serif text-[20px] hairline-b pb-2 focus:outline-none"
          />
          <input
            type="text"
            value={sanskrit}
            onChange={(e) => setSanskrit(e.target.value)}
            placeholder="Sanskrit verse (optional)..."
            className="w-full bg-transparent text-[14px] hairline-b pb-2 focus:outline-none"
          />
          <textarea
            rows={2}
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="English translation..."
            className="w-full bg-transparent text-[14px] hairline-b pb-2 focus:outline-none resize-none"
          />
          <button
            type="submit"
            style={{ color: 'var(--accent)' }}
            className="text-[13px] font-medium underline underline-offset-4 cursor-pointer"
          >
            Save to library →
          </button>
        </form>
      )}

      {/* Minimalist Filter Links + Hairline Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 hairline-b pb-3.5">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar text-[13.5px]">
          {TABS.map((t) => {
            const active = tab === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setTab(t.value);
                  setSearchParams(t.value === 'all' ? {} : { tradition: t.value });
                }}
                style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
                className={`whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'font-medium' : 'hover:opacity-80'
                }`}
              >
                {t.label}
                {t.value === 'saved' && bookmarks.length > 0 ? ` (${bookmarks.length})` : ''}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:w-48">
          <span
            style={{ color: 'var(--ink-muted)' }}
            className="material-symbols-outlined text-[16px]"
          >
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter..."
            className="w-full bg-transparent text-[13px] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] cursor-pointer"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Boxless Typographic Index */}
      {filtered.length > 0 ? (
        <div>
          {filtered.map((s) => {
            const saved = isBookmarked(s.slug);
            return (
              <div
                key={s.slug}
                className="hairline-b py-5 flex items-baseline justify-between gap-5 group"
              >
                <Link to={`/reader/${s.slug}`} className="min-w-0 flex-1 flex items-baseline gap-4">
                  <span
                    style={{ color: 'var(--accent)' }}
                    className="font-serif text-[18px] w-6 shrink-0 opacity-85"
                  >
                    {s.symbol}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <h2 className="font-serif text-[20px] group-hover:opacity-70 transition-opacity">
                        {s.title}
                      </h2>
                      <span style={{ color: 'var(--ink-muted)' }} className="text-[12px]">
                        {s.traditionLabel} · {s.readingTime}
                      </span>
                    </div>
                    <p
                      style={{ color: 'var(--ink-secondary)' }}
                      className="text-[13.5px] mt-0.5 line-clamp-1"
                    >
                      {s.subtitle}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(s.slug, s.title)}
                    style={{ color: saved ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className="hover:opacity-70 cursor-pointer"
                    title="Bookmark"
                  >
                    <span
                      className={`material-symbols-outlined text-[17px] block ${
                        saved ? 'material-symbols-filled' : ''
                      }`}
                    >
                      {saved ? 'bookmark' : 'bookmark_border'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p style={{ color: 'var(--ink-muted)' }} className="py-12 text-[14px]">
          No texts found.{' '}
          <button
            type="button"
            onClick={() => {
              setTab('all');
              setQuery('');
              setSearchParams({});
            }}
            style={{ color: 'var(--accent)' }}
            className="underline cursor-pointer"
          >
            Show all
          </button>
        </p>
      )}
    </div>
  );
};
