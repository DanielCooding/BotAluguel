import { getDb } from "../mongo.js";

const collection = () => getDb().collection("sales");

export async function createSale(sale) {
  const now = new Date();
  const doc = {
    ...sale,
    createdAt: now
  };

  const result = await collection().insertOne(doc);
  return {
    ...doc,
    id: result.insertedId.toString()
  };
}
