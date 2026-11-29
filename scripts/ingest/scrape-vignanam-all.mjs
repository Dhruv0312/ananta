#!/usr/bin/env node
/**
 * Scrapes ALL remaining unscraped Devanagari texts from vignanam.org (1,349 total),
 * skipping only exact duplicates of featured/scripture entries, generates IAST Roman
 * transliteration for every passage, shards into public/library/chants/<slug>.json,
 * and appends to public/library/chants-catalog.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { devanagariToIAST } from './translit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const PUBLIC_LIB = path.join(ROOT, 'public', 'library');
const SHARDS_DIR = path.join(PUBLIC_LIB, 'chants');
const CATALOG_FILE = path.join(PUBLIC_LIB, 'chants-catalog.json');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; AnantaLibraryBot/1.0)',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

const SKIP_SLUGS = new Set([
  // Featured audio chant aliases already in catalog (1..18)
  'mahamrityunjaya-mantra',
  'gayatri-mantra',
  'om-namah-shivaya',
  'purusha-sukta',
  'purusha-suktam',
  'hanuman-chalisa',
  'ashtalakshmi-stotram',
  'ashta-lakshmi-stotram',
  'rudrashtakam',
  'sri-rudrashtakam',
  'vishnu-sahasranamam',
  'sree-vishnu-sahasra-nama-stotram',
  'sri-vishnu-sahasranama-stotram',
  'lingashtakam',
  'sri-suktam',
  'nirvana-shatkam',
  'nirvana-shatakam',
  'nirvana-shatakam-atma-shatakam',
  'bhaja-govindam',
  'bhaja-govindam-moha-mudagaram',
  'ganapati-atharvashirsha',
  'sri-ganapati-atharvashirsha-upanishad',
  'sri-rudram-namakam-chamakam',
  'shiv-tandav-stotram',
  'shiva-tandava-stotram',
  'aditya-hridayam',
  'aditya-hrudayam',
  'nasadiya-sukta',
  'nasadiya-suktam',
  'shanti-mantra',
  // Duplicates already dropped in favor of English-translated / audio versions
  'kalabhairava-ashtakam',
  'achyutashtakam',
  'sri-mahishasura-mardini-stotram-ayigiri-nandini',
  'rama-raksha-stotram',
  'sri-ramashtakam-rama-ashtakam',
  'dwadasa-jyotirlinga-stotram',
  'navadurga-stotram',
  'sri-govindashtakam-govinda-ashtakam',
  'sree-saraswati-ashtottara-sata-nama-stotram',
  'sree-ramaashtottara-sata-nama-stotram',
  'aparadha-kshamapana-stotram-devi',
  'sri-shiva-chalisa-doha-chaupai',
  'sri-ganapathi-mangalashtakam',
]);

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

function stripTags(html) {
  return decodeEntities((html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''))
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

function titleFromSlug(slug) {
  return slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

async function fetchText(url, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const res = await fetch(url, { headers: HEADERS, signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) return await res.text();
      if (res.status === 404) return null;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
  }
  return null;
}

function parseVignanam(html, slug) {
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is);
  const engTitle = titleMatch
    ? decodeEntities(titleMatch[1])
        .replace(/\s*-\s*Devanagari\s*\|\s*Vaidika Vignanam.*$/i, '')
        .trim()
    : titleFromSlug(slug);

  const stitleMatch = html.match(/<p[^>]*id="stitle"[^>]*>([\s\S]*?)<\/p>/i);
  const sanskritTitle = stitleMatch ? stripTags(stitleMatch[1]) : undefined;

  const stextStart = html.indexOf('id="stext"');
  if (stextStart < 0) return null;
  const sub = html.slice(stextStart);
  const relIdx = sub.indexOf('relatedCategories');
  const contentHtml = relIdx > 0 ? sub.slice(0, relIdx) : sub.slice(0, 140000);

  const pMatches = [...contentHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]).replace(/^(चौपाई|दोहा)\s*\n+/g, '').trim())
    .filter(
      (t) =>
        t.length > 2 &&
        /[\u0900-\u097F]/.test(t) &&
        !/Browse Related|Vaidika Vignanam|This document is in/i.test(t)
    );

  if (pMatches.length === 0) return null;

  const stanzas = pMatches.map((text, idx) => ({
    label: `Passage ${idx + 1}`,
    text,
    translit: devanagariToIAST(text),
  }));

  return {
    slug,
    title: engTitle || titleFromSlug(slug),
    sanskritTitle,
    sourceBadge: 'Vaidika Vignanam',
    stanzas,
  };
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  let done = 0;

  async function worker() {
    while (true) {
      const i = nextIdx++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
      done++;
      if (done % 100 === 0 || done === items.length) {
        console.log(`  Progress: ${done}/${items.length}`);
      }
      await new Promise((r) => setTimeout(r, 40));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}

(async () => {
  const cat = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
  const existing = new Set(cat.map((c) => c.slug));

  const vg = await fetchText('https://vignanam.org/sitemap.xml');
  const allDev = [...(vg || '').matchAll(/<loc>\s*devanagari\/([^<\s]+)\.html\s*<\/loc>/gi)].map(
    (m) => m[1]
  );

  const targets = allDev.filter(
    (s) =>
      !existing.has(s) &&
      !SKIP_SLUGS.has(s) &&
      !/^srimad-bhagawad-gita-chapter-/.test(s)
  );
  console.log(`Scraping ${targets.length} remaining Devanagari texts from vignanam.org...`);

  const parsed = await runPool(targets, 12, async (slug) => {
    const html = await fetchText(`https://vignanam.org/devanagari/${slug}.html`);
    if (!html) return null;
    return parseVignanam(html, slug);
  });

  let added = 0;
  for (const item of parsed) {
    if (!item || existing.has(item.slug)) continue;
    existing.add(item.slug);
    added++;

    const mins = Math.max(2, Math.round(item.stanzas.length * 0.45));
    const first = item.stanzas[0];

    fs.writeFileSync(
      path.join(SHARDS_DIR, `${item.slug}.json`),
      JSON.stringify(
        {
          id: item.slug,
          slug: item.slug,
          title: item.title,
          sanskritTitle: item.sanskritTitle,
          deity: 'Vedic & Universal',
          tradition: 'Stotra',
          sourceBadge: item.sourceBadge,
          stanzas: item.stanzas,
        },
        null,
        2
      ),
      'utf8'
    );

    cat.push({
      id: item.slug,
      slug: item.slug,
      title: item.title,
      sanskritTitle: item.sanskritTitle,
      sourceBadge: item.sourceBadge,
      tradition: 'Stotra',
      deity: 'Vedic & Universal',
      stanzaCount: item.stanzas.length,
      duration: `${mins} min`,
      durationSec: mins * 60,
      freqHz: 136.1,
      hasMeaning: false,
      curatedRank: 250,
      previewSanskrit: first.text.split('\n').slice(0, 2).join('\n'),
      previewTranslit: (first.translit || '').split('\n').slice(0, 2).join('\n'),
      previewMeaning: `Complete Devanagari and Roman IAST edition from ${item.sourceBadge} (${item.stanzas.length} passages).`,
      shardUrl: `/library/chants/${item.slug}.json`,
    });
  }

  fs.writeFileSync(CATALOG_FILE, JSON.stringify(cat, null, 2), 'utf8');
  console.log(`Added ${added} new texts! Total catalog before normalization: ${cat.length}`);
})();
