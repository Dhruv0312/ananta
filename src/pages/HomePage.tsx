import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CHANTS } from '../data/anantaData';
import { useAnanta } from '../context/AnantaContext';

const DAILY_VERSES = [
  {
    sanskrit: 'ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते । पूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते ॥',
    english:
      'That infinite is whole; this cosmos is whole. From the infinite emerges the infinite, and the infinite alone remains.',
    source: 'Isha Upanishad · Invocation',
    slug: 'isha-upanishad',
    chantIdx: 0,
  },
  {
    sanskrit: 'ओमित्येतदक्षरमिदं सर्वं भूतं भवद्भविष्यदिति सर्वमोङ्कार एव ॥',
    english:
      'Om—this imperishable vibration is the entire universe: all that was, all that is, and all that transcends time.',
    source: 'Mandukya Upanishad · 1',
    slug: 'mandukya-upanishad',
    chantIdx: 1,
  },
  {
    sanskrit: 'आनीदवातं स्वधया तदेकं तस्माद्धान्यन्न परः किञ्चनास ॥',
    english:
      'Before space or time, That One breathed windless by Its own nature; beyond It nothing whatsoever existed.',
    source: 'Nasadiya Sukta · Rigveda 10.129',
    slug: 'ashtavakra-gita',
    chantIdx: 3,
  },
];

const INNER_STATES = [
  {
    id: 'restless',
    label: 'Restless',
    pointer:
      'Do not resist restlessness; simply watch the movement without naming it. The awareness noticing agitation is itself untouched by agitation.',
    voice: 'J. Krishnamurti · Direct Observation',
    chantIdx: 2,
    meditationSession: 'med-4',
    meditationMin: 10,
    practiceLabel: '10m Choiceless Observation',
  },
  {
    id: 'overthinking',
    label: 'Overthinking',
    pointer:
      'Thoughts arise and subside like waves upon an ocean; you are the ocean—neither crowded by their arrival nor emptied by their passing.',
    voice: 'Ashtavakra Tradition · Witnessing',
    chantIdx: 1,
    meditationSession: 'med-2',
    meditationMin: 15,
    practiceLabel: '15m Silent Witnessing',
  },
  {
    id: 'uncertain',
    label: 'Uncertain',
    pointer:
      'Anchor yourself wholly in this single breath and immediate step, releasing the mind’s demand to rehearse an unlived future.',
    voice: 'Karma & Equanimity',
    chantIdx: 6,
    meditationSession: 'med-1',
    meditationMin: 15,
    practiceLabel: '15m Grounded Breath',
  },
  {
    id: 'exhausted',
    label: 'Exhausted',
    pointer:
      'Set down every effort to improve or become. Rest attention at the quiet pause at the end of each exhalation, where life renews itself.',
    voice: 'Vigyan Bhairav · Prana Sandhi',
    chantIdx: 0,
    meditationSession: 'med-3',
    meditationMin: 10,
    practiceLabel: '10m Restorative Prana',
  },
  {
    id: 'still',
    label: 'Still',
    pointer:
      'When striving ceases, what remains is not a void—it is luminous, effortless presence resting in its own native silence.',
    voice: 'Advaita · Sahaja Sthiti',
    chantIdx: 3,
    meditationSession: 'med-2',
    meditationMin: 30,
    practiceLabel: '30m Deep Samaadhi',
  },
];

function getSacredPhase(hour: number) {
  if (hour >= 4 && hour < 7) {
    return {
      name: 'Brahma Muhurta · Dawn',
      note: 'The quietest threshold of the day—ideal for silent inquiry and subtle breath.',
    };
  }
  if (hour >= 7 && hour < 12) {
    return {
      name: 'Pratah · Morning Clarity',
      note: 'Carry unhurried, single-pointed attention into the day’s work without inner haste.',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      name: 'Madhyahna · Midday Pause',
      note: 'Step back from mental momentum for sixty seconds and return to the witness.',
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      name: 'Sandhya · Evening Twilight',
      note: 'The meeting of day and night—gently set down outer tasks and turn inward.',
    };
  }
  return {
    name: 'Ratri · Night Stillness',
    note: 'Let every accumulated impression dissolve back into peaceful, dreamless silence.',
  };
}

export const HomePage: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [userMutedBgm, setUserMutedBgm] = useState(false);
  const bgmRef = useRef<HTMLAudioElement>(null);

  // Below-hero interactive tools state
  const [stateIdx, setStateIdx] = useState(0);
  const [pauseActive, setPauseActive] = useState(false);
  const [pauseSec, setPauseSec] = useState(60);
  const [breathCue, setBreathCue] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [cycleProgress, setCycleProgress] = useState(0); // 0..1 across 12s triangle cycle
  const [phaseSecLeft, setPhaseSecLeft] = useState(4);

  const todayKey = useMemo(() => {
    const d = new Date();
    return `ananta_sankalpa_${d.getFullYear()}_${d.getMonth()}_${d.getDate()}`;
  }, []);

  const [sankalpa, setSankalpa] = useState<string>(() => {
    try {
      return localStorage.getItem(todayKey) || '';
    } catch {
      return '';
    }
  });
  const [editingSankalpa, setEditingSankalpa] = useState<boolean>(() => !sankalpa);
  const [draftSankalpa, setDraftSankalpa] = useState<string>(sankalpa);

  const {
    playTrack,
    activeTrack,
    isPlaying: globalPlayerPlaying,
    togglePlay,
    ringBell,
    showToast,
  } = useAnanta();

  const verse = DAILY_VERSES[idx];
  const pairedChant = CHANTS[verse.chantIdx];
  const isChantPlaying = activeTrack.id === `chant-${pairedChant.id}` && globalPlayerPlaying;

  const currentInner = INNER_STATES[stateIdx];
  const innerChant = CHANTS[currentInner.chantIdx];
  const isInnerChantPlaying = activeTrack.id === `chant-${innerChant.id}` && globalPlayerPlaying;
  const sacredPhase = useMemo(() => getSacredPhase(new Date().getHours()), []);

  // Pause hero BGM automatically whenever the global chant/commentary player starts playing
  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio) return;
    if (globalPlayerPlaying && !audio.paused) {
      audio.pause();
      setBgmPlaying(false);
    }
  }, [globalPlayerPlaying]);

  // Attempt serene BGM autoplay; if browser blocks until gesture, start smoothly on first interaction
  useEffect(() => {
    const audio = bgmRef.current;
    if (!audio || userMutedBgm || globalPlayerPlaying) return;
    audio.volume = 0.5;

    let unlocked = false;
    const tryPlay = () => {
      if (unlocked || userMutedBgm || globalPlayerPlaying) return;
      audio
        .play()
        .then(() => {
          unlocked = true;
          setBgmPlaying(true);
        })
        .catch(() => {
          setBgmPlaying(false);
        });
    };

    tryPlay();

    const onFirstGesture = () => {
      tryPlay();
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [userMutedBgm, globalPlayerPlaying]);

  // 60-second inline Triangle Breathing (4s Inhale · 4s Hold · 4s Exhale)
  useEffect(() => {
    if (!pauseActive) {
      setCycleProgress(0);
      setPhaseSecLeft(4);
      setBreathCue('inhale');
      return;
    }

    const startTime = performance.now();
    let rafId = 0;
    let lastWholeSec = 0;

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      if (elapsedSec >= 60) {
        setPauseActive(false);
        setPauseSec(60);
        setCycleProgress(0);
        setBreathCue('inhale');
        ringBell(432);
        showToast('One-minute stillness complete');
        return;
      }

      const cycleSec = elapsedSec % 12;
      setCycleProgress(cycleSec / 12);

      if (cycleSec < 4) {
        setBreathCue('inhale');
        setPhaseSecLeft(Math.ceil(4 - cycleSec));
      } else if (cycleSec < 8) {
        setBreathCue('hold');
        setPhaseSecLeft(Math.ceil(8 - cycleSec));
      } else {
        setBreathCue('exhale');
        setPhaseSecLeft(Math.ceil(12 - cycleSec));
      }

      const whole = Math.floor(elapsedSec);
      if (whole !== lastWholeSec) {
        lastWholeSec = whole;
        setPauseSec(Math.max(1, 60 - whole));
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [pauseActive, ringBell, showToast]);

  const toggleBgm = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = bgmRef.current;
    if (!audio) return;
    audio.volume = 0.5;

    if (bgmPlaying) {
      audio.pause();
      setBgmPlaying(false);
      setUserMutedBgm(true);
    } else {
      setUserMutedBgm(false);
      audio
        .play()
        .then(() => setBgmPlaying(true))
        .catch(() => setBgmPlaying(false));
    }
  };

  const toggleVerseChant = () => {
    if (bgmRef.current && !bgmRef.current.paused) {
      bgmRef.current.pause();
      setBgmPlaying(false);
    }
    if (activeTrack.id === `chant-${pairedChant.id}`) {
      togglePlay();
    } else {
      playTrack({
        id: `chant-${pairedChant.id}`,
        title: pairedChant.title,
        subtitle: pairedChant.deity,
        speakerOrDeity: pairedChant.deity,
        durationSec: pairedChant.durationSec,
        freqHz: pairedChant.freqHz,
        audioUrl: pairedChant.audioUrl,
      });
    }
  };

  const toggleInnerChant = () => {
    if (bgmRef.current && !bgmRef.current.paused) {
      bgmRef.current.pause();
      setBgmPlaying(false);
    }
    if (activeTrack.id === `chant-${innerChant.id}`) {
      togglePlay();
    } else {
      playTrack({
        id: `chant-${innerChant.id}`,
        title: innerChant.title,
        subtitle: innerChant.deity,
        speakerOrDeity: innerChant.deity,
        durationSec: innerChant.durationSec,
        freqHz: innerChant.freqHz,
        audioUrl: innerChant.audioUrl,
      });
    }
  };

  const handleToggleMinutePause = () => {
    if (!pauseActive) {
      setPauseSec(60);
      setBreathCue('inhale');
      setPauseActive(true);
      ringBell(432);
    } else {
      setPauseActive(false);
      setPauseSec(60);
    }
  };

  const saveSankalpa = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftSankalpa.trim();
    setSankalpa(trimmed);
    setEditingSankalpa(!trimmed);
    try {
      if (trimmed) localStorage.setItem(todayKey, trimmed);
      else localStorage.removeItem(todayKey);
    } catch {
      // ignore
    }
    if (trimmed) showToast('Intention held for today');
  };

  return (
    <div>
      {/* 1. Full-Bleed Cosmic Galaxy Video Hero + 432Hz Om Mantra BGM */}
      <section className="relative w-full h-[85vh] min-h-[560px] flex items-end overflow-hidden bg-black">
        <video
          src="/videos/hero-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />

        {/* Matching 432Hz Cosmic Pranava (Om) Mantra BGM */}
        <audio ref={bgmRef} src="/audio/om-432hz.mp3" loop preload="auto" />

        {/* Calibrated cosmic vignette preserving the bright galactic core above */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/85 pointer-events-none" />

        {/* Minimalist BGM Mantra Toggle */}
        <button
          type="button"
          onClick={toggleBgm}
          className="absolute bottom-8 right-6 md:right-10 z-20 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#faf7f2]/75 hover:text-[#faf7f2] transition-colors cursor-pointer"
          title={bgmPlaying ? 'Mute Cosmic Om Mantra' : 'Play Cosmic Om Mantra (432Hz)'}
        >
          <span className="material-symbols-outlined text-[16px] text-[#f0b284]">
            {bgmPlaying ? 'graphic_eq' : 'volume_off'}
          </span>
          <span>{bgmPlaying ? 'ॐ Mantra On' : 'Play ॐ BGM'}</span>
        </button>

        {/* Hero Typography — Centered 700px Column */}
        <div className="relative z-10 w-full max-w-[700px] mx-auto px-6 pt-32 pb-16 md:pb-20 space-y-5 text-[#faf7f2]">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#faf7f2]/70">
            <span>Ananta · Daily Contemplation</span>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % DAILY_VERSES.length)}
              className="hover:text-[#faf7f2] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <span>Next verse</span>
              <span>↻</span>
            </button>
          </div>

          {/* Stacked CSS Grid keeps exact constant height & aspect ratio across all verses */}
          <div className="grid">
            {DAILY_VERSES.map((v, i) => {
              const active = i === idx;
              return (
                <div
                  key={v.source}
                  aria-hidden={!active}
                  className={`col-start-1 row-start-1 space-y-4 transition-opacity duration-500 ${
                    active ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none select-none'
                  }`}
                >
                  <p className="font-serif text-[21px] md:text-[24px] leading-[1.65] text-[#f0b284]">
                    {v.sanskrit}
                  </p>

                  <h1 className="font-serif italic text-[24px] md:text-[31px] leading-[1.5] font-normal text-[#faf7f2]">
                    “{v.english}”
                  </h1>
                </div>
              );
            })}
          </div>

          {/* Quiet Inline Actions */}
          <div className="pt-3 flex flex-wrap items-center justify-between gap-4 text-[13.5px]">
            <Link
              to={`/reader/${verse.slug}`}
              className="font-medium text-[#f0b284] hover:underline underline-offset-4"
            >
              Read {verse.source} →
            </Link>

            <div className="flex items-center gap-5 text-[#faf7f2]/80">
              <button
                type="button"
                onClick={toggleVerseChant}
                className="inline-flex items-center gap-1.5 hover:text-[#faf7f2] cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[17px] text-[#f0b284]">
                  {isChantPlaying ? 'pause_circle' : 'play_circle'}
                </span>
                <span>{isChantPlaying ? 'Pause chant' : `Chant · ${pairedChant.title}`}</span>
              </button>

              <Link
                to="/meditations"
                className="inline-flex items-center gap-1 hover:text-[#faf7f2] transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#84d4d0]">
                  self_improvement
                </span>
                <span>Sit 15m</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Below Hero: Practical Contemplative Companion (Zero Scripture Duplication) */}
      <div className="max-w-[700px] mx-auto px-6 pt-16 pb-8 space-y-16">
        {/* Featured Video — Highlighted Editorial Frame */}
        <section className="space-y-5 hairline-b pb-12">
          <div className="space-y-2">
            <p
              style={{ color: 'var(--accent)' }}
              className="text-[11px] uppercase tracking-[0.18em] font-medium"
            >
              Featured Watch · Contemplation
            </p>
            <h2 className="font-serif text-[26px] md:text-[32px] leading-snug font-normal">
              Step out of thought, into direct seeing.
            </h2>
            <p
              style={{ color: 'var(--ink-secondary)' }}
              className="text-[14.5px] leading-relaxed max-w-[58ch]"
            >
              Set aside a few unhurried minutes—watch without rushing, and let what is pointed to
              settle quietly beneath the noise of the day.
            </p>
          </div>

          <div
            style={{ borderColor: 'var(--accent)' }}
            className="aspect-video w-full overflow-hidden rounded-xl border border-opacity-40 shadow-2xl"
          >
            <iframe
              className="w-full h-full"
              src="https://www.youtube-nocookie.com/embed/A27L9oknmic?rel=0&modestbranding=1"
              title="Ananta Featured Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </section>

        {/* 1. Inner State Compass — Direct Antidote & Immediate Practice */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 hairline-b pb-3.5">
            <span
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.16em]"
            >
              Where Is Your Mind Right Now?
            </span>

            <div className="flex flex-wrap items-center gap-4 text-[13px]">
              {INNER_STATES.map((st, i) => {
                const active = i === stateIdx;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStateIdx(i)}
                    style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? 'font-medium underline underline-offset-8'
                        : 'hover:opacity-80'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Constant-height stacked reflection for selected inner state */}
          <div className="grid">
            {INNER_STATES.map((st, i) => {
              const active = i === stateIdx;
              return (
                <div
                  key={st.id}
                  aria-hidden={!active}
                  className={`col-start-1 row-start-1 space-y-4 transition-opacity duration-300 ${
                    active ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none select-none'
                  }`}
                >
                  <p className="font-serif italic text-[21px] md:text-[23px] leading-[1.6]">
                    “{st.pointer}”
                  </p>
                  <p style={{ color: 'var(--ink-muted)' }} className="text-[12px] tracking-wide">
                    — {st.voice}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            style={{ color: 'var(--ink-secondary)' }}
            className="flex flex-wrap items-center gap-6 pt-1 text-[13.5px]"
          >
            <button
              type="button"
              onClick={toggleInnerChant}
              style={{ color: 'var(--accent)' }}
              className="inline-flex items-center gap-1.5 font-medium hover:opacity-80 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">
                {isInnerChantPlaying ? 'pause_circle' : 'play_circle'}
              </span>
              <span>
                {isInnerChantPlaying ? 'Pause chant' : `Sound · ${innerChant.title}`}
              </span>
            </button>

            <Link
              to={`/meditations?session=${currentInner.meditationSession}&min=${currentInner.meditationMin}`}
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
            >
              <span
                style={{ color: 'var(--accent-teal)' }}
                className="material-symbols-outlined text-[17px]"
              >
                self_improvement
              </span>
              <span>{currentInner.practiceLabel} →</span>
            </Link>
          </div>
        </section>

        {/* 2. Live Contemplative Hour + Triangle Breathing (4s · 4s · 4s) */}
        <section className="hairline-t hairline-b py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p
                style={{ color: 'var(--accent-teal)' }}
                className="text-[11px] uppercase tracking-[0.16em]"
              >
                {sacredPhase.name}
              </p>
              <p style={{ color: 'var(--ink-secondary)' }} className="text-[14.5px] max-w-md">
                {sacredPhase.note}
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleMinutePause}
              style={{
                borderColor: pauseActive ? 'var(--accent)' : 'var(--rule)',
                color: pauseActive ? 'var(--accent)' : 'var(--ink-primary)',
                borderRadius: '9999px',
              }}
              className="self-start sm:self-center inline-flex items-center gap-2.5 px-4 py-2 border text-[13px] cursor-pointer hover:opacity-80 transition-all shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">air</span>
              {pauseActive ? (
                <span className="tabular-nums font-medium">
                  Pause · 00:{String(pauseSec).padStart(2, '0')}
                </span>
              ) : (
                <span>60s Breath Reset</span>
              )}
            </button>
          </div>

          {/* Real Triangle Breathing Visualizer */}
          {(() => {
            // Equilateral triangle vertices: Bottom-Left -> Top -> Bottom-Right -> Bottom-Left
            const pBL = { x: 48, y: 162 };
            const pTop = { x: 130, y: 20 };
            const pBR = { x: 212, y: 162 };

            let orb = pBL;
            if (pauseActive) {
              if (cycleProgress < 1 / 3) {
                const t = cycleProgress * 3;
                orb = {
                  x: pBL.x + (pTop.x - pBL.x) * t,
                  y: pBL.y + (pTop.y - pBL.y) * t,
                };
              } else if (cycleProgress < 2 / 3) {
                const t = (cycleProgress - 1 / 3) * 3;
                orb = {
                  x: pTop.x + (pBR.x - pTop.x) * t,
                  y: pTop.y + (pBR.y - pTop.y) * t,
                };
              } else {
                const t = (cycleProgress - 2 / 3) * 3;
                orb = {
                  x: pBR.x + (pBL.x - pBR.x) * t,
                  y: pBR.y + (pBL.y - pBR.y) * t,
                };
              }
            }

            return (
              <div className="flex flex-col items-center pt-1">
                <button
                  type="button"
                  onClick={handleToggleMinutePause}
                  className="group relative cursor-pointer focus:outline-none"
                  aria-label={pauseActive ? 'Pause triangle breathing' : 'Start triangle breathing'}
                >
                  <svg
                    viewBox="0 0 260 192"
                    className="w-[240px] sm:w-[260px] h-auto overflow-visible"
                  >
                    {/* Base hairline triangle */}
                    <polygon
                      points={`${pBL.x},${pBL.y} ${pTop.x},${pTop.y} ${pBR.x},${pBR.y}`}
                      fill="none"
                      stroke="var(--rule)"
                      strokeWidth="1.25"
                    />

                    {/* Active edge highlight */}
                    <line
                      x1={pBL.x}
                      y1={pBL.y}
                      x2={pTop.x}
                      y2={pTop.y}
                      stroke="var(--accent)"
                      strokeWidth={pauseActive && breathCue === 'inhale' ? '2.25' : '0'}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />
                    <line
                      x1={pTop.x}
                      y1={pTop.y}
                      x2={pBR.x}
                      y2={pBR.y}
                      stroke="var(--accent-teal)"
                      strokeWidth={pauseActive && breathCue === 'hold' ? '2.25' : '0'}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />
                    <line
                      x1={pBR.x}
                      y1={pBR.y}
                      x2={pBL.x}
                      y2={pBL.y}
                      stroke="var(--accent)"
                      strokeWidth={pauseActive && breathCue === 'exhale' ? '2.25' : '0'}
                      strokeLinecap="round"
                      className="transition-all duration-300"
                    />

                    {/* Corner anchor dots */}
                    {[pBL, pTop, pBR].map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.y} r="2.5" fill="var(--ink-muted)" />
                    ))}

                    {/* Moving breath orb */}
                    <circle
                      cx={orb.x}
                      cy={orb.y}
                      r={pauseActive ? '6' : '4.5'}
                      fill={breathCue === 'hold' && pauseActive ? 'var(--accent-teal)' : 'var(--accent)'}
                      className="transition-[r] duration-200"
                    />
                    {pauseActive && (
                      <circle
                        cx={orb.x}
                        cy={orb.y}
                        r="11"
                        fill={breathCue === 'hold' ? 'var(--accent-teal)' : 'var(--accent)'}
                        opacity="0.2"
                      />
                    )}

                    {/* Edge Labels */}
                    <text
                      x="68"
                      y="86"
                      textAnchor="end"
                      transform="rotate(-60 68 86)"
                      fill={pauseActive && breathCue === 'inhale' ? 'var(--accent)' : 'var(--ink-muted)'}
                      fontSize="10.5"
                      letterSpacing="0.14em"
                      className="uppercase font-sans"
                    >
                      Inhale · 4s
                    </text>
                    <text
                      x="192"
                      y="86"
                      textAnchor="start"
                      transform="rotate(60 192 86)"
                      fill={
                        pauseActive && breathCue === 'hold' ? 'var(--accent-teal)' : 'var(--ink-muted)'
                      }
                      fontSize="10.5"
                      letterSpacing="0.14em"
                      className="uppercase font-sans"
                    >
                      Hold · 4s
                    </text>
                    <text
                      x="130"
                      y="182"
                      textAnchor="middle"
                      fill={pauseActive && breathCue === 'exhale' ? 'var(--accent)' : 'var(--ink-muted)'}
                      fontSize="10.5"
                      letterSpacing="0.14em"
                      className="uppercase font-sans"
                    >
                      Exhale · 4s
                    </text>

                    {/* Center Cue */}
                    <text
                      x="130"
                      y="114"
                      textAnchor="middle"
                      fill={
                        pauseActive
                          ? breathCue === 'hold'
                            ? 'var(--accent-teal)'
                            : 'var(--accent)'
                          : 'var(--ink-primary)'
                      }
                      fontSize="18"
                      className="font-serif capitalize"
                    >
                      {pauseActive ? breathCue : 'Breathe'}
                    </text>
                    <text
                      x="130"
                      y="134"
                      textAnchor="middle"
                      fill="var(--ink-muted)"
                      fontSize="11.5"
                      className="font-sans tabular-nums"
                    >
                      {pauseActive ? `${phaseSecLeft}s · 00:${String(pauseSec).padStart(2, '0')}` : 'Tap to begin'}
                    </text>
                  </svg>
                </button>
              </div>
            );
          })()}
        </section>

        {/* 3. Daily Sankalpa — Quiet Personal Intention */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <span
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.16em]"
            >
              Today’s Sankalpa · Quiet Intention
            </span>

            {!editingSankalpa && sankalpa && (
              <button
                type="button"
                onClick={() => {
                  setDraftSankalpa(sankalpa);
                  setEditingSankalpa(true);
                }}
                style={{ color: 'var(--ink-muted)' }}
                className="text-[12px] hover:opacity-75 cursor-pointer"
              >
                Edit
              </button>
            )}
          </div>

          {editingSankalpa ? (
            <form onSubmit={saveSankalpa} className="flex items-baseline gap-4 hairline-b pb-2.5">
              <input
                type="text"
                value={draftSankalpa}
                onChange={(e) => setDraftSankalpa(e.target.value)}
                placeholder="Write one quiet intention—or one thing to let go of today..."
                className="w-full bg-transparent font-serif text-[19px] focus:outline-none"
              />
              <button
                type="submit"
                style={{ color: 'var(--accent)' }}
                className="text-[13px] font-medium shrink-0 cursor-pointer hover:underline underline-offset-4"
              >
                Hold →
              </button>
            </form>
          ) : (
            <p className="font-serif italic text-[21px] leading-relaxed">“{sankalpa}”</p>
          )}
        </section>
      </div>
    </div>
  );
};
