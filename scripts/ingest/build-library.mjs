#!/usr/bin/env node
/**
 * Ananta Library Ingestion Script
 * Builds sharded JSON files under public/library/texts/ + catalog.json + search-index.json:
 *  - Bhagavad Gita (18 chapters, 701 verses — Devanagari, IAST, English, word meanings)
 *  - Ashtavakra Gita (20 chapters, 298 verses — English from Wikisource)
 *  - Dhammapada (26 vaggas, 423 verses — Pali + English from SuttaCentral)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const LIB_DIR = path.join(ROOT, 'public', 'library');
const TEXTS_DIR = path.join(LIB_DIR, 'texts');

const GITA_CHAPTERS_URL = 'https://raw.githubusercontent.com/gita/gita/main/data/chapters.json';
const GITA_VERSES_URL = 'https://raw.githubusercontent.com/gita/gita/main/data/verse.json';
const GITA_TRANS_URL = 'https://raw.githubusercontent.com/gita/gita/main/data/translation.json';

function pad2(n) {
  return String(n).padStart(2, '0');
}

function cleanText(raw) {
  return (raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function stripHtml(html) {
  return html
    .replace(/<style[^>]*>.*?<\/style>/gs, '')
    .replace(/<script[^>]*>.*?<\/script>/gs, '')
    .replace(/<sup[^>]*>.*?<\/sup>/gs, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'AnantaLibraryBuilder/1.0' } });
  if (!res.ok) throw new Error(`Failed ${res.status} for ${url}`);
  return res.json();
}

async function ingestBhagavadGita(searchIndex) {
  console.log('1/3 Fetching Bhagavad Gita...');
  const dir = path.join(TEXTS_DIR, 'bhagavad-gita');
  await fs.mkdir(dir, { recursive: true });

  const [chaptersRaw, versesRaw, transRaw, iaAudioMeta, iaHindiMeta] = await Promise.all([
    fetchJson(GITA_CHAPTERS_URL),
    fetchJson(GITA_VERSES_URL),
    fetchJson(GITA_TRANS_URL),
    fetchJson('https://archive.org/metadata/bhagavadgitaanuradhapaudwalsanskrit').catch(() => null),
    fetchJson('https://archive.org/metadata/GitaHindi').catch(() => null),
  ]);

  // Map chapter number -> { audioUrl, audioDurationSec } from Internet Archive
  const gitaAudioByChapter = new Map();
  if (iaAudioMeta?.files) {
    for (const f of iaAudioMeta.files) {
      if (!f.name || !f.name.endsWith('.mp3') || f.name.includes('_64kb')) continue;
      const m = f.name.match(/CHAPTER\s+(\d+)/i);
      if (m) {
        gitaAudioByChapter.set(Number(m[1]), {
          audioUrl: `https://archive.org/download/bhagavadgitaanuradhapaudwalsanskrit/${encodeURIComponent(f.name)}`,
          audioDurationSec: Math.round(Number(f.length) || 900),
        });
      }
    }
  }

  // Map chapter number -> Hindi explanation MP3 (hindi1.mp3 .. hindi18.mp3, excluding hindi_intro*)
  const gitaHindiByChapter = new Map();
  if (iaHindiMeta?.files) {
    for (const f of iaHindiMeta.files) {
      if (!f.name) continue;
      const m = f.name.match(/^hindi(\d+)\.mp3$/i);
      if (m) {
        const ch = Number(m[1]);
        gitaHindiByChapter.set(ch, {
          hindiAudioUrl: `https://archive.org/download/GitaHindi/${encodeURIComponent(f.name)}`,
          hindiAudioDurationSec: Math.round(Number(f.length) || 400),
          hindiLabel: `Adhyaay ${ch}`,
        });
      }
    }
  }

  const preferredAuthors = [16, 19, 18, 21];
  const transByVerse = new Map();
  for (const t of transRaw) {
    if (t.lang !== 'english') continue;
    const existing = transByVerse.get(t.verse_id);
    if (!existing) {
      transByVerse.set(t.verse_id, t);
    } else {
      const curRank = preferredAuthors.indexOf(existing.author_id);
      const newRank = preferredAuthors.indexOf(t.author_id);
      if (newRank !== -1 && (curRank === -1 || newRank < curRank)) {
        transByVerse.set(t.verse_id, t);
      }
    }
  }

  const versesByChapter = new Map();
  for (const v of versesRaw) {
    if (!versesByChapter.has(v.chapter_number)) versesByChapter.set(v.chapter_number, []);
    versesByChapter.get(v.chapter_number).push(v);
  }

  const chapterSummaries = [];
  let totalVerses = 0;

  for (const ch of chaptersRaw.sort((a, b) => a.chapter_number - b.chapter_number)) {
    const chNum = ch.chapter_number;
    const chVerses = (versesByChapter.get(chNum) || []).sort((a, b) => a.verse_number - b.verse_number);
    totalVerses += chVerses.length;

    const audioMeta = gitaAudioByChapter.get(chNum);
    const hindiMeta = gitaHindiByChapter.get(chNum);

    const formattedVerses = chVerses.map((v) => {
      const tr = transByVerse.get(v.id);
      const translation = (tr?.description || '').trim();
      const devanagari = cleanText(v.text).split('\n').filter(Boolean);
      const iast = cleanText(v.transliteration).split('\n').filter(Boolean);

      searchIndex.push({
        slug: 'bhagavad-gita',
        title: 'Bhagavad Gita',
        chapter: chNum,
        verse: v.verse_number,
        snippet: translation.slice(0, 140),
      });

      return {
        n: v.verse_number,
        devanagari,
        iast,
        translation,
        translator: tr?.authorName || 'Swami Sivananda',
        wordMeanings: (v.word_meanings || '').trim(),
      };
    });

    const chName = (ch.name_meaning || ch.name_translated || `Chapter ${chNum}`).trim();
    const chSanskrit = ch.name ? `अध्याय ${chNum} · ${ch.name.trim()}` : `अध्याय ${chNum}`;
    const chapterDoc = {
      slug: 'bhagavad-gita',
      number: chNum,
      sanskritLabel: chSanskrit,
      subtitle: ch.name_translated || `Chapter ${chNum}`,
      title: chName,
      slokaRange: `Verses 1–${chVerses.length}`,
      summary: (ch.chapter_summary || '').trim(),
      ...(audioMeta ? { audioUrl: audioMeta.audioUrl, audioDurationSec: audioMeta.audioDurationSec } : {}),
      ...(hindiMeta || {}),
      verses: formattedVerses,
    };

    const fileName = `ch-${pad2(chNum)}.json`;
    await fs.writeFile(path.join(dir, fileName), JSON.stringify(chapterDoc, null, 2), 'utf8');
    chapterSummaries.push({
      number: chNum,
      sanskritLabel: chapterDoc.sanskritLabel,
      title: chapterDoc.title,
      subtitle: chapterDoc.subtitle,
      versesCount: chVerses.length,
      file: fileName,
    });
  }

  const metaDoc = {
    slug: 'bhagavad-gita',
    title: 'Bhagavad Gita',
    subtitle: 'The Song of the Lord — dialogue between Sri Krishna and Arjuna on dharma, yoga, and liberation.',
    symbol: 'गी',
    tradition: 'vedanta',
    traditionLabel: 'Vedanta',
    chaptersCount: chapterSummaries.length,
    versesCount: String(totalVerses),
    readingTime: '3h 20m',
    source: 'Gita Open Dataset (Swami Sivananda)',
    recension: '701 Shlokas · 18 Adhyayas',
    discourseTitle: 'Gita Dhyanam & Essence',
    discourseSpeaker: '432Hz Tanpura Drone',
    discourseDurationSec: 900,
    baseFreqHz: 136.1,
    chapters: chapterSummaries,
  };
  await fs.writeFile(path.join(dir, 'meta.json'), JSON.stringify(metaDoc, null, 2), 'utf8');
  console.log(`  -> Bhagavad Gita: ${chapterSummaries.length} chapters, ${totalVerses} verses`);
  return metaDoc;
}

async function ingestAshtavakraGita(searchIndex) {
  console.log('2/3 Fetching Ashtavakra Gita (Sanskrit + Transliteration + English)...');
  const dir = path.join(TEXTS_DIR, 'ashtavakra-gita');
  await fs.mkdir(dir, { recursive: true });

  const base = 'https://raw.githubusercontent.com/dhrmaorg/ashtavakra_gita/master';
  const [chaptersMap, sanskritMap, translitMap, englishMap] = await Promise.all([
    fetchJson(`${base}/chapters/en.json`),
    fetchJson(`${base}/source/sa.json`),
    fetchJson(`${base}/transliteration/en.json`),
    fetchJson(`${base}/translation/johnhenryrichards_en.json`),
  ]);

  const chapterKeys = Object.keys(chaptersMap).sort((a, b) => Number(a) - Number(b));
  const chapterSummaries = [];
  let totalVerses = 0;

  // Exact Whisper-detected chapter timestamps from https://archive.org/details/ashtaavakra-gita
  const url1_17 = 'https://archive.org/download/ashtaavakra-gita/ASHTAAVAKRA%20GITA%201%20to%2017.mp3';
  const url18_20 = 'https://archive.org/download/ashtaavakra-gita/ASHTAAVAKRA%20GITA%2018%20to%2020.mp3';
  const hindiBase = 'https://archive.org/download/AshtavakraGitaHindiAudiobook';
  const ashtavakraHindiMap = {
    1: { hindiAudioUrl: `${hindiBase}/Adhyaay%2001%20to%2002.mp3`, hindiAudioDurationSec: 864, hindiStartSec: 0, hindiEndSec: 403.0, hindiLabel: 'Adhyaay 1' },
    2: { hindiAudioUrl: `${hindiBase}/Adhyaay%2001%20to%2002.mp3`, hindiAudioDurationSec: 864, hindiStartSec: 403.0, hindiEndSec: 864.1, hindiLabel: 'Adhyaay 2' },
    3: { hindiAudioUrl: `${hindiBase}/Adhyaay%2003.mp3`, hindiAudioDurationSec: 268, hindiStartSec: 0, hindiEndSec: 267.5, hindiLabel: 'Adhyaay 3' },
    4: { hindiAudioUrl: `${hindiBase}/Adhyaay%2004%20to%2009.mp3`, hindiAudioDurationSec: 648, hindiStartSec: 0, hindiEndSec: 118.5, hindiLabel: 'Adhyaay 4' },
    5: { hindiAudioUrl: `${hindiBase}/Adhyaay%2004%20to%2009.mp3`, hindiAudioDurationSec: 648, hindiStartSec: 118.5, hindiEndSec: 208.7, hindiLabel: 'Adhyaay 5' },
    6: { hindiAudioUrl: `${hindiBase}/Adhyaay%2004%20to%2009.mp3`, hindiAudioDurationSec: 648, hindiStartSec: 208.7, hindiEndSec: 294.6, hindiLabel: 'Adhyaay 6' },
    7: { hindiAudioUrl: `${hindiBase}/Adhyaay%2004%20to%2009.mp3`, hindiAudioDurationSec: 648, hindiStartSec: 294.6, hindiEndSec: 395.0, hindiLabel: 'Adhyaay 7' },
    8: { hindiAudioUrl: `${hindiBase}/Adhyaay%2004%20to%2009.mp3`, hindiAudioDurationSec: 648, hindiStartSec: 395.0, hindiEndSec: 486.9, hindiLabel: 'Adhyaay 8' },
    9: { hindiAudioUrl: `${hindiBase}/Adhyaay%2004%20to%2009.mp3`, hindiAudioDurationSec: 648, hindiStartSec: 486.9, hindiEndSec: 647.7, hindiLabel: 'Adhyaay 9' },
    10: { hindiAudioUrl: `${hindiBase}/Adhyaay%2010%20to%2013.mp3`, hindiAudioDurationSec: 654, hindiStartSec: 0, hindiEndSec: 150.3, hindiLabel: 'Adhyaay 10' },
    11: { hindiAudioUrl: `${hindiBase}/Adhyaay%2010%20to%2013.mp3`, hindiAudioDurationSec: 654, hindiStartSec: 150.3, hindiEndSec: 347.7, hindiLabel: 'Adhyaay 11' },
    12: { hindiAudioUrl: `${hindiBase}/Adhyaay%2010%20to%2013.mp3`, hindiAudioDurationSec: 654, hindiStartSec: 347.7, hindiEndSec: 501.6, hindiLabel: 'Adhyaay 12' },
    13: { hindiAudioUrl: `${hindiBase}/Adhyaay%2010%20to%2013.mp3`, hindiAudioDurationSec: 654, hindiStartSec: 501.6, hindiEndSec: 653.7, hindiLabel: 'Adhyaay 13' },
    14: { hindiAudioUrl: `${hindiBase}/Adhyaay%2014%20to%2015.mp3`, hindiAudioDurationSec: 520, hindiStartSec: 0, hindiEndSec: 105.7, hindiLabel: 'Adhyaay 14' },
    15: { hindiAudioUrl: `${hindiBase}/Adhyaay%2014%20to%2015.mp3`, hindiAudioDurationSec: 520, hindiStartSec: 105.7, hindiEndSec: 520.3, hindiLabel: 'Adhyaay 15' },
    16: { hindiAudioUrl: `${hindiBase}/Adhyaay%2016%20to%2017.mp3`, hindiAudioDurationSec: 606, hindiStartSec: 0, hindiEndSec: 221.0, hindiLabel: 'Adhyaay 16' },
    17: { hindiAudioUrl: `${hindiBase}/Adhyaay%2016%20to%2017.mp3`, hindiAudioDurationSec: 606, hindiStartSec: 221.0, hindiEndSec: 606.1, hindiLabel: 'Adhyaay 17' },
    18: { hindiAudioUrl: `${hindiBase}/Adhyaay%2018.mp3`, hindiAudioDurationSec: 1869, hindiStartSec: 0, hindiEndSec: 1869.4, hindiLabel: 'Adhyaay 18' },
    19: { hindiAudioUrl: `${hindiBase}/Adhyaay19To20.mp3`, hindiAudioDurationSec: 389, hindiStartSec: 0, hindiEndSec: 147.1, hindiLabel: 'Adhyaay 19' },
    20: { hindiAudioUrl: `${hindiBase}/Adhyaay19To20.mp3`, hindiAudioDurationSec: 389, hindiStartSec: 147.1, hindiEndSec: 388.8, hindiLabel: 'Adhyaay 20' },
  };
  const ashtavakraAudio = {
    1: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 0, chapterEndSec: 272.9 },
    2: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 272.9, chapterEndSec: 595.2 },
    3: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 595.2, chapterEndSec: 780.9 },
    4: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 780.9, chapterEndSec: 873.4 },
    5: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 873.4, chapterEndSec: 931.9 },
    6: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 931.9, chapterEndSec: 993.5 },
    7: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 993.5, chapterEndSec: 1066.0 },
    8: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1066.0, chapterEndSec: 1110.0 },
    9: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1110.0, chapterEndSec: 1233.8 },
    10: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1233.8, chapterEndSec: 1336.8 },
    11: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1336.8, chapterEndSec: 1438.0 },
    12: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1438.0, chapterEndSec: 1546.8 },
    13: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1546.8, chapterEndSec: 1644.0 },
    14: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1644.0, chapterEndSec: 1705.2 },
    15: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1705.2, chapterEndSec: 1961.9 },
    16: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 1961.9, chapterEndSec: 2102.0 },
    17: { audioUrl: url1_17, audioDurationSec: 2362, chapterStartSec: 2102.0, chapterEndSec: 2362.0 },
    18: { audioUrl: url18_20, audioDurationSec: 1633, chapterStartSec: 0, chapterEndSec: 1294.7 },
    19: { audioUrl: url18_20, audioDurationSec: 1633, chapterStartSec: 1294.7, chapterEndSec: 1418.7 },
    20: { audioUrl: url18_20, audioDurationSec: 1633, chapterStartSec: 1418.7, chapterEndSec: 1633.3 },
  };

  for (const chKey of chapterKeys) {
    const chNum = Number(chKey);
    const chMeta = chaptersMap[chKey] || {};

    const verseKeys = Object.keys(englishMap)
      .filter((k) => k.startsWith(`${chNum}.`))
      .sort((a, b) => Number(a.split('.')[1]) - Number(b.split('.')[1]));

    const verses = verseKeys.map((k) => {
      const vNum = Number(k.split('.')[1]);
      const devanagari = cleanText(sanskritMap[k] || '').split('\n').filter(Boolean);
      const iast = cleanText(translitMap[k] || '').split('\n').filter(Boolean);
      const translation = (englishMap[k] || '').trim();

      searchIndex.push({
        slug: 'ashtavakra-gita',
        title: 'Ashtavakra Gita',
        chapter: chNum,
        verse: vNum,
        snippet: translation.slice(0, 140),
      });

      return {
        n: vNum,
        devanagari,
        iast,
        translation,
        translator: 'John Richards',
      };
    });

    totalVerses += verses.length;
    const chAudio = ashtavakraAudio[chNum];
    const chHindi = ashtavakraHindiMap[chNum];
    const chapterDoc = {
      slug: 'ashtavakra-gita',
      number: chNum,
      sanskritLabel: `प्रकरण ${chNum}`,
      subtitle: chMeta.subtitle || `Chapter ${chNum}`,
      title: chMeta.title ? `${chMeta.title} — ${chMeta.subtitle || ''}`.replace(/ — $/, '') : `Chapter ${chNum}`,
      slokaRange: `Verses 1–${verses.length}`,
      summary: (chMeta.synopsis || '').trim(),
      ...(chAudio || {}),
      ...chHindi,
      verses,
    };

    const fileName = `ch-${pad2(chNum)}.json`;
    await fs.writeFile(path.join(dir, fileName), JSON.stringify(chapterDoc, null, 2), 'utf8');
    chapterSummaries.push({
      number: chNum,
      sanskritLabel: chapterDoc.sanskritLabel,
      title: chapterDoc.title,
      subtitle: chapterDoc.subtitle,
      versesCount: verses.length,
      file: fileName,
    });
  }

  const metaDoc = {
    slug: 'ashtavakra-gita',
    title: 'Ashtavakra Gita',
    subtitle: 'The radical dialogue of non-duality between Sage Ashtavakra and King Janaka.',
    symbol: 'अ',
    tradition: 'vedanta',
    traditionLabel: 'Vedanta',
    chaptersCount: chapterSummaries.length,
    versesCount: String(totalVerses),
    readingTime: '45m',
    source: 'dhrmaorg/ashtavakra_gita (John Richards)',
    recension: `${totalVerses} Verses · 20 Prakaranas`,
    discourseTitle: 'Ashtavakra Contemplation',
    discourseSpeaker: '432Hz Tanpura Drone',
    discourseDurationSec: 900,
    baseFreqHz: 136.1,
    chapters: chapterSummaries,
  };
  await fs.writeFile(path.join(dir, 'meta.json'), JSON.stringify(metaDoc, null, 2), 'utf8');
  console.log(`  -> Ashtavakra Gita: ${chapterSummaries.length} chapters, ${totalVerses} verses`);
  return metaDoc;
}

async function ingestDhammapada(searchIndex) {
  console.log('3/3 Fetching Dhammapada (SuttaCentral Pali + English)...');
  const dir = path.join(TEXTS_DIR, 'dhammapada');
  await fs.mkdir(dir, { recursive: true });

  const [suttaplex, dhpAudioMeta] = await Promise.all([
    fetchJson('https://suttacentral.net/api/suttaplex/dhp'),
    fetchJson('https://archive.org/metadata/dhammapada_2105_librivox').catch(() => null),
  ]);
  const vaggaUids = (suttaplex || [])
    .map((x) => x.uid)
    .filter((u) => u && u !== 'dhp' && /^dhp\d+/.test(u));

  const dhpAudioByVagga = new Map();
  if (dhpAudioMeta?.files) {
    for (const f of dhpAudioMeta.files) {
      if (!f.name || !f.name.endsWith('.mp3') || f.name.includes('_64kb') || f.name.includes('_128kb')) continue;
      const m = f.name.match(/dhammapada_(\d+)_/i);
      if (m) {
        const idx = Number(m[1]);
        dhpAudioByVagga.set(idx, {
          audioUrl: `https://archive.org/download/dhammapada_2105_librivox/${encodeURIComponent(f.name)}`,
          audioDurationSec: Math.round(Number(f.length) || 240),
        });
      }
    }
  }

  const chapterSummaries = [];
  let totalVerses = 0;

  for (let i = 0; i < vaggaUids.length; i++) {
    const uid = vaggaUids[i];
    const chNum = i + 1;
    const data = await fetchJson(`https://suttacentral.net/api/bilarasuttas/${uid}/sujato`);
    const root = data.root_text || {};
    const trans = data.translation_text || {};

    // Group lines by verse prefix e.g. "dhp1:"
    const verseGroups = new Map();
    for (const key of Object.keys(trans)) {
      const m = key.match(/^(dhp\d+):/);
      if (!m) continue;
      const vKey = m[1];
      if (!verseGroups.has(vKey)) verseGroups.set(vKey, { pali: [], eng: [] });
      const g = verseGroups.get(vKey);
      if (root[key]) g.pali.push(root[key].trim());
      if (trans[key]) g.eng.push(trans[key].trim());
    }

    const vaggaTitle =
      (trans[`${uid}:0.2`] || root[`${uid}:0.2`] || `Vagga ${chNum}`).replace(/\s+/g, ' ').trim();

    const verses = [];
    let vIdx = 0;
    for (const [vKey, g] of verseGroups.entries()) {
      const engText = stripHtml(g.eng.join(' '));
      if (!engText) continue;
      vIdx++;
      const verseNum = Number(vKey.replace('dhp', '')) || vIdx;

      searchIndex.push({
        slug: 'dhammapada',
        title: 'Dhammapada',
        chapter: chNum,
        verse: verseNum,
        snippet: engText.slice(0, 140),
      });

      verses.push({
        n: verseNum,
        devanagari: [],
        iast: g.pali.map((line) => stripHtml(line)),
        translation: engText,
        translator: 'Bhikkhu Sujato (SuttaCentral)',
      });
    }

    totalVerses += verses.length;
    const vaggaAudio = dhpAudioByVagga.get(chNum);
    const chapterDoc = {
      slug: 'dhammapada',
      number: chNum,
      sanskritLabel: `वग्ग ${chNum}`,
      subtitle: uid.toUpperCase(),
      title: vaggaTitle,
      slokaRange: `${verses.length} Verses`,
      ...(vaggaAudio ? { ...vaggaAudio, audioLabel: 'English Audiobook' } : {}),
      verses,
    };

    const fileName = `ch-${pad2(chNum)}.json`;
    await fs.writeFile(path.join(dir, fileName), JSON.stringify(chapterDoc, null, 2), 'utf8');
    chapterSummaries.push({
      number: chNum,
      sanskritLabel: chapterDoc.sanskritLabel,
      title: chapterDoc.title,
      subtitle: chapterDoc.subtitle,
      versesCount: verses.length,
      file: fileName,
    });
  }

  const metaDoc = {
    slug: 'dhammapada',
    title: 'Dhammapada',
    subtitle: 'Sayings of the Buddha on mindfulness, clarity, and the path of awakening.',
    symbol: 'ध',
    tradition: 'yoga',
    traditionLabel: 'Contemplative',
    chaptersCount: chapterSummaries.length,
    versesCount: String(totalVerses),
    readingTime: '1h 30m',
    source: 'SuttaCentral (Bhikkhu Sujato, CC0)',
    recension: `${totalVerses} Verses · 26 Vaggas`,
    discourseTitle: 'Dhammapada Stillness',
    discourseSpeaker: '432Hz Tanpura Drone',
    discourseDurationSec: 900,
    baseFreqHz: 144.72,
    chapters: chapterSummaries,
  };
  await fs.writeFile(path.join(dir, 'meta.json'), JSON.stringify(metaDoc, null, 2), 'utf8');
  console.log(`  -> Dhammapada: ${chapterSummaries.length} vaggas, ${totalVerses} verses`);
  return metaDoc;
}

async function ingestYogaSutras(searchIndex) {
  console.log('4/4 Fetching Patanjali Yoga Sutras (4 Padas)...');
  const dir = path.join(TEXTS_DIR, 'patanjali-yoga-sutras');
  await fs.mkdir(dir, { recursive: true });

  const ysBase = 'https://archive.org/download/maharishi_patanjali';
  const padaMeta = [
    {
      num: 1, name: 'Samadhi Pada', sanskrit: 'समाधिपादः', rom: 'I', saPage: 'योगसूत्रम्/पादः १', enPage: 'Yoga Sutras/Book I',
      audioParts: [
        { label: 'Sutras 1–18', audioUrl: `${ysBase}/02PrathamAdhyayaSamadhipadSutra1To18.mp3`, durationSec: 1986 },
        { label: 'Sutras 19–31', audioUrl: `${ysBase}/03PrathamAdhyayaSamadhipadSutra19To31.mp3`, durationSec: 2007 },
        { label: 'Sutras 32–51', audioUrl: `${ysBase}/04PrathamAdhyayaSamadhipadSutra32To51.mp3`, durationSec: 2008 },
      ],
    },
    {
      num: 2, name: 'Sadhana Pada', sanskrit: 'साधनपादः', rom: 'II', saPage: 'योगसूत्रम्/पादः २', enPage: 'Yoga Sutras/Book II',
      audioParts: [
        { label: 'Sutras 1–22', audioUrl: `${ysBase}/05DvitiyaAdhyayaSadhanpadSutra1To22.mp3`, durationSec: 2052 },
        { label: 'Sutras 23–42', audioUrl: `${ysBase}/06DvitiyaAdhyayaSadhanpadSutra23To42.mp3`, durationSec: 1999 },
        { label: 'Sutras 43–55', audioUrl: `${ysBase}/07DvitiyaAdhyayaSadhanpadSutra43To55.mp3`, durationSec: 1994 },
      ],
    },
    {
      num: 3, name: 'Vibhuti Pada', sanskrit: 'विभूतिपादः', rom: 'III', saPage: 'योगसूत्रम्/पादः ३', enPage: 'Yoga Sutras/Book III',
      audioParts: [
        { label: 'Sutras 1–21', audioUrl: `${ysBase}/08TrutiyaAdhyayaVibhutipadSutra1To21.mp3`, durationSec: 2231 },
        { label: 'Sutras 22–40', audioUrl: `${ysBase}/09TrutiyaAdhyayaVibhutipadSutra22To40.mp3`, durationSec: 2329 },
        { label: 'Sutras 41–55', audioUrl: `${ysBase}/10TrutiyaAdhyayaVibhutipadSutra41To55.mp3`, durationSec: 2238 },
      ],
    },
    {
      num: 4, name: 'Kaivalya Pada', sanskrit: 'कैवल्यपादः', rom: 'IV', saPage: 'योगसूत्रम्/पादः ४', enPage: 'Yoga Sutras/Book IV',
      audioParts: [
        { label: 'Sutras 1–10', audioUrl: `${ysBase}/11ChaturthaAdhyayaKaivalyapadSutra1To10.mp3`, durationSec: 2331 },
        { label: 'Sutras 11–34', audioUrl: `${ysBase}/12ChaturthaAdhyayaKaivalyapadSutra11To34.mp3`, durationSec: 2249 },
      ],
    },
  ];

  // Fetch Romanized Sanskrit from styts/patanjali
  const latinTxt = await fetch('https://raw.githubusercontent.com/styts/patanjali/master/original_txt/latin.txt')
    .then((r) => (r.ok ? r.text() : ''))
    .catch(() => '');
  const latinByPada = { 1: new Map(), 2: new Map(), 3: new Map(), 4: new Map() };
  let curPada = 0;
  for (const line of latinTxt.split('\n')) {
    const trimmed = line.trim();
    if (/^I\.\s/.test(trimmed)) curPada = 1;
    else if (/^II\.\s/.test(trimmed)) curPada = 2;
    else if (/^III\.\s/.test(trimmed)) curPada = 3;
    else if (/^IV\.\s/.test(trimmed)) curPada = 4;
    const m = trimmed.match(/^(\d+)\.\s*\(\d+\)\s*(.+?)\s*\(\d+\)\s*$/);
    if (m && curPada >= 1 && curPada <= 4) {
      latinByPada[curPada].set(Number(m[1]), m[2].trim());
    }
  }

  const chapterSummaries = [];
  let totalVerses = 0;

  for (const p of padaMeta) {
    const [saRes, enRes] = await Promise.all([
      fetchJson(`https://sa.wikisource.org/w/api.php?action=parse&page=${encodeURIComponent(p.saPage)}&prop=text&format=json`),
      fetchJson(`https://en.wikisource.org/w/api.php?action=parse&page=${encodeURIComponent(p.enPage)}&prop=text&format=json`),
    ]);

    const devToLatinNum = (s) =>
      Number(s.replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d))));

    const saHtml = (saRes.parse?.text?.['*'] || '').replace(/<style[^>]*>.*?<\/style>/gs, '');
    const saSutras = new Map();
    for (const rawLine of saHtml
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .split('\n')) {
      const cleaned = rawLine.replace(/&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      const numM = cleaned.match(/॥\s*[०-९]+\.([०-९]+)\s*॥/);
      if (numM) {
        saSutras.set(devToLatinNum(numM[1]), cleaned);
      }
    }

    const enHtml = (enRes.parse?.text?.['*'] || '').replace(/<style[^>]*>.*?<\/style>/gs, '');
    const enSutras = new Map();
    for (const m of enHtml.matchAll(/<p[^>]*>(.*?)<\/p>/gs)) {
      const txt = stripHtml(m[1]);
      const numMatch = txt.match(/^(\d+)\.\s+(.+)$/);
      if (numMatch) {
        enSutras.set(Number(numMatch[1]), numMatch[2].trim());
      }
    }

    const maxNum = Math.max(
      ...[...saSutras.keys(), ...enSutras.keys(), ...latinByPada[p.num].keys(), 0]
    );
    const verses = [];
    for (let idx = 1; idx <= maxNum; idx++) {
      const saLine = saSutras.get(idx) || '';
      const eng = enSutras.get(idx) || '';
      const romLine = latinByPada[p.num].get(idx) || '';
      if (!saLine && !eng) continue;

      searchIndex.push({
        slug: 'patanjali-yoga-sutras',
        title: 'Patanjali Yoga Sutras',
        chapter: p.num,
        verse: idx,
        snippet: eng.slice(0, 140),
      });

      verses.push({
        n: idx,
        devanagari: saLine ? [saLine] : [],
        iast: romLine ? [romLine] : [],
        translation: eng,
        translator: 'Charles Johnston (Wikisource)',
      });
    }

    totalVerses += verses.length;
    const chapterDoc = {
      slug: 'patanjali-yoga-sutras',
      number: p.num,
      sanskritLabel: p.sanskrit,
      subtitle: p.name,
      title: p.name,
      slokaRange: `Sutras 1–${verses.length}`,
      audioUrl: p.audioParts[0].audioUrl,
      audioDurationSec: p.audioParts[0].durationSec,
      audioParts: p.audioParts,
      verses,
    };

    const fileName = `ch-${pad2(p.num)}.json`;
    await fs.writeFile(path.join(dir, fileName), JSON.stringify(chapterDoc, null, 2), 'utf8');
    chapterSummaries.push({
      number: p.num,
      sanskritLabel: p.sanskrit,
      title: p.name,
      subtitle: p.name,
      versesCount: verses.length,
      file: fileName,
    });
  }

  const metaDoc = {
    slug: 'patanjali-yoga-sutras',
    title: 'Patanjali Yoga Sutras',
    subtitle: '195 foundational aphorisms mapping the stilling of mind-waves into pure awareness.',
    symbol: 'यो',
    tradition: 'yoga',
    traditionLabel: 'Yoga',
    chaptersCount: chapterSummaries.length,
    versesCount: String(totalVerses),
    readingTime: '1h 10m',
    source: 'Wikisource (Charles Johnston & Sanskrit)',
    recension: `${totalVerses} Sutras · 4 Padas`,
    discourseTitle: 'Yoga Sutras Contemplation',
    discourseSpeaker: '432Hz Tanpura Drone',
    discourseDurationSec: 900,
    baseFreqHz: 136.1,
    chapters: chapterSummaries,
  };
  await fs.writeFile(path.join(dir, 'meta.json'), JSON.stringify(metaDoc, null, 2), 'utf8');
  console.log(`  -> Patanjali Yoga Sutras: ${chapterSummaries.length} padas, ${totalVerses} sutras`);
  return metaDoc;
}

async function ingestIshaUpanishad(searchIndex) {
  console.log('5/5 Fetching Isha Upanishad (Sanskrit + LibriVox Audio)...');
  const dir = path.join(TEXTS_DIR, 'isha-upanishad');
  await fs.mkdir(dir, { recursive: true });

  const [saRes, ishaAudioMeta] = await Promise.all([
    fetchJson(
      `https://sa.wikisource.org/w/api.php?action=parse&page=${encodeURIComponent('ईशोपनिषत्')}&prop=text&format=json`
    ),
    fetchJson('https://archive.org/metadata/ishaupanishad_1503_librivox').catch(() => null),
  ]);

  const saHtml = (saRes.parse?.text?.['*'] || '').replace(/<style[^>]*>.*?<\/style>/gs, '');
  const text = stripHtml(saHtml.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n'));
  const devToNum = (s) => Number(s.replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d))));

  // Match mantras ending with ॥ १ ॥ .. ॥ १८ ॥
  const mantras = [];
  const parts = text.split(/॥\s*([०-९]+)\s*॥/);
  for (let i = 0; i + 1 < parts.length; i += 2) {
    const body = parts[i].replace(/^.*अथ ईशोपनिषत्\s*॥\s*/s, '').trim();
    const num = devToNum(parts[i + 1]);
    if (num >= 1 && num <= 18 && body) {
      mantras.push({ n: num, text: `${body} ॥ ${parts[i + 1]} ॥` });
    }
  }

  const audioFile = (ishaAudioMeta?.files || []).find(
    (f) => f.name?.endsWith('_128kb.mp3') || (f.name?.endsWith('.mp3') && !f.name.includes('_64kb'))
  );
  const audioMeta = audioFile
    ? {
        audioUrl: `https://archive.org/download/ishaupanishad_1503_librivox/${encodeURIComponent(audioFile.name)}`,
        audioDurationSec: Math.round(Number(audioFile.length) || 364),
        audioLabel: 'English Audiobook',
      }
    : {};

  const verses = mantras.map((m) => {
    searchIndex.push({
      slug: 'isha-upanishad',
      title: 'Isha Upanishad',
      chapter: 1,
      verse: m.n,
      snippet: m.text.slice(0, 140),
    });
    return {
      n: m.n,
      devanagari: [m.text],
      iast: [],
      translation: '',
    };
  });

  const chapterDoc = {
    slug: 'isha-upanishad',
    number: 1,
    sanskritLabel: 'ईशोपनिषत्',
    subtitle: 'Shukla Yajurveda · 18 Mantras',
    title: 'Isha Upanishad',
    slokaRange: `Mantras 1–${verses.length}`,
    ...audioMeta,
    verses,
  };
  await fs.writeFile(path.join(dir, 'ch-01.json'), JSON.stringify(chapterDoc, null, 2), 'utf8');

  const metaDoc = {
    slug: 'isha-upanishad',
    title: 'Isha Upanishad',
    subtitle: 'The Inner Ruler — Seeing the Sacred Presence permeating every atom of creation.',
    symbol: 'ई',
    tradition: 'upanishad',
    traditionLabel: 'Upanishad',
    chaptersCount: 1,
    versesCount: String(verses.length),
    readingTime: '18m',
    source: 'Shukla Yajurveda (Sanskrit Wikisource & LibriVox)',
    recension: `${verses.length} Mantras`,
    discourseTitle: 'Isha Upanishad Recitation',
    discourseSpeaker: 'LibriVox Public Domain',
    discourseDurationSec: audioMeta.audioDurationSec || 364,
    baseFreqHz: 136.1,
    chapters: [
      {
        number: 1,
        sanskritLabel: 'ईशोपनिषत्',
        title: 'Isha Upanishad',
        subtitle: `${verses.length} Mantras`,
        versesCount: verses.length,
        file: 'ch-01.json',
      },
    ],
  };
  await fs.writeFile(path.join(dir, 'meta.json'), JSON.stringify(metaDoc, null, 2), 'utf8');
  console.log(`  -> Isha Upanishad: ${verses.length} mantras`);
  return metaDoc;
}

async function main() {
  await fs.mkdir(TEXTS_DIR, { recursive: true });
  const searchIndex = [];

  const metas = await Promise.all([
    ingestBhagavadGita(searchIndex),
    ingestAshtavakraGita(searchIndex),
    ingestDhammapada(searchIndex),
    ingestYogaSutras(searchIndex),
    ingestIshaUpanishad(searchIndex),
  ]);

  const catalogDoc = {
    generatedAt: new Date().toISOString(),
    shardedScriptures: metas.map((m) => ({
      slug: m.slug,
      title: m.title,
      subtitle: m.subtitle,
      symbol: m.symbol,
      tradition: m.tradition,
      traditionLabel: m.traditionLabel,
      chaptersLabel: `${m.chaptersCount} Chapters`,
      chaptersCount: m.chaptersCount,
      versesLabel: `${m.versesCount} Verses`,
      versesCount: m.versesCount,
      readingTime: m.readingTime,
      source: m.source,
      recension: m.recension,
      baseFreqHz: m.baseFreqHz,
      metaPath: `/library/texts/${m.slug}/meta.json`,
    })),
  };

  await fs.writeFile(path.join(LIB_DIR, 'catalog.json'), JSON.stringify(catalogDoc, null, 2), 'utf8');
  await fs.writeFile(path.join(LIB_DIR, 'search-index.json'), JSON.stringify(searchIndex), 'utf8');
  console.log(`\nComplete! Catalog has ${metas.length} sharded texts and ${searchIndex.length} searchable verses.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
