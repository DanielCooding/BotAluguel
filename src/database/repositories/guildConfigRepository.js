import { getDb } from "../mongo.js";

const collection = () => getDb().collection("guildConfigs");

export async function getGuildConfig(guildId) {
  return collection().findOne({ guildId });
}

export async function upsertGuildConfig(config) {
  const now = new Date();

  await collection().updateOne(
    { guildId: config.guildId },
    {
      $set: {
        ...config,
        updatedAt: now
      },
      $setOnInsert: {
        createdAt: now
      }
    },
    { upsert: true }
  );

  return getGuildConfig(config.guildId);
}
