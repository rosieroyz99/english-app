import type { Step } from "./buildLesson";
import { MODES, type Mode } from "./modes";

type Piece = { mode: Mode; start: number; length: number };

// Steps in a row with the same mode become one piece: learn, quiz, learn, quiz, repeat.
function toPieces(steps: Step[]): Piece[] {
  const pieces: Piece[] = [];
  steps.forEach((step, i) => {
    const last = pieces[pieces.length - 1];
    if (last && last.mode === step.mode) last.length++;
    else pieces.push({ mode: step.mode, start: i, length: 1 });
  });
  return pieces;
}

// `done` is how many steps are finished. Each piece keeps its own color.
export default function ProgressBar({ steps, done }: { steps: Step[]; done: number }) {
  return (
    <div className="flex gap-1">
      {toPieces(steps).map(({ mode, start, length }) => {
        const filled = Math.min(Math.max(done - start, 0), length); // never below 0 or past the end
        return (
          <div key={start} className="h-3 overflow-hidden rounded-full bg-white" style={{ flex: length }}>
            <div
              className={`h-3 rounded-full transition-all ${MODES[mode].bar}`}
              style={{ width: `${(filled / length) * 100}%` }}
            />
          </div>
        );
      })}
    </div>
  );
}
