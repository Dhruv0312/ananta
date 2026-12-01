import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

export interface VerseTiming {
  verse: number;
  startSec: number;
  endSec: number;
}

export interface ActiveAudioTrack {
  id: string;
  title: string;
  subtitle: string;
  speakerOrDeity: string;
  durationSec: number;
  freqHz: number;
  artwork?: string;
  audioUrl?: string;
  tanpuraBacking?: boolean;
  forceLoop?: boolean;
  verseTimings?: VerseTiming[];
  clipStartSec?: number;
  clipEndSec?: number;
}

interface AnantaContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  bookmarks: string[];
  toggleBookmark: (id: string, label?: string) => void;
  isBookmarked: (id: string) => boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  activeTrack: ActiveAudioTrack;
  activeVerseNum: number | null;
  playerVisible: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTimeSec: number;
  volume: number;
  speed: number;
  loop: boolean;
  tanpuraOn: boolean;
  sleepRemainingSec: number | null;
  playTrack: (track: ActiveAudioTrack, startAtSec?: number) => void;
  togglePlay: () => void;
  closePlayer: () => void;
  seekTo: (sec: number) => void;
  skipSeconds: (delta: number) => void;
  setVolume: (val: number) => void;
  cycleSpeed: () => void;
  toggleLoop: () => void;
  toggleTanpura: () => void;
  cycleSleepTimer: () => void;
  ringBell: (freqHz?: number) => void;
}

const DEFAULT_TRACK: ActiveAudioTrack = {
  id: 'chant-1',
  title: 'Mahamrityunjaya Mantra',
  subtitle: 'Lord Shiva',
  speakerOrDeity: 'Lord Shiva',
  durationSec: 4685,
  freqHz: 136.1,
  artwork: '/images/singing-bowl.jpg',
  audioUrl:
    'https://archive.org/download/mahamrityunjaya-mantra-108-chantings_20210721/Mahamrityunjaya%20Mantra%20108%20Chantings.mp3',
};

const AnantaContext = createContext<AnantaContextType | null>(null);

export function formatSeconds(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AnantaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return (localStorage.getItem('ananta_theme') ?? localStorage.getItem('darshan_theme')) === 'dark';
    } catch {
      return false;
    }
  });

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ananta_bookmarks') ?? localStorage.getItem('darshan_bookmarks');
      return saved ? JSON.parse(saved) : ['ashtavakra-gita', 'isha-upanishad'];
    } catch {
      return ['ashtavakra-gita', 'isha-upanishad'];
    }
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [activeTrack, setActiveTrack] = useState<ActiveAudioTrack>(DEFAULT_TRACK);
  const [playerVisible, setPlayerVisible] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [volume, setVolumeState] = useState<number>(0.75);
  const [speedIndex, setSpeedIndex] = useState<number>(0);
  const [loop, setLoop] = useState<boolean>(true);
  const [tanpuraOn, setTanpuraOn] = useState<boolean>(false);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const speeds = [1.0, 1.25, 1.5, 0.8];
  const speed = speeds[speedIndex];

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const [streamFailed, setStreamFailed] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);

  const getHtmlAudio = useCallback(() => {
    if (!htmlAudioRef.current) {
      htmlAudioRef.current = new Audio();
      htmlAudioRef.current.preload = 'auto';
    }
    return htmlAudioRef.current;
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('ananta_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((d) => !d);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2800);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ananta_bookmarks', JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  const stopSynth = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore
      }
    });
    oscNodesRef.current = [];
    if (lfoRef.current) {
      try {
        lfoRef.current.stop();
        lfoRef.current.disconnect();
      } catch {
        // ignore
      }
      lfoRef.current = null;
    }
  }, []);

  const ensureAudioContext = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }, []);

  const startSynth = useCallback(
    (freq: number, vol: number, isBacking: boolean) => {
      try {
        const ctx = ensureAudioContext();
        if (!ctx) return;
        stopSynth();

        // Warm low-pass filter so rich tanpura harmonics sound silky, not buzzy
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, ctx.currentTime);
        filter.Q.setValueAtTime(1.2, ctx.currentTime);

        const targetGain = Math.max(0.01, vol * (isBacking ? 0.14 : 0.24));
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.001, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(targetGain, ctx.currentTime + 0.6);
        filter.connect(master);
        master.connect(ctx.destination);
        masterGainRef.current = master;

        // Classic 4-string Tanpura tuning (Pa - Sa - Sa - low Sa) + subtle 432Hz shimmer
        const base = freq || 136.1;
        const ratios = [
          { hz: base, gain: 0.42, type: 'triangle' as OscillatorType },
          { hz: base * 1.498, gain: 0.26, type: 'sine' as OscillatorType },
          { hz: base * 2, gain: 0.22, type: 'sawtooth' as OscillatorType },
          { hz: base * 2.003, gain: 0.14, type: 'sine' as OscillatorType }, // gentle natural beating (jawari)
          { hz: 432, gain: 0.08, type: 'sine' as OscillatorType },
        ];

        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.18;
        lfoGain.gain.value = 0.035;
        lfo.connect(lfoGain);
        lfo.start();
        lfoRef.current = lfo;

        const created: OscillatorNode[] = [];
        ratios.forEach((r) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = r.type;
          osc.frequency.setValueAtTime(r.hz, ctx.currentTime);
          g.gain.setValueAtTime(r.gain, ctx.currentTime);
          lfoGain.connect(g.gain);
          osc.connect(g);
          g.connect(filter);
          osc.start();
          created.push(osc);
        });
        oscNodesRef.current = created;
      } catch {
        // ignore
      }
    },
    [ensureAudioContext, stopSynth]
  );

  const ringBell = useCallback((freqHz = 432) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqHz, now);
      harmonic.type = 'sine';
      harmonic.frequency.setValueAtTime(freqHz * 2.756, now);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.18, now);
      harmonic.connect(harmGain);
      harmGain.connect(gain);

      osc.connect(gain);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
      gain.connect(ctx.destination);

      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 3.6);
      harmonic.stop(now + 3.6);
    } catch {
      // ignore
    }
  }, []);

  const usingStream = Boolean(activeTrack.audioUrl) && !streamFailed;

  // 1) Attach HTML5 <audio> listeners whenever track changes
  useEffect(() => {
    if (!activeTrack.audioUrl) {
      setIsBuffering(false);
      if (htmlAudioRef.current) {
        htmlAudioRef.current.pause();
        htmlAudioRef.current.removeAttribute('src');
      }
      return;
    }

    const audio = getHtmlAudio();
    const trackId = activeTrack.id;
    setStreamFailed(false);

    const applyPendingSeek = () => {
      if (pendingSeekRef.current !== null && audio.readyState >= 1) {
        const target = pendingSeekRef.current;
        pendingSeekRef.current = null;
        audio.currentTime = target;
      }
    };

    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0 && activeTrack.clipEndSec === undefined) {
        const dur = Math.round(audio.duration);
        setActiveTrack((prev) => (prev.id === trackId ? { ...prev, durationSec: dur } : prev));
      }
      applyPendingSeek();
    };
    const onTimeUpdate = () => {
      const start = activeTrack.clipStartSec ?? 0;
      const end = activeTrack.clipEndSec;
      if (end !== undefined && audio.currentTime >= end) {
        if (audio.loop) {
          audio.currentTime = start;
          setCurrentTimeSec(0);
        } else {
          audio.pause();
          setIsPlaying(false);
          setCurrentTimeSec(Math.max(0, end - start));
        }
        return;
      }
      setCurrentTimeSec(Math.max(0, audio.currentTime - start));
      setIsBuffering(false);
    };
    const onWaiting = () => setIsBuffering(true);
    const onReady = () => setIsBuffering(false);
    const onEnded = () => {
      setIsBuffering(false);
      if (!audio.loop) setIsPlaying(false);
    };
    const onError = () => {
      setIsBuffering(false);
      setStreamFailed(true);
      showToast('Audio stream unavailable on this device — playing 432Hz drone');
    };

    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('seeking', onWaiting);
    audio.addEventListener('canplay', onReady);
    audio.addEventListener('playing', onReady);
    audio.addEventListener('seeked', onReady);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    if (audio.src !== activeTrack.audioUrl) {
      setIsBuffering(true);
      audio.src = activeTrack.audioUrl;
    } else {
      applyPendingSeek();
    }

    return () => {
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('seeking', onWaiting);
      audio.removeEventListener('canplay', onReady);
      audio.removeEventListener('playing', onReady);
      audio.removeEventListener('seeked', onReady);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [activeTrack.id, activeTrack.audioUrl, getHtmlAudio]);

  // 2) Sync play/pause without reloading src
  useEffect(() => {
    const audio = htmlAudioRef.current;
    if (!audio || !activeTrack.audioUrl) return;
    if (isPlaying) {
      audio.play().catch(() => {
        // Autoplay or transient network block
      });
    } else {
      setIsBuffering(false);
      audio.pause();
    }
  }, [isPlaying, activeTrack.id, activeTrack.audioUrl]);

  // 3) Sync volume, speed, loop without touching src or buffering state
  useEffect(() => {
    const audio = htmlAudioRef.current;
    if (!audio) return;
    audio.loop = loop || Boolean(activeTrack.forceLoop);
    audio.volume = volume;
    audio.playbackRate = speed;
  }, [loop, activeTrack.forceLoop, volume, speed]);

  // Keep MediaSession metadata synced for lock-screen & media keys
  useEffect(() => {
    if (!('mediaSession' in navigator) || !playerVisible) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: activeTrack.title,
        artist: activeTrack.speakerOrDeity,
        album: 'Ananta Samsara',
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
      navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
    } catch {
      // ignore unsupported MediaSession operations
    }
  }, [activeTrack.title, activeTrack.speakerOrDeity, isPlaying, playerVisible]);

  // Synth tanpura drone: runs immediately when tanpuraOn is enabled (even standalone),
  // or when playing a synth-only track / track with tanpuraBacking
  const needsSynth =
    tanpuraOn || (isPlaying && (!usingStream || Boolean(activeTrack.tanpuraBacking)));
  const isBacking = isPlaying && usingStream && (Boolean(activeTrack.tanpuraBacking) || tanpuraOn);

  useEffect(() => {
    if (needsSynth) startSynth(activeTrack.freqHz || 136.1, volume, isBacking);
    else stopSynth();
    return () => stopSynth();
  }, [needsSynth, isBacking, activeTrack.freqHz, startSynth, stopSynth]);

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current && needsSynth) {
      const targetGain = Math.max(0.01, volume * (isBacking ? 0.14 : 0.24));
      masterGainRef.current.gain.setTargetAtTime(
        targetGain,
        audioCtxRef.current.currentTime,
        0.15
      );
    }
  }, [volume, needsSynth, isBacking]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepRemainingSec === null || !isPlaying) return;
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          setIsPlaying(false);
          ringBell(432);
          showToast('Sleep timer ended');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepRemainingSec, isPlaying, ringBell, showToast]);

  useEffect(() => {
    if (!isPlaying || usingStream) return;
    const id = window.setInterval(() => {
      setCurrentTimeSec((prev) => {
        const next = prev + speed;
        if (next >= activeTrack.durationSec) {
          if (loop) return 0;
          setIsPlaying(false);
          return activeTrack.durationSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, usingStream, speed, activeTrack.durationSec, loop]);

  const playTrack = useCallback(
    (track: ActiveAudioTrack, startAtSec = 0) => {
      setStreamFailed(false);
      setIsBuffering(Boolean(track.audioUrl));
      const clipStart = track.clipStartSec ?? 0;
      const absTarget = clipStart + startAtSec;
      pendingSeekRef.current = absTarget > 0 ? absTarget : null;
      if (track.audioUrl) {
        const audio = getHtmlAudio();
        if (audio.src !== track.audioUrl) {
          audio.src = track.audioUrl;
        }
        audio.play().catch(() => {});
      }
      setActiveTrack(track);
      setCurrentTimeSec(startAtSec);
      setPlayerVisible(true);
      setIsPlaying(true);
      if (!track.audioUrl) {
        ringBell(track.freqHz * 2);
      }
    },
    [getHtmlAudio, ringBell]
  );

  const togglePlay = useCallback(() => {
    setPlayerVisible(true);
    setIsPlaying((prev) => {
      const next = !prev;
      const audio = htmlAudioRef.current;
      if (audio && activeTrack.audioUrl) {
        if (next) audio.play().catch(() => {});
        else audio.pause();
      }
      return next;
    });
  }, [activeTrack.audioUrl]);

  const closePlayer = useCallback(() => {
    setIsPlaying(false);
    setIsBuffering(false);
    setPlayerVisible(false);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
  }, []);

  const seekTo = useCallback(
    (sec: number) => {
      const clamped = Math.min(activeTrack.durationSec, Math.max(0, sec));
      setCurrentTimeSec(clamped);
      if (htmlAudioRef.current && usingStream) {
        htmlAudioRef.current.currentTime = (activeTrack.clipStartSec ?? 0) + clamped;
      }
    },
    [activeTrack.durationSec, activeTrack.clipStartSec, usingStream]
  );

  const skipSeconds = useCallback(
    (delta: number) => {
      setCurrentTimeSec((prev) => {
        const clamped = Math.min(activeTrack.durationSec, Math.max(0, prev + delta));
        if (htmlAudioRef.current && usingStream) {
          htmlAudioRef.current.currentTime = (activeTrack.clipStartSec ?? 0) + clamped;
        }
        return clamped;
      });
    },
    [activeTrack.durationSec, activeTrack.clipStartSec, usingStream]
  );

  const setVolume = useCallback((val: number) => {
    setVolumeState(Math.min(1, Math.max(0, val)));
  }, []);

  const cycleSpeed = useCallback(() => {
    setSpeedIndex((i) => (i + 1) % 4);
  }, []);

  const toggleLoop = useCallback(() => {
    setLoop((l) => !l);
  }, []);

  const toggleTanpura = useCallback(() => {
    // Unlock/resume Web Audio synchronously inside user click gesture
    ensureAudioContext();
    setTanpuraOn((t) => {
      const next = !t;
      showToast(next ? '432Hz Tanpura drone on' : '432Hz Tanpura drone off');
      return next;
    });
  }, [ensureAudioContext, showToast]);

  const cycleSleepTimer = useCallback(() => {
    setSleepRemainingSec((prev) => {
      if (prev === null) {
        showToast('Sleep timer: 15 min');
        return 15 * 60;
      }
      if (prev > 45 * 60) {
        showToast('Sleep timer off');
        return null;
      }
      if (prev > 20 * 60) {
        showToast('Sleep timer: 60 min');
        return 60 * 60;
      }
      showToast('Sleep timer: 30 min');
      return 30 * 60;
    });
  }, [showToast]);

  const toggleBookmark = useCallback(
    (id: string, label?: string) => {
      setBookmarks((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
        showToast(exists ? `Removed ${label || 'text'} from Saved` : `Saved ${label || 'text'}`);
        return next;
      });
    },
    [showToast]
  );

  const isBookmarked = useCallback((id: string) => bookmarks.includes(id), [bookmarks]);

  const activeVerseNum = React.useMemo(() => {
    if (!activeTrack.verseTimings || (!isPlaying && !playerVisible)) return null;
    const match = activeTrack.verseTimings.find(
      (t) => currentTimeSec >= t.startSec && currentTimeSec < t.endSec
    );
    return match ? match.verse : null;
  }, [activeTrack.verseTimings, currentTimeSec, isPlaying, playerVisible]);

  return (
    <AnantaContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        bookmarks,
        toggleBookmark,
        isBookmarked,
        toastMessage,
        showToast,
        activeTrack,
        activeVerseNum,
        playerVisible,
        isPlaying,
        isBuffering,
        currentTimeSec,
        volume,
        speed,
        loop,
        tanpuraOn,
        sleepRemainingSec,
        playTrack,
        togglePlay,
        closePlayer,
        seekTo,
        skipSeconds,
        setVolume,
        cycleSpeed,
        toggleLoop,
        toggleTanpura,
        cycleSleepTimer,
        ringBell,
      }}
    >
      {children}
    </AnantaContext.Provider>
  );
};

export function useAnanta() {
  const ctx = useContext(AnantaContext);
  if (!ctx) throw new Error('useAnanta must be used inside AnantaProvider');
  return ctx;
}
