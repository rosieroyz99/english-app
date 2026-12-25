import { api, type LevelDetail } from "../api";
import { shuffle } from "./buildLesson";

const MAX_LEVELS = 4; // we only ask 4 old words, so more levels than this is wasted loading

// Lessons that come before this one on the path AND that this person has finished.
export async function loadReviewLevels(currentKey: string): Promise<LevelDetail[]> {
  try {
    const [{ levels }, { progress }] = await Promise.all([api.levels(), api.progress()]);
    const current = levels.find((level) => level.key === currentKey);
    if (!current) return [];

    const finished = new Set(progress.map((entry) => entry.levelKey));
    const earlier = levels.filter((level) => level.order < current.order && finished.has(level.key));
    const picked = shuffle(earlier).slice(0, MAX_LEVELS);

    const details = await Promise.all(picked.map((level) => api.level(level.key)));
    return details.map((detail) => detail.level);
  } catch {
    return []; // review is a bonus: the lesson still works without it
  }
}
