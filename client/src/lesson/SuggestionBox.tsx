import { Link } from "react-router";
import type { Item, LevelDetail } from "../api";

export type MissedWord = { item: Item; level: LevelDetail };

const TOO_MANY = 2; // this many missed old words = suggest a review

// Shown when a lesson ends. It's only a suggestion: it never blocks the next lesson.
export default function SuggestionBox({ missed }: { missed: MissedWord[] }) {
  if (missed.length < TOO_MANY) {
    return (
      <div className="w-full rounded-2xl bg-white p-4">
        <p className="font-bold">You're ready to move on! 🎉</p>
        <p>พร้อมไปบทต่อไปแล้ว</p>
      </div>
    );
  }

  // One row per old lesson, with the words missed from it.
  const levels = [...new Map(missed.map((word) => [word.level.key, word.level])).values()];

  return (
    <div className="flex w-full flex-col gap-3 rounded-2xl bg-white p-4">
      <div>
        <p className="font-bold">A little review might help</p>
        <p>ลองทบทวนสักหน่อยไหม</p>
      </div>
      {levels.map((level) => (
        <div key={level.key} className="flex flex-col gap-2">
          <p className="text-sm">
            {missed.filter((word) => word.level.key === level.key).map((word) => word.item.english).join(" · ")}
          </p>
          <Link to={`/levels/${level.key}`} className="rounded-lg bg-sky py-2 font-bold">
            Review {level.titleEn} · {level.titleTh}
          </Link>
        </div>
      ))}
      <p className="text-sm">
        Just a suggestion. You can keep going!
        <br />
        แค่คำแนะนำ ไปต่อได้เลย
      </p>
    </div>
  );
}
