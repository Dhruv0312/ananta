import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MEDITATIONS, MeditationSession } from '../data/anantaData';
import { useAnanta, formatSeconds } from '../context/AnantaContext';

const DURATIONS = [10, 15, 20, 30, 45];

export const MeditationsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const paramSession = searchParams.get('session');
  const paramMin = Number(searchParams.get('min'));

  const initialSession = MEDITATIONS.find((m) => m.id === paramSession) || MEDITATIONS[0];
  const [selected, setSelected] = useState<MeditationSession>(initialSession);
  const [minutes, setMinutes] = useState<number>(
    paramMin && DURATIONS.includes(paramMin) ? paramMin : initialSession.durationMin
  );
  const [remainingSec, setRemainingSec] = useState<number>(minutes * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [droneOn, setDroneOn] = useState<boolean>(true);
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  const { ringBell, playTrack, closePlayer, activeTrack, isPlaying } = useAnanta();

  useEffect(() => {
    setRemainingSec(minutes * 60);
    setRunning(false);
    setPhase('inhale');
  }, [minutes, selected.id]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          ringBell(432);
          closePlayer();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, ringBell, closePlayer]);

  useEffect(() => {
    if (!running) return;
    const { inhale, hold, exhale } = selected.cadence;
    const total = Math.max(1, inhale + hold + exhale);
    let tick = 0;
    const id = window.setInterval(() => {
      tick = (tick + 1) % total;
      if (tick < inhale) setPhase('inhale');
      else if (tick < inhale + hold) setPhase('hold');
      else setPhase('exhale');
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, selected.cadence]);

  const toggleSit = () => {
    if (!running) {
      setRunning(true);
      ringBell(432);
      if (droneOn) {
        playTrack({
          id: selected.id,
          title: selected.title,
          subtitle: `${selected.masterName} · ${selected.freqHz}Hz`,
          speakerOrDeity: selected.masterName,
          durationSec: minutes * 60,
          freqHz: selected.freqHz,
        });
      }
    } else {
      setRunning(false);
      if (activeTrack.id === selected.id && isPlaying) {
        closePlayer();
      }
    }
  };

  return (
    <div className="py-12 md:py-16 space-y-14">
      {/* Centered Minimalist Breathing Circle */}
      <section className="flex flex-col items-center text-center space-y-8">
        <div className="space-y-1">
          <p
            style={{ color: 'var(--ink-muted)' }}
            className="text-[11px] uppercase tracking-[0.16em]"
          >
            {selected.masterName}
          </p>
          <h1 className="font-serif text-[26px] font-normal">{selected.title}</h1>
        </div>

        {/* Concentric Hairline Circles */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <div
            style={{ borderColor: 'var(--rule)', borderRadius: '9999px' }}
            className={`absolute inset-2 border transition-transform duration-[2500ms] ease-in-out ${
              running && (phase === 'inhale' || phase === 'hold')
                ? 'scale-105 opacity-90'
                : 'scale-95 opacity-45'
            }`}
          />

          <button
            type="button"
            onClick={toggleSit}
            style={{
              borderColor: running ? 'var(--accent)' : 'var(--rule)',
              borderRadius: '9999px',
            }}
            className={`relative z-10 w-52 h-52 border flex flex-col items-center justify-center cursor-pointer transition-all duration-[2500ms] ease-in-out ${
              !running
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
              style={{ color: running ? 'var(--accent)' : 'var(--ink-muted)' }}
              className="text-[11px] uppercase tracking-[0.2em] mt-1"
            >
              {running ? phase : 'tap to sit'}
            </span>
          </button>
        </div>

        {/* Whisper-quiet inline controls */}
        <div
          style={{ color: 'var(--ink-muted)' }}
          className="flex flex-wrap items-center justify-center gap-5 text-[13px]"
        >
          {DURATIONS.map((m) => (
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

          <button
            type="button"
            onClick={() => ringBell(432)}
            className="hover:opacity-75 cursor-pointer"
          >
            Bell
          </button>

          <button
            type="button"
            onClick={() => setDroneOn((d) => !d)}
            style={{ color: droneOn ? 'var(--accent-teal)' : undefined }}
            className="hover:opacity-75 cursor-pointer"
          >
            {droneOn ? 'Drone on' : 'Silent'}
          </button>

          <button
            type="button"
            onClick={() => setShowGuide((g) => !g)}
            style={{ color: showGuide ? 'var(--accent)' : undefined }}
            className="hover:opacity-75 cursor-pointer"
          >
            Posture
          </button>
        </div>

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
      </section>

      {/* Quiet Hairline List of the 6 Practices */}
      <section className="hairline-t">
        {MEDITATIONS.map((m) => {
          const active = m.id === selected.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelected(m);
                setMinutes(m.durationMin);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hairline-b w-full py-4 flex items-baseline justify-between gap-4 text-left cursor-pointer group"
            >
              <div className="min-w-0">
                <span
                  style={{ color: active ? 'var(--accent)' : undefined }}
                  className="font-serif text-[18.5px] group-hover:opacity-75 transition-opacity"
                >
                  {m.title}
                </span>
                <span style={{ color: 'var(--ink-muted)' }} className="text-[12.5px] ml-3">
                  {m.masterName}
                </span>
              </div>
              <span style={{ color: 'var(--ink-muted)' }} className="text-[12px] shrink-0">
                {m.duration}
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
};
