import { BookOpen, ListChecks, Repeat } from "lucide-react";

// The three parts of a lesson. The intro page and the progress bar both use these.
export type Mode = "learn" | "quiz" | "repeat";

export const MODES = {
  learn: { icon: BookOpen, title: "Learn · เรียนรู้", bar: "bg-honey" },
  quiz: { icon: ListChecks, title: "Quiz · ตอบคำถาม", bar: "bg-rose" },
  repeat: { icon: Repeat, title: "Repeat · ทบทวน", bar: "bg-sky" },
};
