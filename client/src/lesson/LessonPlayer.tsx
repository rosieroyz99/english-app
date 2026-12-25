import { useEffect, useState } from "react";
import { Music, Rabbit, Turtle, Volume2 } from "lucide-react";
import { Link } from "react-router";
import { api, type Item, type LevelDetail } from "../api";
import { buildLesson, type Step } from "./buildLesson";
import LessonIntro from "./LessonIntro";
import { MODES } from "./modes";
import ProgressBar from "./ProgressBar";
import SuggestionBox, { type MissedWord } from "./SuggestionBox";
import { canSpeak, getRate, setRate, speak } from "./speak";
import { isMuted, playFinish, playRight, playWrong, setMuted, unlockAudio } from "./sounds";

const PROMPTS = {
  pickThai: "What does it mean? · แปลว่าอะไร",
  pickEnglish: "Pick the English · เลือกคำภาษาอังกฤษ",
  listen: "What did you hear? · คุณได้ยินอะไร",
};

function SpeakButton({ text, big = false }: { text: string; big?: boolean }) {
  if (!canSpeak()) return null;
  return (
    <button
      onClick={() => speak(text)}
      className={`flex items-center justify-center gap-2 rounded-full bg-cocoa font-bold text-blush shadow-md active:scale-95 ${
        big ? "px-8 py-5 text-xl" : "px-5 py-3"
      }`}
    >
      <Volume2 aria-hidden="true" size={big ? 36 : 24} />
      Listen · ฟัง
    </button>
  );
}

// Turtle = slow, rabbit = fast. The next Listen uses the new speed.
function SpeedSlider() {
  const [rate, setRateState] = useState(getRate);
  if (!canSpeak()) return null;

  function change(value: number) {
    setRate(value); // remember it for next time
    setRateState(value); // move the slider on screen
  }

  return (
    <div className="flex w-full max-w-64 items-center gap-3">
      <Turtle aria-hidden="true" size={24} className="shrink-0" />
      <input
        type="range"
        min={0.5}
        max={1.2}
        step={0.05}
        value={rate}
        onChange={(e) => change(Number(e.target.value))}
        aria-label="Speech speed"
        className="h-11 min-w-0 flex-1 accent-cocoa"
      />
      <Rabbit aria-hidden="true" size={24} className="shrink-0" />
    </div>
  );
}

// Lucide has no crossed-out music note, so we draw the slash ourselves.
function MuteButton({ muted, onClick }: { muted: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Sound effects"
      aria-pressed={!muted}
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-cocoa shadow-sm active:scale-95 ${
        muted ? "bg-blush" : "bg-white"
      }`}
    >
      <Music aria-hidden="true" size={22} className={muted ? "opacity-50" : ""} />
      {muted && <span className="absolute h-0.5 w-8 rotate-45 rounded-full bg-cocoa" />}
    </button>
  );
}

// Decorative (alt=""): the word itself is written right below the picture.
function ItemPicture({ item }: { item: Item }) {
  if (!item.image) return <span className="text-6xl">{item.emoji}</span>;
  return <img src={`/images/items/${item.image}`} alt="" className="aspect-square w-full max-w-64 rounded-2xl" />;
}

type Props = { level: LevelDetail; reviewLevels: LevelDetail[] };

export default function LessonPlayer({ level, reviewLevels }: Props) {
  const [steps, setSteps] = useState<Step[]>(() => buildLesson(level.items, reviewLevels));
  const [started, setStarted] = useState(false); // false = still on the "how it works" page
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [missedOld, setMissedOld] = useState<MissedWord[]>([]); // old words missed at least once
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [streak, setStreak] = useState(0); // right answers in a row
  const [muted, setMutedState] = useState(isMuted);

  const step: Step | undefined = steps[index];

  // Say the word out loud on new cards and listening questions.
  useEffect(() => {
    if (started && step && (step.type === "intro" || step.type === "listen")) speak(step.item.english);
  }, [started, index, step]);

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
    setSteps(buildLesson(level.items, reviewLevels));
    setIndex(0);
    setPicked(null);
    setMistakes(0);
    setMissedOld([]);
    setSaveState("idle");
    setStreak(0);
  }

  function toggleMute() {
    setMuted(!muted);
    setMutedState(!muted);
  }

  function start() {
    unlockAudio(); // a tap is the only time iOS lets audio start
    setStarted(true);
  }

  if (!started) return <LessonIntro titleEn={level.titleEn} titleTh={level.titleTh} onStart={start} />;

  // No step left: the lesson is over.
  if (!step) {
    return (
      <div className="flex w-full max-w-sm flex-col items-center gap-4 text-center">
        <img src="/images/mascot.webp" alt="" className="aspect-square w-48 rounded-3xl" />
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
        {steps.some((s) => s.type !== "intro" && s.reviewOf) && <SuggestionBox missed={missedOld} />}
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
  const mode = MODES[current.mode];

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

  // Each old word counts once, even if it's missed again when it comes back.
  function noteMissedOld(item: Item, from: LevelDetail) {
    setMissedOld((list) => (list.some((word) => word.item.key === item.key) ? list : [...list, { item, level: from }]));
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
      if (current.reviewOf) noteMissedOld(current.item, current.reviewOf);
      else setMistakes((m) => m + 1); // old words don't hurt this lesson's score
      setSteps((s) => [...s, { ...current, mode: "repeat" }]); // try this one again at the end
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
        <div className="flex flex-1 flex-col gap-1">
          <p className="flex items-center justify-center gap-1.5 text-sm font-bold">
            <mode.icon aria-hidden="true" size={16} />
            {mode.title}
          </p>
          <ProgressBar steps={steps} done={index} />
        </div>
        <MuteButton muted={muted} onClick={toggleMute} />
      </div>

      {current.type === "intro" ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-6 text-center">
          <p className="text-sm">New word · คำใหม่</p>
          <ItemPicture item={current.item} />
          <p className="text-3xl font-bold">{current.item.english}</p>
          <p className="text-xl">{current.item.thai}</p>
          <SpeakButton text={current.item.english} />
          <SpeedSlider />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="text-center font-bold">{PROMPTS[current.type]}</p>
          <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-6 text-center">
            {current.type === "pickThai" && (
              <>
                <p className="text-3xl font-bold">{current.item.english}</p>
                <SpeakButton text={current.item.english} />
                <SpeedSlider />
              </>
            )}
            {current.type === "pickEnglish" && <p className="text-3xl font-bold">{current.item.thai}</p>}
            {current.type === "listen" && (
              <>
                <SpeakButton text={current.item.english} big />
                <SpeedSlider />
              </>
            )}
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