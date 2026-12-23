import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { UserModel } from "../models/User.js";

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await UserModel.init(); // build the unique-email index before testing duplicates
}, 120_000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await UserModel.deleteMany({});
});

const mom = { name: "Mom", email: "mom@example.com", password: "meowmeow123" };

describe("POST /api/auth/register", () => {
  it("creates a user, sets a session cookie and hides the hash", async () => {
    const res = await request(app).post("/api/auth/register").send(mom);

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: "Mom", email: "mom@example.com" });
    expect(JSON.stringify(res.body)).not.toContain("passwordHash");
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^meowdee_session=.+HttpOnly/);

    const saved = await UserModel.findOne({ email: mom.email }).select("+passwordHash");
    expect(saved?.passwordHash).toMatch(/^\$2[aby]\$12\$/);
  });

  it("rejects a duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send(mom).expect(201);
    const res = await request(app).post("/api/auth/register").send(mom);
    expect(res.status).toBe(409);
  });

  it("rejects invalid input with 400", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...mom, password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/at least 8/);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(mom).expect(201);
  });

  it("logs in with the right password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: " MOM@example.com ", password: mom.password });
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe("mom@example.com");
  });

  it("gives the same 401 for a wrong password and an unknown email", async () => {
    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: mom.email, password: "wrongpassword" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: mom.password });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });
});

describe("GET /api/auth/me and POST /api/auth/logout", () => {
  it("knows who you are until you log out", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send(mom).expect(201);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("mom@example.com");

    await agent.post("/api/auth/logout").expect(204);
    await agent.get("/api/auth/me").expect(401);
  });

  it("rejects a forged cookie", async () => {
    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", "meowdee_session=not.a.real-token");
    expect(res.status).toBe(401);
  });
});