import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api, type LevelSummary, type Stage, type User } from "../api";
import { useAuth } from "../auth/AuthContext";

const STAGES: { stage: Stage; emoji: string; en: string; th: string }[] = [
  { stage: "beginner", emoji: "🌱", en: "Beginner", th: "ระดับเริ่มต้น" },
  { stage: "intermediate", emoji: "🌿", en: "Intermediate", th: "ระดับกลาง" },
  { stage: "advanced", emoji: "🌳", en: "Advanced", th: "ระดับสูง" },
];

type Status = "done" | "next" | "open" | "locked";

// Levels before your start stage stay open for review. From your start
// stage on, you unlock one level at a time.
function levelStatuses(levels: LevelSummary[], doneKeys: Set<string>, startStage: Stage | null) {
  const found = levels.findIndex((level) => level.stage === startStage);
  const startIndex = found === -1 ? 0 : found;
  let nextIndex = levels.findIndex((level, i) => i >= startIndex && !doneKeys.has(level.key));
  // Everything from your stage on is done: point to an easier level you haven't tried.
  if (nextIndex === -1) nextIndex = levels.findIndex((level) => !doneKeys.has(level.key));

  return new Map<string, Status>(
    levels.map((level, i): [string, Status] => {
      if (doneKeys.has(level.key)) return [level.key, "done"];
      if (i === nextIndex) return [level.key, "next"];
      if (i >= startIndex && nextIndex !== -1 && i > nextIndex) return [level.key, "locked"];
      return [level.key, "open"];
    }),
  );
}

export default function PathScreen({ user }: { user: User }) {
  const { logout } = useAuth();
  const [levels, setLevels] = useState<LevelSummary[] | null>(null);
  const [doneKeys, setDoneKeys] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.levels(), api.progress()])
      .then(([levelData, progressData]) => {
        setDoneKeys(new Set(progressData.progress.map((p) => p.levelKey)));
        setLevels(levelData.levels);
      })
      .catch(() => setError("Could not load lessons. · โหลดบทเรียนไม่ได้"));
  }, []);

  const statuses = levels ? levelStatuses(levels, doneKeys, user.startStage) : new Map<string, Status>();
  const allDone = levels !== null && levels.length > 0 && ![...statuses.values()].includes("next");

  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-bold">Hi, {user.name}! 😻</h1>

      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!levels && !error && <p>Loading... · กำลังโหลด...</p>}
      {allDone && (
        <p className="rounded-xl bg-white p-4 text-center">
          You finished every lesson! 🎉<br />เรียนครบทุกบทแล้ว
        </p>
      )}

      {levels &&
        STAGES.map(({ stage, emoji, en, th }) => {
          const inStage = levels.filter((level) => level.stage === stage);
          if (inStage.length === 0) return null;
          return (
            <section key={stage} className="flex flex-col gap-3">
              <h2 className="text-lg font-bold">{emoji} {en} · {th}</h2>
              {inStage.map((level) => {
                const status = statuses.get(level.key) ?? "open";
                const card = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blush font-bold">
                      {status === "done" ? "✅" : status === "locked" ? "🔒" : level.order}
                    </span>
                    <span className="flex-1">
                      <span className="block font-bold">{level.titleEn}</span>
                      <span className="block">{level.titleTh}</span>
                      {status === "next" && <span className="block text-sm">⭐ Up next · บทต่อไป</span>}
                    </span>
                    <span className="shrink-0 text-right text-sm">{level.itemCount} words<br />คำ</span>
                  </>
                );

                if (status === "locked") {
                  return (
                    <div
                      key={level.key}
                      aria-disabled="true"
                      className="flex items-center gap-4 rounded-xl border-2 border-cocoa/10 bg-white/60 p-4 opacity-60"
                    >
                      {card}
                    </div>
                  );
                }
                return (
                  <Link
                    key={level.key}
                    to={`/levels/${level.key}`}
                    className={`flex items-center gap-4 rounded-xl border-2 bg-white p-4 ${
                      status === "next" ? "border-cocoa" : "border-cocoa/20"
                    }`}
                  >
                    {card}
                  </Link>
                );
              })}
            </section>
          );
        })}

      <button onClick={logout} className="self-center text-sm underline">Log out · ออกจากระบบ</button>
    </div>
  );
}
