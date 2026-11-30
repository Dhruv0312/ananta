import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MEDITATIONS, MeditationSession } from '../data/anantaData';
import { useAnanta, formatSeconds } from '../context/AnantaContext';

const PRESET_DURATIONS = [5, 10, 15, 20, 30, 45, 60];

interface AmbientSoundscape {
  id: string;
  label: string;
  subtitle: string;
  freqHz: number;
  audioUrl?: string;
  isSilent?: boolean;
}

const AMBIENT_SOUNDS: AmbientSoundscape[] = [
  {
    id: 'ambient-tanpura',
    label: '432Hz Tanpura',
    subtitle: 'Warm Vedic harmonic drone',
    freqHz: 136.1,
  },
  {
    id: 'ambient-om',
    label: 'Sacred Om · 432Hz',
    subtitle: 'Continuous resonant AUM',
    freqHz: 136.1,
    audioUrl: '/audio/om-432hz.mp3',
  },
  {
    id: 'ambient-bowls',
    label: 'Singing Bowls',
    subtitle: 'Himalayan bronze resonance',
    freqHz: 136.1,
    audioUrl:
      'https://archive.org/download/39MeditationWithTibetanSingingBowls/39%20-%20Meditation%20with%20Tibetan%20Singing%20Bowls.mp3',
  },
  {
    id: 'ambient-bansuri',
    label: 'Bansuri Flute',
    subtitle: 'Contemplative Raga Keeravani',
    freqHz: 144.72,
    audioUrl:
      'https://archive.org/download/MusicForMeditationRagaKeeravaniIndianBansuriFluteIndianMusic/Music%20For%20Meditation%20-%20Raga%20Keeravani%20-%20Indian%20bansuri%20-%20Flute%20-%20Indian%20Music.mp3',
  },
  {
    id: 'ambient-silent',
    label: 'Silence',
    subtitle: 'Singing bowl bells only',
    freqHz: 432,
    isSilent: true,
  },
];

interface BreathPattern {
  id: string;
  label: string;
  cadence: { inhale: number; hold: number; exhale: number } | null;
}

const BREATH_PATTERNS: BreathPattern[] = [
  { id: 'off', label: 'Off', cadence: null },
  { id: 'calm', label: '4–2–6 Calm', cadence: { inhale: 4, hold: 2, exhale: 6 } },
  { id: 'box', label: '4–4–4 Box', cadence: { inhale: 4, hold: 4, exhale: 4 } },
  { id: 'rest', label: '4–7–8 Rest', cadence: { inhale: 4, hold: 7, exhale: 8 } },
];

type MeditateTab = 'all' | 'masters' | 'video' | 'audio';
type PracticeSection = 'guided' | 'self';

export const MeditationsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramSession = searchParams.get('session');
  const paramMin = Number(searchParams.get('min'));
  const paramMode = searchParams.get('mode');

  const [section, setSection] = useState<PracticeSection>(() =>
    paramMode === 'self' || paramSession === 'med-2' ? 'self' : 'guided'
  );

  const guidedStageRef = useRef<HTMLDivElement | null>(null);

  // ─── 1. Self-Meditation Timer & Ambient Audio State ───
  const [minutes, setMinutes] = useState<number>(() => {
    if (paramMin && paramMin >= 1 && paramMin <= 180) return paramMin;
    if (paramSession === 'med-2') return 45;
    return 20;
  });
  const [remainingSec, setRemainingSec] = useState<number>(minutes * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [soundId, setSoundId] = useState<string>('ambient-tanpura');
  const [intervalMin, setIntervalMin] = useState<number>(0); // 0 = start & end only, 5 = every 5m, 10 = every 10m
  const [breathId, setBreathId] = useState<string>('off');
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  // ─── 2. Guided Meditations State ───
  const initialGuided = useMemo(
    () => MEDITATIONS.find((m) => m.id === paramSession) || MEDITATIONS[0],
    [paramSession]
  );
  const [selected, setSelected] = useState<MeditationSession>(initialGuided);
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(false);

  // Browse & filter state
  const [activeTab, setActiveTab] = useState<MeditateTab>('all');
  const [selectedMaster, setSelectedMaster] = useState<string>('all');
  const [query, setQuery] = useState<string>('');

  const {
    ringBell,
    playTrack,
    togglePlay,
    closePlayer,
    activeTrack,
    isPlaying,
    isBuffering,
    currentTimeSec,
    tanpuraOn,
    toggleTanpura,
  } = useAnanta();

  const activeSound = useMemo(
    () => AMBIENT_SOUNDS.find((s) => s.id === soundId) || AMBIENT_SOUNDS[0],
    [soundId]
  );
  const activeBreath = useMemo(
    () => BREATH_PATTERNS.find((b) => b.id === breathId) || BREATH_PATTERNS[0],
    [breathId]
  );

  // Sync if URL ?session= or ?mode= changes externally
  useEffect(() => {
    if (paramMode === 'self' || paramSession === 'med-2') {
      setSection('self');
      if (paramMin && paramMin >= 1) setMinutes(paramMin);
      else if (paramSession === 'med-2') setMinutes(45);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!paramSession) return;
    const found = MEDITATIONS.find((m) => m.id === paramSession);
    if (found) {
      setSection('guided');
      if (found.id !== selected.id) {
        setSelected(found);
        setVideoPlaying(false);
      }
    }
  }, [paramSession, paramMin, paramMode, selected.id]);

  // Reset countdown when custom duration changes while stopped
  useEffect(() => {
    setRemainingSec(minutes * 60);
    setTimerRunning(false);
    setPhase('inhale');
  }, [minutes]);

  const startAmbientAudio = (sound: AmbientSoundscape, durationSec = 3600) => {
    if (sound.isSilent) {
      if (activeTrack.id.startsWith('ambient-') && isPlaying) {
        closePlayer();
      }
      return;
    }
    setVideoPlaying(false);
    playTrack({
      id: sound.id,
      title: sound.label,
      subtitle: `${sound.subtitle} · Self-Meditation`,
      speakerOrDeity: 'Ananta Sanctuary',
      durationSec,
      freqHz: sound.freqHz,
      audioUrl: sound.audioUrl,
      forceLoop: Boolean(sound.audioUrl),
    });
  };

  const isAmbientPlaying = activeTrack.id === activeSound.id && isPlaying;

  const toggleStandaloneAudio = () => {
    if (activeSound.isSilent) {
      ringBell(432);
      return;
    }
    if (activeTrack.id === activeSound.id) {
      togglePlay();
    } else {
      startAmbientAudio(activeSound, Math.max(3600, minutes * 60));
    }
  };

  const handleSelectSound = (s: AmbientSoundscape) => {
    setSoundId(s.id);
    // If timer is currently running or another ambient sound is already playing, switch smoothly
    if (timerRunning || (activeTrack.id.startsWith('ambient-') && isPlaying)) {
      if (s.isSilent) {
        closePlayer();
      } else {
        startAmbientAudio(s, Math.max(3600, remainingSec));
      }
    }
  };

  // Self-meditation timer countdown + interval & completion bells
  const totalTimerSec = minutes * 60;
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          ringBell(432);
          window.setTimeout(() => ringBell(528), 1600);
          if (activeTrack.id.startsWith('ambient-')) {
            closePlayer();
          }
          return 0;
        }
        const next = prev - 1;
        const elapsed = totalTimerSec - next;
        if (intervalMin > 0 && elapsed > 0 && next > 0 && elapsed % (intervalMin * 60) === 0) {
          ringBell(432);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, totalTimerSec, intervalMin, ringBell, closePlayer, activeTrack.id]);

  // Optional breath guide cadence for Self-Meditation Timer
  useEffect(() => {
    if (!timerRunning || !activeBreath.cadence) return;
    const { inhale, hold, exhale } = activeBreath.cadence;
    const total = Math.max(1, inhale + hold + exhale);
    let tick = 0;
    setPhase('inhale');
    const id = window.setInterval(() => {
      tick = (tick + 1) % total;
      if (tick < inhale) setPhase('inhale');
      else if (tick < inhale + hold) setPhase('hold');
      else setPhase('exhale');
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, activeBreath]);

  const toggleSelfTimer = () => {
    if (!timerRunning) {
      setVideoPlaying(false);
      if (remainingSec <= 0) {
        setRemainingSec(minutes * 60);
      }
      setTimerRunning(true);
      ringBell(432);
      if (!activeSound.isSilent) {
        startAmbientAudio(activeSound, Math.max(3600, remainingSec || minutes * 60));
      } else if (isPlaying) {
        closePlayer();
      }
    } else {
      setTimerRunning(false);
      if (activeTrack.id.startsWith('ambient-') && isPlaying) {
        togglePlay();
      }
    }
  };

  const resetSelfTimer = () => {
    setTimerRunning(false);
    setRemainingSec(minutes * 60);
    setPhase('inhale');
    if (activeTrack.id.startsWith('ambient-') && isPlaying) {
      closePlayer();
    }
  };

  const adjustMinutes = (delta: number) => {
    setMinutes((prev) => Math.min(180, Math.max(1, prev + delta)));
  };

  // ─── Guided Meditation Handlers ───
  const isGuidedAudio = Boolean(selected.audioUrl) && !selected.youtubeId;
  const isGuidedAudioActive = isGuidedAudio && activeTrack.id === selected.id;
  const totalGuidedAudioSec = selected.durationSec || selected.durationMin * 60;

  const selectGuidedSession = (m: MeditationSession) => {
    setSelected(m);
    setVideoPlaying(false);
    setSearchParams({ session: m.id }, { replace: true });
    guidedStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const startGuidedVideo = () => {
    if (timerRunning) setTimerRunning(false);
    if (isPlaying) closePlayer();
    setVideoPlaying(true);
  };

  const toggleGuidedAudio = () => {
    if (!selected.audioUrl) return;
    if (timerRunning) setTimerRunning(false);
    setVideoPlaying(false);
    if (isGuidedAudioActive) {
      togglePlay();
    } else {
      playTrack({
        id: selected.id,
        title: selected.title,
        subtitle: `${selected.masterName} · Guided Meditation`,
        speakerOrDeity: selected.masterName,
        durationSec: totalGuidedAudioSec,
        freqHz: selected.freqHz,
        audioUrl: selected.audioUrl,
      });
    }
  };

  // Unique spiritual masters for Guided filter pills
  const masterList = useMemo(() => {
    const countsMap = new Map<string, number>();
    MEDITATIONS.filter((m) => m.format === 'Guided').forEach((m) => {
      countsMap.set(m.masterName, (countsMap.get(m.masterName) || 0) + 1);
    });
    return Array.from(countsMap.entries()).map(([name, count]) => ({ name, count }));
  }, []);

  const counts = useMemo(
    () => ({
      all: MEDITATIONS.length,
      masters: MEDITATIONS.filter((m) => m.format === 'Guided').length,
      video: MEDITATIONS.filter((m) => Boolean(m.youtubeId)).length,
      audio: MEDITATIONS.filter((m) => Boolean(m.audioUrl)).length,
    }),
    []
  );

  const filteredMeditations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MEDITATIONS.filter((m) => {
      if (activeTab === 'masters') {
        if (m.format !== 'Guided') return false;
        if (selectedMaster !== 'all' && m.masterName !== selectedMaster) return false;
      }
      if (activeTab === 'video' && !m.youtubeId) return false;
      if (activeTab === 'audio' && !m.audioUrl) return false;

      if (q) {
        const hay = `${m.title} ${m.subtitle} ${m.masterName} ${m.focus} ${m.traditionTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeTab, selectedMaster, query]);

  const timerModified = remainingSec !== minutes * 60;
  const pulseCircle = Boolean(timerRunning && activeBreath.cadence);

  return (
    <div className="py-10 md:py-14 space-y-12">
      {/* ─── Top-Level Section Switcher ─── */}
      <nav
        aria-label="Meditation sections"
        className="hairline-b pb-4 flex items-center justify-center gap-8 md:gap-12 text-[14px]"
      >
        {(
          [
            { key: 'guided', label: 'Guided Meditations' },
            { key: 'self', label: 'Self Meditation & Audio' },
          ] as { key: PracticeSection; label: string }[]
        ).map((item) => {
          const active = section === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setSection(item.key)}
              style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
              className={`cursor-pointer transition-opacity ${
                active ? 'underline underline-offset-[14px] font-medium' : 'hover:opacity-75'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* ═══════════════════════════════════════════════════════════════
          SECTION I — SELF-MEDITATION SANCTUARY (TIMER & AMBIENT AUDIO)
          ═══════════════════════════════════════════════════════════════ */}
      {section === 'self' && (
      <section className="flex flex-col items-center text-center space-y-8">
        <div className="space-y-1.5 max-w-xl">
          <p
            style={{ color: 'var(--ink-muted)' }}
            className="text-[11px] uppercase tracking-[0.18em]"
          >
            Self-Meditation · Timer & Soundscape
          </p>
          <h1 className="font-serif text-[28px] md:text-[32px] font-normal leading-snug">
            Sit in Stillness
          </h1>
          <p style={{ color: 'var(--ink-secondary)' }} className="text-[14px]">
            Set your sitting duration and choose a sacred ambient soundscape—or play the audio on its own.
          </p>
        </div>

        {/* Concentric Hairline Timer Circle */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <div
            style={{ borderColor: 'var(--rule)', borderRadius: '9999px' }}
            className={`absolute inset-2 border transition-transform duration-[2500ms] ease-in-out ${
              pulseCircle
                ? phase === 'inhale' || phase === 'hold'
                  ? 'scale-105 opacity-90'
                  : 'scale-95 opacity-45'
                : timerRunning
                ? 'scale-100 opacity-85'
                : 'scale-95 opacity-45'
            }`}
          />

          <button
            type="button"
            onClick={toggleSelfTimer}
            style={{
              borderColor: timerRunning ? 'var(--accent)' : 'var(--rule)',
              color: 'var(--ink-primary)',
              borderRadius: '9999px',
            }}
            className={`relative z-10 w-52 h-52 border flex flex-col items-center justify-center cursor-pointer transition-all duration-[2500ms] ease-in-out ${
              !pulseCircle
                ? 'scale-100'
                : phase === 'inhale' || phase === 'hold'
                ? 'scale-105'
                : 'scale-95'
            }`}
          >
            <span className="font-serif text-[40px] font-light tabular-nums tracking-tight">
              {formatSeconds(remainingSec)}
            </span>
            <span
              style={{ color: timerRunning ? 'var(--accent)' : 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.2em] mt-1"
            >
              {timerRunning
                ? activeBreath.cadence
                  ? phase
                  : 'sitting · pause'
                : timerModified && remainingSec > 0
                ? 'paused · resume'
                : 'tap to sit'}
            </span>
          </button>
        </div>

        {/* Duration Presets + Custom Minute Stepper + Reset */}
        <div className="space-y-4 w-full max-w-2xl">
          <div
            style={{ color: 'var(--ink-muted)' }}
            className="flex flex-wrap items-center justify-center gap-4 text-[13px]"
          >
            {PRESET_DURATIONS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMinutes(m)}
                style={{ color: minutes === m ? 'var(--accent)' : undefined }}
                className={`cursor-pointer ${
                  minutes === m ? 'underline underline-offset-4 font-medium' : 'hover:opacity-75'
                }`}
              >
                {m}m
              </button>
            ))}

            <span>·</span>

            {/* Custom 1-minute adjuster */}
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => adjustMinutes(-1)}
                style={{ borderColor: 'var(--rule)' }}
                className="w-6 h-6 border flex items-center justify-center text-[13px] cursor-pointer hover:opacity-75"
                title="Decrease by 1 minute"
              >
                −
              </button>
              <span
                style={{ color: 'var(--ink-primary)' }}
                className="tabular-nums text-[12.5px] min-w-[38px] text-center"
              >
                {minutes}m
              </span>
              <button
                type="button"
                onClick={() => adjustMinutes(1)}
                style={{ borderColor: 'var(--rule)' }}
                className="w-6 h-6 border flex items-center justify-center text-[13px] cursor-pointer hover:opacity-75"
                title="Increase by 1 minute"
              >
                +
              </button>
            </div>

            {timerModified && (
              <>
                <span>·</span>
                <button
                  type="button"
                  onClick={resetSelfTimer}
                  className="cursor-pointer hover:opacity-75"
                >
                  Reset
                </button>
              </>
            )}
          </div>

          {/* Ambient Audio Selector + Standalone Play Toggle */}
          <div className="hairline-t hairline-b py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {AMBIENT_SOUNDS.map((s) => {
                const selectedSound = s.id === soundId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleSelectSound(s)}
                    style={{
                      borderColor: selectedSound ? 'var(--accent)' : 'var(--rule)',
                      color: selectedSound ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                    className="px-3.5 py-1.5 border text-[12.5px] cursor-pointer transition-colors hover:opacity-80"
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div
              style={{ color: 'var(--ink-muted)' }}
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[12.5px]"
            >
              <span>{activeSound.subtitle}</span>
              {!activeSound.isSilent && (
                <>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={toggleStandaloneAudio}
                    style={{ color: isAmbientPlaying ? 'var(--accent-teal)' : 'var(--accent)' }}
                    className="cursor-pointer font-medium hover:opacity-80"
                  >
                    {isAmbientPlaying && isBuffering
                      ? 'Buffering audio…'
                      : isAmbientPlaying
                      ? 'Pause Audio'
                      : 'Play Audio Only'}
                  </button>
                </>
              )}
              <span>·</span>
              <button
                type="button"
                onClick={() => ringBell(432)}
                className="cursor-pointer hover:opacity-75"
              >
                Strike Bell
              </button>
            </div>
          </div>

          {/* Interval Bell & Optional Breath Guide */}
          <div
            style={{ color: 'var(--ink-muted)' }}
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12.5px]"
          >
            <div className="flex items-center gap-2.5">
              <span className="uppercase tracking-[0.12em] text-[10.5px]">Interval Bell:</span>
              {(
                [
                  { val: 0, label: 'Start & End' },
                  { val: 5, label: 'Every 5m' },
                  { val: 10, label: 'Every 10m' },
                ] as { val: number; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setIntervalMin(opt.val)}
                  style={{ color: intervalMin === opt.val ? 'var(--accent)' : undefined }}
                  className={`cursor-pointer ${
                    intervalMin === opt.val ? 'underline underline-offset-4 font-medium' : 'hover:opacity-75'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <span className="uppercase tracking-[0.12em] text-[10.5px]">Breath Guide:</span>
              {BREATH_PATTERNS.map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => setBreathId(bp.id)}
                  style={{ color: breathId === bp.id ? 'var(--accent)' : undefined }}
                  className={`cursor-pointer ${
                    breathId === bp.id ? 'underline underline-offset-4 font-medium' : 'hover:opacity-75'
                  }`}
                >
                  {bp.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          SECTION II — GUIDED MEDITATIONS BY SPIRITUAL MASTERS
          ═══════════════════════════════════════════════════════════════ */}
      {section === 'guided' && (
      <section ref={guidedStageRef} className="space-y-12 scroll-mt-20">
        {/* Selected Guided Meditation Stage */}
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="space-y-1.5 max-w-xl">
            <p
              style={{ color: 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.16em]"
            >
              Guided Meditation · {selected.masterName}
              {selected.traditionTag ? ` · ${selected.traditionTag}` : ''}
            </p>
            <h2 className="font-serif text-[25px] md:text-[28px] font-normal leading-snug">
              {selected.title}
            </h2>
            <p style={{ color: 'var(--ink-secondary)' }} className="text-[14px] leading-relaxed">
              {selected.subtitle}
            </p>
          </div>

          {selected.youtubeId ? (
            /* 16:9 Guided Video Frame */
            <div className="w-full max-w-2xl space-y-4">
              <div
                style={{ borderColor: 'var(--rule)' }}
                className="relative w-full aspect-video border overflow-hidden bg-black/95"
              >
                {videoPlaying ? (
                  <iframe
                    key={selected.youtubeId}
                    src={`https://www.youtube-nocookie.com/embed/${selected.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${selected.title} — ${selected.masterName}`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={startGuidedVideo}
                    className="group relative w-full h-full flex flex-col items-center justify-center cursor-pointer text-white overflow-hidden"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${selected.youtubeId}/hqdefault.jpg`}
                      alt={selected.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-[1.02] group-hover:opacity-75 transition-all duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/40" />

                    <div className="relative z-10 flex flex-col items-center space-y-3 px-6">
                      <div className="w-16 h-16 rounded-full border border-white/60 bg-black/35 backdrop-blur-xs flex items-center justify-center group-hover:scale-105 group-hover:border-white transition-all">
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-6 h-6 translate-x-[1.5px]"
                          aria-hidden="true"
                        >
                          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z" />
                        </svg>
                      </div>
                      <span className="font-serif text-[18px] tracking-wide text-white/95">
                        Begin Guided Meditation
                      </span>
                      <span className="text-[11px] uppercase tracking-[0.18em] text-white/70">
                        {selected.duration} · {selected.focus}
                      </span>
                    </div>
                  </button>
                )}
              </div>

              <div
                style={{ color: 'var(--ink-muted)' }}
                className="flex flex-wrap items-center justify-center gap-4 text-[13px]"
              >
                <span>
                  {selected.duration} · {selected.focus}
                </span>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => setShowGuide((g) => !g)}
                  style={{ color: showGuide ? 'var(--accent)' : undefined }}
                  className="hover:opacity-75 cursor-pointer"
                >
                  Posture & Steps
                </button>
                <span>·</span>
                <a
                  href={`https://www.youtube.com/watch?v=${selected.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:opacity-75"
                >
                  Watch on YouTube ↗
                </a>
              </div>
            </div>
          ) : (
            /* Concentric Hairline Circular Player for Guided Audio */
            <div className="flex flex-col items-center space-y-6">
              <div className="relative w-64 h-64 flex items-center justify-center">
                <div
                  style={{ borderColor: 'var(--rule)', borderRadius: '9999px' }}
                  className={`absolute inset-2 border transition-transform duration-[2500ms] ease-in-out ${
                    isGuidedAudioActive && isPlaying ? 'scale-100 opacity-85' : 'scale-95 opacity-45'
                  }`}
                />

                <button
                  type="button"
                  onClick={toggleGuidedAudio}
                  style={{
                    borderColor: isGuidedAudioActive && isPlaying ? 'var(--accent)' : 'var(--rule)',
                    color: 'var(--ink-primary)',
                    borderRadius: '9999px',
                  }}
                  className="relative z-10 w-52 h-52 border flex flex-col items-center justify-center cursor-pointer transition-all duration-[2500ms] ease-in-out"
                >
                  <span className="font-serif text-[40px] font-light tabular-nums tracking-tight">
                    {formatSeconds(
                      isGuidedAudioActive
                        ? Math.max(0, totalGuidedAudioSec - Math.floor(currentTimeSec))
                        : totalGuidedAudioSec
                    )}
                  </span>
                  <span
                    style={{
                      color: isGuidedAudioActive && isPlaying ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                    className="text-[11px] uppercase tracking-[0.2em] mt-1 px-4"
                  >
                    {isGuidedAudioActive && isBuffering
                      ? 'buffering…'
                      : isGuidedAudioActive && isPlaying
                      ? 'playing'
                      : isGuidedAudioActive
                      ? 'paused'
                      : 'tap to listen'}
                  </span>
                </button>
              </div>

              <div
                style={{ color: 'var(--ink-muted)' }}
                className="flex flex-wrap items-center justify-center gap-4 text-[13px]"
              >
                <span>
                  {selected.duration} · Guided Audio
                </span>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => ringBell(432)}
                  className="hover:opacity-75 cursor-pointer"
                >
                  Bell
                </button>
                <button
                  type="button"
                  onClick={toggleTanpura}
                  style={{ color: tanpuraOn ? 'var(--accent-teal)' : undefined }}
                  className="hover:opacity-75 cursor-pointer"
                >
                  {tanpuraOn ? '432Hz Backing on' : '432Hz Backing off'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGuide((g) => !g)}
                  style={{ color: showGuide ? 'var(--accent)' : undefined }}
                  className="hover:opacity-75 cursor-pointer"
                >
                  Posture & Steps
                </button>
              </div>
            </div>
          )}

          {showGuide && (
            <div
              style={{ color: 'var(--ink-secondary)' }}
              className="max-w-md text-left hairline-t hairline-b py-5 space-y-2 text-[13.5px] leading-relaxed"
            >
              {selected.guidanceSteps.map((step, i) => (
                <p key={i}>
                  {i + 1}. {step}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Guided Meditations Directory */}
        <div className="space-y-5">
          <div className="hairline-t hairline-b py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
              {(
                [
                  { key: 'all', label: `All (${counts.all})` },
                  { key: 'masters', label: `By Master (${counts.masters})` },
                  { key: 'video', label: `Guided Video (${counts.video})` },
                  { key: 'audio', label: `Guided Audio (${counts.audio})` },
                ] as { key: MeditateTab; label: string }[]
              ).map((t) => {
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(t.key);
                      if (t.key !== 'masters') setSelectedMaster('all');
                    }}
                    style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
                    className={`cursor-pointer transition-opacity ${
                      active ? 'underline underline-offset-8 font-medium' : 'hover:opacity-75'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search master, meditation, focus…"
                style={{
                  color: 'var(--ink-primary)',
                  borderColor: 'var(--rule)',
                }}
                className="w-full bg-transparent border-b py-1 pr-6 text-[13px] placeholder:opacity-55 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  style={{ color: 'var(--ink-muted)' }}
                  className="absolute right-0 top-1 text-[12px] cursor-pointer hover:opacity-75"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Master filter chips when browsing "By Master" */}
          {activeTab === 'masters' && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSelectedMaster('all')}
                style={{
                  borderColor: selectedMaster === 'all' ? 'var(--accent)' : 'var(--rule)',
                  color: selectedMaster === 'all' ? 'var(--accent)' : 'var(--ink-muted)',
                }}
                className="px-3 py-1 border text-[12px] cursor-pointer transition-colors"
              >
                All Masters
              </button>
              {masterList.map((mst) => {
                const active = selectedMaster === mst.name;
                return (
                  <button
                    key={mst.name}
                    type="button"
                    onClick={() => setSelectedMaster(mst.name)}
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--rule)',
                      color: active ? 'var(--accent)' : 'var(--ink-muted)',
                    }}
                    className="px-3 py-1 border text-[12px] cursor-pointer transition-colors hover:opacity-80"
                  >
                    {mst.name} ({mst.count})
                  </button>
                );
              })}
            </div>
          )}

          {/* Quiet Hairline List of Guided Meditations */}
          <div>
            {filteredMeditations.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)' }} className="py-10 text-center text-[13.5px] italic">
                No guided meditations match your filter.
              </p>
            ) : (
              filteredMeditations.map((m) => {
                const active = m.id === selected.id;
                const badgeLabel = m.youtubeId ? 'Video' : 'Guided Audio';

                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => selectGuidedSession(m)}
                    className="hairline-b w-full py-4 flex items-baseline justify-between gap-4 text-left cursor-pointer group"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                        <span
                          style={{ color: active ? 'var(--accent)' : undefined }}
                          className="font-serif text-[18.5px] group-hover:opacity-75 transition-opacity"
                        >
                          {m.title}
                        </span>
                        <span style={{ color: 'var(--ink-muted)' }} className="text-[12.5px]">
                          {m.masterName}
                        </span>
                      </div>
                      <p
                        style={{ color: 'var(--ink-secondary)' }}
                        className="text-[12.5px] opacity-80 truncate max-w-2xl"
                      >
                        {m.subtitle}
                      </p>
                    </div>

                    <div
                      style={{ color: 'var(--ink-muted)' }}
                      className="flex items-center gap-3 text-[12px] shrink-0"
                    >
                      <span
                        style={{
                          color: m.youtubeId ? 'var(--accent)' : 'var(--accent-teal)',
                        }}
                        className="text-[11px] uppercase tracking-[0.1em] hidden sm:inline"
                      >
                        {badgeLabel}
                      </span>
                      <span>{m.duration}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </section>
      )}
    </div>
  );
};
