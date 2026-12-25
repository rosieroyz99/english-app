import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { ItemModel } from "../models/Item.js";
import { LevelModel } from "../models/Level.js";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

// Fresh, tiny content before every test.
beforeEach(async () => {
  await mongoose.connection.db?.dropDatabase();
  const [hello, goodbye] = await ItemModel.create([
    { key: "hello", kind: "word", english: "hello", thai: "สวัสดี", emoji: "🙋" },
    { key: "goodbye", kind: "word", english: "goodbye", thai: "ลาก่อน", emoji: "👋", image: "goodbye.webp" },
  ]);
  await LevelModel.create([
    { key: "family", stage: "beginner", order: 2, titleEn: "Family", titleTh: "ครอบครัว", items: [] },
    { key: "greetings", stage: "beginner", order: 1, titleEn: "Greetings", titleTh: "การทักทาย",
      items: [goodbye._id, hello._id] },
  ]);
});

async function loggedIn() {
  const agent = request.agent(app);
  await agent
    .post("/api/auth/register")
    .send({ name: "Mom", email: "mom@example.com", password: "meowmeow123" })
    .expect(201);
  return agent;
}

describe("GET /api/levels", () => {
  it("needs you to be logged in", async () => {
    await request(app).get("/api/levels").expect(401);
  });

  it("lists levels in path order, without the words", async () => {
    const res = await (await loggedIn()).get("/api/levels").expect(200);
    expect(res.body.levels.map((l: { key: string }) => l.key)).toEqual(["greetings", "family"]);
    expect(res.body.levels[0]).toMatchObject({ itemCount: 2, titleTh: "การทักทาย" });
    expect(res.body.levels[0].items).toBeUndefined();
  });
});

describe("GET /api/levels/:key", () => {
  it("returns the level's words, in the level's order", async () => {
    const res = await (await loggedIn()).get("/api/levels/greetings").expect(200);
    expect(res.body.level.items.map((i: { key: string }) => i.key)).toEqual(["goodbye", "hello"]);
    expect(res.body.level.items[0]).toEqual({
      key: "goodbye", kind: "word", english: "goodbye", thai: "ลาก่อน", emoji: "👋", image: "goodbye.webp",
    });
  });

  it("gives 404 for a level that doesn't exist", async () => {
    const res = await (await loggedIn()).get("/api/levels/nope");
    expect(res.status).toBe(404);
  });
});