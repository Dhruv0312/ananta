import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAnanta, formatSeconds } from '../context/AnantaContext';
import { useChantsLibrary, ChantStanza } from '../hooks/useChantsLibrary';

export const ChantReaderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const { chants, loadShard } = useChantsLibrary();
  const chant = useMemo(
    () => chants.find((c) => c.id === id || c.slug === id) || chants[0],
    [chants, id]
  );
  const chantIdx = chants.findIndex((c) => c.id === chant?.id);

  const initialMode = searchParams.get('mode') === 'parayana' ? 'parayana' : 'samhita';
  const [mode, setMode] = useState<'samhita' | 'parayana'>(initialMode);
  const [fontSizePx, setFontSizePx] = useState(22);

  const [showRoman, setShowRoman] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('ananta_chant_roman');
      return v === null ? true : v === 'true';
    } catch {
      return true;
    }
  });

  const [showMeaning, setShowMeaning] = useState<boolean>(() => {
    try {
      const v = localStorage.getItem('ananta_chant_meaning');
      return v === null ? true : v === 'true';
    } catch {
      return true;
    }
  });

  const [manualIdx, setManualIdx] = useState(0);
  const [japaCount, setJapaCount] = useState(0);
  const [loadedStanzas, setLoadedStanzas] = useState<ChantStanza[] | null>(null);
  const [loadingShard, setLoadingShard] = useState(false);

  const {
    activeTrack,
    isPlaying,
    isBuffering,
    currentTimeSec,
    loop,
    tanpuraOn,
    playTrack,
    togglePlay,
    seekTo,
    toggleLoop,
    toggleTanpura,
    showToast,
  } = useAnanta();

  useEffect(() => {
    const m = searchParams.get('mode') === 'parayana' ? 'parayana' : 'samhita';
    setMode(m);
  }, [searchParams]);

  useEffect(() => {
    if (!chant) return;
    try {
      sessionStorage.setItem('ananta_last_chant_id', chant.id);
    } catch {}
    setManualIdx(0);
    setJapaCount(0);
    setLoadingShard(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let active = true;
    loadShard(chant.shardUrl).then((shard) => {
      if (!active) return;
      setLoadedStanzas(shard?.stanzas || null);
      setLoadingShard(false);
    });
    return () => {
      active = false;
    };
  }, [chant, loadShard]);

  const switchMode = (next: 'samhita' | 'parayana') => {
    setMode(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'parayana') nextParams.set('mode', 'parayana');
    else nextParams.delete('mode');
    setSearchParams(nextParams, { replace: true });
  };

  const toggleRoman = () => {
    setShowRoman((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('ananta_chant_roman', String(next));
      } catch {}
      return next;
    });
  };

  const toggleMeaning = () => {
    setShowMeaning((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('ananta_chant_meaning', String(next));
      } catch {}
      return next;
    });
  };

  const stanzas: ChantStanza[] = useMemo(() => {
    if (loadedStanzas && loadedStanzas.length > 0) return loadedStanzas;
    if (!chant) return [];
    return [
      {
        label: 'Mūla Mantra',
        text: chant.previewSanskrit,
        translit: chant.previewTranslit,
        meaning: chant.previewMeaning,
      },
    ];
  }, [loadedStanzas, chant]);

  const sections = useMemo(() => {
    const seen = new Map<string, number>();
    stanzas.forEach((s, idx) => {
      if (s.section && !seen.has(s.section)) {
        seen.set(s.section, idx);
      }
    });
    return Array.from(seen.entries()).map(([name, firstIdx]) => ({ name, firstIdx }));
  }, [stanzas]);

  // Up/Down keyboard navigation in Parayana mode
  useEffect(() => {
    if (mode !== 'parayana' || stanzas.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        setManualIdx((i) => Math.min(stanzas.length - 1, i + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        setManualIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, stanzas.length]);

  if (!chant) return null;

  const trackId = `chant-${chant.id}`;
  const isLoaded = activeTrack.id === trackId;
  const playing = isLoaded && isPlaying;
  const duration = isLoaded ? activeTrack.durationSec || chant.durationSec : chant.durationSec;
  const sec = isLoaded ? currentTimeSec : 0;
  const pct = duration > 0 ? Math.min(100, (sec / duration) * 100) : 0;
  const activeIdx = manualIdx;
  const hasAnyMeaning = stanzas.some((s) => Boolean(s.meaning));

  const handleAudio = () => {
    if (!chant.audioUrl) return;
    if (isLoaded) {
      togglePlay();
    } else {
      playTrack({
        id: trackId,
        title: chant.title,
        subtitle: chant.deity,
        speakerOrDeity: chant.deity,
        durationSec: chant.durationSec,
        freqHz: chant.freqHz,
        audioUrl: chant.audioUrl,
      });
    }
  };

  const handleSelectStanza = (idx: number) => {
    setManualIdx(idx);
  };

  const handleJumpSection = (firstIdx: number) => {
    setManualIdx(firstIdx);
    if (mode === 'samhita') {
      document
        .getElementById(`chant-stanza-${firstIdx}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopy = () => {
    const body = stanzas
      .map((st, idx) => {
        const parts = [st.label || `Passage ${idx + 1}`, st.text];
        if (showRoman && st.translit) parts.push(st.translit);
        if (showMeaning && st.meaning) parts.push(st.meaning);
        return parts.join('\n');
      })
      .join('\n\n');
    navigator.clipboard?.writeText(`${chant.title}\n\n${body}`).catch(() => {});
    showToast('Hymn copied');
  };

  const prevChant = chants[(chantIdx - 1 + chants.length) % chants.length] || chant;
  const nextChant = chants[(chantIdx + 1) % chants.length] || chant;
  const currentStanza = stanzas[activeIdx] || stanzas[0];
  const prevStanza = activeIdx > 0 ? stanzas[activeIdx - 1] : null;
  const nextStanza = activeIdx < stanzas.length - 1 ? stanzas[activeIdx + 1] : null;

  return (
    <div className="pt-10 pb-24 md:pt-14 md:pb-28 space-y-11">
      {/* Top Fine-Press Utility Bar */}
      <div
        style={{ color: 'var(--ink-muted)' }}
        className="hairline-b pb-3.5 flex flex-wrap items-center justify-between gap-4 text-[12.5px]"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Link to="/chants" className="hover:opacity-75 shrink-0">
            ← Chants
          </Link>
          <span>/</span>
          <select
            aria-label="Select chant"
            value={chant.id}
            onChange={(e) =>
              navigate(`/chants/${e.target.value}${mode === 'parayana' ? '?mode=parayana' : ''}`)
            }
            style={{ color: 'var(--ink-primary)' }}
            className="bg-transparent font-medium focus:outline-none cursor-pointer truncate max-w-[200px] sm:max-w-[260px]"
          >
            {chants.map((c) => (
              <option
                key={c.id}
                value={c.id}
                style={{ backgroundColor: 'var(--bg-modal)', color: 'var(--ink-primary)' }}
              >
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Reading Mode Switcher: Samhita vs Parayana */}
          {stanzas.length > 1 && (
            <div className="inline-flex items-center gap-3 pr-3 hairline-r">
              <button
                type="button"
                onClick={() => switchMode('samhita')}
                style={{ color: mode === 'samhita' ? 'var(--accent)' : undefined }}
                className={`cursor-pointer transition-opacity ${
                  mode === 'samhita' ? 'font-medium underline underline-offset-8' : 'hover:opacity-80'
                }`}
                title="Fine-press poetic book layout"
              >
                Samhitā
              </button>
              <button
                type="button"
                onClick={() => switchMode('parayana')}
                style={{ color: mode === 'parayana' ? 'var(--accent)' : undefined }}
                className={`cursor-pointer transition-opacity ${
                  mode === 'parayana' ? 'font-medium underline underline-offset-8' : 'hover:opacity-80'
                }`}
                title="Guided chant-along spotlight stage"
              >
                Pārāyaṇa
              </button>
            </div>
          )}

          {/* Roman IAST Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={showRoman}
            onClick={toggleRoman}
            style={{ color: showRoman ? 'var(--accent)' : undefined }}
            className="hover:opacity-80 cursor-pointer"
            title="Toggle Roman transliteration"
          >
            Roman
          </button>

          {/* English Meaning Toggle (only if this hymn has meanings) */}
          {hasAnyMeaning && (
            <button
              type="button"
              role="switch"
              aria-checked={showMeaning}
              onClick={toggleMeaning}
              style={{ color: showMeaning ? 'var(--accent)' : undefined }}
              className="hover:opacity-80 cursor-pointer"
              title="Toggle English translation"
            >
              Meaning
            </button>
          )}

          {/* Font Size */}
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFontSizePx((s) => Math.max(17, s - 2))}
              className="hover:opacity-75 cursor-pointer"
              title="Smaller text"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => setFontSizePx((s) => Math.min(30, s + 2))}
              className="hover:opacity-75 cursor-pointer"
              title="Larger text"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="hover:opacity-75 cursor-pointer"
            title="Copy hymn text"
          >
            <span className="material-symbols-outlined text-[15px] block">content_copy</span>
          </button>
        </div>
      </div>

      {/* Centered Classical Samhita Header & Integrated Recitation Console */}
      <header className="text-center space-y-4 max-w-[600px] mx-auto">
        <p
          style={{ color: 'var(--ink-muted)' }}
          className="text-[11px] uppercase tracking-[0.2em]"
        >
          {chant.tradition} · {chant.sourceBadge} · {chant.deity}
          {stanzas.length > 1 ? ` · ${stanzas.length} Passages` : ' · Mūla Mantra'}
        </p>

        <h1 className="font-serif text-[34px] md:text-[42px] leading-[1.15] font-normal">
          {chant.title}
        </h1>

        {chant.sanskritTitle && (
          <p style={{ color: 'var(--accent)' }} className="font-serif text-[19px]">
            {chant.sanskritTitle}
          </p>
        )}

        <p
          style={{ color: 'var(--ink-secondary)' }}
          className="text-[14.5px] leading-relaxed max-w-[52ch] mx-auto"
        >
          {chant.previewMeaning}
        </p>

        {/* Minimalist Unboxed Audio & Tanpura Strip */}
        <div className="pt-3 space-y-2.5 max-w-[460px] mx-auto">
          <div className="flex items-center justify-center gap-4 text-[12.5px]">
            {chant.audioUrl ? (
              <>
                <button
                  type="button"
                  onClick={handleAudio}
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                    borderRadius: '9999px',
                  }}
                  className="px-4 py-1.5 border inline-flex items-center gap-2 hover:opacity-80 cursor-pointer transition-opacity"
                >
                  <span
                    className={`material-symbols-outlined text-[17px] ${
                      playing && isBuffering ? 'animate-spin' : ''
                    }`}
                  >
                    {playing ? (isBuffering ? 'progress_activity' : 'pause') : 'play_arrow'}
                  </span>
                  <span>
                    {playing
                      ? isBuffering
                        ? 'Buffering…'
                        : 'Pause Recitation'
                      : 'Play Recitation'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleTanpura}
                  style={{ color: tanpuraOn ? 'var(--accent)' : 'var(--ink-muted)' }}
                  className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  title="Accompany your chanting with a pure 432Hz Tanpura drone"
                >
                  <span className="material-symbols-outlined text-[15px]">music_note</span>
                  <span>Tanpura</span>
                </button>

                <button
                  type="button"
                  onClick={toggleLoop}
                  style={{ color: loop ? 'var(--accent-teal)' : 'var(--ink-muted)' }}
                  className="inline-flex items-center gap-1 hover:opacity-80 cursor-pointer"
                  title="Loop chant"
                >
                  <span className="material-symbols-outlined text-[15px]">repeat</span>
                  <span>Loop</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={toggleTanpura}
                style={{
                  borderColor: tanpuraOn ? 'var(--accent)' : 'var(--rule)',
                  color: tanpuraOn ? 'var(--accent)' : 'var(--ink-secondary)',
                  borderRadius: '9999px',
                }}
                className="px-4 py-1.5 border inline-flex items-center gap-2 hover:opacity-80 cursor-pointer transition-opacity"
                title="Chant with a serene 432Hz Tanpura drone"
              >
                <span className="material-symbols-outlined text-[16px]">music_note</span>
                <span>{tanpuraOn ? 'Stop 432Hz Tanpura' : 'Chant with 432Hz Tanpura'}</span>
              </button>
            )}
          </div>

          {/* Hairline Scrubber (when chant has recorded audio) */}
          {chant.audioUrl && (
            <div className="space-y-1 pt-1">
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const target = ((e.clientX - rect.left) / rect.width) * duration;
                  if (!isLoaded) {
                    playTrack(
                      {
                        id: trackId,
                        title: chant.title,
                        subtitle: chant.deity,
                        speakerOrDeity: chant.deity,
                        durationSec: chant.durationSec,
                        freqHz: chant.freqHz,
                        audioUrl: chant.audioUrl,
                      },
                      target
                    );
                  } else {
                    seekTo(target);
                  }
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
                className="flex justify-between text-[10.5px] tabular-nums"
              >
                <span>{formatSeconds(sec)}</span>
                <span>{formatSeconds(duration)}</span>
              </div>
            </div>
          )}
        </div>

        {/* Sacred Section Jump Bar for Multi-Movement Hymns */}
        {sections.length > 1 && (
          <nav
            aria-label="Hymn sections"
            className="pt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px]"
          >
            {sections.map((secItem) => {
              const isCurrentSection = currentStanza?.section === secItem.name;
              return (
                <button
                  key={secItem.name}
                  type="button"
                  onClick={() => handleJumpSection(secItem.firstIdx)}
                  style={{
                    color: isCurrentSection ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                  className={`cursor-pointer transition-opacity ${
                    isCurrentSection
                      ? 'font-medium underline underline-offset-4'
                      : 'hover:opacity-80'
                  }`}
                >
                  {secItem.name}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {loadingShard && !loadedStanzas && (
        <p style={{ color: 'var(--ink-muted)' }} className="text-center text-[13px] italic py-8">
          Opening hymn…
        </p>
      )}

      {/* =================================================================== */}
      {/* MODE 1: SAMHITA — Fine-Press Centered Poetic Book Edition           */}
      {/* =================================================================== */}
      {mode === 'samhita' && (
        <article className="space-y-12 pt-2">
          {stanzas.map((st, idx) => {
            const prevSec = idx > 0 ? stanzas[idx - 1].section : undefined;
            const showSectionHeader = Boolean(
              st.section && st.section !== prevSec && sections.length > 1
            );
            const isActive = stanzas.length > 1 && idx === activeIdx && manualIdx > 0;

            return (
              <React.Fragment key={idx}>
                {showSectionHeader && (
                  <div className="pt-6 pb-2 flex items-center gap-4">
                    <div style={{ backgroundColor: 'var(--rule)' }} className="h-[1px] flex-1" />
                    <h2
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[11px] uppercase tracking-[0.22em] font-medium text-center shrink-0"
                    >
                      {st.section}
                    </h2>
                    <div style={{ backgroundColor: 'var(--rule)' }} className="h-[1px] flex-1" />
                  </div>
                )}

                <div
                  id={`chant-stanza-${idx}`}
                  onClick={() => handleSelectStanza(idx)}
                  className="text-center max-w-[610px] mx-auto space-y-3.5 cursor-pointer"
                >
                  <p
                    style={{ color: isActive ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className="text-[10.5px] uppercase tracking-[0.2em] tabular-nums"
                  >
                    · {st.label || `Passage ${idx + 1}`} ·
                  </p>

                  <p
                    style={{
                      color: isActive ? 'var(--accent)' : 'var(--ink-primary)',
                      fontSize: `${fontSizePx}px`,
                      lineHeight: `${Math.round(fontSizePx * 1.9)}px`,
                    }}
                    className="font-serif whitespace-pre-line transition-colors"
                  >
                    {st.text}
                  </p>

                  {showRoman && st.translit && (
                    <p
                      style={{
                        color: 'var(--ink-secondary)',
                        fontSize: `${Math.max(14, fontSizePx - 5)}px`,
                        lineHeight: `${Math.round(Math.max(14, fontSizePx - 5) * 1.7)}px`,
                      }}
                      className="font-serif italic whitespace-pre-line pt-0.5"
                    >
                      {st.translit}
                    </p>
                  )}

                  {showMeaning && st.meaning && (
                    <p
                      style={{ color: 'var(--ink-muted)' }}
                      className="text-[14px] leading-[1.75] max-w-[50ch] mx-auto pt-1"
                    >
                      {st.meaning}
                    </p>
                  )}

                  {idx < stanzas.length - 1 && (
                    <div
                      style={{ color: 'var(--rule)' }}
                      className="pt-5 text-[11px] select-none"
                      aria-hidden="true"
                    >
                      ◇
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}

          {stanzas.length === 1 && (
            <div className="hairline-t pt-8 text-center space-y-3 max-w-[360px] mx-auto">
              <p
                style={{ color: 'var(--ink-muted)' }}
                className="text-[11px] uppercase tracking-[0.18em]"
              >
                Mālā Contemplation · {japaCount} / 108 Repetitions
              </p>
              <div className="flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setJapaCount((c) => (c < 108 ? c + 1 : 108))}
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                    borderRadius: '9999px',
                  }}
                  className="px-5 py-1.5 border text-[13px] hover:opacity-80 cursor-pointer"
                >
                  +1 Bead
                </button>
                {japaCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setJapaCount(0)}
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-[12px] hover:opacity-80 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}
        </article>
      )}

      {/* =================================================================== */}
      {/* MODE 2: PARAYANA — Guided Chant-Along Spotlight Stage               */}
      {/* =================================================================== */}
      {mode === 'parayana' && currentStanza && (
        <section className="space-y-7 pt-1">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-[11.5px]">
              <span
                style={{ color: 'var(--ink-muted)' }}
                className="tabular-nums uppercase tracking-[0.16em]"
              >
                Passage {activeIdx + 1} of {stanzas.length}
                {currentStanza.section ? ` · ${currentStanza.section}` : ''}
              </span>
            </div>

            <div style={{ backgroundColor: 'var(--rule)' }} className="w-full h-[1.5px]">
              <div
                style={{
                  width: `${((activeIdx + 1) / stanzas.length) * 100}%`,
                  backgroundColor: 'var(--accent)',
                }}
                className="h-full transition-all duration-300"
              />
            </div>
          </div>

          {/* Previous Stanza Whisper */}
          <div className="min-h-[54px] flex items-center justify-center">
            {prevStanza ? (
              <button
                type="button"
                onClick={() => handleSelectStanza(activeIdx - 1)}
                style={{ color: 'var(--ink-muted)' }}
                className="opacity-35 hover:opacity-70 transition-opacity text-center max-w-[540px] cursor-pointer"
              >
                <p className="font-serif text-[16px] leading-relaxed line-clamp-2 whitespace-pre-line">
                  {prevStanza.text}
                </p>
              </button>
            ) : (
              <span
                style={{ color: 'var(--ink-muted)' }}
                className="text-[11px] uppercase tracking-[0.2em] opacity-40"
              >
                · Beginning of Hymn ·
              </span>
            )}
          </div>

          {/* Active Spotlight Stanza */}
          <div className="hairline-t hairline-b py-10 md:py-12 text-center space-y-5 max-w-[640px] mx-auto">
            <p
              style={{ color: 'var(--accent)' }}
              className="text-[11px] uppercase tracking-[0.22em] font-medium"
            >
              · {currentStanza.label || `Passage ${activeIdx + 1}`} ·
            </p>

            <p
              style={{
                color: 'var(--ink-primary)',
                fontSize: `${fontSizePx + 4}px`,
                lineHeight: `${Math.round((fontSizePx + 4) * 1.9)}px`,
              }}
              className="font-serif whitespace-pre-line"
            >
              {currentStanza.text}
            </p>

            {showRoman && currentStanza.translit && (
              <p
                style={{
                  color: 'var(--accent)',
                  fontSize: `${Math.max(15, fontSizePx - 3)}px`,
                  lineHeight: `${Math.round(Math.max(15, fontSizePx - 3) * 1.7)}px`,
                }}
                className="font-serif italic whitespace-pre-line pt-1"
              >
                {currentStanza.translit}
              </p>
            )}

            {showMeaning && currentStanza.meaning && (
              <p
                style={{ color: 'var(--ink-secondary)' }}
                className="text-[14.5px] leading-[1.75] max-w-[52ch] mx-auto pt-1"
              >
                {currentStanza.meaning}
              </p>
            )}
          </div>

          {/* Next Stanza Whisper */}
          <div className="min-h-[54px] flex items-center justify-center">
            {nextStanza ? (
              <button
                type="button"
                onClick={() => handleSelectStanza(activeIdx + 1)}
                style={{ color: 'var(--ink-muted)' }}
                className="opacity-40 hover:opacity-75 transition-opacity text-center max-w-[540px] cursor-pointer"
              >
                <p className="font-serif text-[16px] leading-relaxed line-clamp-2 whitespace-pre-line">
                  {nextStanza.text}
                </p>
              </button>
            ) : (
              <span
                style={{ color: 'var(--ink-muted)' }}
                className="text-[11px] uppercase tracking-[0.2em] opacity-40"
              >
                · हरिः ॐ तत्सत् ·
              </span>
            )}
          </div>

          {/* Tactile Pager Controls */}
          <div className="flex items-center justify-between gap-4 pt-2 text-[13px]">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => handleSelectStanza(Math.max(0, activeIdx - 1))}
              style={{ color: activeIdx === 0 ? 'var(--ink-muted)' : 'var(--ink-primary)' }}
              className={`cursor-pointer ${
                activeIdx === 0 ? 'opacity-35 cursor-default' : 'hover:opacity-75'
              }`}
            >
              ← Previous Passage
            </button>

            <input
              type="range"
              min={0}
              max={Math.max(0, stanzas.length - 1)}
              value={activeIdx}
              aria-label="Jump to passage"
              onChange={(e) => handleSelectStanza(Number(e.target.value))}
              style={{ accentColor: 'var(--accent)' }}
              className="w-36 sm:w-52 h-1 cursor-pointer"
            />

            <button
              type="button"
              disabled={activeIdx >= stanzas.length - 1}
              onClick={() => handleSelectStanza(Math.min(stanzas.length - 1, activeIdx + 1))}
              style={{
                color: activeIdx >= stanzas.length - 1 ? 'var(--ink-muted)' : 'var(--accent)',
              }}
              className={`cursor-pointer ${
                activeIdx >= stanzas.length - 1
                  ? 'opacity-35 cursor-default'
                  : 'hover:opacity-75 font-medium'
              }`}
            >
              Next Passage →
            </button>
          </div>
        </section>
      )}

      {/* Quiet Bottom Hymn Pager */}
      <div
        style={{ color: 'var(--ink-muted)' }}
        className="hairline-t pt-6 flex items-center justify-between text-[13px]"
      >
        <Link
          to={`/chants/${prevChant.id}${mode === 'parayana' ? '?mode=parayana' : ''}`}
          className="hover:opacity-75 transition-opacity truncate max-w-[45%]"
        >
          ← {prevChant.title}
        </Link>

        <Link
          to={`/chants/${nextChant.id}${mode === 'parayana' ? '?mode=parayana' : ''}`}
          style={{ color: 'var(--accent)' }}
          className="hover:underline underline-offset-4 truncate max-w-[45%] text-right"
        >
          {nextChant.title} →
        </Link>
      </div>
    </div>
  );
};
