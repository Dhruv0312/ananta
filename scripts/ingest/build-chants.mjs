#!/usr/bin/env node
/**
 * Fetches complete multi-verse Sanskrit/Awadhi texts for Ananta Chants,
 * strips all Wikisource TOC/metadata/HTML entities, groups lines into complete
 * double-danda (॥) verses, and writes public/library/chants-texts.json.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '..', '..', 'public', 'library', 'chants-texts.json');

const SA_PAGES = [
  { id: '4', page: 'पुरुषसूक्तम्' },
  { id: '6', page: 'अष्टलक्ष्मी स्तोत्रम्' },
  { id: '7', page: 'रुद्राष्टकम्' },
  { id: '8', page: 'विष्णुसहस्रनामस्तोत्रम्‌', startAfter: 'ध्यानम्' },
  { id: '9', page: 'लिङ्गाष्टकम्' },
  { id: '10', page: 'श्रीसूक्तम्' },
  { id: '11', page: 'निर्वाणषट्कम्' },
  { id: '12', page: 'भजगोविन्दम्' },
  { id: '13', page: 'गणपत्यथर्वशीर्षम्' },
  { id: '15', page: 'शिवताण्डवस्तोत्रम्' },
  { id: '16', page: 'आदित्यहृदयम्' },
  { id: '17', page: 'ऋग्वेदः सूक्तं १०.१२९' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanSaHtml(html, startAfter) {
  let s = (html || '')
    // Remove style, script, TOC, edit links, tables, metadata blocks
    .replace(/<style[^>]*>.*?<\/style>/gs, '')
    .replace(/<script[^>]*>.*?<\/script>/gs, '')
    .replace(/<div[^>]*id="toc"[^>]*>.*?<\/div>/gs, '')
    .replace(/<div[^>]*class="[^"]*toc[^"]*"[^>]*>.*?<\/div>/gs, '')
    .replace(/<table[^>]*>.*?<\/table>/gs, '')
    .replace(/<div[^>]*id="ws-data"[^>]*>.*?<\/div>/gs, '')
    .replace(/<div[^>]*class="[^"]*ws-noexport[^"]*"[^>]*>.*?<\/div>/gs, '')
    .replace(/<span[^>]*class="mw-editsection"[^>]*>.*?<\/span>/gs, '')
    .replace(/<sup[^>]*>.*?<\/sup>/gs, '');

  // Convert line/paragraph breaks before stripping tags
  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|poem)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    // Decode HTML entities (including &lt;poem&gt;)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    // Strip any decoded tags like <poem> or </poem>
    .replace(/<\/?[a-z][^>]*>/gi, '')
    // Remove zero-width joiners at start/end and stray Latin usernames/notes
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\r\n/g, '\n');

  if (startAfter && s.includes(startAfter)) {
    s = s.slice(s.indexOf(startAfter));
  }

  // Filter out TOC lines, Latin-only lines, Wikisource boilerplate
  const lines = s
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => {
      if (!l) return true; // preserve paragraph breaks temporarily
      if (/^[A-Za-z0-9\s.,'"_-]+$/.test(l)) return false; // drop English/Latin junk like "Ritesh vaidik"
      if (/^(अन्तर्विषयाः|स्थूलाक्षरैः|मूलपाठः|स्रोतः|बाह्यसम्पर्कतन्तुः)/.test(l)) return false;
      if (/^[०-९0-9]+\s+(मूलपाठः|पूर्वन्यासः|अथ|उत्तरन्यासः|स्तोत्रम्|उपसंहार|पर्याय|स्रोतः)/.test(l)) return false;
      if (/सम्पाद्यताम्/.test(l)) return false;
      return true;
    });

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function groupIntoCompleteVerses(cleanedText) {
  // Normalize double pipes || to ॥
  const norm = cleanedText.replace(/\|\|/g, '॥').replace(/\|/g, '।');

  // Split whenever a double-danda verse ending occurs: ॥ १२ ॥ or ॥१२॥ or ॥
  const chunks = norm
    .split(/(?<=॥\s*[०-९0-9-]*\s*॥)|(?<=॥)(?=\s*\n)/)
    .map((c) =>
      c
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .join('\n')
    )
    .filter((c) => c.length > 8);

  // Merge tiny title/heading-only lines (like ॥ आदिलक्ष्मी ॥) into the next stanza as a label!
  const stanzas = [];
  let pendingHeading = null;

  for (const chunk of chunks) {
    const plain = chunk.replace(/[॥।०-९0-9\s:-]/g, '');
    if (plain.length <= 18 && !chunk.includes('\n')) {
      pendingHeading = chunk.replace(/^[॥\s]+|[॥\s]+$/g, '').trim();
      continue;
    }
    stanzas.push({
      ...(pendingHeading ? { label: pendingHeading } : {}),
      text: chunk,
    });
    pendingHeading = null;
  }

  return stanzas;
}

async function main() {
  const out = {};

  for (const item of SA_PAGES) {
    try {
      const url = `https://sa.wikisource.org/w/api.php?action=parse&page=${encodeURIComponent(item.page)}&prop=text&format=json`;
      const res = await fetch(url, { headers: { 'User-Agent': 'AnantaLibraryBuilder/1.0' } });
      const data = await res.json();
      const cleaned = cleanSaHtml(data.parse?.text?.['*'] || '', item.startAfter);
      const stanzas = groupIntoCompleteVerses(cleaned);
      if (stanzas.length > 0) {
        out[item.id] = stanzas;
        console.log(`Fetched chant ${item.id} (${item.page}): ${stanzas.length} clean verses`);
      }
      await sleep(350);
    } catch (e) {
      console.warn(`Skipped ${item.page}: ${e.message}`);
    }
  }

  // Hanuman Chalisa (id '5') from open JSON
  try {
    const hc = await (
      await fetch('https://raw.githubusercontent.com/AdiyogiArts/hanuman-chalisa-json/main/hanuman-chalisa.json')
    ).json();
    if (Array.isArray(hc) && hc.length > 0) {
      out['5'] = hc.map((v) => ({
        label: v.type === 'doha' ? `Doha ${v.number}` : `Chaupai ${v.number}`,
        text: v.awadhi.replace(/। /g, '।\n'),
        meaning: v.english,
      }));
      console.log(`Fetched chant 5 (Hanuman Chalisa): ${out['5'].length} clean verses`);
    }
  } catch (e) {
    console.warn(`Skipped Hanuman Chalisa: ${e.message}`);
  }

  await fs.mkdir(path.dirname(OUT_FILE), { recursive: true });
  await fs.writeFile(OUT_FILE, JSON.stringify(out, null, 2), 'utf8');
  console.log(`Wrote ${Object.keys(out).length} complete chant texts to ${OUT_FILE}`);
}

main();
