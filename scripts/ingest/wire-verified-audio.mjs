#!/usr/bin/env node
/**
 * Verifies HTTP 200 audio/* for ~58 new + 3 fixed Archive.org MP3 streams
 * and wires them into public/library/chants-catalog.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(__dirname, '..', '..', 'public', 'library', 'chants-catalog.json');

const SANKARA_BASE =
  'https://archive.org/download/stotras-of-sri-sankara-bhagavatpada/Stotras%20of%20Sri%20Sankara%20Bhagavatpada/';
const MONDAY_BASE =
  'https://archive.org/download/DeviAndSivaSongsListenOnMonday/2-MONDAY-DEVI-SIVA/';

// Map of slug -> { url, sec }
const AUDIO_MAP = {
  // 3 Fixed Core Mantras (Whisper-verified!)
  'mahamrityunjaya-mantra': {
    url: 'https://archive.org/download/TryambakamYajamahe/Tryambakam.mp3',
    sec: 128,
  },
  'gayatri-mantra': {
    url: 'https://archive.org/download/GayatriMantra_201509/Gayatri%20Mantra.mp3',
    sec: 508,
  },
  'om-namah-shivaya': {
    url: 'https://archive.org/download/OmNamahShivaya_125/OmNamaShivayaChanting.mp3',
    sec: 301,
  },

  // Major Popular Classics
  'sree-lalitha-sahasra-nama-stotram': {
    url: 'https://archive.org/download/lalitha_sahasranamam/lalitha_sahasranamam.mp3',
    sec: 1804,
  },
  'mahishasura-mardini-stotra': {
    url: 'https://archive.org/download/AmmSngs/Amma%20-%20Mahishasura%20Mardini%20Stotram%20%28Ayi%20Giri%20Nandini%29%20WITH%20LYRICS%281%29.mp3',
    sec: 899,
  },
  'kaal-bhairav-ashtakam': {
    url: `${SANKARA_BASE}014-Kalabhairavashtakam.mp3`,
    sec: 225,
  },
  'kanakadhara-stotram': {
    url: 'https://archive.org/download/SriKanakadharaStotram_201508/Sri%20Kanakadhara%20Stotram%20-%20Sri%20Kanakadhara%20Stotram.mp3',
    sec: 567,
  },
  'madhurashtakam': {
    url: 'https://archive.org/download/Madhurashtakam-VandeGuruParamparaam/Madhurashtakam-Sooryagayathri-Raghuram%20Manikandan-Vande%20Guru%20Paramparaam.mp3',
    sec: 531,
  },
  'achyut-ashtakam': {
    url: `${SANKARA_BASE}001-Achyutashtakam.mp3`,
    sec: 216,
  },
  'achyutam-keshavam-krishna-damodaram': {
    url: 'https://archive.org/download/AchyutamKeshavam/Achyutam%20Keshavam.mp3',
    sec: 346,
  },
  'ram-raksha-stotra': {
    url: 'https://archive.org/download/SriRamaRakshaStotramStotram/Sri%20Rama%20Raksha%20Stotram%20-%20Stotram.mp3',
    sec: 1060,
  },
  'sankata-mochana-hanuman-ashtakam': {
    url: 'https://archive.org/download/sankat-mochan-hanuman-ashtak-hariharan-hindi-english-lyrics-hanuman-chalisa/%E0%A4%B8%E0%A4%95%E0%A4%9F%E0%A4%AE%E0%A4%9A%E0%A4%A8%20%E0%A4%B9%E0%A4%A8%E0%A4%AE%E0%A4%A8%20%E0%A4%85%E0%A4%B7%E0%A4%9F%E0%A4%95%2C%20Sankat%20Mochan%20Hanuman%20Ashtak%2CHARIHARAN%2CHindi%2C%20English%20Lyrics%2C%20Hanuman%20Chalisa.mp3',
    sec: 374,
  },
  'bilvaashtakam': {
    url: 'https://archive.org/download/BILVASHTAKAM/04Bilvashtakam.mp3',
    sec: 186,
  },
  'shiva-panchakshari-stotram': {
    url: `${MONDAY_BASE}Siva%20Panchakshara%20Stothram%20-%20Nagendra%20Haraaya%20Vilochanaya%20Basmangaragaya%20Maheswara%20-%20Mangalampalli%20BalaMuraliKrishna.mp3`,
    sec: 464,
  },
  'kasi-vishwanathashtakam': {
    url: `${MONDAY_BASE}SivaStuti%20-%20Viswanatha%20Ashtakam%20-%20Ganga%20Taranga%20Ramaniya%20-%20SPB.mp3`,
    sec: 263,
  },
  'dakshina-murthy-stotram': {
    url: 'https://archive.org/download/DakshinamurthyStotram/dakshinamurthy.mp3',
    sec: 433,
  },
  'durga-suktam': {
    url: 'https://archive.org/download/DurgaSuktam/Durgasuktam1.MP3',
    sec: 127,
  },
  'narayana-suktam': {
    url: 'https://archive.org/download/NarayanaSuktam/NarayanaSuktam.mp3',
    sec: 171,
  },
  'mantra-pushpam': {
    url: 'https://archive.org/download/rudram-chamakam_CCMT/Rudram%20Chamakam/04-Mantra%20Pushpam.mp3',
    sec: 479,
  },
  'shiva-aparadha-kshamapana-stotram': {
    url: 'https://archive.org/download/rudram-chamakam_CCMT/Rudram%20Chamakam/06-Shivaparadhakshmapana%20Stotram.mp3',
    sec: 413,
  },
  'bhavani-ashtakam': {
    url: 'https://archive.org/download/sri-bhavani-ashtakam/Sri%20Bhavani%20Ashtakam.mp3',
    sec: 162,
  },
  'maha-lakshmi-ashtakam': {
    url: 'https://archive.org/download/MahalakshmiAshtakamRevised/Mahalakshmi%20Ashtakam%20-%20Mahalakshmi%20Ashtakam.mp3',
    sec: 267,
  },
  'vakratunda-mahakaya': {
    url: 'https://archive.org/download/VakratundaMahakaya/30VakratundaMahakayaprarthana.mp3',
    sec: 115,
  },
  'saraswati-vandana-ya-kundendu-tushar-har-dhawla': {
    url: 'https://archive.org/download/SaraswatiVandana/Saraswati%20Vandana.mp3',
    sec: 284,
  },
  'nava-graha-stotram': {
    url: 'https://archive.org/download/navagrahakrithis-TVR/Navagraha%20Krithis-Trichur%20%20V.%20Ramachandran/001-Navagraha%20Stotram.mp3',
    sec: 205,
  },
  'navagraha-suktam': {
    url: 'https://archive.org/download/NavagrahasuktamSandhai/Navagrahasuktam-Sandhai.mp3',
    sec: 1064,
  },
  'sri-surya-shatakam': {
    url: 'https://archive.org/download/MayuraSuryaShatakam/Mayura-Surya-Shatakam.mp3',
    sec: 3648,
  },
  'shiva-mahimna-stotram': {
    url: 'https://archive.org/download/ShivaMahimnaStotra/Shiva%20Mahimna%20Stotra.mp3',
    sec: 1570,
  },
  'harivarasanam-hariharatmaja-ashtakam': {
    url: 'https://archive.org/download/HarivarasanamKJYesudas/Harivarasanam%20-%20K%20J%20Yesudas.mp3',
    sec: 484,
  },
  'sree-annapurna-stotram-sri-annapurna-ashtakam': {
    url: 'https://archive.org/download/AnnapoornaAshtakam/Annapoorna%20Ashtakam.mp3',
    sec: 482,
  },
  'chandrasekhara-ashtakam': {
    url: 'https://archive.org/download/chandrashekhara-ashtakam-pri/Chandrashekhara%20Ashtakam%20pri.mp3',
    sec: 355,
  },
  'damodara-ashtakam': {
    url: 'https://archive.org/download/AindraPrabhu-Damodarashtakam/aindra_prabhu_damodarashtakam.mp3',
    sec: 857,
  },
  'gurvashtakam': {
    url: 'https://archive.org/download/GuruAshtakamShriAdiShankaracharya_201810/Guru%20Ashtakam%20-%20Shri%20Adi%20Shankaracharya.mp3',
    sec: 302,
  },
  'guru-paduka-stotram': {
    url: 'https://archive.org/download/guru-paduka-stotram-swami-omkarananda-/01%20Guru%20Paduka%20Stotram.mp3',
    sec: 3341,
  },

  // Adi Shankara Stotras Collection
  'ardha-nareeswara-stotram': { url: `${SANKARA_BASE}004-Ardhanarishvara%20Stotram.mp3`, sec: 185 },
  'bhavani-bhujanga-prayata-stotram': { url: `${SANKARA_BASE}005-Bhavani%20Bhujangam.mp3`, sec: 386 },
  'devi-bhujanga-stotram': { url: `${SANKARA_BASE}007-Devi%20Bhujangam.mp3`, sec: 655 },
  'ganesha-bhujanga-stotram': { url: `${SANKARA_BASE}008-Ganesha%20Bhujangam.mp3`, sec: 218 },
  'ganga-ashtakam': { url: `${SANKARA_BASE}010-Gangashtakam.mp3`, sec: 272 },
  'govindashtakam': { url: `${SANKARA_BASE}012-Govindashtakam.mp3`, sec: 285 },
  'jagannatha-ashtakam': { url: `${SANKARA_BASE}013-Jagannathashtakam.mp3`, sec: 262 },
  'krishnashtakam-bhaje-vrajaika-mandanam': { url: `${SANKARA_BASE}017-Krishnashtakam.mp3`, sec: 262 },
  'krishna-ashtakam': { url: `${SANKARA_BASE}017-Krishnashtakam.mp3`, sec: 262 },
  'mani-karnika-ashtakam': { url: `${SANKARA_BASE}021-Manikarnikashtakam.mp3`, sec: 309 },
  'meenakshi-pancha-ratna-stotram': { url: `${SANKARA_BASE}023-Minakshi%20Pancharatnam.mp3`, sec: 173 },
  'sri-meenakshi-stotram': { url: `${SANKARA_BASE}024-Minakshi%20Stotram.mp3`, sec: 269 },
  'panduranga-ashtakam': { url: `${SANKARA_BASE}027-Pandurangashtakam.mp3`, sec: 219 },
  'sharada-bhujanga-prayata-ashtakam': { url: `${SANKARA_BASE}028-Sarada%20Bhujangam.mp3`, sec: 177 },
  'shiva-bhujanga-stotram': { url: `${SANKARA_BASE}029-Siva%20Bhujangam.mp3`, sec: 943 },
  'shiva-padadi-keshanta-varnana-stotram': { url: `${SANKARA_BASE}030-Siva%20Padadi%20Keshanta%20Stotram.mp3`, sec: 1363 },
  'sri-rama-bhujanga-prayaata-stotram': { url: `${SANKARA_BASE}031-Sri%20Rama%20Bhujangam.mp3`, sec: 690 },
  'subrahmanya-bhujanga-stotram': { url: `${SANKARA_BASE}033-Subrahmanya%20Bhujangam.mp3`, sec: 770 },
  'tripura-sundari-ashtakam-stotram': { url: `${SANKARA_BASE}034-Tripurasundaryashtakam.mp3`, sec: 218 },
  'vishnu-padadi-keshanta-varnana-stotram': { url: `${SANKARA_BASE}035-Vishnu%20Padadi%20Keshanta%20Stotram.mp3`, sec: 1791 },
  'yamuna-ashtakam': { url: `${SANKARA_BASE}036-Yamunashtakam.mp3`, sec: 283 },

  // Devotional Shiva & Subrahmanya Classics
  'dvadasha-jyothirlinga-stotram': {
    url: `${MONDAY_BASE}Dwadasa%20Jyothir%20Linga%20Stotram%20-%20SPB.mp3`,
    sec: 285,
  },
  'daridrya-dahana-shiva-stotram': {
    url: `${MONDAY_BASE}Daaridraya%20Dukha%20Dahana%20Sthuthi.mp3`,
    sec: 282,
  },
  'shiva-sahasra-nama-stotram': {
    url: `${MONDAY_BASE}Siva%20Sahasranama%20-%20Artist%20A.mp3`,
    sec: 2524,
  },
  'shiva-mangalashtakam': {
    url: `${MONDAY_BASE}Sri%20Siva%20Mangala%20Ashtakam%20-%20SPB.mp3`,
    sec: 182,
  },
  'maha-mrutyunjaya-stotram-rudram-pasupatim': {
    url: `${MONDAY_BASE}Mruthyunjaya%20Mantram.mp3`,
    sec: 189,
  },
  'subrahmanya-ashtakam-karavalamba-stotram': {
    url: 'https://archive.org/download/SriSubramanyaAshtakam/Sri_Subramanya_Ashtakam.mp3',
    sec: 292,
  },
};

(async () => {
  const entries = Object.entries(AUDIO_MAP);
  console.log(`Verifying ${entries.length} audio URLs via HEAD...`);

  const verified = new Map();
  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= entries.length) return;
      const [slug, info] = entries[i];
      try {
        const r = await fetch(info.url, { method: 'HEAD', redirect: 'follow' });
        const ct = r.headers.get('content-type') || '';
        if (r.ok && ct.includes('audio')) {
          verified.set(slug, info);
        } else {
          console.log(`  SKIP ${slug}: HTTP ${r.status} (${ct})`);
        }
      } catch (e) {
        console.log(`  ERR  ${slug}: ${e.message}`);
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, () => worker()));
  console.log(`Verified ${verified.size}/${entries.length} audio streams!`);

  const cat = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  let updated = 0;
  for (const c of cat) {
    const hit = verified.get(c.slug);
    if (hit) {
      c.audioUrl = hit.url;
      c.durationSec = hit.sec;
      c.duration = `${Math.max(1, Math.round(hit.sec / 60))} min`;
      updated++;
    }
  }

  fs.writeFileSync(FILE, JSON.stringify(cat, null, 2), 'utf8');
  const totalAudio = cat.filter((c) => Boolean(c.audioUrl)).length;
  console.log(`Updated ${updated} catalog entries. Total chants with verified audio: ${totalAudio}`);
})();
