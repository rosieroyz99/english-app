import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { api, ApiError, type LevelDetail } from "../api";
import { useAuth } from "../auth/AuthContext";

export default function LessonPage() {
  const { key = "" } = useParams();
  const { user, loading } = useAuth();
  const [level, setLevel] = useState<LevelDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Ignore a slow reply for a page we already left.
    let ignore = false;
    api
      .level(key)
      .then((data) => {
        if (!ignore) setLevel(data.level);
      })
      .catch((err) => {
        if (ignore) return;
        setError(
          err instanceof ApiError && err.status === 404
            ? "Lesson not found · ไม่พบบทเรียน"
            : "Could not load the lesson. · โหลดบทเรียนไม่ได้",
        );
      });
    return () => {
      ignore = true;
    };
  }, [key]);

  if (loading) return <p>Loading... · กำลังโหลด...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Link to="/" className="underline">← Back · กลับ</Link>

      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!level && !error && <p>Loading... · กำลังโหลด...</p>}

      {level && (
        <>
          <h1 className="text-2xl font-bold">{level.titleEn} · {level.titleTh}</h1>
          <ul className="flex flex-col gap-2">
            {level.items.map((item) => (
              <li key={item.key} className="flex items-center gap-3 rounded-xl bg-white p-3">
                <span className="text-3xl">{item.emoji}</span>
                <span>
                  <span className="block font-bold">{item.english}</span>
                  <span className="block">{item.thai}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-center text-sm">The lesson player is coming soon · เร็วๆ นี้</p>
        </>
      )}
    </div>
  );
}
