import { Schema, model, type InferSchemaType } from "mongoose";
import { STAGES } from "./stages.js";

const levelSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    stage: { type: String, enum: STAGES, required: true },
    order: { type: Number, required: true, unique: true },
    titleEn: { type: String, required: true, trim: true },
    titleTh: { type: String, required: true, trim: true },
    items: [{ type: Schema.Types.ObjectId, ref: "Item", required: true }],
  },
  { timestamps: true },
);

export type Level = InferSchemaType<typeof levelSchema>;
export const LevelModel = model("Level", levelSchema);