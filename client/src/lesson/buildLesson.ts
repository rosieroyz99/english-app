import type { Item, LevelDetail } from "../api";
import type { Mode } from "./modes";

export type QuizType = "pickThai" | "pickEnglish" | "listen";

export type Step =
  | { type: "intro"; mode: Mode; item: Item }
  // reviewOf is the earlier lesson an old word came from (missing for this lesson's own words).
  | { type: QuizType; mode: Mode; item: Item; options: Item[]; reviewOf?: LevelDetail };

const GROUP_SIZE = 4;
const REVIEW_COUNT = 4;
const QUIZ_TYPES: QuizType[] = ["pickThai", "pickEnglish", "listen"];

// Fisher–Yates shuffle: every order is equally likely. Returns a new list.
export function shuffle<T>(list: T[], random = Math.random): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The right answer plus up to 3 wrong ones, shuffled.
function optionsFor(item: Item, all: Item[], random: () => number): Item[] {
  const wrong = shuffle(all.filter((other) => other.key !== item.key), random).slice(0, 3);
  return shuffle([item, ...wrong], random);
}

// Takes turns between the old lessons, so 2 lessons give 2 words each.
function pickReview(items: Item[], reviewLevels: LevelDetail[], random: () => number) {
  const used = new Set(items.map((item) => item.key)); // never review a word this lesson teaches
  const piles = shuffle(reviewLevels, random).map((level) => ({ level, items: shuffle(level.items, random) }));
  const picked: { item: Item; level: LevelDetail }[] = [];

  while (picked.length < REVIEW_COUNT && piles.some((pile) => pile.items.length > 0)) {
    for (const pile of piles) {
      const item = pile.items.pop();
      if (!item || used.has(item.key) || picked.length >= REVIEW_COUNT) continue;
      used.add(item.key);
      picked.push({ item, level: pile.level });
    }
  }
  return picked;
}

// 1. Learn 4 words, then quiz those 4. Repeat until every word is learned.
// 2. Quiz every word again, all mixed together, with a different kind of question.
// 3. A few words from earlier lessons slide into the second half of that last round.
export function buildLesson(items: Item[], reviewLevels: LevelDetail[] = [], random = Math.random): Step[] {
  const steps: Step[] = [];
  const firstType = new Map<string, number>(); // item key -> which quiz type it got first

  function addQuiz(mode: Mode, item: Item, typeIndex: number) {
    const type = QUIZ_TYPES[typeIndex % QUIZ_TYPES.length];
    steps.push({ type, mode, item, options: optionsFor(item, items, random) });
  }

  for (let start = 0; start < items.length; start += GROUP_SIZE) {
    const group = items.slice(start, start + GROUP_SIZE);

    for (const item of group) steps.push({ type: "intro", mode: "learn", item });

    for (const item of shuffle(group, random)) {
      const typeIndex = firstType.size;
      firstType.set(item.key, typeIndex);
      addQuiz("quiz", item, typeIndex);
    }
  }

  const finalRound = shuffle(items, random);
  // Don't ask about the same word twice in a row.
  if (finalRound.length > 1 && finalRound[0].key === steps[steps.length - 1].item.key) {
    finalRound.push(finalRound.shift()!);
  }
  const half = Math.ceil(finalRound.length / 2);
  for (const item of finalRound) addQuiz("repeat", item, firstType.get(item.key)! + 1);

  const reviewSteps: Step[] = pickReview(items, reviewLevels, random).map(({ item, level }, i) => ({
    type: QUIZ_TYPES[i % QUIZ_TYPES.length],
    mode: "repeat",
    item,
    options: optionsFor(item, level.items, random), // wrong answers come from the same old lesson
    reviewOf: level,
  }));
  const secondHalf = steps.splice(steps.length - (finalRound.length - half));
  steps.push(...shuffle([...secondHalf, ...reviewSteps], random));

  return steps;
}
