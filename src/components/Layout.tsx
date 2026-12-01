import React, { useState, useEffect, useMemo } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAnanta, formatSeconds } from '../context/AnantaContext';
import { MEDITATIONS } from '../data/anantaData';
import { useLibrary, SearchVerseEntry } from '../hooks/useLibrary';
import { useChantsLibrary } from '../hooks/useChantsLibrary';

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: 'home' },
  { label: 'Scriptures', to: '/texts', icon: 'menu_book' },
  { label: 'Chants', to: '/chants', icon: 'graphic_eq' },
  { label: 'Meditate', to: '/meditations', icon: 'self_improvement' },
];

export const InfinityGlyph: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 14C11.9 10.6 9.5 9 7 9C4.5 9 2.5 11.2 2.5 14C2.5 16.8 4.5 19 7 19C9.5 19 11.9 17.4 14 14ZM14 14C16.1 10.6 18.5 9 21 9C23.5 9 25.5 11.2 25.5 14C25.5 16.8 23.5 19 21 19C18.5 19 16.1 17.4 14 14Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [playerExpanded, setPlayerExpanded] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const {
    darkMode,
    toggleDarkMode,
    bookmarks,
    toggleBookmark,
    toastMessage,
    activeTrack,
    playerVisible,
    isPlaying,
    isBuffering,
    currentTimeSec,
    volume,
    speed,
    loop,
    tanpuraOn,
    sleepRemainingSec,
    togglePlay,
    closePlayer,
    playTrack,
    seekTo,
    skipSeconds,
    setVolume,
    cycleSpeed,
    toggleLoop,
    toggleTanpura,
    cycleSleepTimer,
  } = useAnanta();

  useEffect(() => {
    setSearchOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSavedOpen(false);
        setPlayerExpanded(false);
      } else if (playerVisible && !isTyping && !searchOpen) {
        if (e.code === 'Space') {
          e.preventDefault();
          togglePlay();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          skipSeconds(-15);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          skipSeconds(15);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playerVisible, searchOpen, togglePlay, skipSeconds]);

  const { scriptures, loadSearchIndex } = useLibrary();
  const { chants: allChants } = useChantsLibrary(searchOpen);
  const [verseIndex, setVerseIndex] = useState<SearchVerseEntry[]>([]);

  useEffect(() => {
    if (!searchOpen || verseIndex.length > 0) return;
    loadSearchIndex().then((items) => {
      if (items.length > 0) setVerseIndex(items);
    });
  }, [searchOpen, verseIndex.length, loadSearchIndex]);

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        scriptures: scriptures.slice(0, 4),
        verses: [] as SearchVerseEntry[],
        chants: allChants.slice(0, 4),
        meditations: MEDITATIONS.slice(0, 2),
      };
    }
    return {
      scriptures: scriptures.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.subtitle.toLowerCase().includes(q) ||
          s.traditionLabel.toLowerCase().includes(q) ||
          s.discourseSpeaker.toLowerCase().includes(q)
      ).slice(0, 5),
      verses:
        q.length >= 2
          ? verseIndex
              .filter(
                (v) =>
                  v.snippet.toLowerCase().includes(q) ||
                  `${v.title.toLowerCase()} ${v.chapter}.${v.verse}`.includes(q)
              )
              .slice(0, 6)
          : [],
      chants: allChants
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            (c.sanskritTitle || '').toLowerCase().includes(q) ||
            c.deity.toLowerCase().includes(q) ||
            c.tradition.toLowerCase().includes(q) ||
            c.previewTranslit.toLowerCase().includes(q)
        )
        .slice(0, 6),
      meditations: MEDITATIONS.filter(
        (m) => m.title.toLowerCase().includes(q) || m.masterName.toLowerCase().includes(q)
      ).slice(0, 3),
    };
  }, [query, scriptures, allChants, verseIndex]);

  const savedScriptures = scriptures.filter((s) => bookmarks.includes(s.slug));
  const showDock = playerVisible;
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col font-sans relative">
      {/* Whisper-quiet minimalist header: transparent over Home video hero, standard elsewhere */}
      <header
        className={
          isHome
            ? 'absolute top-0 left-0 right-0 z-30 w-full max-w-[960px] mx-auto px-6 pt-8 pb-5 flex items-center justify-between gap-4 text-[#faf7f2]'
            : 'w-full max-w-[700px] mx-auto px-6 pt-9 pb-6 flex items-center justify-between gap-4'
        }
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 group transition-opacity hover:opacity-80"
        >
          <span style={{ color: isHome ? '#f0b284' : 'var(--accent)' }}>
            <InfinityGlyph className="w-[21px] h-[21px]" />
          </span>
          <span className="font-serif text-[20px] tracking-tight">Ananta Samsara</span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-5">
          <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const isReader = item.to === '/texts' && location.pathname.startsWith('/reader');
              const isRouteActive =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to) || isReader;
              const isSlidOut = hoveredNav === item.to;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onMouseEnter={() => setHoveredNav(item.to)}
                  onMouseLeave={() => setHoveredNav((prev) => (prev === item.to ? null : prev))}
                  onFocus={() => setHoveredNav(item.to)}
                  onBlur={() => setHoveredNav((prev) => (prev === item.to ? null : prev))}
                  aria-label={item.label}
                  className="inline-flex items-center px-2 py-1.5 transition-all duration-300"
                  style={{
                    borderRadius: '9999px',
                    color: isRouteActive
                      ? isHome
                        ? '#f0b284'
                        : 'var(--accent)'
                      : isHome
                      ? 'rgba(250, 247, 242, 0.82)'
                      : 'var(--ink-secondary)',
                    backgroundColor: isSlidOut
                      ? isHome
                        ? 'rgba(250, 247, 242, 0.12)'
                        : 'var(--bg-elevated)'
                      : 'transparent',
                  }}
                >
                  <span
                    className={`material-symbols-outlined text-[19px] block shrink-0 ${
                      isRouteActive ? 'material-symbols-filled' : ''
                    }`}
                  >
                    {item.icon}
                  </span>

                  <span
                    className="grid transition-all duration-300 ease-out overflow-hidden"
                    style={{
                      gridTemplateColumns: isSlidOut ? '1fr' : '0fr',
                      opacity: isSlidOut ? 1 : 0,
                      marginLeft: isSlidOut ? '0.45rem' : '0rem',
                    }}
                  >
                    <span className="overflow-hidden whitespace-nowrap text-[13px] font-medium tracking-wide pr-1">
                      {item.label}
                    </span>
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {/* Subtle icon utilities separated by a thin rule */}
          <div
            style={{
              borderColor: isHome ? 'rgba(250, 247, 242, 0.25)' : 'var(--rule)',
              color: isHome ? 'rgba(250, 247, 242, 0.82)' : 'var(--ink-muted)',
            }}
            className="flex items-center gap-3 pl-4 border-l"
          >
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:opacity-70 transition-opacity cursor-pointer"
              title="Search (⌘K)"
              aria-label="Search"
            >
              <span className="material-symbols-outlined text-[18px] block">search</span>
            </button>

            <button
              type="button"
              onClick={() => setSavedOpen(true)}
              className="relative hover:opacity-70 transition-opacity cursor-pointer"
              title="Saved texts"
              aria-label="Saved texts"
            >
              <span
                style={{
                  color:
                    bookmarks.length > 0
                      ? isHome
                        ? '#f0b284'
                        : 'var(--accent)'
                      : undefined,
                }}
                className={`material-symbols-outlined text-[18px] block ${
                  bookmarks.length > 0 ? 'material-symbols-filled' : ''
                }`}
              >
                bookmark
              </span>
            </button>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="hover:opacity-70 transition-opacity cursor-pointer"
              title={darkMode ? 'Light paper' : 'Evening dusk'}
              aria-label="Toggle theme"
            >
              <span className="material-symbols-outlined text-[18px] block">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main container: full-bleed on Home for hero video, 700px column elsewhere */}
      <main className={isHome ? 'w-full flex-1' : 'w-full max-w-[700px] mx-auto px-6 flex-1'}>
        {children}
      </main>

      {/* Intuitive expandable floating audio bar */}
      {showDock && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[540px] z-40">
          <div
            style={{
              backgroundColor: 'var(--bg-modal)',
              borderRadius: playerExpanded ? '18px' : '9999px',
            }}
            className="hairline-border px-4 py-2.5 shadow-xl backdrop-blur-md transition-all duration-200 space-y-2.5"
          >
            {/* Primary row */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => skipSeconds(-15)}
                style={{ color: 'var(--ink-muted)' }}
                className="cursor-pointer hover:opacity-75 shrink-0 hidden sm:flex items-center"
                title="Back 15s (←)"
                aria-label="Back 15 seconds"
              >
                <span className="material-symbols-outlined text-[18px]">replay_10</span>
              </button>

              <button
                type="button"
                onClick={togglePlay}
                style={{ color: 'var(--accent)' }}
                className="cursor-pointer hover:opacity-75 shrink-0 flex items-center"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                title="Play / Pause (Space)"
              >
                <span
                  className={`material-symbols-outlined text-[22px] ${
                    isPlaying && isBuffering ? 'animate-spin' : ''
                  }`}
                >
                  {isPlaying ? (isBuffering ? 'progress_activity' : 'pause') : 'play_arrow'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => skipSeconds(15)}
                style={{ color: 'var(--ink-muted)' }}
                className="cursor-pointer hover:opacity-75 shrink-0 hidden sm:flex items-center"
                title="Forward 15s (→)"
                aria-label="Forward 15 seconds"
              >
                <span className="material-symbols-outlined text-[18px]">forward_10</span>
              </button>

              <div className="min-w-0 flex-1 pl-1">
                <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="font-serif italic truncate">
                    {activeTrack.title}
                    <span
                      style={{ color: 'var(--ink-muted)' }}
                      className="not-italic text-[11px] ml-1.5 hidden sm:inline"
                    >
                      · {activeTrack.subtitle}
                    </span>
                  </span>
                  <span
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-[11px] tabular-nums shrink-0"
                  >
                    {isPlaying && isBuffering ? 'Buffering… · ' : ''}
                    {formatSeconds(currentTimeSec)} / {formatSeconds(activeTrack.durationSec)}
                  </span>
                </div>

                {/* Smooth interactive range scrubber */}
                <div className="relative flex items-center h-3 mt-0.5 group">
                  <div
                    style={{ backgroundColor: 'var(--rule)' }}
                    className="w-full h-[2px] rounded-full overflow-hidden"
                  >
                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          (currentTimeSec / Math.max(1, activeTrack.durationSec)) * 100
                        )}%`,
                        backgroundColor: 'var(--accent)',
                      }}
                      className="h-full transition-[width] duration-150"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, activeTrack.durationSec)}
                    step={1}
                    value={Math.min(activeTrack.durationSec, Math.floor(currentTimeSec))}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    aria-label="Seek audio position"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPlayerExpanded((e) => !e)}
                style={{ color: playerExpanded ? 'var(--accent)' : 'var(--ink-muted)' }}
                className="cursor-pointer hover:opacity-75 shrink-0 flex items-center"
                title="Player controls (Speed, Timer, Volume, Tanpura)"
                aria-expanded={playerExpanded}
                aria-label="Toggle player controls"
              >
                <span className="material-symbols-outlined text-[17px]">
                  {playerExpanded ? 'expand_more' : 'tune'}
                </span>
              </button>

              <button
                type="button"
                onClick={closePlayer}
                style={{ color: 'var(--ink-muted)' }}
                className="cursor-pointer hover:opacity-75 shrink-0 flex items-center"
                title="Dismiss"
                aria-label="Dismiss player"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>

            {/* Expanded controls row */}
            {playerExpanded && (
              <div className="hairline-t pt-2.5 flex flex-wrap items-center justify-between gap-3 text-[11.5px]">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => skipSeconds(-15)}
                    style={{ color: 'var(--ink-muted)' }}
                    className="sm:hidden hover:opacity-75 cursor-pointer"
                  >
                    −15s
                  </button>
                  <button
                    type="button"
                    onClick={() => skipSeconds(15)}
                    style={{ color: 'var(--ink-muted)' }}
                    className="sm:hidden hover:opacity-75 cursor-pointer"
                  >
                    +15s
                  </button>

                  <button
                    type="button"
                    onClick={cycleSpeed}
                    style={{ color: speed !== 1 ? 'var(--accent)' : 'var(--ink-secondary)' }}
                    className="cursor-pointer hover:opacity-75 tabular-nums font-medium"
                    title="Playback speed"
                  >
                    {speed}×
                  </button>

                  <button
                    type="button"
                    onClick={toggleLoop}
                    style={{ color: loop ? 'var(--accent-teal)' : 'var(--ink-muted)' }}
                    className="cursor-pointer hover:opacity-75 inline-flex items-center gap-1"
                    title="Loop track"
                  >
                    <span className="material-symbols-outlined text-[15px]">repeat</span>
                    <span>Loop</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleTanpura}
                    style={{ color: tanpuraOn ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className="cursor-pointer hover:opacity-75 inline-flex items-center gap-1"
                    title="Layer 432Hz Tanpura drone underneath"
                  >
                    <span className="material-symbols-outlined text-[15px]">graphic_eq</span>
                    <span>Tanpura</span>
                  </button>

                  <button
                    type="button"
                    onClick={cycleSleepTimer}
                    style={{ color: sleepRemainingSec !== null ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className="cursor-pointer hover:opacity-75 inline-flex items-center gap-1 tabular-nums"
                    title="Sleep timer (15m / 30m / 60m)"
                  >
                    <span className="material-symbols-outlined text-[15px]">bedtime</span>
                    <span>
                      {sleepRemainingSec !== null ? formatSeconds(sleepRemainingSec) : 'Timer'}
                    </span>
                  </button>
                </div>

                {/* Volume control */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVolume(volume > 0 ? 0 : 0.75)}
                    style={{ color: 'var(--ink-muted)' }}
                    className="cursor-pointer hover:opacity-75 flex items-center"
                    title={volume > 0 ? 'Mute' : 'Unmute'}
                    aria-label={volume > 0 ? 'Mute' : 'Unmute'}
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {volume === 0 ? 'volume_off' : volume < 0.45 ? 'volume_down' : 'volume_up'}
                    </span>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label="Volume"
                    className="w-16 accent-[var(--accent)] cursor-pointer h-1"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Minimalist Search Modal (⌘K) */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] flex items-start justify-center pt-24 p-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            style={{ backgroundColor: 'var(--bg-modal)' }}
            className="hairline-border w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hairline-b flex items-center gap-2.5 px-4 py-3">
              <span
                style={{ color: 'var(--ink-muted)' }}
                className="material-symbols-outlined text-[18px]"
              >
                search
              </span>
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search scriptures, mantras, teachers..."
                className="w-full bg-transparent text-[14px] focus:outline-none"
              />
              <span style={{ color: 'var(--ink-muted)' }} className="text-[10px] tracking-wider">
                ESC
              </span>
            </div>

            <div className="max-h-[55vh] overflow-y-auto px-4 py-3 space-y-4">
              {searchMatches.scriptures.length > 0 && (
                <div className="space-y-1">
                  <p
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-[10px] uppercase tracking-widest pb-1"
                  >
                    Scriptures
                  </p>
                  {searchMatches.scriptures.map((s) => (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/reader/${s.slug}`);
                      }}
                      className="w-full text-left py-1.5 flex items-baseline justify-between gap-3 hover:opacity-70 cursor-pointer"
                    >
                      <span className="font-serif text-[16px] truncate">{s.title}</span>
                      <span style={{ color: 'var(--ink-muted)' }} className="text-[11px] shrink-0">
                        {s.traditionLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchMatches.verses.length > 0 && (
                <div className="space-y-1 pt-2 hairline-t">
                  <p
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-[10px] uppercase tracking-widest pb-1"
                  >
                    Verses
                  </p>
                  {searchMatches.verses.map((v) => (
                    <button
                      key={`${v.slug}-${v.chapter}-${v.verse}`}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/reader/${v.slug}?ch=${v.chapter}&v=${v.verse}`);
                      }}
                      className="w-full text-left py-1.5 hover:opacity-70 cursor-pointer space-y-0.5"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-serif text-[14.5px]">
                          {v.title} {v.chapter}.{v.verse}
                        </span>
                      </div>
                      <p style={{ color: 'var(--ink-muted)' }} className="text-[12px] truncate">
                        {v.snippet}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              {searchMatches.chants.length > 0 && (
                <div className="space-y-1 pt-2 hairline-t">
                  <p
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-[10px] uppercase tracking-widest pb-1"
                  >
                    Chants
                  </p>
                  {searchMatches.chants.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        if (c.audioUrl) {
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
                        navigate(`/chants/${c.id}`);
                      }}
                      className="w-full text-left py-1.5 flex items-baseline justify-between gap-3 hover:opacity-70 cursor-pointer"
                    >
                      <span className="font-serif text-[16px] truncate">{c.title}</span>
                      <span style={{ color: 'var(--accent)' }} className="text-[11px] shrink-0">
                        {c.audioUrl ? `Listen · ${c.duration}` : `${c.stanzaCount} passages`}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {searchMatches.meditations.length > 0 && (
                <div className="space-y-1 pt-2 hairline-t">
                  <p
                    style={{ color: 'var(--ink-muted)' }}
                    className="text-[10px] uppercase tracking-widest pb-1"
                  >
                    Meditations
                  </p>
                  {searchMatches.meditations.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/meditations?session=${m.id}`);
                      }}
                      className="w-full text-left py-1.5 flex items-baseline justify-between gap-3 hover:opacity-70 cursor-pointer"
                    >
                      <span className="font-serif text-[16px]">{m.title}</span>
                      <span style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
                        {m.duration}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Minimalist Saved Drawer */}
      {savedOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[2px] flex justify-end"
          onClick={() => setSavedOpen(false)}
        >
          <div
            style={{ backgroundColor: 'var(--bg-modal)', borderColor: 'var(--rule)' }}
            className="w-full max-w-xs h-full p-6 border-l flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="hairline-b flex items-center justify-between pb-3 mb-5">
                <span className="font-serif text-[18px]">Saved Texts</span>
                <button
                  type="button"
                  onClick={() => setSavedOpen(false)}
                  style={{ color: 'var(--ink-muted)' }}
                  className="cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {savedScriptures.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)' }} className="text-[13.5px] leading-relaxed">
                  Bookmark any text while reading to keep it here.
                </p>
              ) : (
                <div>
                  {savedScriptures.map((s) => (
                    <div
                      key={s.slug}
                      className="hairline-b py-3 flex items-baseline justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSavedOpen(false);
                          navigate(`/reader/${s.slug}`);
                        }}
                        className="text-left min-w-0 flex-1 hover:opacity-75 cursor-pointer"
                      >
                        <p className="font-serif text-[16px] truncate">{s.title}</p>
                        <p style={{ color: 'var(--ink-muted)' }} className="text-[11.5px]">
                          {s.traditionLabel}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBookmark(s.slug, s.title)}
                        style={{ color: 'var(--ink-muted)' }}
                        className="text-[12px] hover:opacity-70 cursor-pointer"
                      >
                        remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span style={{ color: 'var(--ink-muted)' }} className="text-[11px]">
              {savedScriptures.length} saved
            </span>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toastMessage && (
        <div
          style={{
            backgroundColor: 'var(--ink-primary)',
            color: 'var(--bg-canvas)',
            borderRadius: '9999px',
          }}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 text-[12.5px] tracking-wide shadow-md"
        >
          {toastMessage}
        </div>
      )}

      {/* Quiet Colophon */}
      <footer
        className="w-full max-w-[700px] mx-auto px-6 py-16 flex items-center justify-between text-[12px]"
        style={{ color: 'var(--ink-muted)' }}
      >
        <span className="font-serif text-[15px]" style={{ color: 'var(--accent)' }}>
          ॐ Ananta Samsara
        </span>
        <span>Sanatana Dharma · Advaita · Inquiry</span>
      </footer>
    </div>
  );
};
