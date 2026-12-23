import { z } from "zod";
import { STAGES } from "../models/stages.js";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Please enter a valid email"));

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .refine((p) => Buffer.byteLength(p, "utf8") <= 72, "Password is too long");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(50),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Please enter your password"),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[0-9a-f]{64}$/, "This reset link is invalid"),
  password,
});

export const updateMeSchema = z.object({ startStage: z.enum(STAGES) });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;