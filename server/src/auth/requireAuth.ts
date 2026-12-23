import type { NextFunction, Request, Response } from "express";
import { COOKIE_NAME, readUserId } from "./token.js";

// Put this before any route that needs a logged-in user.
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const userId = readUserId(req.cookies?.[COOKIE_NAME]);
  if (!userId) {
    res.status(401).json({ error: "Not logged in" });
    return;
  }
  res.locals.userId = userId;
  next();
}