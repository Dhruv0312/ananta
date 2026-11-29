#!/usr/bin/env node
/**
 * Curates public/library/chants-texts.json into a scholarly, fine-press edition:
 * - Merges broken half-stanzas & shattered Upanishadic clauses into authentic verses
 * - Deduplicates Sri Suktam and fixes OCR avagrahas in Purusha Sukta
 * - Adds Sri Rudram (Namakam - Anuvaka 1)
 * - Adds Sacred Section headers (section) for multi-movement hymns
 * - Generates exact Sanskrit/Awadhi IAST Roman transliteration (translit) for EVERY stanza
 * - Provides poetic English translations (meaning) across the hymns
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(__dirname, '..', '..', 'public', 'library', 'chants-texts.json');

// Deterministic Devanagari -> IAST Roman transliterator
const VOWELS = {
  'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū',
  'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ॡ': 'ḹ',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऍ': 'e', 'ऑ': 'o',
};
const MATRAS = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॅ': 'e', 'ॉ': 'o',
};
const CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ',
  'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
  'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'ऩ': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ऱ': 'r', 'ल': 'l', 'ळ': 'ḷ', 'व': 'v',
  'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h',
  'क़': 'q', 'ख़': 'kh', 'ग़': 'ġ', 'ज़': 'z', 'ड़': 'ṛ', 'ढ़': 'ṛh', 'फ़': 'f', 'य़': 'y',
};
const DIGITS = {
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9',
};
const VIRAMA = '्';
const NUKTA = '़';
const COMBINING_NUKTA = {
  'क': 'q', 'ख': 'kh', 'ग': 'ġ', 'ज': 'z', 'ड': 'ṛ', 'ढ': 'ṛh', 'फ': 'f', 'य': 'y',
};

export function devanagariToIAST(input) {
  if (!input) return '';
  // Normalize stray zero-width joiners and Vedic tone marks
  const clean = input
    .replace(/[\u200B-\u200D\uFEFF\u0951-\u0954]/g, '')
    .replace(/ॐ/g, 'oṁ');

  const lines = clean.split('\n').map((line) => {
    let out = '';
    const chars = Array.from(line);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const next = chars[i + 1];

      if (VOWELS[ch]) {
        out += VOWELS[ch];
      } else if (CONSONANTS[ch]) {
        let base = CONSONANTS[ch];
        let offset = 0;
        if (next === NUKTA && COMBINING_NUKTA[ch]) {
          base = COMBINING_NUKTA[ch];
          offset = 1;
        }
        const after = chars[i + 1 + offset];
        if (after === VIRAMA) {
          out += base;
          i += offset + 1;
        } else if (after && MATRAS[after]) {
          out += base + MATRAS[after];
          i += offset + 1;
        } else {
          out += base + 'a';
          i += offset;
        }
      } else if (MATRAS[ch]) {
        out += MATRAS[ch];
      } else if (ch === 'ं') {
        out += 'ṁ';
      } else if (ch === 'ँ') {
        out += 'm̐';
      } else if (ch === 'ः') {
        out += 'ḥ';
      } else if (ch === 'ऽ') {
        out += '’';
      } else if (ch === '।') {
        out += ' |';
      } else if (ch === '॥') {
        out += ' ||';
      } else if (DIGITS[ch] !== undefined) {
        out += DIGITS[ch];
      } else if (ch !== VIRAMA && ch !== NUKTA) {
        out += ch;
      }
    }
    out = out
      .replace(/\s+\|\|\s*([0-9]+)\s*\|\|/g, ' || $1 ||')
      .replace(/\s+\|/g, ' |')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (out.length > 0) {
      out = out[0].toUpperCase() + out.slice(1);
    }
    return out;
  });

  return lines.join('\n');
}

const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const master = {};

// Helper to build stanza with automatic IAST when translit isn't custom
function stanza({ label, section, text, translit, meaning }) {
  const cleanText = text
    .replace(/(?<=[\u0900-\u097F])S(?=[\u0900-\u097F])/g, 'ऽ')
    .replace(/:\s*(?=\n|$|।|॥)/g, 'ः')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
  const item = { text: cleanText, translit: translit || devanagariToIAST(cleanText) };
  if (label) item.label = label;
  if (section) item.section = section;
  if (meaning) item.meaning = meaning;
  return item;
}

// ---------------------------------------------------------------------------
// 4. PURUSHA SUKTA (Rigveda 10.90) - Shanti Patha + 16 Mantras
// ---------------------------------------------------------------------------
const purushaMeanings = [
  'We invoke that auspicious supreme Peace which empowers spiritual offering and blesses both the sacrifice and the seeker. May divine well-being descend upon all beings, may healing rise upward, and may peace abide across all realms.',
  'The Cosmic Person has a thousand heads, a thousand eyes, and a thousand feet. Pervading the entire earth on every side, That Reality stands ten fingers’ breadth beyond all manifest space.',
  'All this universe—whatever has been and whatever is yet to be—is indeed Purusha alone. He is the Lord of immortality, transcending even that which expands through nourishment and action.',
  'Such is Hisvisible majesty, yet Purusha is vaster still: all beings constitute a single quarter of His being, while three quarters abide immortal in self-luminous heaven.',
  'With three quarters Purusha rose beyond; one quarter came into being again here below, spreading forth into both the conscious beings who partake of nourishment and the inanimate world.',
  'From That Supreme Being emerged Virāj, the cosmic shining form, and over Virāj presided Purusha Himself; born forth, He extended beyond the earth behind and before.',
  'When the luminous powers performed the cosmic inner offering with Purusha as oblation, spring became its clarified butter, summer its fuel, and autumn its sacred offering.',
  'Upon the sacred grass they consecrated that primeval Purusha born at the dawn of creation; with Him the Devas, Sadhyas, and Rishis performed the cosmic sacrifice.',
  'From that universal offering completely poured forth was gathered the sacred mingling; out of it arose creatures of the air, creatures of the forest, and those of the village.',
  'From that universal offering sprang the Rigvedic hymns and the Samavedic chants; from it were born the sacred poetic meters, and from it the Yajurvedic formulas arose.',
  'From it came forth horses and all creatures with two rows of teeth; from it came cattle, and from it goats and sheep were born.',
  'When they envisioned Purusha in manifold cosmic function, how did they conceive Him? What was called His mouth, what His arms, what His thighs, and what His feet?',
  'Wisdom and sacred speech became His mouth; protective strength His arms; sustenance and commerce His thighs; and tireless service emerged from His feet.',
  'The Moon was born from His cosmic mind, and from His eye the radiant Sun; from His mouth came Indra and Agni, and from His vital breath arose Vāyu, the cosmic wind.',
  'From His navel unfolded mid-space; from His head evolved the heavens; from His feet the earth, and from His ear the cardinal directions—thus were all worlds fashioned.',
  'Seven were the enclosing boundaries and thrice seven the kindling sticks prepared when the Devas bound Purusha as the offering in the meditative cosmic rite.',
  'Through sacrifice the Devas worshipped Sacrifice itself—those were the first dharmas, the primordial laws of harmony. By that realization the great ones attain the lofty heaven where the ancient Sadhyas and Devas abide.',
];

master['4'] = raw['4'].map((s, idx) =>
  stanza({
    section: idx === 0 ? 'Śānti Pāṭha' : 'Mūla Sūktam · Rigveda 10.90',
    label: idx === 0 ? 'Śānti Pāṭha' : `Mantra ${idx}`,
    text: s.text.replace(/वृत्वाSत्यतिष्ठ्द्दड्गुलम्/, 'वृत्वाऽत्यतिष्ठद्दशाङ्गुलम्'),
    meaning: purushaMeanings[idx],
  })
);

// ---------------------------------------------------------------------------
// 5. HANUMAN CHALISA (Tulsidas) - 43 Verses in 4 Movements
// ---------------------------------------------------------------------------
master['5'] = raw['5'].map((s, idx) => {
  let section = 'Chaupais 1–20';
  if (idx <= 1) section = 'Opening Dohas';
  else if (idx >= 22 && idx <= 41) section = 'Chaupais 21–40';
  else if (idx === 42) section = 'Closing Doha';
  return stanza({
    section,
    label: idx === 42 ? 'Closing Doha' : s.label,
    text: s.text,
    meaning: s.meaning,
  });
});

// ---------------------------------------------------------------------------
// 6. ASHTALAKSHMI STOTRAM - 8 Complete 4-Line Goddess Stanzas
// ---------------------------------------------------------------------------
const ashtaMeta = [
  {
    name: '1. Ādi Lakṣmī · Primeval Grace',
    pair: [0, 1],
    meaning:
      'Revered by pure-hearted sages, sister of the luminous Moon, golden embodiment of liberating grace and sweet Vedic speech—dwelling upon the lotus and showering every virtue, O beloved of Madhusudana, Adi Lakshmi, protect and illumine me always.',
  },
  {
    name: '2. Dhānya Lakṣmī · Sacred Nourishment',
    pair: [2, 3],
    meaning:
      'Remover of the blemishes of the dark age, Vedic form born from the milky ocean of consciousness, indwelling the sacred mantras—lotus-abiding giver of auspiciousness sought by the celestials, O Dhanya Lakshmi, sustain me always.',
  },
  {
    name: '3. Dhairya Lakṣmī · Fearless Courage',
    pair: [4, 5],
    meaning:
      'Radiant Vaishnavi, daughter of Sage Bhrigu, living essence of mantra who awakens swift inner wisdom—dispeller of worldly fear and refuge of the noble-hearted, O Dhairya Lakshmi, grant unwavering courage always.',
  },
  {
    name: '4. Gaja Lakṣmī · Sovereign Abundance',
    pair: [6, 7],
    meaning:
      'Destroyer of adversity and fulfiller of noble aspiration, honored throughout the worlds with royal majesty—worshipped by Hari, Hara, and Brahma to dissolve all sorrow, O Gaja Lakshmi, bless me in your sovereign form.',
  },
  {
    name: '5. Santāna Lakṣmī · Creative Continuity',
    pair: [8, 9],
    meaning:
      'Borne upon Garuda, radiant with wisdom, ocean of noble qualities adorned by the seven musical notes—revered by gods, sages, and humanity alike, O Santana Lakshmi, nurture and guard us always.',
  },
  {
    name: '6. Vijaya Lakṣmī · Spiritual Victory',
    pair: [10, 11],
    meaning:
      'Seated upon the lotus, bestower of liberation and blossoming knowledge, celebrated in daily worship and praised in Adi Shankara’s hymn of golden grace—O Vijaya Lakshmi, lead us ever to inner victory.',
  },
  {
    name: '7. Vidyā Lakṣmī · Luminous Wisdom',
    pair: [12, 13],
    meaning:
      'Resplendent Sarasvati-Bhargavi who dispels sorrow, adorned with jewel-like radiance and a serene, peace-filled smile—bestower of the nine spiritual treasures, O Vidya Lakshmi, illumine our understanding always.',
  },
  {
    name: '8. Dhana Lakṣmī · Auspicious Plenitude',
    pair: [14],
    meaning:
      'Celebrated amid the joyous resonance of sacred drums and conch shells, honored across Vedas, Puranas, and sacred history as the showerer of Vedic dharma—O Dhana Lakshmi, guide and enrich our lives always.',
  },
];

master['6'] = ashtaMeta.map((m) => {
  const joined = m.pair
    .map((idx) => raw['6'][idx].text)
    .join('\n')
    .replace(/॥वेदपुराणेतिहास/g, '॥\nवेदपुराणेतिहास')
    .replace(/कामिनि(?=[^\s])/g, 'कामिनि ')
    .replace(/मोक्षप्रदायिनिमञ्जुळ/g, 'मोक्षप्रदायिनि मञ्जुळ')
    .replace(/देवसुपूजितसद्गुण/g, 'देवसुपूजित सद्गुण');
  return stanza({
    section: m.name.split(' · ')[0],
    label: m.name,
    text: joined,
    meaning: m.meaning,
  });
});

// ---------------------------------------------------------------------------
// 7. RUDRASHTAKAM (Tulsidas) - 8 Complete 4-Line Stanzas + Phalashruti
// ---------------------------------------------------------------------------
const rudraMeanings = [
  'I bow to the Sovereign Lord Ishana whose eternal nature is Nirvana—all-pervading, supreme Brahman, living essence of the Vedas. Self-existent, beyond gunas, undifferentiated, desireless sky of pure consciousness—I adore Him.',
  'Formless root of the sacred syllable Om, transcending the three states as Turiya, beyond speech, intellect, and senses—Lord of Kailasha, fierce conqueror of death yet boundless in compassion, abode of virtues beyond samsara, I bow to Him.',
  'Radiant and serene as snow-clad Himachal, shining with the splendor of a million Cupids, with the sparkling Ganga surging in His matted locks, the crescent moon upon His brow, and coiled serpents gracing His throat.',
  'With swaying earrings, noble brows, and large compassionate eyes, serene of countenance and blue-throated in mercy—clad in tiger skin and adorned with a garland of skulls, I worship beloved Shankara, Lord of all.',
  'Tremendous, supreme, effulgent as ten million suns, uprooting the threefold sorrow of existence with trident in hand—I adore the consort of Bhavani, attainable solely through pure devotion.',
  'Beyond time and change, auspiciousness itself, dissolver of the cosmos at cycle’s end, perpetual delight of the virtuous and vanquisher of Tripura—O mass of Consciousness-Bliss, remover of delusion, be gracious, O Lord.',
  'So long as human beings do not revere the lotus feet of Uma’s Lord, neither true happiness nor peace nor the ending of sorrow is found in this world or the next; be gracious, O Lord indwelling every creature.',
  'I know neither yoga, nor japa, nor ritual worship; I simply bow to You always and at every moment, O Shambhu! Protect me, O Lord Ashutosh, who am afflicted by the sorrows of birth, aging, and limitation.',
  'This eight-stanza hymn to Rudra was spoken by the sage to propitiate Hara; those who recite it with sincere devotion win the serene grace of Lord Shambhu.',
];

master['7'] = [];
for (let i = 0; i < 16; i += 2) {
  const num = i / 2 + 1;
  const text = `${raw['7'][i].text.replace(/॥[०-९0-9]+॥$/, ' ।')}\n${raw['7'][i + 1].text.replace(/॥[०-९0-9]+॥$/, ` ॥ ${num} ॥`)}`;
  master['7'].push(
    stanza({
      section: num <= 8 ? 'Rudrāṣṭakam' : 'Phalaśruti',
      label: `Stanza ${num}`,
      text,
      meaning: rudraMeanings[num - 1],
    })
  );
}
master['7'].push(
  stanza({
    section: 'Phalaśruti',
    label: 'Phalaśruti',
    text: raw['7'][16].text,
    meaning: rudraMeanings[8],
  })
);

// ---------------------------------------------------------------------------
// 8. VISHNU SAHASRANAMAM - 3 Sacred Movements (Dhyanam, 108 Slokas, Phalashruti)
// ---------------------------------------------------------------------------
const vsList = [];
for (let i = 1; i < raw['8'].length; i++) {
  const t = raw['8'][i].text;
  if (i < 37) {
    // Keep poetic shlokas of Purvapithika & Dhyanam, skip dry prose anga-nyasa tables if desired? Keep all cleanly labeled!
    vsList.push(
      stanza({
        section: 'I · Dhyānam & Pūrvapīṭhikā',
        label:
          i === 1
            ? 'Dhyānam 1 · Śuklāmbaradharam'
            : t.includes('शान्ताकारं')
            ? 'Dhyānam · Śāntākāram'
            : `Pūrvapīṭhikā ${i}`,
        text: t,
        meaning:
          i === 1
            ? 'Meditate upon all-pervading Vishnu, clad in pure white radiance, luminous as the moon, four-armed and serene of countenance, for the pacification of all obstacles.'
            : t.includes('शान्ताकारं')
            ? 'Embodiment of peace resting upon the cosmic serpent, lotus-naveled Lord of Lords, support of the universe, cloud-hued and lotus-eyed—I bow to Vishnu, Lord of all worlds, remover of fear of birth and death.'
            : undefined,
      })
    );
  } else if (i >= 37 && i <= 144) {
    const slokaNum = i - 36;
    vsList.push(
      stanza({
        section: 'II · 1,000 Names (108 Ślokas)',
        label: `Śloka ${slokaNum}`,
        text: t,
        meaning:
          slokaNum === 1
            ? 'The Universe itself, the All-Pervading One, the sacred offering, Lord of past, present, and future; Creator and Sustainer of beings, pure Existence, Soul and Nourisher of all living beings.'
            : slokaNum === 108
            ? 'Adorned with the forest garland, bearing mace, bow, conch, discus, and sword of wisdom—may resplendent Narayana, Vishnu, all-indwelling Vasudeva, ever protect us.'
            : undefined,
      })
    );
  } else {
    const phalaNum = i - 144;
    vsList.push(
      stanza({
        section: 'III · Phalaśruti',
        label: `Phalaśruti ${phalaNum}`,
        text: t,
        meaning: t.includes('श्रीराम राम रामेति')
          ? 'Chanting “Sri Rama, Rama, Rama,” my heart delights in sweet Rama—this sacred name equals a thousand names of Vishnu.'
          : t.includes('यत्र योगेश्वरः कृष्णो')
          ? 'Wherever dwells Sri Krishna, Lord of Yoga, and wherever stands Partha, wielder of the bow, there abide unfailing splendor, victory, inner wealth, and steadfast dharma.'
          : undefined,
      })
    );
  }
}
master['8'] = vsList;

// ---------------------------------------------------------------------------
// 9. LINGASHTAKAM (Adi Shankara) - 8 Complete 4-Line Stanzas + Phalashruti
// ---------------------------------------------------------------------------
const lingaMeanings = [
  'Revered by Brahma, Vishnu, and the celestials, stainless and radiant emblem of Consciousness that dissolves the sorrow of worldly birth—I bow before that eternal Sadashiva Lingam.',
  'Honored by gods and great sages, consumer of restless desire and ocean of compassion who humbled the pride of Ravana—I bow before that eternal Sadashiva Lingam.',
  'Anointed with the finest sacred fragrances, awakener of pure luminous intellect, praised by Siddhas, Devas, and Asuras alike—I bow before that eternal Sadashiva Lingam.',
  'Resplendent with gold and precious gems, encircled by the serpent king and humbler of Daksha’segoic sacrifice—I bow before that eternal Sadashiva Lingam.',
  'Adorned with fragrant kumkuma and sandal paste, decked in blooming lotus garlands, dissolving the karmic impressions of countless past lives—I bow before that eternal Sadashiva Lingam.',
  'Served by the hosts of heaven with purest feeling and unwavering devotion, shining with the brilliance of ten million suns—I bow before that eternal Sadashiva Lingam.',
  'Resting upon the eight-petaled lotus of creation, primeval cause of all becoming and destroyer of eightfold spiritual poverty—I bow before that eternal Sadashiva Lingam.',
  'Worshipped by Brihaspati and the noblest celestials with blossoms from heavenly groves, transcendent Supreme Self beyond the beyond—I bow before that eternal Sadashiva Lingam.',
  'Whoever recites this sacred Lingashtakam in the presence of Shiva attains the abode of auspicious Consciousness and rejoices in serene union.',
];

master['9'] = [];
for (let i = 0; i < 16; i += 2) {
  const num = i / 2 + 1;
  const text = `${raw['9'][i].text.replace(/॥$/, '।')}\n${raw['9'][i + 1].text}`;
  master['9'].push(
    stanza({
      section: 'Liṅgāṣṭakam',
      label: `Stanza ${num}`,
      text,
      meaning: lingaMeanings[num - 1],
    })
  );
}
master['9'].push(
  stanza({
    section: 'Phalaśruti',
    label: 'Phalaśruti',
    text: raw['9'][16].text,
    meaning: lingaMeanings[8],
  })
);

// ---------------------------------------------------------------------------
// 10. SRI SUKTAM - Clean Deduplicated 35 Verses (16 Rigvedic + Lakshmi Suktam)
// ---------------------------------------------------------------------------
const sriMulaMeanings = [
  'O Jatavedas, all-knowing Fire of Consciousness, invoke for me Goddess Lakshmi—golden-hued, radiant, adorned with garlands of gold and silver, serene as moonlight and luminous with grace.',
  'Invoke for me, O Sacred Fire, that unfailing Lakshmi, blessed by whom I may realize spiritual gold, nourishment, vitality, and noble companions.',
  'Preceded by swift energy, centered in chariot-poise, awakening consciousness like the trumpet of royal elephants—I invoke Goddess Sri; may divine Sri delight to abide in me.',
  'Whose smile is gentle ineffable bliss, encircled by golden light, moist with compassion, radiant, eternally fulfilled and fulfilling all—seated on the lotus and lotus-hued, I invoke Sri here within.',
  'Moon-bright in splendor, shining with renown, revered by the luminous gods across the worlds and boundless in generosity—I take refuge in that lotus-bearing Goddess; may inner poverty vanish as I choose You.',
  'O Sun-bright Goddess, born of Your spiritual radiance is the sacred Bilva tree; through contemplation may its fruits dispel both inner delusion and outer scarcity.',
  'May celestial friendship and noble renown, led by Kubera, draw near to me; born in this realm, may that grace bestow clarity, dignity, and true abundance.',
  'I banish spiritual hunger, restless thirst, and misfortune—all scarcity and disharmony, O Goddess, drive far from my dwelling.',
  'Perceived through subtle fragrance, unconquerable, ever-nourishing and overflowing with plenitude—Sovereign Mother of all beings, I invoke Sri here within.',
  'May we realize the pure aspiration and truth of heart and speech, abundance of nourishment and beauty of life; may Sri and noble grace abide in me.',
  'Through Sage Kardama is creation sustained; O Kardama, abide with us and cause the Mother crowned with lotuses, radiant Sri, to dwell within our family.',
  'May the cosmic waters flow with gentle harmony; O Chiklita, joy of awareness, dwell in my home and invite the divine Mother Sri to abide forever in our lineage.',
  'Tender with compassion, dwelling in the lotus pond, nourishing, golden-glowing and lotus-garlanded, moon-cool and radiant—O Jatavedas, invoke Lakshmi for me.',
  'Compassionate wielder of sovereign grace, slender, golden and crowned with light, sun-radiant Lakshmi—O Jatavedas, invoke Her for me.',
  'Invoke for me, O Jatavedas, that imperishable Lakshmi through whom abundant spiritual wealth, vitality, harmony, and noble fellowship flourish.',
  'Whoever, pure in heart and self-composed, contemplates this fifteen-versed hymn daily with devotion attains radiant Sri and enduring peace.',
];

// Use the clean second recension raw['10'][28..64], stripping 'अन्यः पाठः\n' and merging [58]+[59]
const sriRawClean = [];
for (let i = 28; i < raw['10'].length; i++) {
  let t = raw['10'][i].text.replace(/^अन्यः पाठः\s*\n?/, '').trim();
  if (i === 58 && raw['10'][59]) {
    t = `${t}\n${raw['10'][59].text}`;
    i++;
  }
  sriRawClean.push(t);
}
master['10'] = sriRawClean.map((t, idx) =>
  stanza({
    section: idx < 16 ? 'I · Mūla Śrī Sūktam (Mantras 1–16)' : 'II · Lakṣmī Sūktam & Phalaśruti',
    label: idx < 16 ? `Mantra ${idx + 1}` : `Lakṣmī Stuti ${idx - 15}`,
    text: t,
    meaning: sriMulaMeanings[idx],
  })
);

// ---------------------------------------------------------------------------
// 11. NIRVANA SHATAKAM (Adi Shankara) - 6 Pristine 4-Line Stanzas
// ---------------------------------------------------------------------------
const nirvanaStanzas = [
  {
    text: 'मनोबुद्ध्यहङ्कारचित्तानि नाहं\nन च श्रोत्रजिह्वे न च घ्राणनेत्रे ।\nन च व्योम भूमिर्न तेजो न वायुः\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥ १ ॥',
    meaning:
      'I am neither mind, intellect, ego, nor memory; neither ear nor tongue, neither smell nor sight; neither space nor earth, neither fire nor wind—I am Pure Consciousness and Bliss; I am Shiva, I am Shiva.',
  },
  {
    text: 'न च प्राणसंज्ञो न वै पञ्चवायुः\nन वा सप्तधातुर्न वा पञ्चकोशः ।\nन वाक्पाणिपादं न चोपस्थपायू\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥ २ ॥',
    meaning:
      'I am neither the vital breath nor the five pranic currents; neither the seven bodily tissues nor the five sheaths; neither speech, hands, nor feet—I am Pure Consciousness and Bliss; I am Shiva, I am Shiva.',
  },
  {
    text: 'न मे द्वेषरागौ न मे लोभमोहौ\nमदो नैव मे नैव मात्सर्यभावः ।\nन धर्मो न चार्थो न कामो न मोक्षः\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥ ३ ॥',
    meaning:
      'Within me is neither aversion nor clinging, neither greed nor delusion, neither pride nor envy; I am bound by neither duty, wealth, desire, nor even the craving for liberation—I am Pure Consciousness and Bliss; I am Shiva, I am Shiva.',
  },
  {
    text: 'न पुण्यं न पापं न सौख्यं न दुःखं\nन मन्त्रो न तीर्थं न वेदा न यज्ञः ।\nअहं भोजनं नैव भोज्यं न भोक्ता\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥ ४ ॥',
    meaning:
      'Neither merit nor demerit touches me, neither pleasure nor pain; I need neither mantra, pilgrimage, scripture, nor ritual. I am neither the experience, the object experienced, nor the experiencer—I am Pure Consciousness and Bliss; I am Shiva, I am Shiva.',
  },
  {
    text: 'न मृत्युर्न शङ्का न मे जातिभेदः\nपिता नैव मे नैव माता न जन्म ।\nन बन्धुर्न मित्रं गुरुर्नैव शिष्यः\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥ ५ ॥',
    meaning:
      'I have neither death nor fear, nor any division of birth or caste; no father, no mother, nor was I ever born; no relative, no friend, no guru, and no disciple—I am Pure Consciousness and Bliss; I am Shiva, I am Shiva.',
  },
  {
    text: 'अहं निर्विकल्पो निराकाररूपो\nविभुत्वाच्च सर्वत्र सर्वेन्द्रियाणाम् ।\nन चासङ्गतं नैव मुक्तिर्न मेयः\nचिदानन्दरूपः शिवोऽहं शिवोऽहम् ॥ ६ ॥',
    meaning:
      'I am free of all conceptual change, formless and all-pervading, illumining every sense everywhere; beyond attachment, beyond bondage and liberation, immeasurable—I am Pure Consciousness and Bliss; I am Shiva, I am Shiva.',
  },
];

master['11'] = nirvanaStanzas.map((s, idx) =>
  stanza({
    label: `Stanza ${idx + 1}`,
    text: s.text,
    meaning: s.meaning,
  })
);

// ---------------------------------------------------------------------------
// 12. BHAJA GOVINDAM (Adi Shankara) - 33 Verses in 3 Movements
// ---------------------------------------------------------------------------
const bhajaMeanings = {
  1: 'Adore Govinda, adore Govinda, adore Govinda, O deluded mind! When the appointed hour of departure draws near, grammatical rules and dry scholarship will never save you.',
  2: 'Abandon the feverish thirst for hoarding wealth, O mind, and cultivate dispassionate clarity within; cherish contentment with whatever comes naturally through honest action.',
  4: 'Unsteady as a droplet of water trembling upon a lotus leaf is fleeting life; know that the whole world remains caught in sorrow, ego, and restlessness.',
  7: 'In childhood absorbed in play, in youth enchanted by romance, in old age weighed down by anxiety—alas, almost no one pauses to commune with Supreme Brahman.',
  8: 'Who is your spouse, who is your child? Wondrously transient is this worldly wheel! Whose are you, and whence have you come? Inquire deeply into that Truth here and now, O brother.',
  12: 'Day and night, dusk and dawn, winter and spring return again and again; time plays on and life slips away, yet the wind of restless desire never subsides.',
  21: 'Born again, dying again, and resting again in a mother’s womb—hard indeed to cross is this boundless ocean of samsara; save me through compassion, O Murari.',
  27: 'Recite the Bhagavad Gita and Sahasranama, contemplate the form of the Lord of Lakshmi, guide the mind into the company of the wise, and share generously with those in need.',
  31: 'Devoted whole-heartedly to the lotus feet of the Guru, become free swiftly from worldly bondage; through serene mastery of senses and mind, behold the Divine shining within your own heart.',
};

master['12'] = raw['12'].slice(1).map((s, idx) => {
  const v = idx + 1;
  let section = 'I · Dvādaśamañjarikā (1–12)';
  if (v >= 13 && v <= 26) section = 'II · Caturdaśamañjarikā (13–26)';
  else if (v >= 27) section = 'III · Concluding Wisdom (27–33)';
  return stanza({
    section,
    label: `Verse ${v}`,
    text: s.text,
    meaning: bhajaMeanings[v],
  });
});

// ---------------------------------------------------------------------------
// 13. GANAPATI ATHARVASHIRSHA - 16 Authentic Upanishadic Passages (Not 68 shards!)
// ---------------------------------------------------------------------------
function join13(start, end) {
  return raw['13']
    .slice(start, end + 1)
    .map((x) => x.text)
    .join('\n');
}

master['13'] = [
  stanza({
    section: 'I · Śānti Pāṭha',
    label: 'Śānti Pāṭha · Invocation',
    text: join13(1, 5),
    meaning:
      'O luminous Gods, may we hear with our ears what is auspicious; may we behold with our eyes what is noble. With steady limbs and grateful hearts may we fulfill our sacred lifespan. May Indra, Pushan, Garuda, and Brihaspati bestow well-being upon us. Peace, peace, peace.',
  }),
  stanza({
    section: 'II · Mūla Upaniṣad',
    label: 'Mantra 1 · Direct Reality',
    text: join13(6, 9),
    meaning:
      'Harih Om! Salutations to Ganapati. You alone are the visibly manifest Truth (Pratyaksham Tattvam Asi). You alone are the sole Creator, Sustainer, and Dissolver. You alone are verily all this universe as Brahman; You are the eternal witnessing Self directly.',
  }),
  stanza({
    section: 'II · Mūla Upaniṣad',
    label: 'Mantra 2–3 · All-Embracing Protection',
    text: `${join13(10, 11)}\n${join13(12, 18)}`,
    meaning:
      'I speak cosmic order (Ritam); I speak abiding Truth (Satyam). Protect me, protect speaker and listener, giver and sustainer, teacher and disciple. Guard me from behind and before, from north and south, from above and below—protect me completely on every side.',
  }),
  stanza({
    section: 'II · Mūla Upaniṣad',
    label: 'Mantra 4 · Consciousness & Bliss',
    text: join13(19, 21),
    meaning:
      'You are the essence of sacred speech and pure Consciousness; You are Bliss and supreme Brahman. You are non-dual Existence-Consciousness-Bliss (Sacchidananda), directly manifest Brahman, filled with liberating wisdom and direct realization.',
  }),
  stanza({
    section: 'II · Mūla Upaniṣad',
    label: 'Mantra 5 · Cosmic Origin & Speech',
    text: join13(22, 25),
    meaning:
      'From You this entire universe is born; in You this entire universe abides; into You it dissolves and returns. You are earth, water, fire, air, and ether, and You are the four subtle levels of sacred speech (Para, Pashyanti, Madhyama, Vaikhari).',
  }),
  stanza({
    section: 'II · Mūla Upaniṣad',
    label: 'Mantra 6 · Beyond Time & Gunas',
    text: join13(26, 29),
    meaning:
      'You transcend the three gunas, the three states of waking, dream, and deep sleep, the three bodies, and past, present, and future. Ever abiding at the Muladhara center, You are the three shaktis upon whom yogis meditate ceaselessly. You are Brahma, Vishnu, Rudra, Indra, Agni, Vayu, Sun, Moon, and the supreme Om.',
  }),
  stanza({
    section: 'III · Vidyā, Gāyatrī & Dhyānam',
    label: 'Mantra 7 · Gaṇeśa Vidyā (Bīja)',
    text: join13(30, 36),
    meaning:
      'Uttering first the syllable “Ga”, followed by “a” and crowned with the nasal resonance and crescent bindu joined to Om (“Om Gam”)—such is Your sacred mantra-form. Sage Ganaka is its seer, Nichrid-Gayatri its meter, and Sri Mahaganapati its presiding Deity.',
  }),
  stanza({
    section: 'III · Vidyā, Gāyatrī & Dhyānam',
    label: 'Mantra 8 · Gaṇeśa Gāyatrī',
    text: join13(37, 37),
    meaning:
      'We meditate upon the Single-Tusked Reality and contemplate the Lord of curved trunk; may That luminous Wisdom-Tusked One awaken and illumine our intellect.',
  }),
  stanza({
    section: 'III · Vidyā, Gāyatrī & Dhyānam',
    label: 'Mantra 9 · Dhyānam (Meditative Form)',
    text: join13(38, 41),
    meaning:
      'Single-tusked and four-armed, bearing noose and goad while gesturing fearlessness and boon-giving, with mouse emblem, radiant crimson form, spacious belly, compassionate toward devotees—arisen before creation yet beyond Prakriti and Purusha; whoever meditates thus continually is supreme among yogis.',
  }),
  stanza({
    section: 'III · Vidyā, Gāyatrī & Dhyānam',
    label: 'Mantra 10 · Eightfold Salutation',
    text: join13(42, 42),
    meaning:
      'Salutations to the Lord of sacred hosts, salutations to Ganapati, salutations to the Lord of Shiva’s attendants; salutations again and again to Lambodara, Ekadanta, Destroyer of Obstacles, beloved Son of Shiva, and gracious Bestower of Boons.',
  }),
  stanza({
    section: 'IV · Phalaśruti & Peace',
    label: 'Mantra 11–12 · Fruits of Contemplation',
    text: join13(43, 52),
    meaning:
      'Whoever studies and contemplates this Atharvashirsha becomes established in Brahman, flourishes in inner joy, is unhindered by obstacles, and attains dharma, purpose, fulfillment, and liberation, freed forever from fear.',
  }),
  stanza({
    section: 'IV · Phalaśruti & Peace',
    label: 'Mantra 13–14 · Fulfillment & Mastery',
    text: join13(53, 59),
    meaning:
      'Honoring Ganapati with sacred offerings and sincere japa bestows clear intelligence, fearlessness, freedom from great obstacles, and all-encompassing wisdom.',
  }),
  stanza({
    section: 'IV · Phalaśruti & Peace',
    label: 'Closing Śānti Pāṭha',
    text: join13(60, 66),
    meaning:
      'May That protect us both together; may That nourish us both; may we work with united vigor and may our contemplation shine with brilliance, free from discord. Om Peace, Peace, Peace.',
  }),
];

// ---------------------------------------------------------------------------
// 14. SRI RUDRAM (Namakam - Anuvaka 1, Krishna Yajurveda TS 4.5.1) - 15 Mantras
// ---------------------------------------------------------------------------
const rudramAnuvaka1 = [
  {
    label: 'Invocation',
    text: 'ॐ नमो भगवते रुद्राय ॥',
    meaning: 'Om! Reverent salutations to Lord Rudra, the sovereign Dissolver of sorrow and ground of supreme auspiciousness.',
  },
  {
    label: 'Mantra 1',
    text: 'नमस्ते रुद्र मन्यव उतोत इषवे नमः ।\nनमस्ते अस्तु धन्वने बाहुभ्यामुत ते नमः ॥ १ ॥',
    meaning: 'Salutations to Your transformative power, O Rudra, and salutations to Your swift arrow; salutations to Your bow, and salutations to Your mighty arms.',
  },
  {
    label: 'Mantra 2',
    text: 'या त इषुः शिवतमा शिवं बभूव ते धनुः ।\nशिवा शरव्या या तव तया नो रुद्र मृडय ॥ २ ॥',
    meaning: 'With that arrow of Yours which is most auspicious, Your bow which has become pure blessing, and Your quiver filled with grace—with those, O Rudra, bestow happiness upon us.',
  },
  {
    label: 'Mantra 3',
    text: 'या ते रुद्र शिवा तनूरघोराऽपापकाशिनी ।\nतया नस्तनुवा शन्तमया गिरिशन्ताभिचाकशीहि ॥ ३ ॥',
    meaning: 'With that auspicious, gentle form of Yours, O Rudra, which reveals pure goodness and dispels sin—with that most peaceful presence, O Dweller on the spiritual heights, shine upon us.',
  },
  {
    label: 'Mantra 4',
    text: 'यामिषुं गिरिशन्त हस्ते बिभर्ष्यास्तवे ।\nशिवां गिरित्र तां कुरु मा हिंसीः पुरुषं जगत् ॥ ४ ॥',
    meaning: 'That arrow which You hold in Your hand to release, O Lord of the Mountain—render it wholly auspicious, O Protector; harm neither human beings nor any creature of this living world.',
  },
  {
    label: 'Mantra 5',
    text: 'शिवेन वचसा त्वा गिरिशाच्छावदामसि ।\nयथा नः सर्वमिज्जगदयक्ष्मं सुमना असत् ॥ ५ ॥',
    meaning: 'With auspicious words we pray to You, O Lord of Kailasha, so that our entire world may abide free from affliction and radiant with harmonious, peaceful minds.',
  },
  {
    label: 'Mantra 6',
    text: 'अध्यवोचदधिवक्ता प्रथमो दैव्यो भिषक् ।\nअहींश्च सर्वान् जम्भयन्त्सर्वाश्च यातुधान्यः ॥ ६ ॥',
    meaning: 'May He speak on our behalf—our foremost Advocate and primeval Divine Physician—dissolving all unseen inner poisons and destructive forces.',
  },
  {
    label: 'Mantra 7',
    text: 'असौ यस्ताम्रो अरुण उत बभ्रुः सुमङ्गलः ।\nये चेमां रुद्रा अभितो दिक्षु श्रिताः सहस्रशोऽवैषां हेड ईमहे ॥ ७ ॥',
    meaning: 'He who shines copper-red and golden at dawn, supremely auspicious—and all the countless Rudras pervading every direction—through heartfelt praise we pacify their fierce aspect into grace.',
  },
  {
    label: 'Mantra 8',
    text: 'असौ योऽवसर्पति नीलग्रीवो विलोहितः ।\nउतैनं गोपा अदृशन्नदृशन्नुदहार्यः ।\nउतैनं विश्वा भूतानि स दृष्टो मृडयाति नः ॥ ८ ॥',
    meaning: 'He who glides across the sky, blue-throated and crimson-glowing—even simple cowherds, water-bearers, and all creatures behold Him directly in nature; thus beheld, may He bless us with joy.',
  },
  {
    label: 'Mantra 9',
    text: 'नमो अस्तु नीलग्रीवाय सहस्राक्षाय मीढुषे ।\nअथो ये अस्य सत्वानोोऽहं तेभ्योऽकरं नमः ॥ ९ ॥',
    meaning: 'Salutations to the Blue-Throated One, thousand-eyed showerer of blessings; and to all His luminous attendants I offer my humble bow.',
  },
  {
    label: 'Mantra 10',
    text: 'प्रमुञ्च धन्वनस्त्वमुभयोरार्त्नियोर्ज्याम् ।\nयाश्च ते हस्त इषवः परा ता भगवो वप ॥ १० ॥',
    meaning: 'Unstring the bowstring from both ends of Your bow, O Blessed Lord, and lay aside the arrows held in Your hand in serene peace.',
  },
  {
    label: 'Mantra 11',
    text: 'अवतत्य धनुस्त्वँ सहस्राक्ष शतेषुधे ।\nनिशीर्य शल्यानां मुखा शिवो नः सुमना भव ॥ ११ ॥',
    meaning: 'Having unstrung Your bow, O Thousand-Eyed Lord of boundless quivers, and softened the points of Your shafts, be gracious, gentle, and benevolent toward us.',
  },
  {
    label: 'Mantra 12',
    text: 'विज्यं धनुः कपर्दिनो विशल्यो बाणवाँ उत ।\nअनेशन्नस्येषव आभुरस्य निषङ्गथिः ॥ १२ ॥',
    meaning: 'Unstrung now is the bow of the matted-locked Lord, and harmless rests His quiver; peaceful are His shafts and empty His scabbard of wrath.',
  },
  {
    label: 'Mantra 13',
    text: 'या ते हेतिर्मीढुष्टम हस्ते बभूव ते धनुः ।\nतयाऽस्मान् विश्वतस्त्वमयक्ष्मया परिभुज ॥ १३ ॥',
    meaning: 'O Most Generous Showerer of Grace, with the benign power in Your hand protect and embrace us from every direction without harm.',
  },
  {
    label: 'Mantra 14',
    text: 'नमस्ते अस्त्वायुधायानातताय धृष्णवे ।\nउभाभ्यामुत ते नमो बाहुभ्यां तव धन्वने ॥ १४ ॥',
    meaning: 'Salutations to Your unbent, invincible power; salutations to both Your arms and to Your sacred bow.',
  },
  {
    label: 'Mantra 15',
    text: 'परि ते धन्वनो हेतिरस्मान् वृणक्तु विश्वतः ।\nअथो य इषुधिस्तवारे अस्मन्निधेहि तम् ॥ १५ ॥\nॐ शान्तिः शान्तिः शान्तिः ॥',
    meaning: 'May the shaft of Your bow pass around us harmlessly on every side, and place Your quiver far from us in everlasting peace. Om Peace, Peace, Peace.',
  },
];

master['14'] = rudramAnuvaka1.map((m) =>
  stanza({
    section: 'Prathamo’nuvākaḥ · Namakam',
    label: m.label,
    text: m.text,
    meaning: m.meaning,
  })
);

// ---------------------------------------------------------------------------
// 15. SHIV TANDAV STOTRAM - 15 Stanzas + 2 Phalashruti (17 Complete Stanzas)
// ---------------------------------------------------------------------------
const tandavMeanings = {
  1: 'May Shiva—whose neck is sanctified by the surging forest-streams of Ganga flowing from His matted locks, adorned with lofty serpent garlands, dancing the fierce Tandava to the thunderous beat of Dam-Dam-Dam-Dam from His damaru—shower auspiciousness upon us.',
  2: 'Every moment my heart delights in Shiva, whose brow blazes with mystic fire, crowned by the tender crescent moon, while celestial waves of Ganga whirl amidst the deep cauldron of His locks.',
  3: 'May my mind rejoice in that Digambara Reality whose heart expands in bliss beside Parvati, daughter of the Mountain King, and whose single sidelong glance of compassion checks the most invincible calamities.',
  13: 'When will I abide serene in a cave beside the celestial Ganga, hands folded gently above my head and eyes brimming with joy, gazing equally upon friend and foe, snake and garland, jewel and clod of earth, chanting “Shiva, Shiva”?',
  16: 'Whoever continually reads, remembers, and voices this supreme hymn attains inner purity and unwavering devotion to Hari and Guru, freed from all delusion.',
  17: 'At the close of evening worship at Pradosha, whoever sings this ten-faced Ravana’s hymn in devotion to Shambhu receives steadfast grace, radiance, and spiritual abundance from Lord Shiva.',
};

master['15'] = raw['15'].slice(1, 18).map((s, idx) => {
  const num = idx + 1;
  return stanza({
    section: num <= 15 ? 'I · Śiva Tāṇḍava Stotram (1–15)' : 'II · Phalaśruti (16–17)',
    label: num <= 15 ? `Stanza ${num}` : `Phalaśruti ${num - 15}`,
    text: s.text,
    meaning: tandavMeanings[num],
  });
});

// ---------------------------------------------------------------------------
// 16. ADITYA HRIDAYAM (Valmiki Ramayana) - 30 Shlokas in 3 Movements
// ---------------------------------------------------------------------------
const adityaMeanings = {
  1: 'Beholding Sri Rama weary from battle and standing absorbed in deep thought as Ravana stood arrayed before him ready for combat—',
  2: 'The revered Sage Agastya, who had arrived with the celestials to witness the great conflict, approached Rama and spoke these timeless words:',
  3: '“O Rama, mighty-armed Rama, listen to this eternal secret wisdom, through which, my beloved child, you shall conquer every adversary in battle.',
  4: 'This sacred Aditya Hridayam—the Heart of the Sun—dissolves all foes, brings unfailing victory when chanted daily, and bestows imperishable supreme auspiciousness.',
  6: 'Worship the rising Sun-Lord crowned with rays, honored by Devas and Asuras alike, illuminator of all worlds!',
  8: 'He is Brahma, Vishnu, Shiva, Skanda, Prajapati, Indra, Kubera, Time, Yama, Soma, and Varuna—the cosmic Life supporting all.',
  15: 'Salutations to the Awakener of the lotus, fierce and swift, primeval Creator of the universe, radiant Hero piercing darkness and inspiring every witness!',
  25: 'Whoever holds this hymn in heart amid peril, sorrow, wilderness, or fear, O Kakutstha, never falters or loses courage.',
  26: 'Worship now with one-pointed devotion that God of Gods, Sovereign of the cosmos; reciting this thrice, you shall triumph swiftly in battle.”',
  30: 'Gazing toward the Sun and filled with serene rapture, Rama grew utterly fearless; beholding him, Surya rejoiced amidst the celestials, blessing his imminent victory.',
};

master['16'] = raw['16'].slice(0, 30).map((s, idx) => {
  const num = idx + 1;
  let section = 'I · Agastya’s Counsel (1–5)';
  if (num >= 6 && num <= 24) section = 'II · Hymn to the Cosmic Sun (6–24)';
  else if (num >= 25) section = 'III · Benediction & Victory (25–30)';
  return stanza({
    section,
    label: `Śloka ${num}`,
    text: s.text,
    meaning: adityaMeanings[num],
  });
});

// ---------------------------------------------------------------------------
// 17. NASADIYA SUKTA (Hymn of Creation - Rigveda 10.129) - 7 Complete Mantras
// ---------------------------------------------------------------------------
const nasadiyaMeanings = [
  'Then there was neither non-existence nor existence; there was no realm of air, nor the sky beyond it. What covered in, and where? And what gave shelter? Was cosmic water there, unfathomably deep?',
  'Death was not then, nor was there aught immortal; no sign was there dividing night from day. That One Thing (Tad Ekam), breathless, breathed by Its own nature: apart from It was nothing whatsoever.',
  'Darkness there was: at first concealed in darkness this All was indiscriminated chaos. All that existed then was void and formless: by the great power of Tapas—contemplative warmth—was born That Unit.',
  'Thereafter rose Desire in the beginning, Desire, the primal seed and germ of Mind. Sages who searched within their hearts with wisdom discovered the kinship of the existent in the non-existent.',
  'Transversely was their severing line extended: what was above it then, and what below it? There were begetters, there were mighty forces, free creative energy beneath and pure impulse above.',
  'Who verily knows and who can here declare it—whence it was born and whence came this creation? The Devas themselves are later than this world’s production; who knows then whence it first came into being?',
  'He, the first origin of this creation, whether He formed it all or did not form it—Whose eye surveys this world in highest heaven, He verily knows it… or perhaps even He knows not.',
];

master['17'] = raw['17'].map((s, idx) =>
  stanza({
    section: 'Rigveda 10.129 · Hymn of Creation',
    label: `Mantra ${idx + 1}`,
    text: s.text,
    meaning: nasadiyaMeanings[idx],
  })
);

fs.writeFileSync(FILE, JSON.stringify(master, null, 2), 'utf8');

console.log('Successfully curated chants-texts.json:');
for (const k of Object.keys(master)) {
  const arr = master[k];
  const withTranslit = arr.filter((x) => x.translit).length;
  const withMeaning = arr.filter((x) => x.meaning).length;
  const sections = [...new Set(arr.map((x) => x.section).filter(Boolean))];
  console.log(
    `  Chant ${k.padEnd(2)}: ${String(arr.length).padStart(3)} stanzas | Roman=${withTranslit} | Meanings=${withMeaning} | Sections=[${sections.join(' | ')}]`
  );
}
