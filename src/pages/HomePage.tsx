import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CHANTS, MEDITATIONS } from '../data/anantaData';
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
    slug: null as string | null,
    chantIdx: 1,
  },
  {
    sanskrit: 'आनीदवातं स्वधया तदेकं तस्माद्धान्यन्न परः किञ्चनास ॥',
    english:
      'Before space or time, That One breathed windless by Its own nature; beyond It nothing whatsoever existed.',
    source: 'Nasadiya Sukta · Rigveda 10.129',
    slug: null as string | null,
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
    practiceLabel: 'Choiceless Awareness (65m Audio)',
  },
  {
    id: 'overthinking',
    label: 'Overthinking',
    pointer:
      'Thoughts arise and subside like waves upon an ocean; you are the ocean—neither crowded by their arrival nor emptied by their passing.',
    voice: 'Gurudev Sri Sri Ravi Shankar · Hollow & Empty',
    chantIdx: 1,
    meditationSession: 'med-12',
    practiceLabel: 'Hollow & Empty — Calming the Mind (25m)',
  },
  {
    id: 'uncertain',
    label: 'Uncertain',
    pointer:
      'Anchor yourself wholly in this single breath and immediate step, releasing the mind’s demand to rehearse an unlived future.',
    voice: 'Thich Nhat Hanh · Calm & Ease',
    chantIdx: 6,
    meditationSession: 'med-16',
    practiceLabel: 'Calm & Ease Guided Meditation (20m)',
  },
  {
    id: 'exhausted',
    label: 'Exhausted',
    pointer:
      'Set down every effort to improve or become. Rest attention at the quiet pause at the end of each exhalation, where life renews itself.',
    voice: 'Gurudev Sri Sri Ravi Shankar · Yoga Nidra',
    chantIdx: 0,
    meditationSession: 'med-7',
    practiceLabel: 'Yoga Nidra — Conscious Deep Rest (20m)',
  },
  {
    id: 'still',
    label: 'Still',
    pointer:
      'When striving ceases, what remains is not a void—it is luminous, effortless presence resting in its own native silence.',
    voice: 'Gurudev Sri Sri Ravi Shankar · Panchakosha',
    chantIdx: 3,
    meditationSession: 'med-1',
    practiceLabel: 'Panchakosha Meditation (17m)',
  },
];

const SHOWCASE_SCRIPTURES = [
  {
    slug: 'bhagavad-gita',
    shortLabel: 'Bhagavad Gita',
    glyph: 'गीता',
    title: 'Bhagavad Gita',
    tradition: 'Mahabharata · Vedanta',
    meta: '18 Chapters · 700 Verses',
    sanskrit: 'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय । सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥',
    translation:
      'Steadfast in Yoga, perform action having abandoned attachment, remaining even-minded in success and failure—for equanimity itself is Yoga.',
    ref: 'Chapter 2 · Verse 48',
  },
  {
    slug: 'isha-upanishad',
    shortLabel: 'Isha Upanishad',
    glyph: 'ईश',
    title: 'Isha Upanishad',
    tradition: 'Shukla Yajurveda',
    meta: '18 Mantras',
    sanskrit: 'ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत् । तेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम् ॥',
    translation:
      'All this—whatever moves in this moving world—is pervaded by the Supreme. Enjoy through renunciation; do not covet anyone’s wealth.',
    ref: 'Mantra 1',
  },
  {
    slug: 'ashtavakra-gita',
    shortLabel: 'Ashtavakra Gita',
    glyph: 'अष्ट',
    title: 'Ashtavakra Gita',
    tradition: 'Advaita Vedanta',
    meta: '20 Chapters · 298 Verses',
    sanskrit: 'न पृथ्वी न जलं नाग्निर्न वायुर्द्यौर्न वा भवान् । एषां साक्षिणमात्मानं चिद्रूपं विद्धि मुक्तये ॥',
    translation:
      'You are neither earth, water, fire, air, nor space. Know yourself as the silent, luminous witness of all these—and be free right now.',
    ref: 'Chapter 1 · Verse 3',
  },
  {
    slug: 'patanjali-yoga-sutras',
    shortLabel: 'Yoga Sutras',
    glyph: 'योग',
    title: 'Patanjali Yoga Sutras',
    tradition: 'Classical Yoga',
    meta: '4 Padas · 196 Sutras',
    sanskrit: 'योगश्चित्तवृत्तिनिरोधः । तदा द्रष्टुः स्वरूपेऽवस्थानम् ॥',
    translation:
      'Yoga is the settling of the fluctuations of the mind-field. Then the Seer abides effortlessly in its own true nature.',
    ref: 'Samadhi Pada · 1.2–3',
  },
  {
    slug: 'dhammapada',
    shortLabel: 'Dhammapada',
    glyph: 'धम्म',
    title: 'The Dhammapada',
    tradition: 'Pali Canon',
    meta: '26 Chapters · 423 Verses',
    sanskrit: 'मनोपुब्बङ्गमा धम्मा मनोसेट्ठा मनोमया ।',
    translation:
      'Mind precedes all phenomena; mind is their chief, and they are mind-made. Speak or act with a serene mind, and happiness follows like a shadow.',
    ref: 'Yamaka Vagga · 1–2',
  },
];

const SHOWCASE_CHANT_IDS = ['1', '2', '5', '15', '12'];

const SHORT_CHANT_LABELS: Record<string, string> = {
  '1': 'Mahamrityunjaya',
  '2': 'Gayatri Mantra',
  '5': 'Hanuman Chalisa',
  '15': 'Shiv Tandav',
  '12': 'Bhaja Govindam',
};

export const HomePage: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [userMutedBgm, setUserMutedBgm] = useState(false);
  const bgmRef = useRef<HTMLAudioElement>(null);

  const [stateIdx, setStateIdx] = useState(0);
  const [scriptureIdx, setScriptureIdx] = useState(0);
  const [featuredChantId, setFeaturedChantId] = useState<string>('1');

  const {
    playTrack,
    activeTrack,
    isPlaying: globalPlayerPlaying,
    togglePlay,
  } = useAnanta();

  const verse = DAILY_VERSES[idx];
  const pairedChant = CHANTS[verse.chantIdx];
  const isChantPlaying = activeTrack.id === `chant-${pairedChant.id}` && globalPlayerPlaying;

  const currentInner = INNER_STATES[stateIdx];
  const innerChant = CHANTS[currentInner.chantIdx];
  const isInnerChantPlaying = activeTrack.id === `chant-${innerChant.id}` && globalPlayerPlaying;
  const featuredMeditation = MEDITATIONS.find((m) => m.id === currentInner.meditationSession);
  const showcaseChants = CHANTS.filter((c) => SHOWCASE_CHANT_IDS.includes(c.id));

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

  const toggleShowcaseChant = (chant: (typeof CHANTS)[number]) => {
    if (bgmRef.current && !bgmRef.current.paused) {
      bgmRef.current.pause();
      setBgmPlaying(false);
    }
    if (activeTrack.id === `chant-${chant.id}`) {
      togglePlay();
    } else {
      playTrack({
        id: `chant-${chant.id}`,
        title: chant.title,
        subtitle: chant.deity,
        speakerOrDeity: chant.deity,
        durationSec: chant.durationSec,
        freqHz: chant.freqHz,
        audioUrl: chant.audioUrl,
      });
    }
  };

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

  return (
    <div>
      {/* 1. Full-Bleed Cosmic Galaxy Video Hero + 432Hz Om Mantra BGM */}
      <section className="relative w-full h-[85vh] min-h-[560px] flex items-end overflow-hidden bg-black">
        <video
          src="/videos/hero-bg.mp4"
          poster="/images/hero-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />

        {/* Matching 432Hz Cosmic Pranava (Om) Mantra BGM */}
        <audio ref={bgmRef} src="/audio/om-432hz.mp3" loop preload="none" />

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
            <span>Ananta Samsara · Daily Contemplation</span>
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
            {verse.slug ? (
              <Link
                to={`/reader/${verse.slug}`}
                className="font-medium text-[#f0b284] hover:underline underline-offset-4"
              >
                Read {verse.source} →
              </Link>
            ) : (
              <span className="text-[#faf7f2]/75">{verse.source}</span>
            )}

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
              title="Ananta Samsara Featured Video"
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
            className="flex flex-wrap items-center justify-between gap-4 pt-1 text-[13.5px]"
          >
            <div className="flex flex-wrap items-center gap-6">
              <Link
                to={`/meditations?session=${currentInner.meditationSession}`}
                style={{ color: 'var(--accent-teal)' }}
                className="inline-flex items-center gap-1.5 font-medium hover:underline underline-offset-4"
              >
                <span className="material-symbols-outlined text-[17px]">self_improvement</span>
                <span>
                  {featuredMeditation
                    ? `Meditate · ${featuredMeditation.title} (${featuredMeditation.duration})`
                    : currentInner.practiceLabel}{' '}
                  →
                </span>
              </Link>

              <button
                type="button"
                onClick={toggleInnerChant}
                style={{ color: 'var(--accent)' }}
                className="inline-flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]">
                  {isInnerChantPlaying ? 'pause_circle' : 'play_circle'}
                </span>
                <span>
                  {isInnerChantPlaying ? 'Pause chant' : `Sound · ${innerChant.title}`}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-4 text-[12.5px]">
              <Link
                to="/meditations?mode=self"
                style={{ color: 'var(--ink-muted)' }}
                className="hover:underline underline-offset-4"
              >
                Self-Timer & Soundscapes
              </Link>
              <Link
                to="/meditations"
                style={{ color: 'var(--ink-primary)' }}
                className="hover:underline underline-offset-4"
              >
                All Meditations →
              </Link>
            </div>
          </div>
        </section>

        {/* 2. Sacred Scriptures — Interactive Open-Folio Showcase */}
        {(() => {
          const activeScripture = SHOWCASE_SCRIPTURES[scriptureIdx];
          return (
            <section className="hairline-t pt-12 space-y-6">
              <div className="space-y-2.5 hairline-b pb-3.5">
                <span
                  style={{ color: 'var(--ink-muted)' }}
                  className="text-[11px] uppercase tracking-[0.16em] block"
                >
                  Sacred Scriptures · Complete Texts
                </span>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                  {SHOWCASE_SCRIPTURES.map((sc, i) => {
                    const active = i === scriptureIdx;
                    return (
                      <button
                        key={sc.slug}
                        type="button"
                        onClick={() => setScriptureIdx(i)}
                        style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'font-medium underline underline-offset-8'
                            : 'hover:opacity-80'
                        }`}
                      >
                        {sc.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Open-Folio Verse Specimen with Subtle Sculptural Devanagari Watermark */}
              <div
                style={{ borderColor: 'var(--accent)' }}
                className="relative pl-5 border-l-2 py-1 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  style={{ color: 'var(--accent)' }}
                  className="pointer-events-none select-none absolute -top-2 right-0 font-serif text-[88px] leading-none opacity-[0.06]"
                >
                  {activeScripture.glyph}
                </span>

                <div className="relative z-10 space-y-3.5 pr-4">
                  <p
                    style={{ color: 'var(--accent)' }}
                    className="font-serif text-[19px] md:text-[21px] leading-[1.7]"
                  >
                    {activeScripture.sanskrit}
                  </p>
                  <p className="font-serif italic text-[19px] md:text-[21px] leading-[1.6]">
                    “{activeScripture.translation}”
                  </p>
                  <p style={{ color: 'var(--ink-muted)' }} className="text-[12px] tracking-wide">
                    {activeScripture.title} · {activeScripture.ref} · {activeScripture.meta}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-[13.5px]">
                <Link
                  to={`/reader/${activeScripture.slug}`}
                  style={{ color: 'var(--accent)' }}
                  className="font-medium hover:underline underline-offset-4"
                >
                  Read {activeScripture.title} →
                </Link>

                <Link
                  to="/texts"
                  style={{ color: 'var(--ink-primary)' }}
                  className="text-[12.5px] hover:underline underline-offset-4"
                >
                  All Scriptures →
                </Link>
              </div>
            </section>
          );
        })()}

        {/* 3. Chants & Stotras — Interactive Resonance Showcase */}
        {(() => {
          const activeShowcaseChant =
            showcaseChants.find((c) => c.id === featuredChantId) || showcaseChants[0];
          const isFeaturedPlaying =
            activeShowcaseChant &&
            activeTrack.id === `chant-${activeShowcaseChant.id}` &&
            globalPlayerPlaying;

          return (
            <section className="hairline-t pt-12 space-y-6">
              <div className="space-y-2.5 hairline-b pb-3.5">
                <span
                  style={{ color: 'var(--ink-muted)' }}
                  className="text-[11px] uppercase tracking-[0.16em] block"
                >
                  Chants & Stotras · 1,340+ Hymns
                </span>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                  {showcaseChants.map((chant) => {
                    const active = chant.id === activeShowcaseChant?.id;
                    return (
                      <button
                        key={chant.id}
                        type="button"
                        onClick={() => setFeaturedChantId(chant.id)}
                        style={{ color: active ? 'var(--accent)' : 'var(--ink-muted)' }}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'font-medium underline underline-offset-8'
                            : 'hover:opacity-80'
                        }`}
                      >
                        {SHORT_CHANT_LABELS[chant.id] || chant.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeShowcaseChant && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-1">
                  <div className="space-y-3 min-w-0 flex-1">
                    <p
                      style={{ color: 'var(--accent)' }}
                      className="font-serif text-[19px] md:text-[21px] leading-[1.7]"
                    >
                      {activeShowcaseChant.sanskrit}
                    </p>
                    <p
                      style={{ color: 'var(--ink-secondary)' }}
                      className="font-serif italic text-[17.5px] leading-[1.6]"
                    >
                      “{activeShowcaseChant.meaning}”
                    </p>
                    <p style={{ color: 'var(--ink-muted)' }} className="text-[12px] tracking-wide">
                      {activeShowcaseChant.title} · {activeShowcaseChant.deity} ·{' '}
                      {activeShowcaseChant.duration}
                    </p>
                  </div>

                  {/* Signature Concentric Hairline Play Button */}
                  <button
                    type="button"
                    onClick={() => toggleShowcaseChant(activeShowcaseChant)}
                    style={{
                      borderColor: isFeaturedPlaying ? 'var(--accent)' : 'var(--rule)',
                      color: isFeaturedPlaying ? 'var(--accent)' : 'var(--ink-primary)',
                    }}
                    className="self-start sm:self-center w-20 h-20 rounded-full border flex flex-col items-center justify-center shrink-0 cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
                    aria-label={
                      isFeaturedPlaying
                        ? `Pause ${activeShowcaseChant.title}`
                        : `Play ${activeShowcaseChant.title}`
                    }
                  >
                    <span className="material-symbols-outlined text-[24px]">
                      {isFeaturedPlaying ? 'pause' : 'play_arrow'}
                    </span>
                    <span className="text-[9.5px] uppercase tracking-[0.18em] mt-0.5 opacity-80">
                      {isFeaturedPlaying ? 'pause' : 'listen'}
                    </span>
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-[13.5px]">
                {activeShowcaseChant && (
                  <Link
                    to={`/chants/${activeShowcaseChant.id}`}
                    style={{ color: 'var(--accent)' }}
                    className="font-medium hover:underline underline-offset-4"
                  >
                    Read {activeShowcaseChant.title} →
                  </Link>
                )}

                <Link
                  to="/chants"
                  style={{ color: 'var(--ink-primary)' }}
                  className="text-[12.5px] hover:underline underline-offset-4"
                >
                  All 1,340+ Chants →
                </Link>
              </div>
            </section>
          );
        })()}
      </div>
    </div>
  );
};
