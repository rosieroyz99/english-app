import { Schema, model, type InferSchemaType } from "mongoose";

const progressSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    levelKey: { type: String, required: true },
    timesCompleted: { type: Number, required: true },
    bestMistakes: { type: Number, required: true },
    lastCompletedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

// One row per user per level.
progressSchema.index({ user: 1, levelKey: 1 }, { unique: true });

export type Progress = InferSchemaType<typeof progressSchema>;
export const ProgressModel = model("Progress", progressSchema);