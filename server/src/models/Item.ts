import { Schema, model, type InferSchemaType } from "mongoose";

const itemSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    kind: { type: String, enum: ["word", "phrase", "sentence"], required: true },
    english: { type: String, required: true, trim: true },
    thai: { type: String, required: true, trim: true },
    emoji: { type: String, trim: true },
    image: { type: String, trim: true }, // file name in client/public/images/items
  },
  { timestamps: true },
);

export type Item = InferSchemaType<typeof itemSchema>;
export const ItemModel = model("Item", itemSchema);