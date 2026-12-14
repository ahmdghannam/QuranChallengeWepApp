const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g;

export function normalizeArabicAnswer(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(ARABIC_DIACRITICS, "")
    .replace(/ـ/g, "")
    // Accept the common hamza-seat spelling variation in مسؤول / مسئول.
    .replace(/(?:ؤو|ئو)/g, "وو")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/[ئىي]/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ء/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
