#!/usr/bin/env node
/**
 * Scrapes stotra.in (28 English-translated stotras) and vignanam.org (~450+ Vedic Suktas,
 * Upanishads, Sahasranamams, Ashtakams, and Stotrams), merges with Ananta's 18 featured
 * audio chants, generates IAST Roman transliteration for every stanza, and shards all
 * texts into public/library/chants/<slug>.json + public/library/chants-catalog.json.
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
const EXISTING_TEXTS_FILE = path.join(PUBLIC_LIB, 'chants-texts.json');
const ANANTA_DATA_FILE = path.join(ROOT, 'src', 'data', 'anantaData.ts');

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (compatible; AnantaLibraryBot/1.0)',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
};

fs.mkdirSync(SHARDS_DIR, { recursive: true });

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
  return decodeEntities(
    (html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n')
    .trim();
}

function inferDeity(slug, title) {
  const s = `${slug} ${title}`.toLowerCase();
  if (/ganapati|ganesha|vinayaka|vakratunda|sankata/.test(s)) return 'Lord Ganesha';
  if (/hanuman|anjaneya|maruti|manojavam/.test(s)) return 'Lord Hanuman';
  if (/shiva|siva|rudra|linga|bhairav|bilva|kasi|vishwanath|chandrasekhara|dakshinamurthy|shambhu|shankar|tandav|nirvana|mrityunjaya|panchakshari|ardhanareeswara|natara|bhoothnath|kalabhairav/.test(s))
    return 'Lord Shiva';
  if (/krishna|govinda|madhura|achyut|gopal|damodara|mukunda|radha/.test(s)) return 'Lord Krishna';
  if (/rama|raghupati|sita|ayodhya/.test(s)) return 'Lord Rama';
  if (/vishnu|narayana|venkateswara|hari|narasimha|hayagriva|purusha|sudarshana|dashavatara|ranganatha|balaji|shantakaram/.test(s))
    return 'Maha Vishnu';
  if (/lakshmi|sri-suktam|kanakadhara|mahalakshmi/.test(s)) return 'Goddess Lakshmi';
  if (/saraswati|sharada/.test(s)) return 'Goddess Saraswati';
  if (/durga|devi|lalita|bhavani|mahishasura|kali|annapurna|meenakshi|kamakshi|gayatri|tripura|chandi|pratyangira|balambika|rajarajeswari|syamala|shyamala/.test(s))
    return 'Goddess Devi';
  if (/surya|aditya|navagraha|graha|shani|mangala|budha|guru|shukra|rahu|ketu/.test(s))
    return 'Surya & Navagraha';
  if (/subrahmanya|subramanya|kartikeya|murugan|skanda|shanmukha/.test(s))
    return 'Lord Subrahmanya';
  if (/dattatreya|guru-paduka|guru-ashtakam|guru-stotram|shirdi|raghavendra/.test(s))
    return 'Guru & Dattatreya';
  if (/ganga|yamuna|narmada|kaveri|tulasi|tulsi/.test(s)) return 'Sacred Rivers & Nature';
  return 'Vedic / Universal';
}

function inferTradition(slug) {
  const s = slug.toLowerCase();
  if (/upanishad/.test(s)) return 'Upanishad';
  if (/suktam|rudram|mantra-pushpam|shanti-mantram|ghanapatham|vedic|gayatri-mantram/.test(s))
    return 'Vedic';
  if (/ashtakam|shatakam/.test(s)) return 'Ashtakam';
  if (/chalisa|aarti|bhajan|raghupati|achyutam|stuti/.test(s)) return 'Bhajan';
  return 'Stotra';
}

function slugifyTitle(t) {
  return t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function titleFromSlug(slug) {
  return slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function estimateReadDuration(stanzaCount) {
  const mins = Math.max(2, Math.round(stanzaCount * 0.45));
  return { duration: `${mins} min`, durationSec: mins * 60 };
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
    await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
  }
  return null;
}

// Parse stotra.in page -> { title, author, stanzas: [{ label, text, translit, meaning }] }
function parseStotraIn(html, url) {
  const slug = url.split('/').pop() || 'stotra';
  const h1Match = html.match(/<h1[^>]*>(.*?)<\/h1>/is);
  const rawTitle = h1Match ? stripTags(h1Match[1]) : titleFromSlug(slug);
  const title = rawTitle
    .replace(/\s*[-–|].*?(English|Translation|Meaning|Lyrics|Sanskrit).*$/i, '')
    .trim();

  // Extract the main beige stotra card
  const boxStart = html.indexOf('bg-[#FFF0CE]');
  if (boxStart < 0) return null;
  const openEnd = html.indexOf('>', boxStart);
  const afterBox = html.slice(openEnd + 1);
  // Stop at closing div of the card (next <div class="... or </section or <footer)
  const endIdx = afterBox.search(/<\/div>\s*(?:<div|<section|<footer|<script)/i);
  const cardHtml = endIdx > 0 ? afterBox.slice(0, endIdx) : afterBox.slice(0, 60000);

  const pMatches = [...cardHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((t) => t.length > 1);

  const stanzas = [];
  let current = null;

  for (const p of pMatches) {
    const hasDev = /[\u0900-\u097F]{3,}/.test(p);
    if (hasDev) {
      if (current) stanzas.push(current);
      current = {
        label: `Verse ${stanzas.length + 1}`,
        text: p,
        translit: devanagariToIAST(p),
        meaningParts: [],
      };
    } else if (current) {
      // Heuristic: transliteration lines have | or || or hyphenated Sanskrit words and lowercase
      const isTranslit =
        current.meaningParts.length === 0 &&
        !current.customTranslit &&
        (/\|/.test(p) || (p.split('\n').length >= 2 && /[a-z]+-[a-z]+/i.test(p)));
      if (isTranslit) {
        current.customTranslit = true;
        // Keep our clean IAST translit unless stotra.in's is cleaner
      } else {
        current.meaningParts.push(p);
      }
    }
  }
  if (current) stanzas.push(current);

  const cleanStanzas = stanzas
    .map((s, idx) => ({
      label: `Verse ${idx + 1}`,
      text: s.text,
      translit: s.translit,
      meaning: s.meaningParts.length ? s.meaningParts.join(' ').replace(/\s{2,}/g, ' ').trim() : undefined,
    }))
    .filter((s) => s.text.length >= 6);

  if (cleanStanzas.length === 0) return null;

  return {
    slug,
    title: title || titleFromSlug(slug),
    sourceBadge: 'Stotra Ratnavali',
    deity: inferDeity(slug, title),
    tradition: inferTradition(slug),
    stanzas: cleanStanzas,
  };
}

// Parse vignanam.org Devanagari page -> { title, sanskritTitle, stanzas }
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
  const contentHtml = relIdx > 0 ? sub.slice(0, relIdx) : sub.slice(0, 120000);

  const pMatches = [...contentHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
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
    deity: inferDeity(slug, engTitle),
    tradition: inferTradition(slug),
    stanzas,
  };
}

// Load our 18 featured audio chants directly from anantaData.ts + chants-texts.json
function loadFeaturedChants() {
  const ts = fs.readFileSync(ANANTA_DATA_FILE, 'utf8');
  const start = ts.indexOf('export const CHANTS: Chant[] = [');
  const end = ts.indexOf('export const EXPLORE_AUDIO_TRACKS', start);
  const block = ts.slice(start, end);

  const existingTexts = fs.existsSync(EXISTING_TEXTS_FILE)
    ? JSON.parse(fs.readFileSync(EXISTING_TEXTS_FILE, 'utf8'))
    : {};

  // Parse each object block inside CHANTS
  const items = [];
  const objRegex = /\{\s*id:\s*'(\d+)'([\s\S]*?)\n  \},/g;
  let m;
  while ((m = objRegex.exec(block)) !== null) {
    const id = m[1];
    const body = m[2];
    const getStr = (k) => {
      const r = new RegExp(`${k}:\\s*(?:'([^']*)'|"([^"]*)")`, 's');
      const hit = body.match(r);
      return hit ? hit[1] ?? hit[2] ?? '' : '';
    };
    const getNum = (k) => {
      const r = new RegExp(`${k}:\\s*([0-9.]+)`);
      const hit = body.match(r);
      return hit ? Number(hit[1]) : 0;
    };

    const title = getStr('title');
    const slug = slugifyTitle(title);
    const stanzas = existingTexts[id] || [
      {
        label: 'Mūla Mantra',
        text: getStr('sanskrit'),
        translit: getStr('translit'),
        meaning: getStr('meaning'),
      },
    ];

    items.push({
      id,
      slug,
      title,
      sourceBadge: getStr('sourceBadge'),
      tradition: getStr('tradition') || 'Vedic',
      deity: getStr('deity'),
      duration: getStr('duration'),
      durationSec: getNum('durationSec') || 300,
      freqHz: getNum('freqHz') || 136.1,
      audioUrl: getStr('audioUrl') || undefined,
      previewSanskrit: getStr('sanskrit'),
      previewTranslit: getStr('translit'),
      previewMeaning: getStr('meaning'),
      stanzas,
    });
  }
  return items;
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
      if (done % 50 === 0 || done === items.length) {
        process.stdout.write(`  Progress: ${done}/${items.length}\n`);
      }
      await new Promise((r) => setTimeout(r, 60));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}

// Known slug aliases so we don't duplicate our 18 featured audio chants
const FEATURED_SLUG_ALIASES = new Set([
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
  'sri-vishnu-sahasranama-stotram',
  'lingashtakam',
  'sri-suktam',
  'nirvana-shatakam',
  'nirvana-shatakam-atma-shatakam',
  'bhaja-govindam',
  'ganapati-atharvashirsha',
  'sri-ganapati-atharvashirsha-upanishad',
  'sri-rudram-namakam-chamakam',
  'shiv-tandav-stotram',
  'shiva-tandava-stotram',
  'aditya-hridayam',
  'nasadiya-sukta',
  'nasadiya-suktam',
  'shanti-mantra',
]);

(async () => {
  console.log('1/4 Loading 18 featured Ananta audio chants...');
  const featured = loadFeaturedChants();
  const catalog = [];
  const seenSlugs = new Set(FEATURED_SLUG_ALIASES);

  for (const f of featured) {
    seenSlugs.add(f.slug);
    const shardPath = path.join(SHARDS_DIR, `${f.id}.json`);
    fs.writeFileSync(
      shardPath,
      JSON.stringify(
        {
          id: f.id,
          slug: f.slug,
          title: f.title,
          deity: f.deity,
          tradition: f.tradition,
          sourceBadge: f.sourceBadge,
          stanzas: f.stanzas,
        },
        null,
        2
      ),
      'utf8'
    );
    catalog.push({
      id: f.id,
      slug: f.slug,
      title: f.title,
      sourceBadge: f.sourceBadge,
      tradition: f.tradition,
      deity: f.deity,
      stanzaCount: f.stanzas.length,
      duration: f.duration,
      durationSec: f.durationSec,
      freqHz: f.freqHz,
      audioUrl: f.audioUrl,
      hasMeaning: f.stanzas.some((s) => Boolean(s.meaning)),
      previewSanskrit: f.previewSanskrit,
      previewTranslit: f.previewTranslit,
      previewMeaning: f.previewMeaning,
      shardUrl: `/library/chants/${f.id}.json`,
    });
  }
  console.log(`  -> Wrote ${featured.length} featured audio chant shards.`);

  // 2. Scrape stotra.in (all 28 translation/en pages)
  console.log('\n2/4 Scraping stotra.in (English-translated Stotra Ratnavali)...');
  const stSitemap = await fetchText('https://stotra.in/sitemap.xml');
  const stUrls = [...(stSitemap || '').matchAll(/<loc>(https:\/\/stotra\.in\/translation\/en\/[^<]+)<\/loc>/gi)].map(
    (m) => m[1]
  );
  console.log(`  Found ${stUrls.length} stotra.in translation URLs.`);

  const stParsed = await runPool(stUrls, 6, async (url) => {
    const html = await fetchText(url);
    if (!html) return null;
    return parseStotraIn(html, url);
  });

  let stAdded = 0;
  for (const item of stParsed) {
    if (!item || seenSlugs.has(item.slug)) continue;
    seenSlugs.add(item.slug);
    stAdded++;
    const est = estimateReadDuration(item.stanzas.length);
    const first = item.stanzas[0];
    fs.writeFileSync(
      path.join(SHARDS_DIR, `${item.slug}.json`),
      JSON.stringify(
        {
          id: item.slug,
          slug: item.slug,
          title: item.title,
          deity: item.deity,
          tradition: item.tradition,
          sourceBadge: item.sourceBadge,
          stanzas: item.stanzas,
        },
        null,
        2
      ),
      'utf8'
    );
    catalog.push({
      id: item.slug,
      slug: item.slug,
      title: item.title,
      sourceBadge: item.sourceBadge,
      tradition: item.tradition,
      deity: item.deity,
      stanzaCount: item.stanzas.length,
      duration: est.duration,
      durationSec: est.durationSec,
      freqHz: 136.1,
      hasMeaning: item.stanzas.some((s) => Boolean(s.meaning)),
      previewSanskrit: first.text.split('\n').slice(0, 2).join('\n'),
      previewTranslit: (first.translit || '').split('\n').slice(0, 2).join('\n'),
      previewMeaning: first.meaning || `Sacred ${item.tradition.toLowerCase()} in praise of ${item.deity}.`,
      shardUrl: `/library/chants/${item.slug}.json`,
    });
  }
  console.log(`  -> Added ${stAdded} unique stotra.in hymns with English translations.`);

  // 3. Scrape vignanam.org (~450+ Suktas, Upanishads, Sahasranamams, Ashtakams, Stotrams)
  console.log('\n3/4 Scraping vignanam.org (Vedic Suktas, Upanishads, Ashtakams & Stotrams)...');
  const vgSitemap = await fetchText('https://vignanam.org/sitemap.xml');
  const allDevSlugs = [
    ...(vgSitemap || '').matchAll(/<loc>\s*devanagari\/([^<\s]+)\.html\s*<\/loc>/gi),
  ].map((m) => m[1]);

  const targetSlugs = allDevSlugs.filter(
    (s) =>
      /upanishad|suktam|rudram|mantra-pushpam|shanti-mantram|ghanapatham|sahasranam|ashtakam|shatakam|stotram|stuti|kavacham|hridayam|chalisa/.test(
        s
      ) && !seenSlugs.has(s)
  );
  console.log(`  Selected ${targetSlugs.length} Vedic, Upanishad, Ashtakam & Stotra slugs from vignanam.org.`);

  const vgParsed = await runPool(targetSlugs, 10, async (slug) => {
    const html = await fetchText(`https://vignanam.org/devanagari/${slug}.html`);
    if (!html) return null;
    return parseVignanam(html, slug);
  });

  let vgAdded = 0;
  for (const item of vgParsed) {
    if (!item || seenSlugs.has(item.slug)) continue;
    seenSlugs.add(item.slug);
    vgAdded++;
    const est = estimateReadDuration(item.stanzas.length);
    const first = item.stanzas[0];
    fs.writeFileSync(
      path.join(SHARDS_DIR, `${item.slug}.json`),
      JSON.stringify(
        {
          id: item.slug,
          slug: item.slug,
          title: item.title,
          sanskritTitle: item.sanskritTitle,
          deity: item.deity,
          tradition: item.tradition,
          sourceBadge: item.sourceBadge,
          stanzas: item.stanzas,
        },
        null,
        2
      ),
      'utf8'
    );
    catalog.push({
      id: item.slug,
      slug: item.slug,
      title: item.title,
      sanskritTitle: item.sanskritTitle,
      sourceBadge: item.sourceBadge,
      tradition: item.tradition,
      deity: item.deity,
      stanzaCount: item.stanzas.length,
      duration: est.duration,
      durationSec: est.durationSec,
      freqHz: 136.1,
      hasMeaning: false,
      previewSanskrit: first.text.split('\n').slice(0, 2).join('\n'),
      previewTranslit: (first.translit || '').split('\n').slice(0, 2).join('\n'),
      previewMeaning: `Complete Devanagari and Roman IAST edition from ${item.sourceBadge} (${item.stanzas.length} passages).`,
      shardUrl: `/library/chants/${item.slug}.json`,
    });
  }

  console.log(`\n4/4 Writing ${CATALOG_FILE}...`);
  fs.writeFileSync(CATALOG_FILE, JSON.stringify(catalog, null, 2), 'utf8');

  const byTrad = {};
  for (const c of catalog) byTrad[c.tradition] = (byTrad[c.tradition] || 0) + 1;
  console.log(`\nDONE! Total chants & hymns in catalog: ${catalog.length}`);
  console.log('By tradition:', byTrad);
  console.log(
    `Catalog size: ${(fs.statSync(CATALOG_FILE).size / 1024).toFixed(1)} KB`
  );
})();
