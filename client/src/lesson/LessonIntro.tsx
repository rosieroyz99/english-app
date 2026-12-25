import { Fragment } from "react";
import { ArrowDown, BookOpen, ListChecks, Repeat } from "lucide-react";
import { Link } from "react-router";

const PARTS = [
  {
    icon: BookOpen,
    title: "Learn · เรียนรู้",
    en: "See the picture and hear the word",
    th: "ดูภาพและฟังเสียง",
  },
  {
    icon: ListChecks,
    title: "Quiz · ตอบคำถาม",
    en: "Pick the right answer",
    th: "เลือกคำตอบที่ถูกต้อง",
  },
  {
    icon: Repeat,
    title: "Repeat · ทบทวน",
    en: "Every word comes back to help you remember",
    th: "ทุกคำจะกลับมาอีกครั้งเพื่อช่วยให้จำได้",
  },
];

type Props = { titleEn: string; titleTh: string; onStart: () => void };

// The first screen of every lesson: how it works, and a Start button.
export default function LessonIntro({ titleEn, titleTh, onStart }: Props) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Link to="/" aria-label="Quit lesson" className="self-start text-2xl">✕</Link>

      <div className="flex flex-col items-center gap-2 text-center">
        <img src="/images/mascot.webp" alt="" className="aspect-square w-24 rounded-2xl" />
        <h1 className="text-2xl font-bold">{titleEn} · {titleTh}</h1>
      </div>

      <ol className="flex flex-col items-center gap-1">
        {PARTS.map((part, i) => (
          <Fragment key={part.title}>
            {i > 0 && (
              <li aria-hidden="true">
                <ArrowDown size={20} />
              </li>
            )}
            <li className="flex w-full items-center gap-4 rounded-2xl bg-white p-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cocoa text-blush">
                <part.icon aria-hidden="true" size={24} />
              </span>
              <div>
                <p className="font-bold">{i + 1}. {part.title}</p>
                <p className="text-sm">{part.en}</p>
                <p className="text-sm">{part.th}</p>
              </div>
            </li>
          </Fragment>
        ))}
      </ol>

      <button onClick={onStart} className="rounded-lg bg-cocoa py-3 font-bold text-blush">
        Start · เริ่ม
      </button>
    </div>
  );
}
