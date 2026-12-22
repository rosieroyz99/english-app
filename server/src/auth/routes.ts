import { Router, type Response } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/User.js";
import { loginSchema, registerSchema } from "./schemas.js";
import {
  COOKIE_NAME,
  clearSessionCookie,
  readUserId,
  setSessionCookie,
} from "./token.js";

export const authRouter = Router();

// Compared against when the email doesn't exist, so a wrong email
// takes as long as a wrong password (no timing hint).
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

type PublicUserSource = { id: string; name: string; email: string };

function sendUser(res: Response, user: PublicUserSource, status = 200): void {
  res.status(status).json({ user: { id: user.id, name: user.name, email: user.email } });
}

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && err.code === 11000;
}

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { name, email, password } = parsed.data;

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const user = await UserModel.create({ name, email, passwordHash });
    setSessionCookie(res, user.id);
    sendUser(res, user, 201);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }
    throw err;
  }
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { email, password } = parsed.data;

  const user = await UserModel.findOne({ email }).select("+passwordHash");
  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !passwordOk) {
    res.status(401).json({ error: "Wrong email or password" });
    return;
  }

  setSessionCookie(res, user.id);
  sendUser(res, user);
});

authRouter.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.status(204).end();
});

authRouter.get("/me", async (req, res) => {
  const userId = readUserId(req.cookies?.[COOKIE_NAME]);
  const user = userId ? await UserModel.findById(userId) : null;

  if (!user) {
    clearSessionCookie(res);
    res.status(401).json({ error: "Not logged in" });
    return;
  }

  sendUser(res, user);
});