import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api, type LevelSummary, type Stage, type User } from "../api";
import { useAuth } from "../auth/AuthContext";

const STAGES: { stage: Stage; emoji: string; en: string; th: string }[] = [
  { stage: "beginner", emoji: "🌱", en: "Beginner", th: "ระดับเริ่มต้น" },
  { stage: "intermediate", emoji: "🌿", en: "Intermediate", th: "ระดับกลาง" },
  { stage: "advanced", emoji: "🌳", en: "Advanced", th: "ระดับสูง" },
];

export default function PathScreen({ user }: { user: User }) {
  const { logout } = useAuth();
  const [levels, setLevels] = useState<LevelSummary[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .levels()
      .then((data) => setLevels(data.levels))
      .catch(() => setError("Could not load lessons. · โหลดบทเรียนไม่ได้"));
  }, []);

  // The first level of the stage you picked.
  const startKey = levels?.find((level) => level.stage === user.startStage)?.key;

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold">Hi, {user.name}! 😻</h1>

      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!levels && !error && <p>Loading... · กำลังโหลด...</p>}

      {levels &&
        STAGES.map(({ stage, emoji, en, th }) => {
          const inStage = levels.filter((level) => level.stage === stage);
          if (inStage.length === 0) return null;
          return (
            <section key={stage} className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">{emoji} {en} · {th}</h2>
              {inStage.map((level) => (
                <Link
                  key={level.key}
                  to={`/levels/${level.key}`}
                  className={`flex items-center gap-4 rounded-xl border-2 bg-white p-4 ${
                    level.key === startKey ? "border-cocoa" : "border-cocoa/20"
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush font-bold">
                    {level.order}
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold">{level.titleEn}</span>
                    <span className="block">{level.titleTh}</span>
                    {level.key === startKey && (
                      <span className="block text-sm">⭐ Start here · เริ่มที่นี่</span>
                    )}
                  </span>
                  <span className="shrink-0 text-right text-sm">{level.itemCount} words<br />คำ</span>
                </Link>
              ))}
            </section>
          );
        })}

      <button onClick={logout} className="self-center text-sm underline">Log out · ออกจากระบบ</button>
    </div>
  );
}
