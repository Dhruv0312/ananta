import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAnanta, formatSeconds } from '../context/AnantaContext';
import { useLibrary, ShardedChapter, ShardedMeta } from '../hooks/useLibrary';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export const TextReaderPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { scriptures, shardedSlugs, loadMeta, loadChapter } = useLibrary();

  const scripture =
    scriptures.find((s) => s.slug === slug) ||
    scriptures.find((s) => s.slug === 'ashtavakra-gita') ||
    scriptures[0];

  const initialCh = Math.max(0, Number(searchParams.get('ch') || '1') - 1);
  const targetVerse = Number(searchParams.get('v') || '0');
  const [chapterIdx, setChapterIdx] = useState(initialCh);
  const [fontSizePx, setFontSizePx] = useState(21);
  const [showTranslit, setShowTranslit] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ananta_show_iast') === 'true';
    } catch {
      return false;
    }
  });
  const [showNotes, setShowNotes] = useState(false);
  const [shardedChapter, setShardedChapter] = useState<ShardedChapter | null>(null);
  const [shardedMeta, setShardedMeta] = useState<ShardedMeta | null>(null);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [followChant, setFollowChant] = useState(true);
  const [hoveredChapterIdx, setHoveredChapterIdx] = useState<number | null>(null);

  const {
    isBookmarked,
    toggleBookmark,
    showToast,
    activeTrack,
    activeVerseNum,
    isPlaying,
    isBuffering,
    playTrack,
    togglePlay,
    seekTo,
  } = useAnanta();

  const scriptureSlug = scripture?.slug;
  const scriptureChaptersCount = scripture?.chapters.length ?? 0;

  useEffect(() => {
    if (!scriptureSlug || !scriptureChaptersCount) return;
    const chParam = Number(searchParams.get('ch') || '1') - 1;
    setChapterIdx(Math.max(0, Math.min(scriptureChaptersCount - 1, chParam)));
  }, [scriptureSlug, scriptureChaptersCount, searchParams]);

  const isSharded = Boolean(scriptureSlug && shardedSlugs.has(scriptureSlug));

  useEffect(() => {
    if (!scriptureSlug || !isSharded) {
      setShardedMeta(null);
      setShardedChapter(null);
      return;
    }
    let active = true;
    loadMeta(scriptureSlug).then((m) => {
      if (active) setShardedMeta(m);
    });
    setLoadingChapter(true);
    loadChapter(scriptureSlug, chapterIdx + 1).then((data) => {
      if (!active) return;
      setShardedChapter(data);
      setLoadingChapter(false);
      if (targetVerse > 0) {
        window.setTimeout(() => {
          document.getElementById(`verse-${targetVerse}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
    return () => {
      active = false;
    };
  }, [isSharded, scriptureSlug, chapterIdx, loadMeta, loadChapter, targetVerse]);

  const chapterTrackId = shardedChapter?.audioUrl && scripture
    ? `discourse-${scripture.slug}-ch-${shardedChapter.number}`
    : scripture
      ? `discourse-${scripture.slug}`
      : '';
  const activeVerseInChapter =
    chapterTrackId && activeTrack.id === chapterTrackId ? activeVerseNum : null;

  useEffect(() => {
    if (!followChant || !activeVerseInChapter || !isPlaying) return;
    document
      .getElementById(`verse-${activeVerseInChapter}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [followChant, activeVerseInChapter, isPlaying]);

  if (!scripture) {
    return (
      <div className="py-16 text-[14px] italic" style={{ color: 'var(--ink-muted)' }}>
        Opening scripture…
      </div>
    );
  }

  const chapter = scripture.chapters[chapterIdx] || scripture.chapters[0];
  const saved = isBookmarked(scripture.slug);
  const hasAlignedTimings = Boolean(
    shardedChapter?.audioUrl &&
      shardedChapter.verses.some(
        (v) => typeof v.audioStartSec === 'number' && typeof v.audioEndSec === 'number'
      )
  );
  const hindiTrackId = shardedChapter?.hindiAudioUrl
    ? `hindi-${scripture.slug}-${shardedChapter.hindiLabel || shardedChapter.number}`
    : '';
  const audioActive = activeTrack.id === chapterTrackId && isPlaying;
  const hindiActive = Boolean(hindiTrackId) && activeTrack.id === hindiTrackId && isPlaying;

  const buildChapterTrack = () => {
    const verseTimings = shardedChapter?.verses
      .filter((v) => typeof v.audioStartSec === 'number' && typeof v.audioEndSec === 'number')
      .map((v) => ({ verse: v.n, startSec: v.audioStartSec!, endSec: v.audioEndSec! }));

    const hasClip =
      typeof shardedChapter?.chapterStartSec === 'number' &&
      typeof shardedChapter?.chapterEndSec === 'number';
    const clipDuration = hasClip
      ? Math.max(1, Math.round(shardedChapter!.chapterEndSec! - shardedChapter!.chapterStartSec!))
      : shardedChapter?.audioDurationSec || scripture.discourseDurationSec;

    const audioLabel = shardedChapter?.audioLabel || 'Sanskrit Recitation';

    return {
      id: chapterTrackId,
      title: shardedChapter ? `${scripture.title} · Ch. ${shardedChapter.number}` : scripture.discourseTitle,
      subtitle: shardedChapter?.audioUrl ? audioLabel : scripture.discourseSpeaker,
      speakerOrDeity: shardedChapter?.audioUrl ? audioLabel : scripture.discourseSpeaker,
      durationSec: clipDuration,
      freqHz: scripture.baseFreqHz,
      audioUrl: shardedChapter?.audioUrl,
      clipStartSec: shardedChapter?.chapterStartSec,
      clipEndSec: shardedChapter?.chapterEndSec,
      verseTimings: verseTimings?.length ? verseTimings : undefined,
    };
  };

  const handleAudio = () => {
    if (activeTrack.id === chapterTrackId) {
      togglePlay();
    } else {
      playTrack(buildChapterTrack());
    }
  };

  const handleHindiAudio = () => {
    if (!shardedChapter?.hindiAudioUrl || !hindiTrackId) return;
    if (activeTrack.id === hindiTrackId) {
      togglePlay();
    } else {
      const hasClip =
        typeof shardedChapter.hindiStartSec === 'number' &&
        typeof shardedChapter.hindiEndSec === 'number';
      const clipDuration = hasClip
        ? Math.max(1, Math.round(shardedChapter.hindiEndSec! - shardedChapter.hindiStartSec!))
        : shardedChapter.hindiAudioDurationSec || 600;
      playTrack({
        id: hindiTrackId,
        title: `${scripture.title} · ${shardedChapter.hindiLabel || `Ch. ${shardedChapter.number}`}`,
        subtitle: 'Hindi Explanation',
        speakerOrDeity: 'Hindi Audiobook',
        durationSec: clipDuration,
        freqHz: scripture.baseFreqHz,
        audioUrl: shardedChapter.hindiAudioUrl,
        clipStartSec: shardedChapter.hindiStartSec,
        clipEndSec: shardedChapter.hindiEndSec,
      });
    }
  };

  const handlePlayVerse = (verseNum: number, startSec = 0) => {
    if (activeTrack.id === chapterTrackId) {
      seekTo(startSec);
      if (!isPlaying) togglePlay();
    } else {
      playTrack(buildChapterTrack(), startSec);
    }
  };

  const handleCopy = () => {
    const content = shardedChapter
      ? `${scripture.title} · Chapter ${shardedChapter.number}\n` +
        shardedChapter.verses
          .slice(0, 3)
          .map((v) => `${v.n}. ${v.devanagari.join(' ')}\n${v.translation}`)
          .join('\n\n')
      : `${scripture.title} (${chapter.slokaRange})\n${chapter.devanagari.join(
          '\n'
        )}\n${chapter.translation}`;
    navigator.clipboard?.writeText(content).catch(() => {});
    showToast('Verse copied');
  };

  const displayTitle = shardedChapter?.title || chapter.title;
  const displayRange = shardedChapter?.slokaRange || chapter.slokaRange;

  return (
    <div className="py-10 md:py-14 space-y-12">
      {/* Quiet, Unboxed Utility Line */}
      <div
        style={{ color: 'var(--ink-muted)' }}
        className="hairline-b pb-3.5 flex flex-wrap items-center justify-between gap-4 text-[12.5px]"
      >
        <div className="flex items-center gap-2">
          <Link to="/texts" className="hover:opacity-75">
            ← Index
          </Link>
          <span>/</span>
          <select
            aria-label="Select text"
            value={scripture.slug}
            onChange={(e) => navigate(`/reader/${e.target.value}`)}
            style={{ color: 'var(--ink-primary)' }}
            className="bg-transparent font-medium focus:outline-none cursor-pointer"
          >
            {scriptures.map((s) => (
              <option
                key={s.slug}
                value={s.slug}
                style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
              >
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            role="switch"
            aria-checked={showTranslit}
            onClick={() =>
              setShowTranslit((v) => {
                const next = !v;
                try {
                  localStorage.setItem('ananta_show_iast', String(next));
                } catch {
                  // ignore
                }
                return next;
              })
            }
            style={{ color: showTranslit ? 'var(--accent)' : undefined }}
            className="hover:opacity-80 cursor-pointer inline-flex items-center gap-1.5"
            title="Toggle Romanized Sanskrit / Pali transliteration"
          >
            <span
              style={{
                borderColor: showTranslit ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: showTranslit ? 'var(--accent)' : 'transparent',
                borderRadius: '9999px',
              }}
              className="w-6 h-3.5 border inline-flex items-center p-[1.5px] transition-colors"
            >
              <span
                style={{
                  backgroundColor: showTranslit ? 'var(--bg-page)' : 'var(--ink-muted)',
                  borderRadius: '9999px',
                }}
                className={`w-2 h-2 transition-transform ${
                  showTranslit ? 'translate-x-2.5' : 'translate-x-0'
                }`}
              />
            </span>
            <span>Roman</span>
          </button>

          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            style={{ color: showNotes ? 'var(--accent)' : undefined }}
            className="hover:opacity-75 cursor-pointer"
          >
            Commentary
          </button>

          {hasAlignedTimings && (
            <button
              type="button"
              onClick={() => setFollowChant((v) => !v)}
              style={{ color: followChant ? 'var(--accent)' : undefined }}
              className="hover:opacity-75 cursor-pointer"
              title="Auto-scroll to active verse during recitation"
            >
              Follow
            </button>
          )}

          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFontSizePx((s) => Math.max(17, s - 2))}
              className="hover:opacity-75 cursor-pointer"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => setFontSizePx((s) => Math.min(27, s + 2))}
              className="hover:opacity-75 cursor-pointer"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={handleAudio}
            style={{ color: audioActive ? 'var(--accent)' : undefined }}
            className="hover:opacity-75 cursor-pointer inline-flex items-center gap-1"
            title={
              shardedChapter?.audioUrl
                ? 'Listen: Sanskrit Recitation'
                : `Listen: ${scripture.discourseSpeaker}`
            }
          >
            <span
              className={`material-symbols-outlined text-[16px] ${
                audioActive && isBuffering ? 'animate-spin' : ''
              }`}
            >
              {audioActive ? (isBuffering ? 'progress_activity' : 'pause_circle') : 'headphones'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="hover:opacity-75 cursor-pointer"
            title="Copy verse"
          >
            <span className="material-symbols-outlined text-[16px] block">content_copy</span>
          </button>

          <button
            type="button"
            onClick={() => toggleBookmark(scripture.slug, scripture.title)}
            style={{ color: saved ? 'var(--accent)' : undefined }}
            className="hover:opacity-75 cursor-pointer"
            title="Bookmark"
          >
            <span
              className={`material-symbols-outlined text-[16px] block ${
                saved ? 'material-symbols-filled' : ''
              }`}
            >
              {saved ? 'bookmark' : 'bookmark_border'}
            </span>
          </button>
        </div>
      </div>

      {/* Book Header */}
      <header className="space-y-2">
        <p
          style={{ color: 'var(--ink-muted)' }}
          className="text-[11px] uppercase tracking-[0.16em]"
        >
          {scripture.traditionLabel} {displayRange ? `· ${displayRange}` : ''}
        </p>
        <h1 className="font-serif text-[32px] md:text-[38px] leading-tight font-normal">
          {scripture.title}
        </h1>
        <p style={{ color: 'var(--ink-secondary)' }} className="text-[15px]">
          {shardedChapter
            ? `${shardedChapter.sanskritLabel} · ${displayTitle}`
            : displayTitle}
        </p>

        {!isSharded && scripture.officialArchiveUrl && (
          <div className="pt-1">
            <a
              href={scripture.officialArchiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--accent)' }}
              className="inline-flex items-center gap-1.5 text-[13px] hover:underline underline-offset-4"
            >
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
              <span>
                Official Archive · {scripture.officialArchiveLabel || scripture.source}
              </span>
            </a>
          </div>
        )}

        {(shardedChapter?.audioUrl || shardedChapter?.hindiAudioUrl || shardedChapter?.audioParts?.length) && (
          <div className="pt-1 flex flex-wrap items-center gap-x-6 gap-y-2">
            {shardedChapter?.audioParts && shardedChapter.audioParts.length > 0 ? (
              shardedChapter.audioParts.map((part, pIdx) => {
                const partTrackId = `part-${scripture.slug}-ch-${shardedChapter.number}-${pIdx}`;
                const partActive = activeTrack.id === partTrackId && isPlaying;
                return (
                  <button
                    key={part.label}
                    type="button"
                    onClick={() => {
                      if (activeTrack.id === partTrackId) {
                        togglePlay();
                      } else {
                        playTrack({
                          id: partTrackId,
                          title: `${scripture.title} · ${part.label}`,
                          subtitle: shardedChapter.title,
                          speakerOrDeity: 'Maharishi Patanjali Discourse',
                          durationSec: part.durationSec,
                          freqHz: scripture.baseFreqHz,
                          audioUrl: part.audioUrl,
                        });
                      }
                    }}
                    style={{ color: partActive ? 'var(--accent)' : 'var(--ink-secondary)' }}
                    className="inline-flex items-center gap-2 text-[13px] hover:opacity-80 cursor-pointer transition-opacity"
                  >
                    <span
                      className={`material-symbols-outlined text-[17px] ${
                        partActive && isBuffering ? 'animate-spin' : ''
                      }`}
                    >
                      {partActive
                        ? isBuffering
                          ? 'progress_activity'
                          : 'pause_circle'
                        : 'play_circle'}
                    </span>
                    <span>
                      {partActive
                        ? isBuffering
                          ? `Buffering ${part.label}…`
                          : `Pause ${part.label}`
                        : part.label}
                    </span>
                    <span style={{ color: 'var(--ink-muted)' }} className="text-[12px] tabular-nums">
                      · {formatSeconds(part.durationSec)}
                    </span>
                  </button>
                );
              })
            ) : (
              shardedChapter?.audioUrl && (
                <button
                  type="button"
                  onClick={handleAudio}
                  style={{ color: audioActive ? 'var(--accent)' : 'var(--ink-secondary)' }}
                  className="inline-flex items-center gap-2 text-[13px] hover:opacity-80 cursor-pointer transition-opacity"
                >
                  <span
                    className={`material-symbols-outlined text-[17px] ${
                      audioActive && isBuffering ? 'animate-spin' : ''
                    }`}
                  >
                    {audioActive
                      ? isBuffering
                        ? 'progress_activity'
                        : 'pause_circle'
                      : 'play_circle'}
                  </span>
                  <span>
                    {audioActive
                      ? isBuffering
                        ? `Buffering ${(shardedChapter.audioLabel || 'recitation').toLowerCase()}…`
                        : `Pause ${(shardedChapter.audioLabel || 'recitation').toLowerCase()}`
                      : shardedChapter.audioLabel
                      ? `Listen · ${shardedChapter.audioLabel}`
                      : 'Listen to chapter recitation'}
                  </span>
                  <span style={{ color: 'var(--ink-muted)' }} className="text-[12px] tabular-nums">
                    ·{' '}
                    {formatSeconds(
                      typeof shardedChapter.chapterStartSec === 'number' &&
                        typeof shardedChapter.chapterEndSec === 'number'
                        ? Math.round(shardedChapter.chapterEndSec - shardedChapter.chapterStartSec)
                        : shardedChapter.audioDurationSec || 0
                    )}
                  </span>
                </button>
              )
            )}

            {shardedChapter?.hindiAudioUrl && (
              <button
                type="button"
                onClick={handleHindiAudio}
                style={{ color: hindiActive ? 'var(--accent)' : 'var(--ink-secondary)' }}
                className="inline-flex items-center gap-2 text-[13px] hover:opacity-80 cursor-pointer transition-opacity"
              >
                <span
                  className={`material-symbols-outlined text-[17px] ${
                    hindiActive && isBuffering ? 'animate-spin' : ''
                  }`}
                >
                  {hindiActive ? (isBuffering ? 'progress_activity' : 'pause_circle') : 'play_circle'}
                </span>
                <span>
                  {hindiActive
                    ? isBuffering
                      ? 'Buffering Hindi explanation…'
                      : 'Pause Hindi explanation'
                    : 'Hindi explanation'}
                </span>
                <span style={{ color: 'var(--ink-muted)' }} className="text-[12px] tabular-nums">
                  ·{' '}
                  {formatSeconds(
                    typeof shardedChapter.hindiStartSec === 'number' &&
                      typeof shardedChapter.hindiEndSec === 'number'
                      ? Math.round(shardedChapter.hindiEndSec - shardedChapter.hindiStartSec)
                      : shardedChapter.hindiAudioDurationSec || 0
                  )}
                </span>
              </button>
            )}
          </div>
        )}

        {scripture.chapters.length > 1 && (
          <div className="pt-3 space-y-2">
            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]"
              onMouseLeave={() => setHoveredChapterIdx(null)}
            >
              {scripture.chapters.map((ch, idx) => {
                const active = idx === chapterIdx;
                const hovered = idx === hoveredChapterIdx;
                const label = scripture.chapters.length <= 5 ? ROMAN[idx] || idx + 1 : idx + 1;
                return (
                  <button
                    key={ch.number}
                    type="button"
                    onClick={() => setChapterIdx(idx)}
                    onMouseEnter={() => setHoveredChapterIdx(idx)}
                    onFocus={() => setHoveredChapterIdx(idx)}
                    onBlur={() => setHoveredChapterIdx(null)}
                    style={{
                      color: active || hovered ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                    className={`font-serif cursor-pointer transition-colors duration-150 ${
                      active ? 'underline underline-offset-4 font-medium' : ''
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {(() => {
              const previewIdx = hoveredChapterIdx ?? chapterIdx;
              const previewMeta = shardedMeta?.chapters[previewIdx];
              const previewTitle = previewMeta?.title || scripture.chapters[previewIdx]?.title;
              const previewCount = previewMeta?.versesCount;
              return (
                <div className="min-h-[20px] overflow-hidden">
                  <p
                    key={previewIdx}
                    style={{
                      color: hoveredChapterIdx !== null ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                    className="text-[12.5px] font-serif italic transition-all duration-200 truncate"
                  >
                    {previewIdx + 1}. {previewTitle}
                    {previewCount ? ` · ${previewCount} verses` : ''}
                  </p>
                </div>
              );
            })()}
          </div>
        )}
      </header>

      {/* Pure Fine-Press Page */}
      {isSharded ? (
        loadingChapter || !shardedChapter ? (
          <p style={{ color: 'var(--ink-muted)' }} className="text-[14px] italic py-8">
            Opening chapter {chapterIdx + 1}…
          </p>
        ) : (
          <article className="space-y-10">
            {showNotes && shardedChapter.summary && (
              <div className="hairline-b pb-7 space-y-2">
                <p
                  style={{ color: 'var(--accent-teal)' }}
                  className="text-[11px] uppercase tracking-[0.16em]"
                >
                  Chapter {shardedChapter.number} Overview
                </p>
                <p style={{ color: 'var(--ink-secondary)' }} className="text-[14.5px] leading-[1.8]">
                  {shardedChapter.summary}
                </p>
              </div>
            )}

            {shardedChapter.verses.map((v) => {
              const isVerseActive = activeVerseInChapter === v.n;
              return (
              <div
                key={v.n}
                id={`verse-${v.n}`}
                style={{
                  borderColor: isVerseActive ? 'var(--accent)' : undefined,
                }}
                className={`space-y-4 hairline-b pb-9 last:border-b-0 transition-all ${
                  isVerseActive ? 'pl-4 border-l-2' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p
                    style={{ color: isVerseActive ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className="text-[11px] uppercase tracking-[0.16em]"
                  >
                    Verse {shardedChapter.number}.{v.n}
                  </p>
                  {hasAlignedTimings && typeof v.audioStartSec === 'number' && (
                    <button
                      type="button"
                      onClick={() => handlePlayVerse(v.n, v.audioStartSec ?? 0)}
                      style={{ color: isVerseActive && isPlaying ? 'var(--accent)' : 'var(--ink-muted)' }}
                      className="hover:opacity-80 cursor-pointer inline-flex items-center"
                      title={`Listen from verse ${shardedChapter.number}.${v.n}`}
                    >
                      <span
                        className={`material-symbols-outlined text-[15px] ${
                          isVerseActive && isPlaying && isBuffering ? 'animate-spin' : ''
                        }`}
                      >
                        {isVerseActive && isPlaying
                          ? isBuffering
                            ? 'progress_activity'
                            : 'graphic_eq'
                          : 'volume_up'}
                      </span>
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {v.devanagari.map((line, i) => (
                    <p
                      key={i}
                      style={{ color: 'var(--accent)' }}
                      className="font-serif text-[20px] md:text-[22px] leading-[1.85]"
                    >
                      {line}
                    </p>
                  ))}
                </div>

                {showTranslit && v.iast.length > 0 && (
                  <div
                    style={{ color: 'var(--ink-secondary)' }}
                    className="space-y-1 text-[14.5px] italic leading-relaxed"
                  >
                    {v.iast.map((tr, i) => (
                      <p key={i}>{tr}</p>
                    ))}
                  </div>
                )}

                <blockquote
                  style={{
                    fontSize: `${fontSizePx}px`,
                    lineHeight: `${Math.round(fontSizePx * 1.65)}px`,
                    borderColor: 'var(--accent)',
                  }}
                  className="font-serif pl-5 border-l"
                >
                  {v.translation}
                </blockquote>

                {showNotes && v.wordMeanings && (
                  <p style={{ color: 'var(--ink-muted)' }} className="text-[13px] leading-relaxed pt-1">
                    {v.wordMeanings}
                  </p>
                )}
              </div>
              );
            })}
          </article>
        )
      ) : (
        <article className="space-y-9">
          <div className="space-y-4">
            {chapter.devanagari.map((verse, i) => (
              <p
                key={i}
                style={{ color: 'var(--accent)' }}
                className="font-serif text-[21px] md:text-[23px] leading-[1.9] whitespace-pre-line"
              >
                {verse}
              </p>
            ))}
          </div>

          {showTranslit && (
            <div
              style={{ color: 'var(--ink-secondary)' }}
              className="space-y-3 text-[14.5px] italic leading-relaxed"
            >
              {chapter.transliteration.map((tr, i) => (
                <p key={i} className="whitespace-pre-line">
                  {tr}
                </p>
              ))}
            </div>
          )}

          <blockquote
            style={{
              fontSize: `${fontSizePx}px`,
              lineHeight: `${Math.round(fontSizePx * 1.65)}px`,
              borderColor: 'var(--accent)',
            }}
            className="font-serif pl-5 border-l"
          >
            {chapter.translation}
          </blockquote>

          {showNotes && (
            <div className="hairline-t pt-7 space-y-3">
              <p
                style={{ color: 'var(--accent-teal)' }}
                className="text-[11px] uppercase tracking-[0.16em]"
              >
                {chapter.exegesisTitle}
              </p>
              <p style={{ color: 'var(--ink-secondary)' }} className="text-[14.5px] leading-[1.8]">
                {chapter.exegesisIntro}
              </p>
              <ul className="space-y-1.5 pt-1 text-[14px]" style={{ color: 'var(--ink-secondary)' }}>
                {chapter.tenets.map((t) => (
                  <li key={t}>— {t}</li>
                ))}
              </ul>
            </div>
          )}
        </article>
      )}

      {/* Quiet Pager */}
      <div
        style={{ color: 'var(--ink-muted)' }}
        className="hairline-t pt-6 flex items-center justify-between text-[13px]"
      >
        {chapterIdx > 0 ? (
          <button
            type="button"
            onClick={() => setChapterIdx((i) => i - 1)}
            className="hover:opacity-75 cursor-pointer"
          >
            ← Previous part
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={() => {
            if (chapterIdx < scripture.chapters.length - 1) {
              setChapterIdx((i) => i + 1);
            } else {
              const cur = scriptures.findIndex((s) => s.slug === scripture.slug);
              const next = scriptures[(cur + 1) % scriptures.length];
              navigate(`/reader/${next.slug}`);
            }
          }}
          style={{ color: 'var(--accent)' }}
          className="hover:underline underline-offset-4 cursor-pointer"
        >
          {chapterIdx < scripture.chapters.length - 1 ? 'Next part →' : 'Next text →'}
        </button>
      </div>
    </div>
  );
};
