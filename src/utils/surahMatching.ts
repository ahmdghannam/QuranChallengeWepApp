import { QURAN_SURAHS, type QuranSurah, SURAH_ALIASES, SURAH_BY_NUMBER } from "../data/quranSurahs";

const ARABIC_BLOCK = /[\u0600-\u06FF]/;

/** Arabic-Indic and Eastern Arabic-Indic digits → Latin. */
function toLatinDigits(input: string): string {
  const arabicIndic = "٠١٢٣٤٥٦٧٨٩";
  const persianIndic = "۰۱۲۳۴۵۶۷۸۹";
  let out = "";
  for (const ch of input) {
    const a = arabicIndic.indexOf(ch);
    if (a !== -1) {
      out += String(a);
      continue;
    }
    const p = persianIndic.indexOf(ch);
    if (p !== -1) {
      out += String(p);
      continue;
    }
    out += ch;
  }
  return out;
}

/**
 * Shared normalization pipeline for Arabic + English + numbers.
 * - Lowercase, trim, collapse spaces
 * - Hyphens → spaces
 * - Strip common apostrophes (English names)
 * - Remove Arabic diacritics / tatweel
 * - Normalize common Arabic letter variants
 */
export function normalize(text: string): string {
  if (!text) {
    return "";
  }
  let t = toLatinDigits(text.trim());
  t = t.toLowerCase();
  t = t.replace(/-/g, " ");
  t = t.replace(/['’`ʼ]/g, "");
  t = t.replace(/\s+/g, " ");
  t = t.replace(/[\u0610-\u061A\u0640\u064B-\u065F\u0670]/g, "");
  t = t.replace(/[إأآٱ]/g, "ا");
  t = t.replace(/ة/g, "ه");
  t = t.replace(/ى/g, "ي");
  t = t.replace(/ؤ/g, "و");
  t = t.replace(/ئ/g, "ي");
  t = t.replace(/\s+/g, " ");
  return t.trim();
}

/**
 * Common spelling variants: with/without Arabic article "ال" and English "Al " / sun-letter articles.
 */
export function getVariants(text: string): Set<string> {
  const normalized = normalize(text);
  const variants = new Set<string>();
  if (!normalized) {
    return variants;
  }
  variants.add(normalized);
  if (normalized.startsWith("ال")) {
    variants.add(normalized.slice(2).trim());
  }
  if (normalized.startsWith("al ")) {
    variants.add(normalized.slice(3).trim());
  }
  const articles = ["an ", "ar ", "as ", "ad ", "az ", "at "] as const;
  for (const art of articles) {
    if (normalized.startsWith(art)) {
      variants.add(normalized.slice(art.length).trim());
    }
  }
  return variants;
}

function putKey(lookup: Map<string, QuranSurah>, key: string, surah: QuranSurah): void {
  if (!key) {
    return;
  }
  const existing = lookup.get(key);
  if (existing && existing.number !== surah.number) {
    return;
  }
  lookup.set(key, surah);
}

function registerRaw(lookup: Map<string, QuranSurah>, surah: QuranSurah, raw: string): void {
  const n = normalize(raw);
  if (!n) {
    return;
  }
  putKey(lookup, n, surah);
  for (const v of getVariants(n)) {
    putKey(lookup, v, surah);
  }
}

function buildSurahLookup(): Map<string, QuranSurah> {
  const lookup = new Map<string, QuranSurah>();
  for (const surah of QURAN_SURAHS) {
    registerRaw(lookup, surah, String(surah.number));
    registerRaw(lookup, surah, surah.name_in_arabic);
    registerRaw(lookup, surah, surah.name_in_english);
  }
  for (const [numStr, aliases] of Object.entries(SURAH_ALIASES)) {
    const surah = SURAH_BY_NUMBER.get(Number(numStr));
    if (!surah) {
      continue;
    }
    for (const alias of aliases) {
      registerRaw(lookup, surah, alias);
    }
  }
  return lookup;
}

/** Normalized string → canonical surah (O(1) lookup). */
export const SURAH_LOOKUP: ReadonlyMap<string, QuranSurah> = buildSurahLookup();

/**
 * Keys to try for the user's answer (normalized + articles + variants).
 */
export function expandUserKeys(userInput: string): Set<string> {
  const keys = new Set<string>();
  const n = normalize(userInput);
  if (!n) {
    return keys;
  }
  keys.add(n);
  for (const v of getVariants(n)) {
    keys.add(v);
  }
  if (ARABIC_BLOCK.test(n) && !n.startsWith("ال")) {
    const prefixed = `ال${n}`;
    keys.add(prefixed);
    for (const v of getVariants(prefixed)) {
      keys.add(v);
    }
  }
  if (!ARABIC_BLOCK.test(n) && n.length > 0 && !n.includes(" ") && !/^(al|an|ar|as|ad|az|at)\s/.test(n)) {
    const withAl = `al ${n}`;
    keys.add(withAl);
    for (const v of getVariants(withAl)) {
      keys.add(v);
    }
  }
  return keys;
}

export type SurahAnswerResult = {
  ok: boolean;
  matchedSurah: QuranSurah | null;
};

/**
 * Returns whether the user's answer identifies the expected surah.
 * Uses dictionary lookup only (no scan of all 114 names per guess).
 */
export function isCorrectSurahAnswer(userInput: string, correctSurahNumber: number): SurahAnswerResult {
  const expected = SURAH_BY_NUMBER.get(correctSurahNumber);
  if (!expected) {
    return { ok: false, matchedSurah: null };
  }
  const trimmed = userInput.trim();
  if (!trimmed) {
    return { ok: false, matchedSurah: null };
  }
  const asNumber = normalize(trimmed);
  if (/^\d+$/.test(asNumber)) {
    const n = Number.parseInt(asNumber, 10);
    if (n === correctSurahNumber) {
      return { ok: true, matchedSurah: expected };
    }
    return { ok: false, matchedSurah: null };
  }
  for (const key of expandUserKeys(trimmed)) {
    const hit = SURAH_LOOKUP.get(key);
    if (hit && hit.number === correctSurahNumber) {
      return { ok: true, matchedSurah: hit };
    }
  }
  return { ok: false, matchedSurah: null };
}
