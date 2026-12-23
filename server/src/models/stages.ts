export const STAGES = ["beginner", "intermediate", "advanced"] as const;
export type Stage = (typeof STAGES)[number];