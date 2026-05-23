import { getDb } from "../mongo.js";

const collection = () => getDb().collection("pixKeys");

export async function savePixKey({ guildId, sellerId, pixKey, receiverName, receiverCity }) {
  const now = new Date();

  await collection().updateOne(
    { guildId, sellerId },
    {
      $set: {
        pixKey,
        receiverName,
        receiverCity,
        updatedAt: now
      },
      $setOnInsert: {
        createdAt: now
      }
    },
    { upsert: true }
  );
}

export async function getPixKey(guildId, sellerId) {
  return collection().findOne({ guildId, sellerId });
}
