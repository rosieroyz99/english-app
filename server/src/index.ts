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

await mongoose.connect(MONGODB_URI);
console.log("Connected to MongoDB");

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});