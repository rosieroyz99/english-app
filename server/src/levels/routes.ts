import { Router } from "express";
import { requireAuth } from "../auth/requireAuth.js";
import { LevelModel } from "../models/Level.js";
import { ItemModel, type Item } from "../models/Item.js";

export const levelsRouter = Router();
levelsRouter.use(requireAuth);

// The path: every level, in order, without the words.
levelsRouter.get("/", async (_req, res) => {
  const levels = await LevelModel.find().sort({ order: 1 }).lean();
  res.json({
    levels: levels.map((level) => ({
      key: level.key,
      stage: level.stage,
      order: level.order,
      titleEn: level.titleEn,
      titleTh: level.titleTh,
      itemCount: level.items.length,
    })),
  });
});

// One level, with its words, for the lesson.
levelsRouter.get("/:key", async (req, res) => {
  const level = await LevelModel.findOne({ key: req.params.key })
    .populate<{ items: Item[] }>({ path: "items", model: ItemModel })
    .lean();

  if (!level) {
    res.status(404).json({ error: "Level not found" });
    return;
  }

  res.json({
    level: {
      key: level.key,
      stage: level.stage,
      titleEn: level.titleEn,
      titleTh: level.titleTh,
      items: level.items.map((item) => ({
        key: item.key,
        kind: item.kind,
        english: item.english,
        thai: item.thai,
        emoji: item.emoji,
        image: item.image,
      })),
    },
  });
});