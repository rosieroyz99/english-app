import mongoose from "mongoose";
import { app } from "./app.js";

// Load settings from a .env file, if there is one.
// On the droplet, ENV_FILE points to a file outside the deploy folder.
try {
  process.loadEnvFile(process.env.ENV_FILE ?? ".env");
} catch {
  // No file: use whatever is already in the environment.
}

const PORT = Number(process.env.PORT) || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set. Add it to server/.env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set. Add it to server/.env");
  process.exit(1);
}

if (!process.env.APP_URL) {
  console.error("APP_URL is not set. Add it to server/.env");
  process.exit(1);
}

// Exit on failure ourselves: under PM2, a failed top-level await
// leaves the process hanging instead of exiting, so PM2 never retries.
try {
  await mongoose.connect(MONGODB_URI);
} catch (err) {
  console.error("Could not connect to MongoDB:", err);
  process.exit(1);
}
console.log("Connected to MongoDB");

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});