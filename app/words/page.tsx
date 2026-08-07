"use client";

import { useState } from "react";
import { loadVocabulary, VocabEntry } from "../lib/words";
import Link from "next/link";
import { Volume2 } from "lucide-react";

export default function WordsPage() {
    const [entries, setEntries] = useState<VocabEntry[]>(() => {
    const data = loadVocabulary();
    data.sort((a, b) => b.count - a.count);
    return data;
    });

  function speak(word: string) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  }

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl">単語帳</h1>
        <Link href="/" className="text-sm underline">
          カメラに戻る
        </Link>
      </div>

      {entries.length === 0 ? (
        <p className="text-gray-400">まだ単語が記録されていません。</p>
      ) : (
        <ul className="space-y-2">
          {entries.map((e) => (
            <li
              key={e.word}
              className="flex items-center justify-between bg-gray-900 rounded-lg px-4 py-2"
            >
              <div>
                <span className="font-bold">{e.word}</span>
                {e.ja && <span className="text-gray-400 ml-2">/ {e.ja}</span>}
                <span className="text-xs text-gray-500 ml-2">
                  ({e.count}回検出)
                </span>
              </div>
                <button
                    onClick={() => speak(e.word)}
                    className="bg-white text-black p-2 rounded-full"
                    >
                    <Volume2 size={16} />
                </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}