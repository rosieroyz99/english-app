import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../app.js";
import { UserModel } from "../models/User.js";
import { sendEmail } from "../email/send.js";

// Fake email: record what would be sent instead of sending it.
vi.mock("../email/send.js", () => ({ sendEmail: vi.fn().mockResolvedValue(undefined) }));

let mongo: MongoMemoryServer;

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret";
  process.env.APP_URL = "http://localhost:5173";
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
  vi.mocked(sendEmail).mockClear();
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

// Pull the token out of the last (fake) email's link.
function lastResetToken(): string {
  const email = vi.mocked(sendEmail).mock.lastCall?.[0];
  const match = email?.text.match(/token=([0-9a-f]{64})/);
  if (!match) throw new Error("No reset email was sent");
  return match[1];
}

describe("password reset", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(mom).expect(201);
  });

  it("gives the same reply for a real and an unknown email, but only emails the real one", async () => {
    const real = await request(app).post("/api/auth/forgot-password").send({ email: mom.email });
    const unknown = await request(app).post("/api/auth/forgot-password").send({ email: "nobody@example.com" });

    expect(real.status).toBe(200);
    expect(real.body).toEqual(unknown.body);
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(vi.mocked(sendEmail).mock.lastCall?.[0].to).toBe(mom.email);
  });

  it("resets the password and logs you in", async () => {
    await request(app).post("/api/auth/forgot-password").send({ email: mom.email }).expect(200);

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: lastResetToken(), password: "newpassword99" });
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]?.[0]).toMatch(/^meowdee_session=/);

    await request(app).post("/api/auth/login").send({ email: mom.email, password: mom.password }).expect(401);
    await request(app).post("/api/auth/login").send({ email: mom.email, password: "newpassword99" }).expect(200);
  });

  it("only lets a link work once", async () => {
    await request(app).post("/api/auth/forgot-password").send({ email: mom.email }).expect(200);
    const token = lastResetToken();

    await request(app).post("/api/auth/reset-password").send({ token, password: "newpassword99" }).expect(200);
    const again = await request(app).post("/api/auth/reset-password").send({ token, password: "hacker12345" });
    expect(again.status).toBe(400);
  });

  it("rejects an expired link", async () => {
    await request(app).post("/api/auth/forgot-password").send({ email: mom.email }).expect(200);
    await UserModel.updateOne({ email: mom.email }, { resetTokenExpires: new Date(Date.now() - 1000) });

    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: lastResetToken(), password: "newpassword99" });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/expired/);
  });

  it("rejects a made-up token", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password")
      .send({ token: "a".repeat(64), password: "newpassword99" });
    expect(res.status).toBe(400);
  });
});
describe("PATCH /api/auth/me (start stage)", () => {
  it("starts empty, then saves the stage you pick", async () => {
    const agent = request.agent(app);
    const registered = await agent.post("/api/auth/register").send(mom).expect(201);
    expect(registered.body.user.startStage).toBeNull();

    const res = await agent.patch("/api/auth/me").send({ startStage: "intermediate" });
    expect(res.status).toBe(200);
    expect(res.body.user.startStage).toBe("intermediate");

    const me = await agent.get("/api/auth/me").expect(200);
    expect(me.body.user.startStage).toBe("intermediate");
  });

  it("rejects a stage that doesn't exist", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send(mom).expect(201);
    await agent.patch("/api/auth/me").send({ startStage: "expert" }).expect(400);
  });

  it("needs you to be logged in", async () => {
    await request(app).patch("/api/auth/me").send({ startStage: "beginner" }).expect(401);
  });
});
