/**
 * Split API ayah Arabic text into whitespace-separated tokens.
 */
export function tokenizeAyahArabic(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

/** Math / dingbats / misc symbols common in footnotes (e.g. ∴), not Quranic wording. */
const NON_VERSE_SYMBOL = /[\u2190-\u22FF\u2300-\u23FF\u25A0-\u25FF\u2B00-\u2BFF]/;

const HAS_LATIN = /[A-Za-z]/;
const HAS_ANY_DIGIT = /[\d\u0660-\u0669\u06F0-\u06F9]/;

/** Need enough real words to mask one while leaving readable context. */
const MIN_ELIGIBLE_TOKENS_IN_AYAH = 2;

/** Random ayahs to try when building a missing-word round (some rows fail verse/word filters). */
export const MISSING_WORD_RANDOM_TRIES = 16;

function countArabicScriptLetters(s: string): number {
  try {
    const m = s.match(/\p{Script=Arabic}/gu);
    return m ? m.length : 0;
  } catch {
    let n = 0;
    for (const ch of s) {
      const cp = ch.codePointAt(0)!;
      if (
        (cp >= 0x0621 && cp <= 0x063a) ||
        (cp >= 0x0641 && cp <= 0x064a) ||
        (cp >= 0x0671 && cp <= 0x06d3) ||
        (cp >= 0x06d5 && cp <= 0x06d5) ||
        (cp >= 0x06ee && cp <= 0x06ef) ||
        (cp >= 0x06fa && cp <= 0x06fc) ||
        (cp >= 0x06ff && cp <= 0x06ff) ||
        (cp >= 0x0750 && cp <= 0x077f) ||
        (cp >= 0x08a0 && cp <= 0x08c9) ||
        (cp >= 0xfb50 && cp <= 0xfbc1) ||
        (cp >= 0xfbd3 && cp <= 0xfd3d) ||
        (cp >= 0xfe70 && cp <= 0xfefc)
      ) {
        n += 1;
      }
    }
    return n;
  }
}

/**
 * A single whitespace token is eligible to be the hidden “word” if it looks like
 * Quranic Arabic (not Latin, digits, list markers, or footnote symbols).
 */
export function isEligibleMissingWordToken(token: string): boolean {
  if (!token || token.length > 48) {
    return false;
  }
  if (HAS_LATIN.test(token) || HAS_ANY_DIGIT.test(token)) {
    return false;
  }
  if (NON_VERSE_SYMBOL.test(token)) {
    return false;
  }
  const ar = countArabicScriptLetters(token);
  if (ar < 1) {
    return false;
  }
  /** Single-letter tokens are almost always و/ف/ب/ل/ك (allowed); other lone symbols are not. */
  if (ar === 1 && token.length > 2) {
    return false;
  }
  return true;
}

/**
 * Reject whole blocks that are clearly not a single ayah (footnotes, numbered lessons, tables).
 */
export function isAyahEligibleForMissingWord(text: string): boolean {
  const raw = text.trim();
  if (!raw) {
    return false;
  }

  const lines = raw.split(/\r?\n/);
  if (lines.length > 18) {
    return false;
  }

  const tokens = tokenizeAyahArabic(raw);
  if (tokens.length === 0 || tokens.length > 150) {
    return false;
  }

  let digitishTokens = 0;
  for (const t of tokens) {
    if (HAS_ANY_DIGIT.test(t)) {
      digitishTokens += 1;
    }
  }
  if (digitishTokens > 6) {
    return false;
  }

  let latinChars = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const c = raw.charCodeAt(i);
    if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)) {
      latinChars += 1;
    }
  }
  if (latinChars > 40) {
    return false;
  }

  /** Footnotes / lesson layouts often use “المعنى:” / “الحكم:” style headings (ASCII or Arabic colon). */
  let colonHeadingTokens = 0;
  for (const t of tokens) {
    if (/[:\u061b]$/.test(t)) {
      colonHeadingTokens += 1;
    }
  }
  if (colonHeadingTokens >= 4) {
    return false;
  }

  let eligible = 0;
  for (const t of tokens) {
    if (isEligibleMissingWordToken(t)) {
      eligible += 1;
    }
  }
  return eligible >= MIN_ELIGIBLE_TOKENS_IN_AYAH;
}

export type AyahWordPick = {
  tokens: string[];
  index: number;
  word: string;
};

/**
 * Picks a random Arabic word token suitable for “guess the missing word”.
 * Returns null if the ayah looks like footnotes / mixed prose rather than verse text.
 */
export function pickRandomAyahWord(text: string): AyahWordPick | null {
  if (!isAyahEligibleForMissingWord(text)) {
    return null;
  }
  const tokens = tokenizeAyahArabic(text);
  const eligibleIdx: number[] = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (t && isEligibleMissingWordToken(t)) {
      eligibleIdx.push(i);
    }
  }
  if (eligibleIdx.length === 0) {
    return null;
  }
  const index = eligibleIdx[Math.floor(Math.random() * eligibleIdx.length)]!;
  const word = tokens[index];
  if (!word) {
    return null;
  }
  return { tokens, index, word };
}

export function maskTokenAt(tokens: string[], hiddenIndex: number, placeholder: string): string {
  return tokens.map((w, i) => (i === hiddenIndex ? placeholder : w)).join(" ");
}
