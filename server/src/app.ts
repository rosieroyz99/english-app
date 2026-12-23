import express from "express";
import cookieParser from "cookie-parser";
import { authRouter } from "./auth/routes.js";
import { levelsRouter } from "./levels/routes.js";
import { progressRouter } from "./progress/routes.js";

export const app = express();

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/levels", levelsRouter);
app.use("/api/progress", progressRouter);