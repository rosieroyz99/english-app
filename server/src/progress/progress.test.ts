import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { LevelModel } from "../models/Level.js";
import { ProgressModel } from "../models/Progress.js";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await ProgressModel.init(); // build the one-row-per-level index
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([
    mongoose.connection.collection("users").deleteMany({}),
    mongoose.connection.collection("progresses").deleteMany({}),
    LevelModel.deleteMany({}),
  ]);
  await LevelModel.create({
    key: "greetings", stage: "beginner", order: 1, titleEn: "Greetings", titleTh: "การทักทาย", items: [],
  });
});

async function loggedIn(email = "mom@example.com") {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({ name: "Mom", email, password: "meowmeow123" }).expect(201);
  return agent;
}

describe("progress", () => {
  it("needs you to be logged in", async () => {
    await request(app).get("/api/progress").expect(401);
    await request(app).post("/api/progress").send({ levelKey: "greetings", mistakes: 0 }).expect(401);
  });

  it("saves a finished level and lists it", async () => {
    const mom = await loggedIn();
    await mom.post("/api/progress").send({ levelKey: "greetings", mistakes: 2 }).expect(200);

    const res = await mom.get("/api/progress").expect(200);
    expect(res.body.progress).toHaveLength(1);
    expect(res.body.progress[0]).toMatchObject({ levelKey: "greetings", timesCompleted: 1, bestMistakes: 2 });
  });

  it("counts repeats and keeps the best score", async () => {
    const mom = await loggedIn();
    await mom.post("/api/progress").send({ levelKey: "greetings", mistakes: 3 }).expect(200);
    await mom.post("/api/progress").send({ levelKey: "greetings", mistakes: 1 }).expect(200);
    const res = await mom.post("/api/progress").send({ levelKey: "greetings", mistakes: 5 }).expect(200);

    expect(res.body.progress).toMatchObject({ timesCompleted: 3, bestMistakes: 1 });
  });

  it("rejects unknown levels and bad input", async () => {
    const mom = await loggedIn();
    await mom.post("/api/progress").send({ levelKey: "nope", mistakes: 0 }).expect(404);
    await mom.post("/api/progress").send({ levelKey: "greetings", mistakes: -1 }).expect(400);
  });

  it("never shows one person's progress to another", async () => {
    const mom = await loggedIn("mom@example.com");
    const friend = await loggedIn("friend@example.com");
    await mom.post("/api/progress").send({ levelKey: "greetings", mistakes: 0 }).expect(200);

    const res = await friend.get("/api/progress").expect(200);
    expect(res.body.progress).toEqual([]);
  });
});