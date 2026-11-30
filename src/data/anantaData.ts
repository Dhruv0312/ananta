export interface ScriptureChapter {
  number: number;
  sanskritLabel: string;
  subtitle: string;
  title: string;
  slokaRange: string;
  devanagari: string[];
  transliteration: string[];
  translation: string;
  exegesisTitle: string;
  exegesisIntro: string;
  tenets: string[];
}

export interface Scripture {
  slug: string;
  title: string;
  subtitle: string;
  symbol: string;
  symbolStyle: 'secondary' | 'primary' | 'neutral' | 'tertiary';
  tradition: 'vedic' | 'upanishad' | 'vedanta' | 'yoga' | 'commentary';
  traditionLabel: string;
  chaptersLabel: string;
  chaptersCount: number;
  versesLabel: string;
  versesCount: string;
  readingTime: string;
  source: string;
  recension: string;
  rating: string;
  reviews: string;
  bannerTag: string;
  discourseTitle: string;
  discourseSpeaker: string;
  discourseSeries: string;
  discourseDurationSec: number;
  baseFreqHz: number;
  officialArchiveUrl?: string;
  officialArchiveLabel?: string;
  chapters: ScriptureChapter[];
}

export interface Chant {
  id: string;
  title: string;
  sourceBadge: string;
  previewLine: string;
  tradition: 'Vedic' | 'Bhajan' | 'Stotra';
  duration: string;
  durationSec: number;
  deity: string;
  deityIcon: string;
  tempo: string;
  tempoDot: 'secondary' | 'primary-container' | 'primary';
  sanskrit: string;
  translit: string;
  meaning: string;
  freqHz: number;
  audioUrl?: string;
}

export interface MeditationSession {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  format: 'Guided' | 'Silent' | 'Active';
  medium: 'Audio' | 'Video';
  masterKey:
    | 'sri-sri'
    | 'sadhguru'
    | 'vedanta'
    | 'buddhist'
    | 'contemporary'
    | 'osho'
    | 'krishnamurti'
    | 'vedic';
  masterName: string;
  traditionTag?: string;
  duration: string;
  durationMin: number;
  durationSec?: number;
  focus: string;
  freqHz: number;
  youtubeId?: string;
  audioUrl?: string;
  cadence: { inhale: number; hold: number; exhale: number };
  guidanceSteps: string[];
}

export interface ReadingPath {
  id: string;
  badge: string;
  badgeStyle: 'popular' | 'new' | 'featured';
  progress: number;
  title: string;
  durationLabel: string;
  icon: string;
  image: string;
  targetSlug: string;
}

export interface TreatiseItem {
  id: string;
  badgePrimary: string;
  badgePrimaryStyle: 'featured' | 'new' | 'popular' | 'classic';
  badgeSecondary: string;
  title: string;
  description: string;
  rating: string;
  reviewsCount: string;
  durationOrModules: string;
  actionType: 'read' | 'listen' | 'explore';
  targetSlug: string;
}

export const SCRIPTURES: Scripture[] = [
  {
    slug: 'ashtavakra-gita',
    title: 'Ashtavakra Gita',
    subtitle: 'The radical dialogue of non-duality between Sage Ashtavakra and King Janaka.',
    symbol: 'अ',
    symbolStyle: 'primary',
    tradition: 'vedanta',
    traditionLabel: 'Vedanta',
    chaptersLabel: '20 Chapters',
    chaptersCount: 20,
    versesLabel: '298 Verses',
    versesCount: '298',
    readingTime: '45m',
    source: 'Classical Text',
    recension: 'Sage Ashtavakra',
    rating: '4.9',
    reviews: '3.2k',
    bannerTag: 'Samhita • Adhyaya 1',
    discourseTitle: 'Ashtavakra Gita Commentary – Discourse 4',
    discourseSpeaker: 'Osho',
    discourseSeries: 'Woodland Satsang Audio',
    discourseDurationSec: 2730,
    baseFreqHz: 136.1,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Prakarana I',
        subtitle: 'Jnana Upadesha',
        title: 'Chapter 1: The Supreme Instruction',
        slokaRange: 'Mūla Śloka 1.1 – 1.2',
        devanagari: [
          'मुक्तिमिच्छसि चेत्तात विषयान् विषवत्त्यज ।\nक्षमार्जवदयातोषसत्यं पीयूषवद्भज ॥ १.१ ॥',
          'न पृथ्‍वी न जलं नाग्निर्न वायुर्द्यौर्न वा भवान् ।\nएषां साक्षिणमात्मानं चिद्रूपं विद्धि मुक्तये ॥ १.२ ॥',
        ],
        transliteration: [
          'muktim icchasi cen tāta viṣayān viṣavat tyaja |\nkṣamārjava-dayā-toṣa-satyaṁ pīyūṣavad bhaja || 1.1 ||',
          'na pṛthvī na jalaṁ nāgnir na vāyur dyaur na vā bhavān |\neṣāṁ sākṣiṇam ātmānaṁ cid-rūpaṁ viddhi muktaye || 1.2 ||',
        ],
        translation:
          '“If you are seeking liberation, my son, avoid the objects of the senses like poison and stay anchored in forgiveness, sincerity, compassion, contentment, and truth. You are neither earth, water, fire, air, nor space; to be liberated, know yourself as the witness of these five elements, the living consciousness.”',
        exegesisTitle: 'Core Tenets of Non-Dual Perception',
        exegesisIntro:
          'Sage Ashtavakra shatters the seeker’s delusion that realization is an attainment over time. Rather, the revelation of the Witness Self is unmediated, direct, and immediate:',
        tenets: [
          'Consciousness is unattached, unconditioned, and free',
          'The mind is the sole creator of bondage and illusion',
          'Recognition of the true Self brings instant peace',
        ],
      },
      {
        number: 2,
        sanskritLabel: 'Prakarana II',
        subtitle: 'Ātmānubhava Ullāsa',
        title: 'Chapter 2: The Joy of Self-Realization',
        slokaRange: 'Mūla Śloka 2.1 – 2.2',
        devanagari: [
          'अहो निरञ्जनः शान्तो बोधोऽहं प्रकृतेः परः ।\nएतावन्तमहं कालं मोहेनैव विडम्बितः ॥ २.१ ॥',
          'यथा प्रकाशयाम्येको देहमेनं तथा जगत् ।\nअतो मम जगत्सर्वमथवा न च किञ्चन ॥ २.२ ॥',
        ],
        transliteration: [
          'aho nirañjanaḥ śānto bodho’haṁ prakṛteḥ paraḥ |\netāvantam ahaṁ kālaṁ mohenaiva viḍambitaḥ || 2.1 ||',
          'yathā prakāśayāmy eko deham enaṁ tathā jagat |\nato mama jagat sarvam athavā na ca kiñcana || 2.2 ||',
        ],
        translation:
          '“King Janaka exclaimed: Marvelous! I am spotless, serene pure awareness, beyond all phenomenal nature. All this time I was merely deluded by illusion. Just as I alone illumine this body, so do I illumine the entire cosmos; therefore the whole universe is mine—or nothing whatsoever is.”',
        exegesisTitle: 'Janaka’s Direct Recognition',
        exegesisIntro:
          'Upon hearing Ashtavakra’s uncompromising pointer, King Janaka awakens effortlessly without intermediary ritual, discovering the luminous ground behind every appearance:',
        tenets: [
          'Awakening dawns as a sudden recognition of what already is',
          'Both ownership and renunciation dissolve in non-dual light',
          'Phenomena arise within awareness like waves in a boundless ocean',
        ],
      },
      {
        number: 3,
        sanskritLabel: 'Prakarana XV',
        subtitle: 'Tattva Upadeśa',
        title: 'Chapter 3: Resting in Pure Being',
        slokaRange: 'Mūla Śloka 15.4 – 15.5',
        devanagari: [
          'त्वं हि विश्वस्य स्रष्टासि त्वं हि विश्वं सदाऽनघ ।\nतत्त्वमस्येवमेवासि चिन्मात्रोऽसि निरञ्जनः ॥ १५.४ ॥',
        ],
        transliteration: [
          'tvaṁ hi viśvasya sraṣṭāsi tvaṁ hi viśvaṁ sadā’nagha |\ntat tvam asy evam evāsi cin-mātro’si nirañjanaḥ || 15.4 ||',
        ],
        translation:
          '“Spotless one, you are forever the source and substance of this universe. Tat Tvam Asi—That Thou Art. You are unblemished, indivisible pure consciousness alone.”',
        exegesisTitle: 'Dissolution of the Seeker',
        exegesisIntro:
          'Even subtle spiritual ambition is gently set aside so consciousness may abide effortlessly in its own uncreated silence:',
        tenets: [
          'Effortless presence supersedes meditative striving',
          'Subject and object merge into a single field of luminosity',
          'Peace is native to the Self, never manufactured by thought',
        ],
      },
    ],
  },
  {
    slug: 'bhagavad-gita',
    title: 'Bhagavad Gita',
    subtitle: 'The Song of God — Lord Sri Krishna’s timeless counsel on Dharma, Yoga, and liberation.',
    symbol: 'ॐ',
    symbolStyle: 'secondary',
    tradition: 'vedic',
    traditionLabel: 'Vedic',
    chaptersLabel: '18 Chapters',
    chaptersCount: 18,
    versesLabel: '700 Verses',
    versesCount: '700',
    readingTime: '2h 15m',
    source: 'Mahabharata',
    recension: 'Bhishma Parva',
    rating: '4.9',
    reviews: '8.8k',
    bannerTag: 'Bhishma Parva • Adhyaya 2',
    discourseTitle: 'Sankhya Yoga & The Stithaprajna Ideal',
    discourseSpeaker: 'Gurudev Sri Sri Ravi Shankar',
    discourseSeries: 'Art of Living Gita Jnana Yajna',
    discourseDurationSec: 2520,
    baseFreqHz: 144.72,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Adhyaya II',
        subtitle: 'Sāṅkhya Yoga',
        title: 'Chapter 2: The Eternal Indestructible Self',
        slokaRange: 'Mūla Śloka 2.20 & 2.47',
        devanagari: [
          'न जायते म्रियते वा कदाचिन् नायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो न हन्यते हन्यमाने शरीरे ॥ २.२० ॥',
          'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥ २.४७ ॥',
        ],
        transliteration: [
          'na jāyate mriyate vā kadācin nāyaṁ bhūtvā bhavitā vā na bhūyaḥ |\najo nityaḥ śāśvato’yaṁ purāṇo na hanyate hanyamāne śarīre || 2.20 ||',
          'karmaṇy evādhikāras te mā phaleṣu kadācana |\nmā karma-phala-hetur bhūr mā te saṅgo’stv akarmaṇi || 2.47 ||',
        ],
        translation:
          '“The Self is never born, nor does It ever die; having been, It never ceases to be. Unborn, eternal, changeless, and primeval, It is not slain when the body is slain. Your right is to wholehearted action alone, never to its fruits; let not the fruits of action be your motive, nor cling to inaction.”',
        exegesisTitle: 'Equanimity in Action (Yogaḥ Karmasu Kauśalam)',
        exegesisIntro:
          'Sri Krishna bridges transcendent Advaitic wisdom with engaged worldly responsibility, revealing how unattached action purifies the heart:',
        tenets: [
          'The Atman remains untouched by birth, decay, and circumstance',
          'Wholehearted action freed from anxiety over outcomes becomes Yoga',
          'A steady intellect (Stithaprajna) rests undisturbed in praise and blame',
        ],
      },
      {
        number: 2,
        sanskritLabel: 'Adhyaya VI',
        subtitle: 'Dhyāna Yoga',
        title: 'Chapter 6: The Lamp in a Windless Place',
        slokaRange: 'Mūla Śloka 6.19',
        devanagari: [
          'यथा दीपो निवातस्थो नेङ्गते सोपमा स्मृता ।\nयोगिनो यतचित्तस्य युञ्जतो योगमात्मनः ॥ ६.१९ ॥',
        ],
        transliteration: [
          'yathā dīpo nivāta-stho neṅgate sopamā smṛtā |\nyogino yata-cittasya yuñjato yogam ātmanaḥ || 6.19 ||',
        ],
        translation:
          '“As a lamp sheltered in a windless sanctuary does not flicker, such is the classical likeness of the yogi of serene mind absorbed in communion with the Self.”',
        exegesisTitle: 'Mastering the Restless Mind',
        exegesisIntro:
          'Through patient practice (abhyasa) and gentle dispassion (vairagya), scattered mental currents gather into luminous stillness:',
        tenets: [
          'Becomes one’s own truest friend through mindful self-mastery',
          'Inner silence shines steadily like an unwavering flame',
          'Sees the one Self abiding equally in every living being',
        ],
      },
    ],
  },
  {
    slug: 'isha-upanishad',
    title: 'Isha Upanishad',
    subtitle: 'The Inner Ruler — Seeing the Sacred Presence permeating every atom of creation.',
    symbol: 'ई',
    symbolStyle: 'neutral',
    tradition: 'upanishad',
    traditionLabel: 'Upanishad',
    chaptersLabel: '1 Chapter',
    chaptersCount: 1,
    versesLabel: '18 Verses',
    versesCount: '18',
    readingTime: '18m',
    source: 'Shukla Yajurveda',
    recension: 'Kanva Recension',
    rating: '4.9',
    reviews: '4.1k',
    bannerTag: 'Shukla Yajurveda • Adhyaya 40',
    discourseTitle: 'Purnamadah Purnamidam – Wholeness From Wholeness',
    discourseSpeaker: 'Osho',
    discourseSeries: 'Isha Upanishad Archive',
    discourseDurationSec: 2100,
    baseFreqHz: 128.0,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Śānti Pāṭha & Mantra 1',
        subtitle: 'Īśāvāsyam Idaṁ Sarvam',
        title: 'Invocation & Mantra 1: Enveloped by Consciousness',
        slokaRange: 'Śānti Mantra & 1.1',
        devanagari: [
          'ॐ पूर्णमदः पूर्णमिदं पूर्णात्पूर्णमुदच्यते ।\nपूर्णस्य पूर्णमादाय पूर्णमेवावशिष्यते ॥',
          'ईशावास्यमिदं सर्वं यत्किञ्च जगत्यां जगत् ।\nतेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम् ॥ १ ॥',
        ],
        transliteration: [
          'oṁ pūrṇam adaḥ pūrṇam idaṁ pūrṇāt pūrṇam udacyate |\npūrṇasya pūrṇam ādāya pūrṇam evāvaśiṣyate ||',
          'īśāvāsyam idaṁ sarvaṁ yat kiñca jagatyāṁ jagat |\ntena tyaktena bhuñjīthā mā gṛdhaḥ kasyasvid dhanam || 1 ||',
        ],
        translation:
          '“That transcendent Reality is Whole, and this manifest cosmos is Whole; from Wholeness emerges Wholeness. Even when Wholeness is drawn from Wholeness, Wholeness alone remains. All that moves within this moving universe is indwelt by the Divine—savor life through joyful renunciation, coveting nothing.”',
        exegesisTitle: 'Sacred Immanence & Renunciation',
        exegesisIntro:
          'The opening mantra of the Upanishadic canon reconciles spirit and matter in a single stroke:',
        tenets: [
          'Nothing in existence is profane; every form is suffused with awareness',
          'True enjoyment blossoms only when possessiveness falls away',
          'Wholeness cannot be diminished or fragmented',
        ],
      },
    ],
  },
  {
    slug: 'katha-upanishad',
    title: 'Katha Upanishad',
    subtitle: 'Nachiketa and Yama — The fearless inquiry into immortality beyond death.',
    symbol: 'क',
    symbolStyle: 'neutral',
    tradition: 'upanishad',
    traditionLabel: 'Upanishad',
    chaptersLabel: '2 Chapters',
    chaptersCount: 2,
    versesLabel: '119 Verses',
    versesCount: '119',
    readingTime: '35m',
    source: 'Krishna Yajurveda',
    recension: 'Katha School',
    rating: '4.9',
    reviews: '3.9k',
    bannerTag: 'Krishna Yajurveda • Valli I',
    discourseTitle: 'The Razor’s Edge: Nachiketa’s Third Boon',
    discourseSpeaker: 'J. Krishnamurti',
    discourseSeries: 'Dialogues on Impermanence & Truth',
    discourseDurationSec: 2340,
    baseFreqHz: 136.1,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Adhyaya I • Valli III',
        subtitle: 'Ratha Kalpana',
        title: 'The Parable of the Chariot & TheSharp Razor’s Edge',
        slokaRange: 'Mūla Mantra 1.3.14',
        devanagari: [
          'उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत ।\nक्षुरस्य धारा निशिता दुरत्यया दुर्गं पथस्तत्कवयो वदन्ति ॥ १.३.१४ ॥',
        ],
        transliteration: [
          'uttiṣṭhata jāgrata prāpya varān nibodhata |\nkṣurasya dhārā niśitā duratyayā durgaṁ pathas tat kavayo vadanti || 1.3.14 ||',
        ],
        translation:
          '“Arise! Awake! Approach the illumined sages and realize that supreme Truth. Subtle and keen as a razor’s edge, difficult to tread is that inward path—so declare the seers.”',
        exegesisTitle: 'Choosing the Good (Shreyas) Over the Pleasant (Preyas)',
        exegesisIntro:
          'Young Nachiketa refuses empires, wealth, and celestial pleasures from Lord Yama, insisting solely on knowing what transcends time and mortality:',
        tenets: [
          'Discernment separates fleeting pleasure (preyas) from enduring liberation (shreyas)',
          'The Self is the silent rider within the chariot of body, senses, and intellect',
          'Fearlessness is the prerequisite for direct spiritual inquiry',
        ],
      },
    ],
  },
  {
    slug: 'mandukya-upanishad',
    title: 'Mandukya Upanishad',
    subtitle: 'The Four States of Consciousness — Jagrat, Swapna, Sushupti, and Turiya through AUM.',
    symbol: 'मां',
    symbolStyle: 'neutral',
    tradition: 'upanishad',
    traditionLabel: 'Upanishad',
    chaptersLabel: '1 Chapter',
    chaptersCount: 1,
    versesLabel: '12 Verses',
    versesCount: '12',
    readingTime: '15m',
    source: 'Atharvaveda',
    recension: 'Gaudapada Karika',
    rating: '5.0',
    reviews: '6.4k',
    bannerTag: 'Atharvaveda • Ekam Evādvitīyam',
    discourseTitle: 'Turiya: The Sleepless Fourth Dimension',
    discourseSpeaker: 'Osho',
    discourseSeries: 'Mandukya Upanishad Masterclass',
    discourseDurationSec: 2050,
    baseFreqHz: 136.1,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Mantra 1, 2 & 7',
        subtitle: 'Praṇava & Turīya',
        title: 'The Sacred Syllable AUM & The Fourth State',
        slokaRange: 'Mūla Mantra 1 – 7',
        devanagari: [
          'ओमित्येतदक्षरमिदं सर्वं तस्योपव्याख्यानं भूतं भवद्भविष्यदिति सर्वमोङ्कार एव ।',
          'नान्तःप्रज्ञं न बहिष्प्रज्ञं नोभयतःप्रज्ञं... शान्तं शिवमद्वैतं चतुर्थं मन्यन्ते स आत्मा स विज्ञेयः ॥ ७ ॥',
        ],
        transliteration: [
          'om ity etad akṣaram idaṁ sarvaṁ tasyopavyākhyānaṁ bhūtaṁ bhavad bhaviṣyad iti sarvam oṅkāra eva |',
          'nāntaḥ-prajñaṁ na bahiṣ-prajñaṁ nobhayataḥ-prajñaṁ... śāntaṁ śivam advaitaṁ caturthaṁ manyante sa ātmā sa vijñeyaḥ || 7 ||',
        ],
        translation:
          '“AUM—this imperishable syllable is the whole universe: past, present, and future, and whatever transcends triple time, is AUM alone. Neither inward-turned nor outward-turned consciousness, unseen, ungraspable, peaceful, auspicious, and non-dual—that Fourth (Turiya) is the Self, and That alone is to be realized.”',
        exegesisTitle: 'Four Quarters of Consciousness',
        exegesisIntro:
          'Deemed alone sufficient for liberation by the Muktikā Upanishad, these twelve mantras map waking, dreaming, deep sleep, and the silent background supporting all three:',
        tenets: [
          'Waking (A), Dreaming (U), and Deep Sleep (M) appear and subside within Silence',
          'Turiya is not a fourth state in time, but the ever-present screen beneath the three',
          'Ayam Ātmā Brahma — This very Self is the Absolute',
        ],
      },
    ],
  },
  {
    slug: 'yoga-vasistha',
    title: 'Yoga Vasistha',
    subtitle: 'Supreme Yoga of Vasistha — Poetic dialogues guiding young Sri Rama to liberation.',
    symbol: 'यो',
    symbolStyle: 'primary',
    tradition: 'vedanta',
    traditionLabel: 'Vedanta',
    chaptersLabel: '6 Books',
    chaptersCount: 6,
    versesLabel: '32,000 Verses',
    versesCount: '32,000',
    readingTime: '60m',
    source: 'Valmiki',
    recension: 'Prakarana Granthas',
    rating: '4.9',
    reviews: '2.9k',
    bannerTag: 'Mahā-Rāmāyaṇa • Utpatti Prakaraṇa',
    discourseTitle: 'Mind Alone Is the World',
    discourseSpeaker: 'Gurudev Sri Sri Ravi Shankar',
    discourseSeries: 'Vasistha Sara Reflections',
    discourseDurationSec: 2640,
    baseFreqHz: 141.27,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Upaśama Prakaraṇa',
        subtitle: 'Citta-Śānti',
        title: 'Quiescence of the Creative Mind',
        slokaRange: 'Selected Verses',
        devanagari: [
          'चित्तमेव हि संसारो रागादिक्लेशदूषितम् ।\nतदेव तैर्विनिर्मुक्तं भवान्त इति कथ्यते ॥',
        ],
        transliteration: [
          'cittam eva hi saṁsāro rāgādi-kleśa-dūṣitam |\ntad eva tair vinirmuktaṁ bhavānta iti kathyate ||',
        ],
        translation:
          '“The mind clouded by craving and aversion is itself worldly bondage; that very mind, freed of conditioning and resting in transparency, is called liberation.”',
        exegesisTitle: 'Living Liberation (Jivanmukti)',
        exegesisIntro:
          'Sage Vasistha teaches Rama how to govern an empire outwardly while maintaining absolute inward detachment and clarity:',
        tenets: [
          'World-appearance is projected on pure consciousness like a vivid dream',
          'Self-inquiry (vichara) and calm breath dissolve mental agitation together',
          'A liberated sage acts spontaneously without inner division',
        ],
      },
    ],
  },
  {
    slug: 'brahma-sutras',
    title: 'Brahma Sutras',
    subtitle: 'Foundational Philosophy — Systematic aphorisms harmonizing the Upanishadic teachings.',
    symbol: 'ब्र',
    symbolStyle: 'primary',
    tradition: 'vedanta',
    traditionLabel: 'Vedanta',
    chaptersLabel: '4 Chapters',
    chaptersCount: 4,
    versesLabel: '555 Sutras',
    versesCount: '555',
    readingTime: '50m',
    source: 'Badarayana',
    recension: 'Prasthanatrayi',
    rating: '4.8',
    reviews: '1.9k',
    bannerTag: 'Prasthānatrayī • Samanvaya Adhyāya',
    discourseTitle: 'Athato Brahma Jijnasa – Now, The Inquiry Into Brahman',
    discourseSpeaker: 'Swami Shankarananda Archive',
    discourseSeries: 'Shankara Bhashya Study',
    discourseDurationSec: 2400,
    baseFreqHz: 136.1,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Adhyaya I • Pada I',
        subtitle: 'Jijñāsādhikaraṇam',
        title: 'Aphorisms 1–2: The Inquiry Into the Absolute',
        slokaRange: 'Sūtra 1.1.1 – 1.1.2',
        devanagari: ['अथातो ब्रह्मजिज्ञासा ॥ १.१.१ ॥', 'जन्माद्यस्य यतः ॥ १.१.२ ॥'],
        transliteration: ['athāto brahma-jijñāsā || 1.1.1 ||', 'janmādy asya yataḥ || 1.1.2 ||'],
        translation:
          '“Now, therefore, begins the earnest inquiry into Brahman—That from which proceed the origin, sustenance, and dissolution of this cosmos.”',
        exegesisTitle: 'Architectural Precision of Vedanta',
        exegesisIntro:
          'With razor-sharp brevity, Badarayana establishes Brahman as both the intelligent and material ground of all reality:',
        tenets: [
          'True philosophical inquiry arises out of ripened discernment',
          'Consciousness is the origin, substratum, and sanctuary of all beings',
          'Reason and contemplative realization converge in non-duality',
        ],
      },
    ],
  },
  {
    slug: 'chandogya-upanishad',
    title: 'Chandogya Upanishad',
    subtitle: 'Tat Tvam Asi — Uddalaka Aruni’s luminous instruction to Svetaketu.',
    symbol: 'छां',
    symbolStyle: 'neutral',
    tradition: 'upanishad',
    traditionLabel: 'Upanishad',
    chaptersLabel: '8 Chapters',
    chaptersCount: 8,
    versesLabel: '628 Verses',
    versesCount: '628',
    readingTime: '55m',
    source: 'Samaveda',
    recension: 'Kauthuma Shakha',
    rating: '4.9',
    reviews: '3.4k',
    bannerTag: 'Samaveda • Prapāṭhaka VI',
    discourseTitle: 'Salt Dissolved in Water: Tat Tvam Asi',
    discourseSpeaker: 'J. Krishnamurti',
    discourseSeries: 'Rishi Valley Contemplations',
    discourseDurationSec: 2220,
    baseFreqHz: 128.0,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Prapāṭhaka VI • Khaṇḍa 8',
        subtitle: 'Mahāvākya Upadeśa',
        title: 'Chapter 6: That Subtle Essence Thou Art',
        slokaRange: 'Mantra 6.8.7',
        devanagari: [
          'स य एषोऽणिमैतदात्म्यमिदं सर्वं तत्सत्यं स आत्मा तत्त्वमसि श्वेतकेतो इति ॥ ६.८.७ ॥',
        ],
        transliteration: [
          'sa ya eṣo’ṇimaitad-ātmyam idaṁ sarvaṁ tat satyaṁ sa ātmā tat tvam asi śvetaketo iti || 6.8.7 ||',
        ],
        translation:
          '“That invisible subtle essence in which this entire universe has its being—That alone is the Real, That is the Self, and That Thou Art, O Svetaketu.”',
        exegesisTitle: 'Knowing That By Which All Is Known',
        exegesisIntro:
          'Just as knowing a single lump of clay reveals the nature of every clay vessel, knowing the inmost Self unveils the reality of all forms:',
        tenets: [
          'Like salt dissolved in water, Being pervades every experience invisibly',
          'Intellectual erudition bows before direct self-knowledge',
          'Multiplicity is name and form; Being (Sat) alone is undivided',
        ],
      },
    ],
  },
  {
    slug: 'patanjali-yoga-sutras',
    title: 'Patanjali Yoga Sutras',
    subtitle: 'The Eight Limbs of Union — Stillness of the fluctuations of consciousness.',
    symbol: 'पा',
    symbolStyle: 'tertiary',
    tradition: 'yoga',
    traditionLabel: 'Yoga',
    chaptersLabel: '4 Chapters',
    chaptersCount: 4,
    versesLabel: '196 Verses',
    versesCount: '196',
    readingTime: '40m',
    source: 'Sage Patanjali',
    recension: 'Classical Yoga Darshana',
    rating: '4.9',
    reviews: '5.2k',
    bannerTag: 'Samādhi Pāda • Sūtra 1–3',
    discourseTitle: 'Yogash Chitta Vritti Nirodhah',
    discourseSpeaker: 'Gurudev Sri Sri Ravi Shankar',
    discourseSeries: 'Patanjali Yoga Sutras Commentary',
    discourseDurationSec: 2480,
    baseFreqHz: 144.72,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Samādhi Pāda',
        subtitle: 'Citta-Vṛtti-Nirodhaḥ',
        title: 'Chapter 1: Resting in the Seer’s True Nature',
        slokaRange: 'Sūtra 1.1 – 1.3',
        devanagari: [
          'अथ योगानुशासनम् ॥ १.१ ॥',
          'योगश्चित्तवृत्तिनिरोधः ॥ १.२ ॥',
          'तदा द्रष्टुः स्वरूपेऽवस्थानम् ॥ १.३ ॥',
        ],
        transliteration: [
          'atha yogānuśāsanam || 1.1 ||',
          'yogaś citta-vṛtti-nirodhaḥ || 1.2 ||',
          'tadā draṣṭuḥ svarūpe’vasthānam || 1.3 ||',
        ],
        translation:
          '“Now, in this auspicious present moment, begins the discipline of Yoga. Yoga is the settling of the modifications of the mind-field. Then the Seer abides effortlessly in its own luminous nature.”',
        exegesisTitle: 'Science of Inner Stillness',
        exegesisIntro:
          'Patanjali maps human psychology with timeless clarity, showing how awareness disentangles itself from mental ripples:',
        tenets: [
          'Atha ("Now") anchors spiritual practice strictly in the living present',
          'When mental turbulence subsides, pure witnessing shines unobstructed',
          'Ethical harmony, breath poise, and meditation form a single organic path',
        ],
      },
    ],
  },
  {
    slug: 'avadhuta-gita',
    title: 'Avadhuta Gita',
    subtitle: 'Song of the Liberated — Dattatreya’s ecstatic hymn of indivisible awareness.',
    symbol: 'अव',
    symbolStyle: 'primary',
    tradition: 'vedanta',
    traditionLabel: 'Vedanta',
    chaptersLabel: '8 Chapters',
    chaptersCount: 8,
    versesLabel: '288 Verses',
    versesCount: '288',
    readingTime: '38m',
    source: 'Dattatreya',
    recension: 'Radical Non-Duality',
    rating: '4.9',
    reviews: '2.1k',
    bannerTag: 'Dattātreya Saṁhitā • Adhyāya 1',
    discourseTitle: 'Sky-Like Consciousness Without Boundaries',
    discourseSpeaker: 'Osho',
    discourseSeries: 'Songs of the Avadhuta',
    discourseDurationSec: 2190,
    baseFreqHz: 136.1,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Adhyāya I',
        subtitle: 'Gaganopama चैतन्यम्',
        title: 'Chapter 1: Boundless Like the Open Sky',
        slokaRange: 'Mūla Śloka 1.1 & 1.25',
        devanagari: [
          'ईश्वरानुग्रहादेव पुंसामद्वैतवासना ।\nमहद्भयपरित्राणाद्विप्राणामुपजायते ॥ १.१ ॥',
          'तत्त्वमस्यादिवाक्येन स्वात्मा हि प्रतिपादितः ।\nनेति नेति श्रुतिर्ब्रूयादनृतं पाञ्चभौतिकम् ॥ १.२५ ॥',
        ],
        transliteration: [
          'īśvarānugrahād eva puṁsām advaita-vāsanā |\nmahad-bhaya-paritrāṇād viprāṇām upajāyate || 1.1 ||',
          'tat-tvam-asy-ādi-vākyena svātmā hi pratipāditaḥ |\nneti neti śrutir brūyād anṛtaṁ pāñca-bhautikam || 1.25 ||',
        ],
        translation:
          '“By grace alone dawns the inclination toward non-duality, freeing seekers from all existential fear. Through ‘That Thou Art’ the Upanishads reveal one’s own Self, negating all transient elemental forms with ‘not this, not this.’”',
        exegesisTitle: 'Ecstasy of Unbounded Space',
        exegesisIntro:
          'Sung from the summit of realization, the Avadhuta Gita celebrates the seamless unity of consciousness without center or circumference:',
        tenets: [
          'Awareness has neither inside nor outside, like open space',
          'Dualities of teacher and taught dissolve in direct realization',
          'Fear vanishes forever where there is no second',
        ],
      },
    ],
  },
  {
    slug: 'book-of-secrets',
    title: 'Vigyan Bhairav Tantra (The Book of Secrets)',
    subtitle: '112 Meditation Thresholds — Exegesis on breath, gap awareness, and pure presence.',
    symbol: 'भै',
    symbolStyle: 'secondary',
    tradition: 'commentary',
    traditionLabel: 'Commentary',
    chaptersLabel: '112 Dharanas',
    chaptersCount: 112,
    versesLabel: '163 Verses',
    versesCount: '163',
    readingTime: '65m',
    source: 'Kashmir Shaivism / Osho',
    recension: 'Vigyan Bhairava Exegesis',
    rating: '4.8',
    reviews: '4.1k',
    bannerTag: 'Vigyan Bhairav • Dhāraṇā 1',
    discourseTitle: 'The Turning Point Between Two Breaths',
    discourseSpeaker: 'Osho',
    discourseSeries: 'Vigyan Bhairav Tantra Archive',
    discourseDurationSec: 2820,
    baseFreqHz: 136.1,
    officialArchiveUrl: 'https://www.osho.com/osho-online-library/the-books/the-book-of-secrets',
    officialArchiveLabel: 'Osho Online Library',
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Dhāraṇā I',
        subtitle: 'Prāṇāpāna Sandhi',
        title: 'Portal 1: The Stillness Between Inhale and Exhale',
        slokaRange: 'Śloka 24',
        devanagari: [
          'ऊर्ध्वं प्राणो ह्यधो जीवो विसर्गात्मा परोच्चरेत् ।\nउत्पत्तिद्वितयस्थाने भरणाद्भरिता स्थितिः ॥ २४ ॥',
        ],
        transliteration: [
          'ūrdhvaṁ prāṇo hy adho jīvo visargātmā paroccaret |\nutpatti-dvitaya-sthāne bharaṇād bharitā sthitiḥ || 24 ||',
        ],
        translation:
          '“Radiant Devi, as the breath rises upward and flows downward, rest complete attention at the two silent turning points where breath pauses—there, fullness of Being reveals itself.”',
        exegesisTitle: 'Experiential Doors of Tantra',
        exegesisIntro:
          'Rather than offering abstract speculation, Shiva gives Devi 112 intimate everyday portals into timeless awareness:',
        tenets: [
          'In the micro-pause between breaths, thought naturally halts',
          'Every sensory moment can serve as a doorway into stillness',
          'Presence transforms ordinary breath into sacred communion',
        ],
      },
    ],
  },
  {
    slug: 'freedom-from-the-known',
    title: 'Freedom from the Known',
    subtitle: 'J. Krishnamurti on unwinding conditioning, fear, and observer-observed duality.',
    symbol: 'प्र',
    symbolStyle: 'tertiary',
    tradition: 'commentary',
    traditionLabel: 'Commentary',
    chaptersLabel: '16 Chapters',
    chaptersCount: 16,
    versesLabel: '128 Pages',
    versesCount: '128p',
    readingTime: '30m',
    source: 'J. Krishnamurti Foundation',
    recension: 'Saanen Dialogues',
    rating: '4.9',
    reviews: '5.6k',
    bannerTag: 'Saanen Gatherings • Inquiry I',
    discourseTitle: 'The Observer Is the Observed',
    discourseSpeaker: 'J. Krishnamurti',
    discourseSeries: 'Saanen Archival Recordings',
    discourseDurationSec: 2580,
    baseFreqHz: 128.0,
    officialArchiveUrl: 'https://www.youtube.com/@KFoundation',
    officialArchiveLabel: 'Krishnamurti Foundation Official Channel',
    chapters: [
      {
        number: 1,
        sanskritLabel: 'Inquiry I',
        subtitle: 'Pratyakṣa Avadhāna',
        title: 'Chapter 1: Choiceless Observation Without Past Conditioning',
        slokaRange: 'Archival Transcript I',
        devanagari: ['सत्यं पथहीनम् भूमिः — द्रष्टा दृश्यं च एकमेव ।'],
        transliteration: ['satyaṁ pathahīnam bhūmiḥ — draṣṭā dṛśyaṁ ca ekam eva |'],
        translation:
          '“Truth is a pathless land. When you look at fear, conflict, or sorrow without naming it, without judging or escaping it, the division between the observer and the observed comes to an end—and in that silence lies total transformation.”',
        exegesisTitle: 'Direct Psychological Revolution',
        exegesisIntro:
          'Krishnamurti invites the listener not to accept authority, but to look into the mirror of relationship with lucid, unhurried attention:',
        tenets: [
          'Memory and conditioning veil the freshness of living reality',
          'Division between thinker and thought breeds inner conflict',
          'Pure attention without choice brings instantaneous clarity',
        ],
      },
    ],
  },
];

export const CHANTS: Chant[] = [
  {
    id: '1',
    title: 'Mahamrityunjaya Mantra',
    sourceBadge: 'Rigveda 7.59.12',
    previewLine: 'Trayambakam Yajamahe Sugandhim Pushtivardhanam',
    tradition: 'Vedic',
    duration: '78 min',
    durationSec: 4685,
    deity: 'Lord Shiva',
    deityIcon: 'self_improvement',
    tempo: 'Slow',
    tempoDot: 'secondary',
    sanskrit:
      'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात्॥',
    translit:
      'Om Tryambakam Yajamahe Sugandhim Pushti-Vardhanam | Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat ||',
    meaning:
      'We meditate upon the Three-Eyed Reality who nourishes and permeates all beings like fragrance; may we be liberated from fear and mortality effortlessly, as a ripened fruit parts from the vine.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/mahamrityunjaya-mantra-108-chantings_20210721/Mahamrityunjaya%20Mantra%20108%20Chantings.mp3',
  },
  {
    id: '2',
    title: 'Gayatri Mantra',
    sourceBadge: 'Rigveda 3.62.10',
    previewLine: 'Om Bhur Bhuva Swaha Tat Savitur Varenyam',
    tradition: 'Vedic',
    duration: '8 min',
    durationSec: 508,
    deity: 'Savitr',
    deityIcon: 'wb_sunny',
    tempo: 'Medium',
    tempoDot: 'primary-container',
    sanskrit:
      'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    translit:
      'Om Bhur Bhuvah Svah Tat-Savitur Varenyam Bhargo Devasya Dheemahi Dhiyo Yo Nah Prachodayat ||',
    meaning:
      'We contemplate the effulgent spiritual radiance of the Divine Sun, source of earth, subtler realms, and sky; may That supreme light awaken and illumine our intellect.',
    freqHz: 144.72,
    audioUrl: 'https://archive.org/download/GayatriMantra_201509/Gayatri%20Mantra.mp3',
  },
  {
    id: '3',
    title: 'Om Namah Shivaya',
    sourceBadge: 'Dhuni',
    previewLine: 'Continuous contemplative repetition honoring supreme auspiciousness',
    tradition: 'Bhajan',
    duration: '5 min',
    durationSec: 301,
    deity: 'Lord Shiva',
    deityIcon: 'self_improvement',
    tempo: 'Meditative',
    tempoDot: 'secondary',
    sanskrit: 'ॐ नमः शिवाय',
    translit: 'Om Namah Shivaya',
    meaning:
      'Salutations to Shiva, the auspicious inner witness and ground of peaceful consciousness.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/OmNamahShivaya_125/OmNamaShivayaChanting.mp3',
  },
  {
    id: '4',
    title: 'Purusha Sukta',
    sourceBadge: 'Yajurveda / Rigveda 10.90',
    previewLine: 'Sahasrashirsha Purushah Sahasrakshah Sahasrapat',
    tradition: 'Vedic',
    duration: '6 min',
    durationSec: 333,
    deity: 'Maha Vishnu',
    deityIcon: 'all_inclusive',
    tempo: 'Slow',
    tempoDot: 'secondary',
    sanskrit:
      'सहस्रशीर्षा पुरुषः सहस्राक्षः सहस्रपात्। स भूमिं विश्वतो वृत्वात्यतिष्ठद्दशाङ्गुलम्॥',
    translit:
      'Sahasra-Shirsha Purushah Sahasrakshah Sahasra-Pat | Sa Bhumim Vishvato Vritva-Atyatishthad-Dashangulam ||',
    meaning:
      'The Cosmic Person has infinite heads, infinite eyes, and infinite feet; pervading the universe on every side, That Reality transcends all measure.',
    freqHz: 128.0,
    audioUrl: 'https://archive.org/download/PurushaSukta/PurushaSukta.mp3',
  },
  {
    id: '5',
    title: 'Hanuman Chalisa',
    sourceBadge: 'Awadhi / Tulsidas',
    previewLine: 'Shri Guru Charan Saroj Raj Nij Manu Mukuru Sudhari',
    tradition: 'Bhajan',
    duration: '10 min',
    durationSec: 590,
    deity: 'Lord Hanuman',
    deityIcon: 'shield',
    tempo: 'Uplifting',
    tempoDot: 'primary',
    sanskrit: 'जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुं लोक उजागर॥',
    translit: 'Jai Hanuman Gyan Gun Sagar | Jai Kapees Tihun Lok Ujagar ||',
    meaning:
      'Victory to Hanuman, ocean of wisdom and virtue, illuminator of the three worlds through selfless devotion and fearless strength.',
    freqHz: 147.85,
    audioUrl: 'https://archive.org/download/ShreeHanumanChalisa_201510/05%20Shree%20Hanuman%20Chalisa.mp3',
  },
  {
    id: '6',
    title: 'Ashtalakshmi Stotram',
    sourceBadge: 'Stotram',
    previewLine: 'Sumanasa Vandita Sundari Madhavi Chandra Sahodari Hemamaye',
    tradition: 'Stotra',
    duration: '11 min',
    durationSec: 660,
    deity: 'Goddess Lakshmi',
    deityIcon: 'spa',
    tempo: 'Melodic',
    tempoDot: 'secondary',
    sanskrit:
      'सुमनसवन्दित सुन्दरि माधवि, चन्द्र सहोदरि हेममये। मुनिगणवन्दित मोक्षप्रदायिनि, मञ्जुळभाषिणि वेदनुते॥',
    translit:
      'Sumanasa Vandita Sundari Madhavi Chandra Sahodari Hemamaye | Muni Gana Vandita Moksha Pradayini Manjula Bhashini Veda Nute ||',
    meaning:
      'Revered by pure hearts and sages alike, golden bestower of grace, harmony, and spiritual liberation, praised throughout the Vedas.',
    freqHz: 141.27,
    audioUrl: 'https://archive.org/download/ashtalakshmi-stothram/Ashtalakshmi%20Stothram.mp3',
  },
  {
    id: '7',
    title: 'Rudrashtakam',
    sourceBadge: 'Ramcharitmanas',
    previewLine: 'Namami Shamishan Nirvan Roopam Vibhum Vyapakam Brahma Veda Swaroopam',
    tradition: 'Stotra',
    duration: '4 min',
    durationSec: 233,
    deity: 'Lord Shiva',
    deityIcon: 'self_improvement',
    tempo: 'Powerful',
    tempoDot: 'primary-container',
    sanskrit:
      'नमामीशमीशान निर्वाणरूपं विभुं व्यापकं ब्रह्मवेदस्वरूपम्। निजं निर्गुणं निर्विकल्पं निरीहं चिदाकाशमाकाशवासं भजेऽहम्॥',
    translit:
      'Namamishamishana Nirvanarupam Vibhum Vyapakam Brahma-Veda-Svarupam | Nijam Nirgunam Nirvikalpam Niriham Chidakasham Akashavasam Bhajeham ||',
    meaning:
      'I bow to the Sovereign Lord whose nature is Nirvana—all-pervading, attributeless, undifferentiated sky of pure consciousness.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/DeviAndSivaSongsListenOnMonday/2-MONDAY-DEVI-SIVA/06%20NAMAMEESA.mp3',
  },
  {
    id: '8',
    title: 'Vishnu Sahasranamam',
    sourceBadge: 'Mahabharata',
    previewLine: 'Shuklambaradharam Vishnum Shashivarnam Chaturbhujam',
    tradition: 'Stotra',
    duration: '31 min',
    durationSec: 1830,
    deity: 'Maha Vishnu',
    deityIcon: 'all_inclusive',
    tempo: 'Steady',
    tempoDot: 'secondary',
    sanskrit:
      'शुक्लाम्बरधरं विष्णुं शशिवर्णं चतुर्भुजम्। प्रसन्नवदनं ध्यायेत् सर्वविघ्नोपशान्तये॥',
    translit:
      'Shuklambaradharam Vishnum Shashivarnam Chaturbhujam | Prasanna Vadanam Dhyayet Sarva Vighnopa Shantaye ||',
    meaning:
      'Meditate upon the all-pervading One clad in pure radiance, luminous as the autumn moon and serene of countenance, for the pacification of all obstacles.',
    freqHz: 128.0,
    audioUrl: 'https://archive.org/download/VishnuSahasranamamSooryagayathri/Vishnu%20Sahasranamam-Sooryagayathri.mp3',
  },
  {
    id: '9',
    title: 'Lingashtakam',
    sourceBadge: 'Adi Shankara',
    previewLine: 'Brahma Murari Surarchita Lingam Nirmala Bhashita Shobhita Lingam',
    tradition: 'Stotra',
    duration: '63 min',
    durationSec: 3799,
    deity: 'Lord Shiva',
    deityIcon: 'self_improvement',
    tempo: 'Rhythmic',
    tempoDot: 'primary-container',
    sanskrit:
      'ब्रह्ममुरारिसुरार्चितलिङ्गं निर्मलभासितशोभितलिङ्गम्। जन्मजदुःखविनाशकलिङ्गं तत् प्रणमामि सदाशिवलिङ्गम्॥',
    translit:
      'Brahma Murari Surarchita Lingam Nirmala Bhasita Shobhita Lingam | Janmaja Dukha Vinashaka Lingam Tat Pranamami Sadashiva Lingam ||',
    meaning:
      'I bow before the eternal emblem of Sadashiva—stainless, luminous, and destroyer of the sorrow of birth and limitation.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/LingashtakamSivaStuthi/aum_namah_shivaya.mp3',
  },
  {
    id: '10',
    title: 'Sri Suktam',
    sourceBadge: 'Rigveda Parishishta',
    previewLine: 'Hiranyavarnam Harinim Suvarnarajatasrajam',
    tradition: 'Vedic',
    duration: '5 min',
    durationSec: 326,
    deity: 'Goddess Sri / Lakshmi',
    deityIcon: 'spa',
    tempo: 'Devotional',
    tempoDot: 'secondary',
    sanskrit:
      'हिरण्यवर्णां हरिणीं सुवर्णरजतस्रजाम्। चन्द्रां हिरण्मयीं लक्ष्मीं जातवेदो म आवह॥',
    translit:
      'Hiranya-Varnam Harinim Suvarna-Rajata-Srajam | Chandram Hiranmayim Lakshmim Jatavedo Ma Avaha ||',
    meaning:
      'O Sacred Fire of Awareness, invoke for us radiant Sri—golden-hued, serene as moonlight, and overflowing with auspiciousness.',
    freqHz: 141.27,
    audioUrl: 'https://archive.org/download/SriVasudevacharyaaClass_chanting_shreeSuktam/Chanting-ShreeSuktam.mp3',
  },
  {
    id: '11',
    title: 'Nirvana Shatakam (Atma Shatakam)',
    sourceBadge: 'Adi Shankaracharya',
    previewLine: 'Mano Buddhyahankara Chittani Naham',
    tradition: 'Stotra',
    duration: '7 min',
    durationSec: 413,
    deity: 'Atman / Shiva',
    deityIcon: 'self_improvement',
    tempo: 'Contemplative',
    tempoDot: 'secondary',
    sanskrit:
      'मनोबुद्ध्यहङ्कारचित्तानि नाहं न च श्रोत्रजिह्वे न च घ्राणनेत्रे। न च व्योम भूमिर्न तेजो न वायुश्चिदानन्दरूपः शिवोऽहं शिवोऽहम्॥',
    translit:
      'Mano Buddhyahankara Chittani Naham Na Cha Shrotra Jihve Na Cha Ghrana Netre | Na Cha Vyoma Bhumir Na Tejo Na Vayuh Chidananda Rupah Shivoham Shivoham ||',
    meaning:
      'I am neither the mind, intellect, ego, nor memory; neither the senses nor the elements. I am pure consciousness and bliss—auspiciousness itself.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/NirvanaShatakam1/Nirvana%20Shatkam%20%20%20Adi%20Shankara.mp3',
  },
  {
    id: '12',
    title: 'Bhaja Govindam',
    sourceBadge: 'Adi Shankaracharya',
    previewLine: 'Bhaja Govindam Bhaja Govindam Govindam Bhaja Mudhamate',
    tradition: 'Bhajan',
    duration: '11 min',
    durationSec: 661,
    deity: 'Govinda / Krishna',
    deityIcon: 'all_inclusive',
    tempo: 'Devotional',
    tempoDot: 'primary',
    sanskrit:
      'भज गोविन्दं भज गोविन्दं गोविन्दं भज मूढमते। संप्राप्ते सन्निहिते काले न हि न हि रक्षति डुकृञ्करणे॥',
    translit:
      'Bhaja Govindam Bhaja Govindam Govindam Bhaja Mudhamate | Samprapte Sannihite Kale Na Hi Na Hi Rakshati Dukrinkarane ||',
    meaning:
      'Seek the Truth, O deluded mind; when the final hour arrives, mere intellectual rules and grammatical memorization cannot save you.',
    freqHz: 141.27,
    audioUrl: 'https://archive.org/download/BhajaGovindam_469/BhajaGovindam.mp3',
  },
  {
    id: '13',
    title: 'Ganapati Atharvashirsha',
    sourceBadge: 'Atharvaveda',
    previewLine: 'Om Namaste Ganapataye Twameva Pratyaksham Tattvamasi',
    tradition: 'Vedic',
    duration: '7 min',
    durationSec: 447,
    deity: 'Lord Ganesha',
    deityIcon: 'spa',
    tempo: 'Steady',
    tempoDot: 'secondary',
    sanskrit:
      'ॐ नमस्ते गणपतये। त्वमेव प्रत्यक्षं तत्त्वमसि। त्वमेव केवलं कर्तासि। त्वमेव केवलं धर्तासि। त्वमेव केवलं हर्तासि॥',
    translit:
      'Om Namaste Ganapataye | Twameva Pratyaksham Tattvamasi | Twameva Kevalam Kartasi | Twameva Kevalam Dhartasi | Twameva Kevalam Hartasi ||',
    meaning:
      'Salutations to Ganapati: You alone are the directly perceived Reality; You alone are creator, sustainer, and absorber of all.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/GanapatiAtharvashirsha/GanapatiAtharvashirsha.mp3',
  },
  {
    id: '14',
    title: 'Sri Rudram (Namakam Chamakam)',
    sourceBadge: 'Krishna Yajurveda',
    previewLine: 'Om Namo Bhagavate Rudraya',
    tradition: 'Vedic',
    duration: '22 min',
    durationSec: 1313,
    deity: 'Lord Shiva / Rudra',
    deityIcon: 'self_improvement',
    tempo: 'Vedic Svara',
    tempoDot: 'secondary',
    sanskrit:
      'ॐ नमो भगवते रुद्राय॥ नमस्ते रुद्र मन्यव उतोत इषवे नमः। नमस्ते अस्तु धन्वने बाहुभ्यामुत ते नमः॥',
    translit:
      'Om Namo Bhagavate Rudraya || Namaste Rudra Manyava Utota Ishave Namah | Namaste Astu Dhanvane Bahubhyamuta Te Namah ||',
    meaning:
      'Salutations to the Divine Rudra permeating both tempest and stillness; we bow before that cosmic power in all forms.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/SriRudram/004-sri%20rudram%20namakam.mp3',
  },
  {
    id: '15',
    title: 'Shiv Tandav Stotram',
    sourceBadge: 'Ravana Kritam',
    previewLine: 'Jatatavigalajjala Pravahapavitasthale',
    tradition: 'Stotra',
    duration: '8 min',
    durationSec: 471,
    deity: 'Lord Shiva',
    deityIcon: 'self_improvement',
    tempo: 'Vigorous',
    tempoDot: 'primary',
    sanskrit:
      'जटाटवीगलज्जलप्रवाहपावितस्थले गलेऽवलम्ब्य लम्बितां भुजङ्गतुङ्गमालिकाम्। डमड्डमड्डमड्डमन्निनादवड्डमर्वयं चकार चण्डताण्डवं तनोतु नः शिवः शिवम्॥',
    translit:
      'Jatatavigalajjala Pravaha Pavitasthale Galevalambya Lambitam Bhujangatungamalikam | Damaddamaddamaddamanninada Vaddamarvayam Chakara Chandatandavam Tanotu Nah Shivah Shivam ||',
    meaning:
      'May Shiva, whose matted locks sanctify the cosmic stream and whose damaru resounds in the fierce dance of creation, bestow auspiciousness upon us.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/ShivTandavStotram/02ShivTandavStotram.mp3',
  },
  {
    id: '16',
    title: 'Aditya Hridayam',
    sourceBadge: 'Valmiki Ramayana',
    previewLine: 'Tato Yuddha Parishrantam Samare Chintaya Sthitam',
    tradition: 'Stotra',
    duration: '8 min',
    durationSec: 499,
    deity: 'Surya / Savitr',
    deityIcon: 'wb_sunny',
    tempo: 'Steady',
    tempoDot: 'primary-container',
    sanskrit:
      'आदित्यहृदयं पुण्यं सर्वशत्रुविनाशनम्। जयावहं जपेन्नित्यमक्षयं परमं शिवम्॥',
    translit:
      'Adityahridayam Punyam Sarvashatru Vinashanam | Jayavaham Japennityam Akshayam Paramam Shivam ||',
    meaning:
      'This sacred hymn to the Inner Sun destroys inner adversaries, awakens fearless clarity, and bestows imperishable peace.',
    freqHz: 144.72,
    audioUrl: 'https://archive.org/download/AdityaHridayamMantra/Aditya%20Hrudayam.mp3',
  },
  {
    id: '17',
    title: 'Nasadiya Sukta (Hymn of Creation)',
    sourceBadge: 'Rigveda 10.129',
    previewLine: 'Nasad Asin No Sad Asit Tadanim',
    tradition: 'Vedic',
    duration: '5 min',
    durationSec: 328,
    deity: 'That One (Tad Ekam)',
    deityIcon: 'all_inclusive',
    tempo: 'Contemplative',
    tempoDot: 'secondary',
    sanskrit:
      'नासदासीन्नो सदासीत्तदानीं नासीद्रजो नो व्योमा परो यत्। किमावरीवः कुह कस्य शर्मन्नम्भः किमासीद्गहनं गभीरम्॥',
    translit:
      'Nasad Asin No Sad Asit Tadanim Nasid Rajo No Vyoma Paro Yat | Kim Avarivah Kuha Kasya Sharmann Ambhah Kim Asid Gahanam Gabhiram ||',
    meaning:
      'Then there was neither non-existence nor existence; That One breathed, windless, by Its own impulse—apart from That there was nothing whatsoever.',
    freqHz: 128.0,
    audioUrl: 'https://archive.org/download/nasadiya_sukta/nasadiya_sukta.mp3',
  },
  {
    id: '18',
    title: 'Shanti Mantra (Asato Ma Sadgamaya)',
    sourceBadge: 'Brihadaranyaka Upanishad',
    previewLine: 'Om Asato Ma Sadgamaya Tamaso Ma Jyotirgamaya',
    tradition: 'Vedic',
    duration: '6 min',
    durationSec: 383,
    deity: 'Universal Peace',
    deityIcon: 'spa',
    tempo: 'Meditative',
    tempoDot: 'secondary',
    sanskrit:
      'ॐ असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मामृतं गमय। ॐ शान्तिः शान्तिः शान्तिः॥',
    translit:
      'Om Asato Ma Sadgamaya | Tamaso Ma Jyotirgamaya | Mrityorma Amritam Gamaya | Om Shantih Shantih Shantih ||',
    meaning:
      'Lead us from the unreal to the Real; from darkness to Light; from mortality to Immortality. Peace, peace, peace.',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/ShantiMantra/Shanti%20Mantra.mp3',
  },
];

export const EXPLORE_AUDIO_TRACKS = [
  {
    id: 'ex-1',
    title: 'Sri Rudram Chamakam',
    subtitle: 'Krishna Yajurveda • 18 min • Sanskrit • Vedic Chant',
    duration: '18:42',
    durationSec: 1122,
    freqHz: 136.1,
  },
  {
    id: 'ex-2',
    title: 'Purusha Suktam',
    subtitle: 'Rigveda Mandala 10 • 12 min • Sanskrit • Vedic Chant',
    duration: '12:15',
    durationSec: 735,
    freqHz: 128.0,
  },
  {
    id: 'ex-3',
    title: 'Gayatri Mantra 108 Chants',
    subtitle: 'Rigveda 3.62.10 • 35 min • Sanskrit • Daily Practice',
    duration: '35:00',
    durationSec: 2100,
    freqHz: 144.72,
  },
  {
    id: 'ex-4',
    title: 'Maha Mrityunjaya Mantra',
    subtitle: 'Rigveda 7.59.12 • 20 min • Sanskrit • Healing Chant',
    duration: '20:30',
    durationSec: 1230,
    freqHz: 136.1,
  },
  {
    id: 'ex-5',
    title: 'Shanti Mantra',
    subtitle: 'Upanishad Invocation • 8 min • Sanskrit • Peace Chant',
    duration: '08:12',
    durationSec: 492,
    freqHz: 128.0,
  },
  {
    id: 'ex-6',
    title: 'Durga Suktam',
    subtitle: 'Taittiriya Aranyaka • 15 min • Sanskrit • Devotional',
    duration: '15:45',
    durationSec: 945,
    freqHz: 141.27,
  },
  {
    id: 'ex-7',
    title: 'Nasadiya Suktam (Hymn of Creation)',
    subtitle: 'Rigveda 10.129 • 14 min • Sanskrit • Philosophical Chant',
    duration: '14:02',
    durationSec: 842,
    freqHz: 136.1,
  },
  {
    id: 'ex-8',
    title: 'Nirvana Shatakam (Adi Shankara)',
    subtitle: 'Advaita Vedanta • 10 min • Sanskrit • Meditative Chant',
    duration: '10:18',
    durationSec: 618,
    freqHz: 136.1,
  },
];

export const MEDITATIONS: MeditationSession[] = [
  // ─── Gurudev Sri Sri Ravi Shankar (Official YouTube Guided Meditations) ───
  {
    id: 'med-1',
    title: 'Panchakosha Meditation',
    subtitle: 'Journey through the five sheaths of existence into deep inner silence',
    icon: 'self_improvement',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '17 min',
    durationMin: 17,
    durationSec: 1020,
    focus: 'Five Koshas & Deep Rest',
    freqHz: 136.1,
    youtubeId: '6bGlFwNfRGg',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Sit comfortably with eyes gently closed, spine erect yet relaxed, and shoulders loose.',
      'Move awareness effortlessly from body, breath, mind, and intellect into pure आनंद (bliss).',
      'At completion, rest quietly for two minutes before slowly opening your eyes.',
    ],
  },
  {
    id: 'med-3',
    title: 'Hari Om Chakra Meditation',
    subtitle: 'Balancing the seven energy centers through sacred vibration',
    icon: 'graphic_eq',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '21 min',
    durationMin: 21,
    durationSec: 1260,
    focus: 'Chakra Harmonization',
    freqHz: 141.27,
    youtubeId: '_1Ob08vLQBg',
    cadence: { inhale: 4, hold: 4, exhale: 6 },
    guidanceSteps: [
      'Rest your attention lightly at the base of the spine and ascend chakra by chakra with Gurudev’s voice.',
      'Allow the resonance of Hari Om to clear heaviness and awaken subtle prana along the sushumna.',
      'Settle into effortless expansion at the crown of the head.',
    ],
  },
  {
    id: 'med-7',
    title: 'Yoga Nidra — Conscious Deep Rest',
    subtitle: 'Guided yogic sleep for nervous-system restoration and clarity',
    icon: 'bedtime',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '20 min',
    durationMin: 20,
    durationSec: 1200,
    focus: 'Non-Sleep Deep Rest',
    freqHz: 136.1,
    youtubeId: 'zLJu3wQA1Ko',
    cadence: { inhale: 4, hold: 2, exhale: 7 },
    guidanceSteps: [
      'Lie down flat in Shavasana with palms facing upward and feet slightly apart.',
      'Follow Gurudev’s rotation of awareness from toes to crown without moving a muscle.',
      'Roll gently onto your right side at the end before sitting up slowly.',
    ],
  },
  {
    id: 'med-8',
    title: 'Blossom in Your Smile',
    subtitle: 'Softening every cell of the body in serene, joyful presence',
    icon: 'spa',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '19 min',
    durationMin: 19,
    durationSec: 1140,
    focus: 'Inner Joy & Ease',
    freqHz: 144.72,
    youtubeId: 'gm9GqZSx1H8',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Bring a gentle, unforced smile to the corners of your lips and eyes.',
      'Let every inhalation nourish the body and every exhalation release stored tension.',
      'Rest in the natural sweetness of being where effort drops away.',
    ],
  },
  {
    id: 'med-9',
    title: 'Transforming Emotions',
    subtitle: 'Observing inner sensations until restlessness dissolves into peace',
    icon: 'water_drop',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '20 min',
    durationMin: 20,
    durationSec: 1200,
    focus: 'Emotional Equanimity',
    freqHz: 136.1,
    youtubeId: 'NEPzjZt2EGU',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Instead of resisting emotions or thoughts, notice them as subtle sensations in the body.',
      'Give complete permission for every wave of feeling to arise and subside in awareness.',
      'Watch raw emotion naturally transmute into quiet strength and stillness.',
    ],
  },
  {
    id: 'med-10',
    title: 'Om Namah Shivaya Meditation',
    subtitle: 'Panchakshara mantra immersion into silent Shiva consciousness',
    icon: 'temple_hindu',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '22 min',
    durationMin: 22,
    durationSec: 1320,
    focus: 'Mantra Dhyana',
    freqHz: 136.1,
    youtubeId: 'Ylp8Nrligrk',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Listen to the five sacred syllables harmonizing the five elements (earth, water, fire, air, ether).',
      'Let the chant sink from vocalized sound into silent mental resonance.',
      'Rest in the vast silence that follows the chanting.',
    ],
  },
  {
    id: 'med-11',
    title: 'Strengthen Your Aura',
    subtitle: 'Expanding pranic radiance and subtle inner resilience',
    icon: 'wb_twilight',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '23 min',
    durationMin: 23,
    durationSec: 1380,
    focus: 'Prana & Subtle Body',
    freqHz: 141.27,
    youtubeId: 'VSWe-feUBeU',
    cadence: { inhale: 4, hold: 3, exhale: 6 },
    guidanceSteps: [
      'Become aware of the space extending a few inches all around your physical body.',
      'Breathe deeply and allow awareness to expand effortlessly beyond the boundaries of skin.',
      'Repose in luminous, undisturbed stillness.',
    ],
  },
  {
    id: 'med-12',
    title: 'Hollow & Empty — Calming a Troubled Mind',
    subtitle: 'Releasing mental turbulence into spacious inner stillness',
    icon: 'air',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sri-sri',
    masterName: 'Gurudev Sri Sri Ravi Shankar',
    traditionTag: 'Art of Living',
    duration: '25 min',
    durationMin: 25,
    durationSec: 1500,
    focus: 'Deep Mental Quietude',
    freqHz: 136.1,
    youtubeId: 'TRS-U5ce7bI',
    cadence: { inhale: 4, hold: 2, exhale: 7 },
    guidanceSteps: [
      'Drop all intentions, plans, and effort—want nothing, do nothing, be nothing for 25 minutes.',
      'Feel the interior of the body spacious, hollow, and weightless like open sky.',
      'Allow thoughts to pass through open space without leaving a trace.',
    ],
  },

  // ─── Spiritual Masters — Guided Video Meditations (YouTube) ───
  {
    id: 'med-13',
    title: 'Isha Kriya',
    subtitle: 'Breath, thought, and awareness inquiry into "I am not the body, not even the mind"',
    icon: 'self_improvement',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sadhguru',
    masterName: 'Sadhguru',
    traditionTag: 'Isha Yoga',
    duration: '19 min',
    durationMin: 19,
    durationSec: 1140,
    focus: 'Dis-identification & Clarity',
    freqHz: 136.1,
    youtubeId: 'EwQkfoKxRvo',
    cadence: { inhale: 4, hold: 0, exhale: 4 },
    guidanceSteps: [
      'Sit facing east or north in a cross-legged posture with spine comfortably erect and palms upturned.',
      'Inhale: "I am not the body." Exhale: "I am not even the mind."',
      'Utter the resonant sound "Aaa" seven times from the navel, then sit silently with slightly upturned face.',
    ],
  },
  {
    id: 'med-14',
    title: 'Chit Shakti — Meditation for Peace',
    subtitle: 'Using the creative power of consciousness to establish unshakeable inner peace',
    icon: 'spa',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'sadhguru',
    masterName: 'Sadhguru',
    traditionTag: 'Isha Yoga',
    duration: '21 min',
    durationMin: 21,
    durationSec: 1260,
    focus: 'Inner Peace & Sankalpa',
    freqHz: 136.1,
    youtubeId: 'FxYW1a6GATM',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Keep spine, neck, and head aligned effortlessly with eyes closed.',
      'Follow Sadhguru’s guided visualization into still, undisturbed consciousness (Chit).',
      'Anchor peace within before carrying it outward into daily life.',
    ],
  },
  {
    id: 'med-15',
    title: 'Satyam Jnanam Anantam Brahma',
    subtitle: 'Upanishadic Vedanta contemplation on limitless witness consciousness',
    icon: 'auto_awesome',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'vedanta',
    masterName: 'Swami Sarvapriyananda',
    traditionTag: 'Advaita Vedanta',
    duration: '29 min',
    durationMin: 29,
    durationSec: 1740,
    focus: 'Taittiriya Upanishad Inquiry',
    freqHz: 136.1,
    youtubeId: 'U1vzUSHMh48',
    cadence: { inhale: 5, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Settle body and breath, then distinguish the changing objects of experience from the unchanging Witness.',
      'Contemplate Truth (Satyam), Pure Consciousness (Jnanam), and Infinity (Anantam) as your own Self.',
      'Abide silently as non-dual awareness untouched by waking thoughts.',
    ],
  },
  {
    id: 'med-16',
    title: 'Calm & Ease',
    subtitle: 'Breathing in, I calm body and mind; breathing out, I smile',
    icon: 'eco',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'buddhist',
    masterName: 'Thich Nhat Hanh',
    traditionTag: 'Plum Village Zen',
    duration: '20 min',
    durationMin: 20,
    durationSec: 1200,
    focus: 'Mindful Breathing',
    freqHz: 136.1,
    youtubeId: 'XHvtIcaD194',
    cadence: { inhale: 4, hold: 1, exhale: 5 },
    guidanceSteps: [
      'Follow your in-breath and out-breath gently without forcing or controlling its length.',
      'Use Thay’s gathas: "In — Deep, Out — Slow; In — Calm, Out — Ease; In — Smile, Out — Release."',
      'Dwell peacefully in the present moment as the only true home.',
    ],
  },
  {
    id: 'med-18',
    title: 'Body, Space & Open Awareness',
    subtitle: 'Resting in natural mind-clarity without fighting thoughts',
    icon: 'landscape',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'buddhist',
    masterName: 'Yongey Mingyur Rinpoche',
    traditionTag: 'Tibetan Kagyu & Nyingma',
    duration: '15 min',
    durationMin: 15,
    durationSec: 900,
    focus: 'Open Awareness',
    freqHz: 136.1,
    youtubeId: '5GSeWdjyr1c',
    cadence: { inhale: 4, hold: 1, exhale: 5 },
    guidanceSteps: [
      'Ground awareness in physical posture and the sensation of contact with the earth.',
      'Open awareness to surrounding space, sounds, and thoughts without grasping or rejecting.',
      'Recognize the clear, wakeful knowing already present beneath all mental movement.',
    ],
  },
  {
    id: 'med-19',
    title: 'Do Not Wait — Resting as Pure Presence',
    subtitle: 'Stepping out of psychological time into immediate being',
    icon: 'light_mode',
    format: 'Guided',
    medium: 'Video',
    masterKey: 'contemporary',
    masterName: 'Mooji',
    traditionTag: 'Advaita Satsang',
    duration: '22 min',
    durationMin: 22,
    durationSec: 1320,
    focus: 'Self-Inquiry & Presence',
    freqHz: 136.1,
    youtubeId: 'MIY_ZfYxSBs',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Leave aside personal history, memory, and expectation at the threshold of this sitting.',
      'Notice the effortless sense "I Am" prior to every thought, role, or identity.',
      'Remain quiet as the unmoving perceiver of all changing phenomena.',
    ],
  },

  // ─── Spiritual Masters — Guided Audio Streams (Direct MP3) ───
  {
    id: 'med-23',
    title: 'Guided Vedantic Dhyana',
    subtitle: 'Classical Advaita contemplation on inner stillness and Ishvara',
    icon: 'headphones',
    format: 'Guided',
    medium: 'Audio',
    masterKey: 'vedanta',
    masterName: 'Swami Dayananda Saraswati',
    traditionTag: 'Arsha Vidya · Vedanta',
    duration: '31 min',
    durationMin: 31,
    durationSec: 1873,
    focus: 'Sakshi & Inner Stillness',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/17Meditation20050616/Mediation-1.mp3',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Sit in a steady posture where the body requires no further adjustment.',
      'Relate each breath to the cosmic order (Ishvara) and let personal burdens be set down.',
      'Recognize the ever-free Witness shining effortlessly behind every thought.',
    ],
  },
  {
    id: 'med-24',
    title: 'Heart-Lotus Dhyana',
    subtitle: 'Traditional Ramakrishna Mission guided meditation on inner luminosity',
    icon: 'local_florist',
    format: 'Guided',
    medium: 'Audio',
    masterKey: 'vedanta',
    masterName: 'Ramakrishna Mission',
    traditionTag: 'Sri Ramakrishna Lineage',
    duration: '22 min',
    durationMin: 22,
    durationSec: 1340,
    focus: 'Hridaya-Kamala Dhyana',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/RamakrishnaMissionGuidedMeditation/01_Guided_Meditation.mp3',
    cadence: { inhale: 4, hold: 2, exhale: 6 },
    guidanceSteps: [
      'Offer salutations to all beings in the four directions and establish inner goodwill.',
      'Visualize an unflickering flame of serene consciousness in the lotus of the heart.',
      'Let mind and breath dissolve quietly into that inner light.',
    ],
  },
  {
    id: 'med-4',
    title: 'Choiceless Awareness — Inquiry into Meditation',
    subtitle: 'Observation without the observer: dialogue with thought and silence',
    icon: 'visibility',
    format: 'Guided',
    medium: 'Audio',
    masterKey: 'krishnamurti',
    masterName: 'J. Krishnamurti',
    traditionTag: 'Choiceless Inquiry',
    duration: '65 min',
    durationMin: 65,
    durationSec: 3900,
    focus: 'Krishnamurti Inquiry',
    freqHz: 128.0,
    audioUrl: 'https://archive.org/download/1133_20191022/1133.mp3',
    cadence: { inhale: 4, hold: 0, exhale: 5 },
    guidanceSteps: [
      'Listen without effort, comparison, or conclusion—just as you listen to wind through leaves.',
      'Watch thoughts arise and vanish without judgment, preference, or commentary.',
      'Discover the natural quietude where observer and observed are undivided.',
    ],
  },
  {
    id: 'med-26',
    title: 'Vipassana — The Art of Witnessing',
    subtitle: 'Guided discourse and sitting on effortless witnessing (Sakshi Bhava)',
    icon: 'record_voice_over',
    format: 'Guided',
    medium: 'Audio',
    masterKey: 'osho',
    masterName: 'Osho',
    traditionTag: 'Sakshi Sadhana',
    duration: '47 min',
    durationMin: 47,
    durationSec: 2812,
    focus: 'Witnessing Breath & Mind',
    freqHz: 136.1,
    audioUrl:
      'https://archive.org/download/OshoOnVipassanaMeditation01/Osho%20Meditation%20-%20Vipassana/Osho%20On%20Vipassana%20Meditation%2001.mp3',
    cadence: { inhale: 4, hold: 1, exhale: 6 },
    guidanceSteps: [
      'Watch the gentle rising and falling of the breath without interfering.',
      'Treat thoughts like traffic passing on a distant road—neither following nor stopping them.',
      'Let witnessing deepen naturally into wordless silence.',
    ],
  },
  {
    id: 'med-27',
    title: 'Full-Length Guided Yoga Nidra',
    subtitle: 'Complete 43-minute rotation of consciousness and sankalpa in Shavasana',
    icon: 'nights_stay',
    format: 'Guided',
    medium: 'Audio',
    masterKey: 'vedic',
    masterName: 'Classical Yoga Tradition',
    traditionTag: 'Bihar Yoga Nidra Style',
    duration: '43 min',
    durationMin: 43,
    durationSec: 2602,
    focus: 'Deep Yogic Sleep',
    freqHz: 136.1,
    audioUrl: 'https://archive.org/download/YogaNidra/YogaNidra.mp3',
    cadence: { inhale: 4, hold: 2, exhale: 7 },
    guidanceSteps: [
      'Lie down comfortably on your back with a light blanket so the body stays warm.',
      'Repeat your heartfelt Sankalpa (resolve) three times with quiet conviction.',
      'Remain awake and listening gently as awareness moves effortlessly through the body.',
    ],
  },
];

export const READING_PATHS: ReadingPath[] = [
  {
    id: 'path-1',
    badge: 'Popular',
    badgeStyle: 'popular',
    progress: 75,
    title: 'Journey to Inner Peace',
    durationLabel: '7-Day Guided Path',
    icon: 'calendar_today',
    image: '/images/path-inner-peace.jpg',
    targetSlug: 'isha-upanishad',
  },
  {
    id: 'path-2',
    badge: 'New',
    badgeStyle: 'new',
    progress: 25,
    title: 'Vedic Chanting Fundamentals',
    durationLabel: '14-Day Path',
    icon: 'graphic_eq',
    image: '/images/path-vedic-chanting.jpg',
    targetSlug: 'mandukya-upanishad',
  },
  {
    id: 'path-3',
    badge: 'Featured',
    badgeStyle: 'featured',
    progress: 0,
    title: 'Wisdom of the Masters',
    durationLabel: '21-Day Discourse Series',
    icon: 'psychology_alt',
    image: '/images/path-masters-wisdom.jpg',
    targetSlug: 'ashtavakra-gita',
  },
];

export const EXPLORE_CARDS = [
  {
    id: 'ec-1',
    slug: 'ashtavakra-gita',
    icon: 'menu_book',
    badge: 'Advaita Classic',
    badgePrimary: false,
    rating: '4.9',
    reviews: '3.2k',
    title: 'Ashtavakra Gita',
    description:
      'The radical uncompromised dialogue between Sage Ashtavakra and King Janaka on the nature of unconditional self-liberation.',
    meta1: '85 Verses',
    meta1Icon: 'format_list_numbered',
    meta2: 'King Janaka & Rishi Ashtavakra',
    meta3: 'English & Devanagari Translation',
    category: 'Scriptures',
    chip: 'Hindu Scriptures',
  },
  {
    id: 'ec-2',
    slug: 'bhagavad-gita',
    icon: 'temple_hindu',
    badge: 'Essential',
    badgePrimary: true,
    rating: '4.9',
    reviews: '8.8k',
    title: 'Bhagavad Gita Chapter 2',
    description:
      'Sankhya Yoga Discourse: The eternal reality of the immortal soul, mastery over the senses, and the description of the Stithaprajna.',
    meta1: '72 Verses',
    meta1Icon: 'format_list_numbered',
    meta2: 'Lord Sri Krishna',
    meta3: 'Audio Recitation Included',
    category: 'Scriptures',
    chip: 'Hindu Scriptures',
  },
  {
    id: 'ec-3',
    slug: 'book-of-secrets',
    icon: 'local_fire_department',
    badge: 'Master Discourse',
    badgePrimary: false,
    rating: '4.8',
    reviews: '4.1k',
    title: 'The Book of Secrets',
    description:
      'Osho on 112 Meditation Techniques from the Vigyan Bhairav Tantra: modern inquiries into direct breath, sensory withdrawal, and voidness.',
    meta1: '420 Pages',
    meta1Icon: 'auto_stories',
    meta2: 'Osho Discourses',
    meta3: 'Vigyan Bhairava Exegesis',
    category: 'Discourses',
    chip: 'Osho Discourses',
  },
  {
    id: 'ec-4',
    slug: 'freedom-from-the-known',
    icon: 'cognition',
    badge: 'Inquiry',
    badgePrimary: false,
    rating: '4.9',
    reviews: '5.6k',
    title: 'Freedom from the Known',
    description:
      'J. Krishnamurti explores how to unburden the mind from psychological conditioning, accumulated fear, and the dualistic trap of observer and observed.',
    meta1: '128 Pages',
    meta1Icon: 'auto_stories',
    meta2: 'J. Krishnamurti Foundation',
    meta3: 'Philosophical Synthesis',
    category: 'Discourses',
    chip: 'J. Krishnamurti',
  },
  {
    id: 'ec-5',
    slug: 'patanjali-yoga-sutras',
    icon: 'self_improvement',
    badge: 'Commentary',
    badgePrimary: false,
    rating: '4.8',
    reviews: '2.7k',
    title: 'Celebrating Silence',
    description:
      'Gurudev Sri Sri Ravi Shankar on quietude, dealing with turbulent emotion, dispassion, and finding peace amid modern societal demands.',
    meta1: '210 Pages',
    meta1Icon: 'auto_stories',
    meta2: 'Art of Living Library',
    meta3: 'Weekly Intimate Excerpts',
    category: 'Meditations',
    chip: 'Gurudev Sri Sri Ravi Shankar',
  },
  {
    id: 'ec-6',
    slug: 'mandukya-upanishad',
    icon: 'wb_sunny',
    badge: 'Upanishad',
    badgePrimary: false,
    rating: '5.0',
    reviews: '6.4k',
    title: 'Mandukya Upanishad',
    description:
      'The shortest yet most potent Upanishad elucidating the four states of consciousness (Jagrat, Swapna, Sushupti, Turiya) through the sacred syllable AUM.',
    meta1: '12 Verses',
    meta1Icon: 'format_list_numbered',
    meta2: 'Atharva Veda',
    meta3: 'Includes Gaudapada Karika Notes',
    category: 'Scriptures',
    chip: 'Hindu Scriptures',
  },
];

export const WISDOM_TREATISES: TreatiseItem[] = [
  {
    id: 'wt-1',
    badgePrimary: 'Featured',
    badgePrimaryStyle: 'featured',
    badgeSecondary: 'Transcript',
    title: 'Freedom from the Known',
    description:
      'J. Krishnamurti at Saanen • Authentic recorded transcripts on unwinding psychological conditioning and living with naked perception.',
    rating: '4.9',
    reviewsCount: '1,840 seekers reviewed',
    durationOrModules: '18 min read',
    actionType: 'read',
    targetSlug: 'freedom-from-the-known',
  },
  {
    id: 'wt-2',
    badgePrimary: 'New',
    badgePrimaryStyle: 'new',
    badgeSecondary: 'Discourse',
    title: 'The Supreme Self-Knowledge',
    description:
      'Ashtavakra Gita Commentary • An uncompromising dialogue between Sage Ashtavakra and King Janaka on instantaneous liberation and non-duality.',
    rating: '4.8',
    reviewsCount: '2,410 seekers reviewed',
    durationOrModules: '42 min audio',
    actionType: 'listen',
    targetSlug: 'ashtavakra-gita',
  },
  {
    id: 'wt-3',
    badgePrimary: 'Popular',
    badgePrimaryStyle: 'popular',
    badgeSecondary: 'Article',
    title: 'Wisdom for Daily Living',
    description:
      'Gurudev Sri Sri Ravi Shankar on translating profound stillness into ordinary domestic relationships and purposeful worldly action.',
    rating: '5.0',
    reviewsCount: '3,950 seekers reviewed',
    durationOrModules: '12 min read',
    actionType: 'read',
    targetSlug: 'bhagavad-gita',
  },
  {
    id: 'wt-4',
    badgePrimary: 'Classic',
    badgePrimaryStyle: 'classic',
    badgeSecondary: 'Series',
    title: 'The Mystery of Being',
    description:
      'Upanishad Masterclass • Deep immersion through the Mandukya, Katha, and Chandogya Upanishads, elucidating the four states of consciousness.',
    rating: '4.9',
    reviewsCount: '5,110 seekers reviewed',
    durationOrModules: '8 Modules',
    actionType: 'explore',
    targetSlug: 'mandukya-upanishad',
  },
];
