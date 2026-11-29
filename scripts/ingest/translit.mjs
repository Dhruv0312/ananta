// Deterministic Sanskrit/Awadhi Devanagari -> IAST Roman transliterator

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
