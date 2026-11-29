#!/usr/bin/env node
/**
 * Re-scrapes all Stotra Ratnavali (stotra.in) pages and parses them LINE-BY-LINE
 * so mixed <p> tags (Devanagari + Roman + English in one <p>) never shift meanings
 * into the next verse, and strips all "Also Read / Found any spelling / Description" footers.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { devanagariToIAST } from './translit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const SHARDS_DIR = path.join(ROOT, 'public', 'library', 'chants');
const CATALOG_FILE = path.join(ROOT, 'public', 'library', 'chants-catalog.json');
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; AnantaLibraryBot/1.0)' };

function decodeEntities(str) {
  return (str || '')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function extractLines(html) {
  const body = html.slice(html.indexOf('<body'));
  const footerIdx = body.indexOf('<footer');
  const main = footerIdx > 0 ? body.slice(0, footerIdx) : body;

  // Convert block boundaries and <br> into newlines
  const text = decodeEntities(
    main
      .replace(/<script[^>]*>.*?<\/script>/gis, '')
      .replace(/<style[^>]*>.*?<\/style>/gis, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  );

  return text
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function parseStotraLines(lines) {
  // Start at first Devanagari line
  const firstDev = lines.findIndex((l) => /[\u0900-\u097F]{3,}/.test(l));
  if (firstDev < 0) return [];

  const stanzas = [];
  let current = null;
  let state = 'dev'; // 'dev' | 'other'

  for (let i = firstDev; i < lines.length; i++) {
    const line = lines[i];

    // Stop cleanly at stotra.in footer / commentary blocks
    if (
      /^(Also Read|Found any spelling|We appreciate your thoughts|Description of|Related Stotras|Previous Stotra|Next Stotra|Home|Disclaimer|Copyright)/i.test(
        line
      )
    ) {
      break;
    }

    const hasDev = /[\u0900-\u097F]{3,}/.test(line);
    if (hasDev) {
      // If we were already in 'other' (translit/meaning), this starts a NEW verse!
      if (!current || state === 'other') {
        if (current) stanzas.push(current);
        current = { devLines: [line], meaningLines: [] };
        state = 'dev';
      } else {
        current.devLines.push(line);
      }
      continue;
    }

    if (!current) continue;
    state = 'other';

    // Standalone verse number like ||3|| belongs to the current verse's end, not the next
    if (/^\|\|?\s*[0-9०-९]+\s*\|\|?$/.test(line)) {
      continue;
    }

    // Skip Latin transliteration lines (hyphenated Sanskrit like "achyutam-keshavam-krishna" or pipe-delimited)
    const isRomanTranslit =
      (/^[a-zāīūṛṝḷḹṅñṭḍṇśṣḥṁ\s,'’".\-|()0-9]+$/i.test(line) &&
        (/[a-z]+-[a-z]+/i.test(line) || /\|/.test(line))) ||
      /^(kaun kehte|tum meera|ber shabri|maa yashoda|gopiyon|har samay|krishna darshan)/i.test(line);

    if (isRomanTranslit) continue;

    // Otherwise it's English meaning!
    if (line.length > 2) {
      current.meaningLines.push(line.replace(/\|\|\s*[0-9०-९]+\s*\|\|?/g, '').trim());
    }
  }
  if (current) stanzas.push(current);

  return stanzas
    .map((s, idx) => {
      const text = s.devLines.join('\n').trim();
      const meaning = s.meaningLines
        .filter(Boolean)
        .join(' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      return {
        label: `Verse ${idx + 1}`,
        text,
        translit: devanagariToIAST(text),
        ...(meaning ? { meaning } : {}),
      };
    })
    .filter((s) => s.text.length >= 6);
}

(async () => {
  const sm = await (await fetch('https://stotra.in/sitemap.xml', { headers: HEADERS })).text();
  const urls = [...sm.matchAll(/<loc>(https:\/\/stotra\.in\/translation\/en\/[^<]+)<\/loc>/gi)].map(
    (m) => m[1]
  );
  const urlBySlug = new Map(urls.map((u) => [u.split('/').pop(), u]));

  const cat = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
  let fixed = 0;

  for (let i = 0; i < cat.length; i++) {
    const c = cat[i];
    if (c.sourceBadge !== 'Stotra Ratnavali') continue;
    const url = urlBySlug.get(c.slug);
    if (!url) continue;

    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) continue;
    const html = await res.text();
    const lines = extractLines(html);
    const cleanStanzas = parseStotraLines(lines);
    if (cleanStanzas.length === 0) continue;

    const shardPath = path.join(SHARDS_DIR, `${c.id}.json`);
    const existingShard = fs.existsSync(shardPath)
      ? JSON.parse(fs.readFileSync(shardPath, 'utf8'))
      : {};

    fs.writeFileSync(
      shardPath,
      JSON.stringify(
        {
          ...existingShard,
          id: c.id,
          slug: c.slug,
          title: c.title,
          deity: c.deity,
          tradition: c.tradition,
          sourceBadge: 'Stotra Ratnavali',
          stanzas: cleanStanzas,
        },
        null,
        2
      ),
      'utf8'
    );

    cat[i] = {
      ...c,
      stanzaCount: cleanStanzas.length,
      hasMeaning: cleanStanzas.some((s) => Boolean(s.meaning)),
      previewSanskrit: cleanStanzas[0].text.split('\n').slice(0, 2).join('\n'),
      previewTranslit: cleanStanzas[0].translit.split('\n').slice(0, 2).join('\n'),
      previewMeaning: cleanStanzas[0].meaning || c.previewMeaning,
    };
    fixed++;
  }

  fs.writeFileSync(CATALOG_FILE, JSON.stringify(cat, null, 2), 'utf8');
  console.log(`Fixed ${fixed} Stotra Ratnavali shards!`);
})();
