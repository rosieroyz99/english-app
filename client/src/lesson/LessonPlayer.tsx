import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api, type Item, type LevelDetail } from "../api";
import { buildLesson, type Step } from "./buildLesson";
import { canSpeak, speak } from "./speak";
import { isMuted, playFinish, playRight, playWrong, setMuted, unlockAudio } from "./sounds";

const PROMPTS = {
  pickThai: "What does it mean? · แปลว่าอะไร",
  pickEnglish: "Pick the English · เลือกคำภาษาอังกฤษ",
  listen: "What did you hear? · คุณได้ยินอะไร",
};

function SpeakButton({ text, big = false }: { text: string; big?: boolean }) {
  if (!canSpeak()) return null;
  return (
    <button onClick={() => speak(text)} aria-label="Play sound" className={big ? "text-6xl" : "text-3xl"}>
      🔊
    </button>
  );
}

export default function LessonPlayer({ level }: { level: LevelDetail }) {
  const [steps, setSteps] = useState<Step[]>(() => buildLesson(level.items));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [streak, setStreak] = useState(0); // right answers in a row
  const [muted, setMutedState] = useState(isMuted);

  const step: Step | undefined = steps[index];

  // Say the word out loud on new cards and listening questions.
  useEffect(() => {
    if (step && (step.type === "intro" || step.type === "listen")) speak(step.item.english);
  }, [index, step]);

  async function save() {
    setSaveState("saving");
    try {
      await api.completeLevel(level.key, mistakes);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }

  function restart() {
    setSteps(buildLesson(level.items));
    setIndex(0);
    setPicked(null);
    setMistakes(0);
    setSaveState("idle");
    setStreak(0);
  }

  function toggleMute() {
    setMuted(!muted);
    setMutedState(!muted);
  }

  // No step left: the lesson is over.
  if (!step) {
    return (
      <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
        <span className="text-6xl">🎉😻</span>
        <h1 className="text-3xl font-bold">Lesson complete!<br />เรียนจบแล้ว</h1>
        <p>{level.titleEn} · {level.titleTh}</p>
        <p>
          {mistakes === 0
            ? "Perfect, no mistakes! · ไม่มีผิดเลย"
            : `Mistakes: ${mistakes} · ผิด ${mistakes} ครั้ง`}
        </p>
        {saveState === "saving" && <p className="text-sm">Saving... · กำลังบันทึก...</p>}
        {saveState === "saved" && <p className="text-sm">Saved ✅ · บันทึกแล้ว</p>}
        {saveState === "error" && (
          <p role="alert" className="text-sm text-red-700">
            Couldn't save. · บันทึกไม่ได้{" "}
            <button onClick={save} className="underline">Try again · ลองอีกครั้ง</button>
          </p>
        )}
        <button onClick={restart} className="w-full rounded-lg border-2 border-cocoa py-3 font-bold">
          Practice again · ฝึกอีกครั้ง
        </button>
        <Link to="/" className="w-full rounded-lg bg-cocoa py-3 font-bold text-blush">
          Back to path · กลับไปหน้าหลัก
        </Link>
      </div>
    );
  }

  const current = step;
  const isRight = picked === current.item.key;
  const progress = Math.round((index / steps.length) * 100);

  function next() {
    unlockAudio(); // a tap is the only time iOS lets audio start
    setPicked(null);
    setIndex(index + 1);
    if (index + 1 >= steps.length) {
      // That was the last step.
      playFinish();
      save();
    }
  }

  function choose(option: Item) {
    if (current.type === "intro" || picked) return;
    setPicked(option.key);
    if (option.key === current.item.key) {
      setStreak(streak + 1);
      playRight(streak + 1);
    } else {
      setStreak(0);
      playWrong();
      setMistakes((m) => m + 1);
      setSteps((s) => [...s, current]); // try this one again at the end
    }
  }

  function optionStyle(key: string): string {
    if (!picked) return "border-cocoa/20 bg-white";
    if (key === current.item.key) return "border-green-600 bg-green-100";
    if (key === picked) return "border-red-600 bg-red-100";
    return "border-cocoa/10 bg-white opacity-60";
  }

  return (
    // Extra space at the bottom so the pinned answer panel never covers the choices.
    <div className="flex w-full max-w-sm flex-col gap-6 pb-44">
      <div className="flex items-center gap-3">
        <Link to="/" aria-label="Quit lesson" className="text-2xl">✕</Link>
        <div className="h-3 flex-1 rounded-full bg-white">
          <div className="h-3 rounded-full bg-cocoa transition-all" style={{ width: `${progress}%` }} />
        </div>
        <button
          onClick={toggleMute}
          aria-label={muted ? "Turn sound effects on" : "Turn sound effects off"}
          aria-pressed={muted}
          className="text-2xl"
        >
          {muted ? "🔇" : "🎵"}
        </button>
      </div>

      {current.type === "intro" ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-6 text-center">
          <p className="text-sm">New word · คำใหม่</p>
          <span className="text-6xl">{current.item.emoji}</span>
          <p className="text-3xl font-bold">{current.item.english}</p>
          <p className="text-xl">{current.item.thai}</p>
          <SpeakButton text={current.item.english} />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-center font-bold">{PROMPTS[current.type]}</p>
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-6 text-center">
            {current.type === "pickThai" && (
              <>
                <p className="text-3xl font-bold">{current.item.english}</p>
                <SpeakButton text={current.item.english} />
              </>
            )}
            {current.type === "pickEnglish" && <p className="text-3xl font-bold">{current.item.thai}</p>}
            {current.type === "listen" && <SpeakButton text={current.item.english} big />}
          </div>
          <div className="flex flex-col gap-2">
            {current.options.map((option) => (
              <button
                key={option.key}
                onClick={() => choose(option)}
                disabled={picked !== null}
                className={`rounded-xl border-2 p-3 text-left ${optionStyle(option.key)}`}
              >
                {current.type === "pickThai" ? option.thai : option.english}
              </button>
            ))}
          </div>
        </div>
      )}

      {current.type === "intro" ? (
        <button onClick={next} className="rounded-lg bg-cocoa py-3 font-bold text-blush">Next · ต่อไป</button>
      ) : (
        picked && (
          // Pinned to the bottom of the screen, so Continue is always visible on a phone.
          <div className={`fixed inset-x-0 bottom-0 border-t-2 p-4 ${
            isRight ? "border-green-600 bg-green-100" : "border-red-600 bg-red-100"
          }`}>
            <div className="mx-auto flex max-w-sm flex-col gap-3">
              <p className="font-bold">{isRight ? "Correct! 🎉 · ถูกต้อง" : "Not quite · ยังไม่ถูก"}</p>
              {!isRight && <p>Answer: {current.item.english} · {current.item.thai}</p>}
              <button onClick={next} className="rounded-lg bg-cocoa py-3 font-bold text-blush">
                Continue · ต่อไป
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}