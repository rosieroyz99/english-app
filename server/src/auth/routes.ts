import { Router } from "express";
import bcrypt from "bcryptjs";
import { UserModel } from "../models/User.js";
import { registerSchema } from "./schemas.js";
import { setSessionCookie } from "./token.js";

export const authRouter = Router();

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
    res.status(201).json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }
    throw err;
  }
});