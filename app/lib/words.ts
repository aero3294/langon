export type VocabEntry = {
  word: string;
  ja: string;
  firstSeen: string; // ISO日時
  count: number;
};

const STORAGE_KEY = "langon-vocabulary";

export function loadVocabulary(): VocabEntry[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveVocabulary(entries: VocabEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function recordWord(word: string, ja: string) {
  const entries = loadVocabulary();
  const existing = entries.find((e) => e.word === word);

  if (existing) {
    existing.count += 1;
  } else {
    entries.push({
      word,
      ja,
      firstSeen: new Date().toISOString(),
      count: 1,
    });
  }

  saveVocabulary(entries);
}