import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { api, ApiError, type LevelDetail } from "../api";
import { useAuth } from "../auth/AuthContext";
import LessonPlayer from "../lesson/LessonPlayer";
import { loadReviewLevels } from "../lesson/reviewLevels";

export default function LessonPage() {
  const { key = "" } = useParams();
  const { user, loading } = useAuth();
  const [level, setLevel] = useState<LevelDetail | null>(null);
  const [reviewLevels, setReviewLevels] = useState<LevelDetail[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    // Ignore a slow reply for a page we already left.
    let ignore = false;
    Promise.all([api.level(key), loadReviewLevels(key)])
      .then(([data, review]) => {
        if (ignore) return;
        setReviewLevels(review);
        setLevel(data.level);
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

  // After tapping Review, the old lesson is still in state until the new one loads.
  if (level?.key === key) return <LessonPlayer key={level.key} level={level} reviewLevels={reviewLevels} />;

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Link to="/" className="underline">← Back · กลับ</Link>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!error && <p>Loading... · กำลังโหลด...</p>}
    </div>
  );
}
