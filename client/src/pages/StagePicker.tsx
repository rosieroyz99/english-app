import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import type { Stage } from "../api";

const OPTIONS: { stage: Stage; emoji: string; en: string; th: string; ready: boolean }[] = [
  { stage: "beginner", emoji: "🌱", en: "I'm brand new", th: "ฉันเพิ่งเริ่มเรียน", ready: true },
  { stage: "intermediate", emoji: "🌿", en: "I know the basics", th: "ฉันรู้พื้นฐานแล้ว", ready: true },
  { stage: "advanced", emoji: "🌳", en: "I'm comfortable", th: "ฉันใช้ภาษาอังกฤษได้ดี", ready: false },
];

export default function StagePicker() {
  const { chooseStage } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function pick(stage: Stage) {
    setSaving(true);
    setError("");
    try {
      await chooseStage(stage);
    } catch {
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-center text-2xl font-bold">
        How much English do you know?<br />คุณรู้ภาษาอังกฤษมากแค่ไหน?
      </h1>

      {OPTIONS.map((option) => (
        <button
          key={option.stage}
          onClick={() => pick(option.stage)}
          disabled={saving || !option.ready}
          className="flex items-center gap-4 rounded-xl border-2 border-cocoa/20 bg-white p-4 text-left disabled:opacity-50"
        >
          <span className="text-4xl">{option.emoji}</span>
          <span>
            <span className="block font-bold">{option.en}</span>
            <span className="block">{option.th}</span>
            {!option.ready && <span className="block text-sm">Coming soon · เร็วๆ นี้</span>}
          </span>
        </button>
      ))}

      {error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
  );
}
