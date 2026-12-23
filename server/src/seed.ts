import mongoose from "mongoose";
import { ItemModel } from "./models/Item.js";
import { LevelModel } from "./models/Level.js";
import { items } from "./content/items.js";
import { levels } from "./content/levels.js";

try {
  process.loadEnvFile(process.env.ENV_FILE ?? ".env");
} catch {
  // No file: use whatever is already in the environment.
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set");
  process.exit(1);
}

await mongoose.connect(uri);
try {
  // 1. Add or update every item, matched by its key.
  await ItemModel.bulkWrite(
    items.map((item) => ({
      updateOne: { filter: { key: item.key }, update: { $set: item }, upsert: true },
    })),
  );

  // 2. Look up each item's database id by its key.
  const saved = await ItemModel.find({}, { key: 1 });
  const idByKey = new Map(saved.map((item) => [item.key, item._id]));

  // 3. Add or update every level, swapping item keys for ids.
  for (const [index, level] of levels.entries()) {
    const itemIds = level.items.map((key) => {
      const id = idByKey.get(key);
      if (!id) throw new Error(`Level "${level.key}" uses unknown item "${key}"`);
      return id;
    });
    await LevelModel.updateOne(
      { key: level.key },
      { $set: { ...level, order: index + 1, items: itemIds } },
      { upsert: true },
    );
  }

  // 4. Remove levels that are no longer in the file.
  await LevelModel.deleteMany({ key: { $nin: levels.map((level) => level.key) } });

  console.log(`Seeded ${items.length} items and ${levels.length} levels`);
} finally {
  await mongoose.disconnect();
}