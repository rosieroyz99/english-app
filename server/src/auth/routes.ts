import { Router, type Response } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/User.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateMeSchema,
} from "./schemas.js";
import { requireAuth } from "./requireAuth.js";
import { createResetToken, hashResetToken } from "./resetTokens.js";
import { sendEmail } from "../email/send.js";
import { resetPasswordEmail } from "../email/templates.js";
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

type PublicUserSource = { id: string; name: string; email: string; startStage?: string | null };

function sendUser(res: Response, user: PublicUserSource, status = 200): void {
  res.status(status).json({
    user: { id: user.id, name: user.name, email: user.email, startStage: user.startStage ?? null },
  });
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

authRouter.patch("/me", requireAuth, async (req, res) => {
  const parsed = updateMeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }

  const user = await UserModel.findByIdAndUpdate(
    res.locals.userId,
    { startStage: parsed.data.startStage },
    { returnDocument: "after" },
  );
  if (!user) {
    res.status(401).json({ error: "Not logged in" });
    return;
  }

  sendUser(res, user);
});

authRouter.post("/forgot-password", async (req, res) => {
  const parsed = forgotPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }

  const user = await UserModel.findOne({ email: parsed.data.email });
  if (user) {
    const { token, hash, expires } = createResetToken();
    await UserModel.updateOne({ _id: user._id }, { resetTokenHash: hash, resetTokenExpires: expires });

    const link = `${process.env.APP_URL}/reset-password?token=${token}`;
    // Not awaited: the reply shouldn't take longer when the account exists.
    sendEmail({ to: user.email, ...resetPasswordEmail(user.name, link) }).catch((err) =>
      console.error("Could not send reset email:", err),
    );
  }

  // Same reply either way, so nobody can use this to check who has an account.
  res.json({ message: "If that email has an account, we sent a reset link." });
});

authRouter.post("/reset-password", async (req, res) => {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { token, password } = parsed.data;

  const passwordHash = await bcrypt.hash(password, 12);

  // Find the token and use it up in one step, so it can never work twice.
  const user = await UserModel.findOneAndUpdate(
    { resetTokenHash: hashResetToken(token), resetTokenExpires: { $gt: new Date() } },
    { $set: { passwordHash }, $unset: { resetTokenHash: 1, resetTokenExpires: 1 } },
  );

  if (!user) {
    res.status(400).json({ error: "This reset link is invalid or has expired" });
    return;
  }

  setSessionCookie(res, user.id);
  sendUser(res, user);
});