import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth/requireAuth.js";
import { LevelModel } from "../models/Level.js";
import { ProgressModel, type Progress } from "../models/Progress.js";

export const progressRouter = Router();
progressRouter.use(requireAuth);

const completeSchema = z.object({
  levelKey: z.string().trim().min(1).max(100),
  mistakes: z.number().int().min(0).max(1000),
});

function toPublic(row: Progress) {
  return {
    levelKey: row.levelKey,
    timesCompleted: row.timesCompleted,
    bestMistakes: row.bestMistakes,
    lastCompletedAt: row.lastCompletedAt,
  };
}

// Everything you've finished.
progressRouter.get("/", async (_req, res) => {
  const rows = await ProgressModel.find({ user: res.locals.userId }).lean();
  res.json({ progress: rows.map(toPublic) });
});

// "I just finished this level."
progressRouter.post("/", async (req, res) => {
  const parsed = completeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { levelKey, mistakes } = parsed.data;

  if (!(await LevelModel.exists({ key: levelKey }))) {
    res.status(404).json({ error: "Level not found" });
    return;
  }

  const row = await ProgressModel.findOneAndUpdate(
    { user: res.locals.userId, levelKey },
    {
      $inc: { timesCompleted: 1 },
      $min: { bestMistakes: mistakes },
      $set: { lastCompletedAt: new Date() },
    },
    { upsert: true, returnDocument: "after", lean: true },
  );
  if (!row) throw new Error("Progress upsert returned nothing");

  res.json({ progress: toPublic(row) });
});