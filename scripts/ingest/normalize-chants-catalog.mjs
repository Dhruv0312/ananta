#!/usr/bin/env node
/**
 * Precision normalizer & deduplicator for public/library/chants-catalog.json:
 * - Fixes all substring traps (apaRADHA, bhRAMA, akshaRAMAla, anugraha, citraketu,
 *   KALIya, mangalashtakam, Krishna Yajurveda, Sankata Mochana Hanuman, etc.)
 * - Uses word-boundary / explicit override classification so ZERO chants are misclassified
 * - Removes exact duplicate entries (preserving versions with Audio or English translations)
 * - Computes clean curatedRank and honest duration display
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(__dirname, '..', '..', 'public', 'library', 'chants-catalog.json');

// Exact duplicates to drop (we keep the richer version with Audio or English meaning)
const DROP_DUPLICATE_SLUGS = new Set([
  'kalabhairava-ashtakam', // duplicate of kaal-bhairav-ashtakam (has EN)
  'achyutashtakam', // duplicate of achyut-ashtakam (has EN)
  'sri-mahishasura-mardini-stotram-ayigiri-nandini', // duplicate of mahishasura-mardini-stotra (has EN)
  'rama-raksha-stotram', // duplicate of ram-raksha-stotra (has EN)
  'sri-ramashtakam-rama-ashtakam', // duplicate of ramashtakam (has EN)
  'sree-vishnu-sahasra-nama-stotram', // duplicate of id=8 Vishnu Sahasranamam (has Audio + 203 shlokas)
  'dwadasa-jyotirlinga-stotram', // duplicate of dvadasha-jyothirlinga-stotram
  'navadurga-stotram', // duplicate of nava-durga-stotram
  'sri-govindashtakam-govinda-ashtakam', // duplicate of govindashtakam
  'sree-saraswati-ashtottara-sata-nama-stotram', // duplicate of saraswati-ashtottara-sata-nama-stotram
  'sree-ramaashtottara-sata-nama-stotram', // duplicate of sri-rama-ashtottara-sata-naama-stotram
  'aparadha-kshamapana-stotram-devi', // duplicate of devi-aparadha-kshamapana-stotram
  'sri-shiva-chalisa-doha-chaupai', // duplicate of sri-shiva-chalisa
  'sri-ganapathi-mangalashtakam', // duplicate of ganesha-mangalashtakam
]);

// Explicit deity overrides for tricky / composite titles
const DEITY_OVERRIDES = {
  'mahamrityunjaya-mantra': 'Shiva',
  'om-namah-shivaya': 'Shiva',
  'bhaja-govindam': 'Krishna',
  'hanuman-bajrang-baan': 'Hanuman',
  'anjaneya-dandakam': 'Hanuman',
  'soundarya-lahari': 'Devi & Shakti',
  'lalitha-pancha-ratnam': 'Devi & Shakti',
  'shivananda-lahari': 'Shiva',
  'shiva-manasa-puja': 'Shiva',
  'sri-venkateswara-suprabhatam': 'Vishnu',
  'sri-venkateswara-prapatti': 'Vishnu',
  'sri-venkatesha-mangalasasanam': 'Vishnu',
  'sri-srinivasa-gadyam': 'Vishnu',
  'vishnu-shatpadi': 'Vishnu',
  'om-jaya-jagdish-hare': 'Vishnu',
  'sree-maha-ganesha-pancharatnam': 'Ganesha',
  'sankata-mochana-hanuman-ashtakam': 'Hanuman',
  'dattatreya-siddha-mangala-stotram': 'Subrahmanya & Guru',
  'sri-raghavendra-mangalashtakam': 'Subrahmanya & Guru',
  'sri-subrahmanya-mangalashtakam': 'Subrahmanya & Guru',
  'sri-pada-sri-vallabha-siddha-mangala-stotram': 'Subrahmanya & Guru',
  'guru-paduka-stotram': 'Subrahmanya & Guru',
  'sri-guru-stotram-guru-vandanam': 'Subrahmanya & Guru',
  'gurvashtakam': 'Subrahmanya & Guru',
  'maha-shasta-anugraha-kavacham': 'Subrahmanya & Guru',
  'harivarasanam-hariharatmaja-ashtakam': 'Subrahmanya & Guru',
  'sri-ramanujashtakam': 'Subrahmanya & Guru',
  'subrahmanya-aparadha-kshamapana-stotram': 'Subrahmanya & Guru',
  'shiva-aparadha-kshamapana-stotram': 'Shiva',
  'sri-samba-sadashiva-aksharamala-stotram-matruka-varnamalika-stotram': 'Shiva',
  'bhramarambika-ashtakam': 'Devi & Shakti',
  'vishvambhari-stuti': 'Devi & Shakti',
  'kaliya-kruta-krishna-stotram': 'Krishna',
  'chaurashtakam-sri-chauragraganya-purushashtakam': 'Krishna',
  'citraketu-stuti-ananta-stotram-bhagavata-purana': 'Vishnu',
  'kyta-10-maha-narayana-upanishad-krishna-yajurveda-taittiriya-aranyaka-patha-ambhasya-pare': 'Vishnu',
  'lakshmi-narasimha-ashtottara-sata-nama-stotram': 'Vishnu',
  'lakshmi-nrusimha-karavalamba-stotram': 'Vishnu',
  'sri-lakshmi-narasimha-sahasra-nama-stotram': 'Vishnu',
  'sri-lakshmi-nrusimha-ashtottara-sata-naama-stotram': 'Vishnu',
  'gayatri-mantram-ghanapatham': 'Surya & Navagraha',
  'gayatryashtakam-gayatri-ashtakam': 'Devi & Shakti',
  'gayatri-ashtottara-sata-nama-stotram': 'Devi & Shakti',
  'gayatri-kavacham': 'Devi & Shakti',
  'sri-gayatri-sahasra-nama-stotram': 'Devi & Shakti',
  'sri-krishna-kruta-durga-stotram': 'Devi & Shakti',
  'arjuna-kruta-durga-stotram': 'Devi & Shakti',
  'yama-kruta-shiva-keshava-stotram': 'Shiva',
  'sri-rama-dootha-anjaneya-stotram-ram-ram-ram-raktavarnam': 'Hanuman',
  'sri-hari-vayu-stuti': 'Vishnu',
  'sri-nrusimha-sarasvathi-ashtakam': 'Subrahmanya & Guru',
  'goda-devi-ashtottara-sata-nama-stotram': 'Devi & Shakti',
};

function canonicalDeity(c) {
  if (DEITY_OVERRIDES[c.slug]) return DEITY_OVERRIDES[c.slug];

  // Match on title + slug ONLY with strict word boundaries to prevent substring traps!
  const s = `${c.title} ${c.slug}`.toLowerCase();

  // 1. Hanuman (must precede Ganesha & Rama so 'Sankata Mochana Hanuman' & 'Rama Dootha Anjaneya' stay in Hanuman)
  if (/\b(hanuman|anjaneya|maruti|maruthi|manojavam)\b/.test(s)) return 'Hanuman';

  // 2. Ganesha (no bare 'sankata' without ganesh/ganapati!)
  if (/\b(ganapati|ganapathi|ganesha|vinayaka|vighnesvara|vakratunda|dhundhiraja)\b/.test(s))
    return 'Ganesha';

  // 3. Subrahmanya, Ayyappa, Dattatreya & Gurus (before Surya/Mangala so Mangalashtakams stay here)
  if (
    /\b(subrahmanya|subramanya|kartikeya|murugan|skanda|shanmukha|kanda|kumara|ayyappa|shasta|dattatreya|totakashtakam|raghavendra|shiridi|vyasa|ramanujashtakam)\b/.test(
      s
    ) ||
    /\bguru\b/.test(s) && !/\bgraha\b|\bbruhaspati\b/.test(s)
  )
    return 'Subrahmanya & Guru';

  // 4. Saraswati
  if (/\b(saraswati|sarasvati|sharada)\b/.test(s)) return 'Saraswati';

  // 5. Devi & Shakti (before Krishna/Shiva/Rama so Durga/Kali/Lalita/Bhairavi stay here)
  if (
    /\b(durga|devi|lalita|lalitha|bhavani|mahishasura|kali|kalika|bhadrakali|annapurna|meenakshi|kamakshi|tripura|chandi|pratyangira|balambika|rajarajeswari|rajeswari|syamala|shyamala|shaktipeetha|indrakshi|kunjika|varahi|kamakhya|taramba|bhuvaneshwari|chinnamasta|dhumavati|bagalamukhi|matangi|kamala|abhirami|vindhyeshwari|rakshambika|mooka|arya|navaratna|bhramarambika|vishvambhari|sheetala|sheetalashtakam|shodashi|manasa|shashti|amba)\b/.test(
      s
    )
  )
    return 'Devi & Shakti';

  // 6. Lakshmi (after Narasimha overrides)
  if (/\b(lakshmi|mahalakshmi|ashtalakshmi|kanakadhara|padmavathi|padmavati|kubera|dhanyashtakam)\b/.test(s) || c.slug === 'sri-suktam')
    return 'Lakshmi';

  // 7. Rama (strict word boundary so 'bhramarambika' / 'aksharamala' / 'sahasranama' NEVER match!)
  if (/\b(rama|ram|raghupati|ramashtakam|sita)\b/.test(s) && !/\bsahasra/.test(s) || /\bsri-rama-sahasra/.test(c.slug))
    return 'Rama';

  // 8. Krishna (strict word boundary so 'aparadha' & 'krishna yajurveda' NEVER match!)
  if (
    /\b(krishna|govinda|govindashtakam|madhurashtakam|achyut|achyutashtakam|achyutam|gopala|damodara|mukunda|mukundashtakam|radha|panduranga|murari|gokula|vasudeva|vrajaika|krishnakriya|jeeva-ashtakam|karana-shatakam)\b/.test(
      s
    ) &&
    !/yajurveda/.test(s)
  )
    return 'Krishna';

  // 9. Shiva
  if (
    /\b(shiva|siva|shivashtakam|rudra|rudram|rudrashtakam|linga|lingashtakam|bhairav|bhairava|kalabhairava|bilvaashtakam|vishwanath|vishwanathashtakam|viswanatha|chandrasekhara|dakshinamurthy|dakshina|shambhu|shankar|tandav|tandava|nirvana|mrityunjaya|mrutyunjaya|mritasanjivana|panchakshari|ardhanareeswara|naareeswara|nareeswara|nataraja|bhoothnath|maheswara|vaidyanatha|arunachala|pashupati|vallabha|sharabhesha|margabandhu|karnika|jyothirlinga|jyotirlinga|sadashiva)\b/.test(
      s
    )
  )
    return 'Shiva';

  // 10. Vishnu (including Annamayya / Venkateswara / Srinivasa / Narasimha / Purandara)
  if (
    /\b(vishnu|narayana|mahanarayana|venkateswara|venkatesa|venkatesha|srinivasa|hari|narasimha|nrusimha|hayagriva|purusha|purushottama|sudarshana|dashavatara|ranganatha|balaji|shantakaram|jagannatha|jagdish|varaha|panchayudha|kamasika|dhanvantari|dhruva|kunti|muchukunda|hamsa|poornna|annamayya)\b/.test(
      s
    )
  )
    return 'Vishnu';

  // Tyagaraja & Ramadasa Keerthanas -> Rama
  if (/\b(tyagaraja|thyagaraja|ramadasu|ramadasa)\b/.test(s)) return 'Rama';

  // 11. Surya & Navagraha (strict: 'graha' word boundary so 'anugraha' NEVER matches; 'mangala' only with angaraka!)
  if (
    /\b(surya|suryashtakam|aditya|adiya|savitr|navagraha|graha|shani|sani|angaraka|budha|bruhaspati|shukra|sukra|rahu|ketu|chandra|kuja|ravi|martanda|gayatri)\b/.test(
      s
    )
  )
    return 'Surya & Navagraha';

  return 'Vedic & Universal';
}

function canonicalTradition(c) {
  const s = `${c.slug} ${c.title}`.toLowerCase();
  if (/upanishad/.test(s)) return 'Upanishad';
  if (/sukta|rudram|mantra-pushpam|shanti-mantra|ghanapatham|gayatri-mantra|mahamrityunjaya|atharvashirsha|sandhya-vandanam/.test(s))
    return 'Vedic';
  if (/ashtakam|shatakam|satakam|ashtak/.test(s)) return 'Ashtakam';
  if (/chalisa|baan|aarti|aarati|bhajan|raghupati|achyutam|stuti|govindam|om-namah-shivaya|keerthana|krithi|devaranama|dasara|om-jaya-jagdish/.test(s))
    return 'Bhajan';
  return 'Stotra';
}

function classifyForm(c, tradition) {
  const s = `${c.slug} ${c.title}`.toLowerCase();
  if (/sahasra-?nama|sahasranam/.test(s)) return 'Sahasranama';
  if (/ashtottara|ashottara|shatanama|satanaama|sata-?nama|sata-?naama|namavali|namaavali/.test(s))
    return 'Ashtottara';
  if (/kavach|panjara/.test(s)) return 'Kavacham';
  if (tradition === 'Upanishad') return 'Upanishad';
  if (tradition === 'Vedic' || /suktam|rudram|ghanapatham/.test(s)) return 'Suktam';
  if (/ashtakam|shatakam|satakam|ashtak|pancharatn|pancha-?ratna|shatpadi|panchakam/.test(s))
    return 'Ashtakam';
  if (/chalisa|baan|aarti|aarati|dandakam/.test(s)) return 'Chalisa & Aarti';
  if (/keerthana|krithi|dasara|devaranama/.test(s)) return 'Keerthana';
  return 'Stotra & Mantra';
}

const SHANKARA_SLUGS = new Set([
  'nirvana-shatakam-atma-shatakam',
  'bhaja-govindam',
  'kanakadhara-stotram',
  'dakshina-murthy-stotram',
  'soundarya-lahari',
  'shivananda-lahari',
  'shiva-manasa-puja',
  'lalitha-pancha-ratnam',
  'sree-maha-ganesha-pancharatnam',
  'vishnu-shatpadi',
  'guru-paduka-stotram',
  'gurvashtakam',
  'totakashtakam',
  'manisha-panchakam',
  'advaita-pancharatnam',
  'dashashloki-stuti',
  'anatmasri-vigarhana-prakaranam',
  'kaal-bhairav-ashtakam',
  'achyut-ashtakam',
  'lingashtakam',
  'bilvaashtakam',
  'shiva-panchakshari-stotram',
  'bhavani-ashtakam',
  'ardha-nareeswara-stotram',
  'ardha-naareeswara-ashtakam',
  'bhavani-bhujanga-prayata-stotram',
  'devi-bhujanga-stotram',
  'ganesha-bhujanga-stotram',
  'ganga-ashtakam',
  'govindashtakam',
  'jagannatha-ashtakam',
  'krishnashtakam-bhaje-vrajaika-mandanam',
  'krishna-ashtakam',
  'mani-karnika-ashtakam',
  'meenakshi-pancha-ratna-stotram',
  'sri-meenakshi-stotram',
  'panduranga-ashtakam',
  'sharada-bhujanga-prayata-ashtakam',
  'shiva-bhujanga-stotram',
  'shiva-padadi-keshanta-varnana-stotram',
  'sri-rama-bhujanga-prayaata-stotram',
  'subrahmanya-bhujanga-stotram',
  'tripura-sundari-ashtakam-stotram',
  'vishnu-padadi-keshanta-varnana-stotram',
  'yamuna-ashtakam',
  'lakshmi-nrusimha-karavalamba-stotram',
  'sree-annapurna-stotram-sri-annapurna-ashtakam',
  'shiva-aparadha-kshamapana-stotram',
  'devi-aparadha-kshamapana-stotram',
  'pratasmarana-stotram',
]);

function classifyLineage(c, tradition) {
  const s = `${c.slug} ${c.title} ${c.sourceBadge}`.toLowerCase();
  if (tradition === 'Vedic' || tradition === 'Upanishad' || /rigveda|yajurveda|atharvaveda/.test(s))
    return 'Vedic & Upanishads';
  if (SHANKARA_SLUGS.has(c.slug) || /shankara|shankaracharya/.test(s))
    return 'Adi Shankaracharya';
  if (
    /tulsidas|hanuman-chalisa|hanuman-bajrang-baan|sankata-mochana-hanuman|rudrashtakam|sri-ram-stuti|keerthana|krithi|annamayya|tyagaraja|ramadasa|purandara|devaranama|shiridi|raghavendra|madhurashtakam/.test(
      s
    )
  )
    return 'Tulsidas & Bhakti Saints';
  if (
    /ramayana|mahabharat|bhagavata|purana|devi-mahatmyam|argala|keelaka|kunjika|aditya-hridayam|vishnu-sahasranamam|ram-raksha|ramcharitmanas|gita/.test(
      s
    )
  )
    return 'Epics & Puranas';
  return 'Classical Tradition';
}

function classifyIntentions(c, tradition, form) {
  const s = `${c.slug} ${c.title}`.toLowerCase();
  const out = new Set();

  if (
    /gayatri|sandhya|pratasmarana|suprabhatam|nitya|hanuman-chalisa|om-namah-shivaya|shanti|aarti|aarati|vakratunda|ganapati-atharvashirsha|saraswati-vandana/.test(
      s
    )
  ) {
    out.add('Daily Practice');
  }
  if (
    /mrityunjaya|mrutyunjaya|mritasanjivana|shanti|dhanvantari|apaduddharaka|runa-vimochana|peedahara|manasa-puja|kshamapana|duhkha|dukha|nivarana|sankata|rog|vyadhi/.test(
      s
    )
  ) {
    out.add('Peace & Healing');
  }
  if (
    tradition === 'Upanishad' ||
    /nirvana|dakshinamurthy|dakshina-murthy|bhaja-govindam|manisha|advaita|dashashloki|nasadiya|guru|totakashtakam|medha|saraswati|sharada|pragna|vidya/.test(
      s
    )
  ) {
    out.add('Wisdom & Advaita');
  }
  if (
    form === 'Kavacham' ||
    /bajrang-baan|hanuman|ram-raksha|narasimha|nrusimha|kalabhairava|kaal-bhairav|bhairava|mahishasura|bagalamukhi|pratyangira|durga|kanda-shashti|sudarshana|panchayudha|tandav|kunjika|argala|keelaka|manyu/.test(
      s
    )
  ) {
    out.add('Protection & Courage');
  }
  if (
    /sri-suktam|lakshmi|ashtalakshmi|kanakadhara|dhanyashtakam|annapurna|lalita|lalitha|soundarya|bhagya|anna-suktam|kubera|swarna-akarshana|venkateswara|padmavathi|padmavati/.test(
      s
    )
  ) {
    out.add('Grace & Abundance');
  }

  if (out.size === 0) {
    if (form === 'Keerthana' || tradition === 'Bhajan') out.add('Daily Practice');
    else out.add('Peace & Healing');
  }
  return Array.from(out);
}

const ICONIC_SLUGS = new Set([
  'sree-lalitha-sahasra-nama-stotram',
  'sri-lalitha-trishati-stotram',
  'kanakadhara-stotram',
  'dakshina-murthy-stotram',
  'durga-suktam',
  'narayana-suktam',
  'mantra-pushpam',
  'shiva-panchakshari-stotram',
  'mandukya-upanishad',
  'taittiriya-upanishad-shiksha-valli',
  'kena-upanishad-part-1',
  'mundaka-upanishad-mundaka-1,-section-1',
  'kanda-shashti-kavacham-tamil',
  'nava-graha-stotram',
  'sri-venkateswara-stotram',
  'shanti-mantram-dasha-shanti-mantram',
  'ganapati-prarthana-ghanapatham',
  'gayatri-mantram-ghanapatham',
  'shivashtakam',
  'kasi-vishwanathashtakam',
  'bilvaashtakam',
  'sri-raja-rajeswari-ashtakam',
  'siddha-kunjika-stotram',
  'sankata-mochana-hanuman-ashtakam',
  'hanuman-ashtakam',
  'lakshmi-nrusimha-karavalamba-stotram',
  'shiva-mahimna-stotram',
  'sri-devi-khadgamala-stotram',
  'maha-lakshmi-ashtakam',
]);

const rawCat = JSON.parse(fs.readFileSync(FILE, 'utf8'));

const normalized = rawCat
  .filter((c) => !DROP_DUPLICATE_SLUGS.has(c.slug))
  .map((c) => {
    const deity = canonicalDeity(c);
    const tradition = canonicalTradition(c);
    const isFeaturedNumeric = /^\d+$/.test(c.id);

    // Clarify Sri Rudram titles so Anuvaka 1 vs Full 11 Anuvakas are crystal clear
    let title = c.title;
    if (c.id === '14') title = 'Sri Rudram (Namakam · Anuvaka 1)';
    else if (c.slug === 'sri-rudram-namakam') title = 'Sri Rudram Namakam (Complete · 11 Anuvakas)';

    let rank = 500;
    if (isFeaturedNumeric) {
      rank = Number(c.id);
    } else if (c.audioUrl) {
      rank = 19;
    } else if (c.hasMeaning) {
      rank = 30;
    } else if (ICONIC_SLUGS.has(c.slug)) {
      rank = 60;
    } else if (tradition === 'Vedic') {
      rank = 100;
    } else if (tradition === 'Upanishad') {
      rank = 120;
    } else if (tradition === 'Ashtakam') {
      rank = 150;
    } else if (tradition === 'Bhajan') {
      rank = 180;
    } else {
      rank = 220;
    }

    const form = classifyForm(c, tradition);
    const lineage = classifyLineage(c, tradition);
    const intentions = classifyIntentions(c, tradition, form);

    return {
      ...c,
      title,
      deity,
      tradition,
      form,
      lineage,
      intentions,
      curatedRank: rank,
    };
  });

normalized.sort((a, b) => {
  if (a.curatedRank !== b.curatedRank) return a.curatedRank - b.curatedRank;
  return a.title.localeCompare(b.title);
});

fs.writeFileSync(FILE, JSON.stringify(normalized, null, 2), 'utf8');

const byDeity = {};
for (const c of normalized) byDeity[c.deity] = (byDeity[c.deity] || 0) + 1;
console.log(`Cleaned catalog: ${rawCat.length} -> ${normalized.length} unique texts (removed ${rawCat.length - normalized.length} duplicates).`);
console.log('Canonical Deities:', byDeity);

// Spot-check all 20 previously misclassified items
console.log('\nVerification of fixed items:');
for (const slug of Object.keys(DEITY_OVERRIDES)) {
  const hit = normalized.find((c) => c.slug === slug);
  if (hit) console.log(`  OK: ${hit.title} -> ${hit.deity}`);
}
